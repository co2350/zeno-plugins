'use strict';

const ID = /^[A-Z][A-Z0-9_]*-[1-9]\d*$/;
const FULL_SHA = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;

// Only reject a whole placeholder (including sentence punctuation). The host verifies meaning.
function hasEvidence(value) {
  if (typeof value !== 'string') return false;
  return !/^(?:unknown|tbd|n\/a|未知|待确认|待定|尚未明确)?[\s.,;:!?…。，；：！？、]*$/iu.test(value.trim());
}

// Underscores inside a key are legal. After the number they delimit a slug.
// Known project keys take precedence over ordinary lowercase slugs and standards.
function references(text, input, branch = false) {
  const keys = new Set([input.id.split('-')[0], ...(input.knownProjectKeys ?? []).map(k => k.toUpperCase())]);
  const found = [];
  const source = String(text ?? '');
  for (const match of source.matchAll(/(?<![a-z0-9])([a-z][a-z0-9_]*)-([1-9]\d*)(?![a-z0-9])/gi)) {
    const [,raw,number] = match;
    const key = raw.toUpperCase();
    const id = key + '-' + number;
    const slug = branch && found.includes(input.id) && /[-_]/.test(source[match.index - 1]) &&
      raw === raw.toLowerCase();
    if (!keys.has(key) && (slug || /^(UTF-(8|16|32)|SHA-(1|224|256|384|512))$/.test(id))) continue;
    found.push(id);
  }
  return found;
}

function queryFailure(record) {
  if (record?.error == null) return null;
  return ['offline','denied'].includes(record.error) ? record.error : 'error';
}

// Reject malformed authorities and traversal before URL can silently repair them.
function canonicalInput(value) {
  return typeof value === 'string' && !/[\s\x00-\x1f\x7f\\?#%]/.test(value) &&
    !/\/\.\.?(?:\/|$)/.test(value) && /^(?:https:\/\/|ssh:\/\/(?:git@)?)[^/@]+(?:\/|$)/.test(value);
}

function baseUrl(value) {
  if (!canonicalInput(value)) return null;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash) return null;
    return u.origin + u.pathname.replace(/\/+$/, '');
  } catch { return null; }
}

function remoteKey(raw) {
  // Preserve case, service prefixes and non-default ports. Aliases require explicit entries.
  if (typeof raw !== 'string') return null;
  const value = raw.replace(/^git@([^@/:]+):/, 'ssh://git@$1/');
  if (!canonicalInput(value)) return null;
  try {
    const u = new URL(value);
    if (!['https:', 'ssh:'].includes(u.protocol) || u.password ||
        (u.username && (u.protocol !== 'ssh:' || u.username !== 'git'))) return null;
    const name = u.pathname.replace(/\/$/, '').replace(/\.git$/, '');
    return /^\/[^/]+\/.+/.test(name) ? u.host + name : null;
  } catch { return null; }
}

function verifyIssue(item, base, project) {
  const failure = queryFailure(item);
  if (failure) return failure;
  if (!item || typeof item.id !== 'string' || !ID.test(item.id) || typeof item.url !== 'string' || !item.project) return 'unknown';
  if (item.project !== project || !item.id.startsWith(project + '-') ||
      item.url !== base + '/issue/' + item.id) return 'mismatch';
  return 'matched';
}

function parents(issue, rows, base, project) {
  const seen = new Set([issue.id]), chain = [];
  let current = issue;
  while (current.parentIssue !== null) {
    const failure = queryFailure(current.parentIssue);
    if (failure) return {status:failure, chain};
    const edge = current.parentIssue;
    const id = edge?.id;
    if (!id) return { status: 'incomplete', chain };
    if ((Object.hasOwn(edge,'project') && edge.project !== project) ||
        (Object.hasOwn(edge,'url') && edge.url !== base + '/issue/' + id)) {
      return { status: 'mismatch', chain };
    }
    if (seen.has(id)) return { status: 'cycle', chain };
    seen.add(id);
    const candidates = rows.filter(row => row?.id === id);
    if (candidates.length !== 1) return { status: candidates.length ? 'ambiguous' : 'incomplete', chain };
    current = candidates[0];
    const status = verifyIssue(current, base, project);
    if (status !== 'matched') return { status, chain };
    chain.push(id);
  }
  return { status: 'complete', chain };
}

// Pages carry offsets so an omitted page cannot look like a complete, empty search.
function links(pages, base, project) {
  const items = new Set();
  const result = status => ({ status, ids: [...items] });
  if (!Array.isArray(pages) || !pages.length) return result('unknown');
  let offset = 0, incomplete;
  for (const [i, page] of pages.entries()) {
    // A failed page's payload may be stale. Keep independent, verified blockers
    // on other pages, even when the complete list cannot be established.
    const failure = queryFailure(page);
    if (failure) { incomplete = failure; continue; }
    if (!Array.isArray(page?.issuesPage)) { incomplete ??= 'partial'; continue; }
    const more = i < pages.length - 1;
    if (page.offset !== offset || page.hasNextPage !== more || (more && !page.issuesPage.length)) {
      incomplete ??= 'partial';
    }
    for (const item of page.issuesPage) {
      if (verifyIssue(item, base, project) !== 'matched') incomplete ??= 'foreign-or-incomplete';
      else items.add(item.id);
    }
    offset += page.issuesPage.length;
  }
  return result(incomplete ?? 'complete');
}

function association(issue, target, repoKey, aliases) {
  if (!target) return 'not-requested';
  if (typeof target !== 'string' || !FULL_SHA.test(target) || !repoKey) return 'unknown';
  const rows = issue.recentCommits ?? [];
  if (!Array.isArray(rows)) return 'partial';
  if (issue.commitsCount != null &&
      (!Number.isSafeInteger(issue.commitsCount) || issue.commitsCount < rows.length)) return 'partial';
  const keys = new Set(aliases);
  if (!keys.has(repoKey)) keys.clear();
  keys.add(repoKey);
  let complete = issue.commitsCount === rows.length;
  let otherRepository = false;
  for (const row of rows) {
    if (queryFailure(row) || typeof row?.revision !== 'string' || !FULL_SHA.test(row.revision)) {
      complete = false;
      continue;
    }
    const suffix = '/commit/' + row.revision;
    const key = typeof row.url === 'string' && row.url.endsWith(suffix)
      ? remoteKey(row.url.slice(0, -suffix.length)) : null;
    if (!key) complete = false;
    else if (row.revision === target) {
      if (keys.has(key)) return 'matched';
      otherRepository = true;
    }
  }
  if (otherRepository) return 'repository-unverified';
  return complete ? 'not-visible' : 'partial';
}

function evaluate(local, input, aliases = []) {
  const out = evaluateTask(local, input, aliases);
  const { git, repository, design } = local;
  if (['mismatch','conflict'].includes(design.status)) {
    out.task = 'blocked';
    out.reasons.push('design-' + design.status);
  }
  if (git.changes?.unmerged || input.engineering === 'blocked' || repository.status === 'mismatch' ||
      repository.binding === 'mismatch') {
    out.engineering = 'blocked';
    out.reasons.push('engineering');
  } else if (repository.status === 'matched' && git.changes && git.head && input.engineering === 'ready') {
    out.engineering = 'ready';
  } else if (out.parents) out.reasons.push('engineering');
  const states = [out.task, out.engineering];
  out.decision = states.includes('blocked') ? 'blocked' :
    states.every(value => value === 'ready') ? 'technically-ready' : 'unknown';
  return out;
}

function evaluateTask(local, input, aliases) {
  const { id, issue } = input;
  const { tracker, repository, design, git } = local;
  const out = { local, id: id || null, task: 'unknown', engineering: 'unknown',
    authorization: 'read-only', decision: 'unknown', reasons: [] };
  const stop = (reason, status = 'unknown') => {
    out.reasons.push(reason);
    out.task = status;
    return out;
  };
  if (!id) return stop('task-unidentified');
  if (typeof id !== 'string' || !ID.test(id) || references(git.branch,input,true).some(other => other !== id) ||
      (input.contextIds ?? []).some(other => other !== id)) return stop('task-conflict', 'blocked');
  if (repository.status !== 'matched') return stop('repository-' + repository.status,
    repository.status === 'mismatch' ? 'blocked' : 'unknown');
  if (repository.binding === 'mismatch') return stop('repository-binding-mismatch','blocked');
  if (repository.binding !== 'matched' && input.repositoryConfirmed !== true) return stop('repository-binding-unverified');
  if (!tracker.base || !tracker.connection) return stop('tracker-unconfigured');
  if (!id.startsWith(tracker.projectKey + '-')) return stop('project-mismatch', 'blocked');
  if (input.connection && input.connection !== tracker.connection) return stop('connection-mismatch', 'blocked');
  const failure = queryFailure(input) ?? queryFailure(issue);
  if (failure) return stop(failure);
  if (!input.connection) return stop('connection-unverified');
  if (!issue) return stop('issue-missing');
  const identity = verifyIssue(issue, tracker.base, tracker.projectKey);
  if (identity === 'unknown') return stop('issue-incomplete');
  if (identity !== 'matched' || issue.id !== id) {
    return stop('issue-or-instance-mismatch', 'blocked');
  }
  out.parents = parents(issue, input.parents ?? [], tracker.base, tracker.projectKey);
  out.before = links(input.before, tracker.base, tracker.projectKey);
  out.after = links(input.after, tracker.base, tracker.projectKey);
  out.association = association(issue, input.revision, repository.key, aliases);
  const unknown = [], blocked = [];
  if (out.parents.status !== 'complete') unknown.push('parent-' + out.parents.status);
  if (out.before.status !== 'complete') unknown.push('prerequisites-' + out.before.status);
  for (const key of out.before.ids) {
    const value = input.dependencies?.[key];
    if (key === id || value === 'blocked') blocked.push(key);
    else if (value !== 'met') unknown.push(key);
  }
  // Scope and approval are host judgments backed by references, not derived from state labels.
  if (issue.resolvedAt || issue.isDraft || input.state === 'blocked') blocked.push('task-state');
  else if (input.state !== 'ready' || issue.isDraft !== false || issue.resolvedAt !== null) unknown.push('task-state');
  if (!hasEvidence(input.scope) || !hasEvidence(input.acceptance)) unknown.push('scope-or-acceptance');
  if (queryFailure(input.approval)) unknown.push('approval-unverified');
  if (!['matched','mismatch','conflict'].includes(design.status) &&
      !(design.status === 'not-declared' && input.designRequired === false)) {
    unknown.push('design-' + design.status);
  }
  out.task = blocked.length ? 'blocked' : unknown.length ? 'unknown' : 'ready';
  out.reasons.push(...blocked, ...unknown);
  return out;
}

function draft(input, config, result, validBranch) {
  if (!input.draft) return;
  const { id, local } = result;
  const { type, scope, summary, slug, message, reviewedFiles } = input.draft;
  if (!result.parents || result.decision === 'blocked' || result.parents.status !== 'complete' ||
      result.reasons.includes('task-state') || result.reasons.includes('approval-unverified') ||
      local.design.status === 'ambiguous') {
    return { withheld: 'unverified-task' };
  }
  const output = {};
  if (slug) {
    if (typeof slug !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { withheld: 'invalid-slug' };
    const template = config.git?.branchPattern ?? 'feature/{issueId}-{slug}';
    if (!template.includes('{issueId}') || !template.includes('{slug}')) return { withheld: 'invalid-template' };
    const name = template.replace('{issueId}', id).replace('{slug}', slug);
    if (!/^[a-z0-9][a-z0-9_./-]*$/i.test(name) || !validBranch(name) ||
        references(name,input,true).join() !== id) return { withheld: 'invalid-branch' };
    output.branch = name;
  }
  if (message || summary) {
    if (references(summary,input).some(other => other !== id) ||
        (message && references(message,input).join() !== id)) return { withheld:'message-conflict' };
    const changes = local.git.changes;
    if (!hasEvidence(input.scope) || !changes?.staged.length || changes.unmerged || !Array.isArray(reviewedFiles) ||
        JSON.stringify([...reviewedFiles].sort()) !== JSON.stringify([...changes.staged].sort())) {
      return { ...output, withheld: 'review-staged-scope' };
    }
    const template = config.git?.commitPattern ?? '{type}({scope}): {issueId} {summary}';
    const fields = { type, scope, issueId: id, summary };
    if (!message && (!summary.trim() || /[{}]/.test(template.replace(/\{(type|scope|issueId|summary)\}/g, '')) ||
        !['{summary}','{type}','{issueId}'].every(field => template.includes(field)))) {
      return { withheld: 'invalid-template' };
    }
    const title = message || (scope ? template : template.replace('({scope})', ''))
      .replace(/\{(\w+)\}/g, (_, key) => fields[key] ?? '');
    if (!message && (!/^[a-z]+$/.test(type ?? '') || (scope && !/^[a-z0-9_-]+$/i.test(scope)))) {
      return { withheld: 'invalid-type-or-scope' };
    }
    if (!title.trim() || /[\x00-\x1f\x7f]|[#^]\s*\(?[a-z][\w]*-\d/i.test(title) ||
        references(title,input).join() !== id) return { withheld: 'message-conflict' };
    output.commit = title;
  }
  return output;
}

module.exports = { remoteKey, baseUrl, evaluate, draft, references };
