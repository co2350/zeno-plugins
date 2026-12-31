'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { evaluate, draft, remoteKey, baseUrl } = require('../../plugins/issue-pilot/scripts/task_context.cjs');
const base = 'https://tasks.example.invalid';
const item = id => ({id, project:id.split('-')[0], url:base+'/issue/'+id,
  isDraft:false, resolvedAt:null, parentIssue:null});
const page = (...items) => ({offset:0, issuesPage:items, hasNextPage:false});
const issue = item('EDU-17');
const origin = 'https://git.example.invalid/team/Campus.git';
const key = remoteKey(origin);
const git = {branch:'trunk',head:'a'.repeat(40),changes:{staged:['notes.md'],unmerged:false}};
const repository = {key,status:'matched',binding:'matched'};
const local = {git,repository,tracker:{connection:'local',base,projectKey:'EDU'},design:{status:'matched'}};
const request = {id:issue.id,issue,connection:'local',before:[page()],after:[page()],
  state:'ready',engineering:'ready',scope:'EDU-2 A',acceptance:'TC-A'};
const edits = {type:'docs',summary:'更新说明',reviewedFiles:['notes.md']};
function check(extra={}, facts={}, config={}) {
  const input = {...request,...extra};
  const result = evaluate({...local,...facts}, input);
  if (input.draft) result.draft = draft(input,config,result,()=>true);
  return result;
}

test('readiness requires current issue, parent, prerequisites, acceptance and engineering evidence',()=>{
  const parent=item('EDU-2'), prerequisite=item('EDU-9');
  const child={...issue,parentIssue:{id:parent.id}};
  const evidence={issue:child,parents:[parent],before:[page(prerequisite)],dependencies:{'EDU-9':'met'}};
  const ok=check(evidence);
  assert.equal(ok.decision,'technically-ready');
  assert.equal(ok.authorization,'read-only');
  assert.deepEqual(ok.parents.chain,[parent.id]);
  assert.deepEqual(ok.before.ids,[prerequisite.id]);
  assert.equal(ok.draft,undefined);
  for (const missing of [{connection:null},{issue:null},{parents:[]},{scope:' '},{acceptance:'\t'},
    {before:[]},{before:[{...page(prerequisite),hasNextPage:true}]},{dependencies:{}},
    {state:'unknown'},{engineering:'unknown'}]) {
    const out=check({...evidence,...missing});
    assert.equal(out.decision,'unknown',Object.keys(missing)[0]);
    assert.equal(out.authorization,'read-only');
    assert.equal(out.draft,undefined);
  }
  const conflict=check({...evidence,dependencies:{'EDU-9':'blocked'},acceptance:''});
  assert.equal(conflict.decision,'blocked');
  assert.ok(conflict.reasons.includes('EDU-9'));
});

test('current binding and checkout take precedence over affirmative host judgments',()=>{
  for (const facts of [{repository:{...repository,binding:'unverified'}},
    {repository:{...repository,status:'unconfigured'}},{tracker:{}},{design:{status:'verify-version'}},
    {git:{...git,head:null}},{git:{...git,changes:undefined}}]) {
    assert.equal(check({},facts).decision,'unknown');
  }
  assert.equal(check({connection:'stale'}).decision,'blocked');
  assert.equal(check({}, {repository:{...repository,binding:'mismatch'}}).decision,'blocked');
  assert.equal(check({},{git:{...git,changes:{unmerged:true}}}).decision,'blocked');
});

test('placeholder evidence is not readiness or reviewed commit scope',()=>{
  for (const value of ['unknown',' UNKNOWN ','未知','TBD','待确认','n/a',
      '待确认。',' 待定！ ','尚未明确','TBD.','n/a …','未知？','...']) {
    const missing=check({acceptance:value});
    assert.equal(missing.decision,'unknown');
    assert.ok(missing.reasons.includes('scope-or-acceptance'));
    const noScope=check({scope:value,draft:edits});
    assert.equal(noScope.decision,'unknown');
    assert.equal(noScope.draft.commit,undefined);
  }
  assert.equal(check({scope:'待确认项不影响已定义的 TC-A。'}).decision,'technically-ready');
  assert.equal(check({acceptance:'TC-A: show unknown status for a missing value'}).decision,'technically-ready');
});

test('conflicting parent metadata cannot be repaired by a matching lookup row',()=>{
  const parent=item('EDU-2');
  const verify=ref=>check({issue:{...issue,parentIssue:ref},parents:[parent],draft:edits});
  assert.equal(verify(parent).decision,'technically-ready');
  for (const edge of [{...parent,project:'LIB'}, {...parent,url:'https://other.example.invalid/issue/EDU-2'},
    {...parent,url:base+'/issue/EDU-3'}]) {
    const result=verify(edge);
    assert.equal(result.decision,'unknown');
    assert.equal(result.parents.status,'mismatch');
    assert.ok(result.draft.withheld);
  }
});

test('malformed history cannot prove an absent revision',()=>{
  const other='b'.repeat(40);
  const row={revision:other,url:origin+'/commit/'+other};
  const read=entry=>check({revision:git.head,issue:{...issue,commitsCount:1,recentCommits:[entry]}}).association;
  assert.equal(read(row),'not-visible');
  for (const bad of [{...row,revision:'bb'},{...row,url:'invalid'},{...row,url:origin+'/commit/'+git.head}]) {
    assert.equal(read(bad),'partial');
  }
});

test('identity rejects URL repair, empty authorities and traversal after SCP expansion',()=>{
  for (const prefix of ['https:', 'https:/', 'https:////', 'https://@', 'https://\0']) {
    const bad=prefix+'git.example.invalid/team/Campus.git';
    assert.equal(remoteKey(bad),null);
    assert.equal(baseUrl(bad),null);
  }
  assert.equal(remoteKey('git@git.example.invalid:../team/Campus.git'),null);
  assert.equal(remoteKey('git@git.example.invalid:team/Campus.git'),key);
  assert.equal(baseUrl(base+'/'),base);
});

test('failed task reads supersede leftover payloads and cannot supply drafts or associations',()=>{
  const revision=git.head;
  for (const error of ['denied','offline','error','timeout']) {
    const out=check({error,revision,issue:{...issue,recentCommits:[{revision,url:origin+'/commit/'+revision}]},
      draft:{...edits,slug:'guide'}});
    assert.equal(out.decision,'unknown');
    assert.equal(out.engineering,'ready');
    assert.ok(out.draft.withheld);
    assert.equal(out.association,undefined);
  }
  assert.equal(check({before:[{...page(),error:'timeout'}]}).decision,'unknown');
  assert.equal(check({before:[{...page(item('EDU-1')),error:'denied'}],
    dependencies:{'EDU-1':'blocked'}}).decision,'unknown');
});
test('known engineering conflict wins even when the current task cannot be read',()=>{
  const out=check({issue:null,error:'offline'},{git:{...git,changes:{unmerged:true}}});
  assert.equal(out.decision,'blocked');
  assert.equal(out.engineering,'blocked');
  assert.equal(out.task,'unknown');
  assert.ok(out.reasons.includes('offline'));
  assert.ok(out.reasons.includes('engineering'));
});
test('valid blockers survive foreign rows, duplicate rows and incomplete pages in either order',()=>{
  const row=item('EDU-9'),foreign=item('LIB-8');
  for (const before of [[page(foreign,row,row)],[page(row,foreign)],
    [{...page(row),offset:1}],[{...page(foreign),hasNextPage:true},{...page(row),offset:1}]]) {
    const out=check({before,dependencies:{'EDU-9':'blocked'}});
    assert.equal(out.decision,'blocked');
    assert.notEqual(out.before.status,'complete');
    assert.deepEqual(out.before.ids,['EDU-9']);
    assert.ok(out.reasons.includes('EDU-9'));
  }
});
test('underscores delimit issue numbers, including other projects and compound keys',()=>{
  for (const branch of ['feature/EDU-8_api','fix/edu-8_api','feature/LIB-3_bug','fix/lib-3_bug','fix/EDU-17_LIB-3']) {
    assert.equal(check({}, {git:{...git,branch}}).decision,'blocked');
  }
  for (const title of ['EDU-17 LIB-3_bug','EDU-17 lib-3_bug','EDU-17 EDU-17_api','EDU-17 OTHER_TEAM-9']) {
    assert.ok(check({draft:{...edits,message:title}}).draft.withheld);
  }
  const cfg={git:{branchPattern:'feature/{issueId}_{slug}'}};
  assert.equal(check({draft:{slug:'guide'}},{},cfg).draft.branch,'feature/EDU-17_guide');
  assert.equal(check({id:'EDU_APP-7',issue:item('EDU_APP-7'),draft:edits},
    {tracker:{...local.tracker,projectKey:'EDU_APP'}}).draft.commit,'docs: EDU_APP-7 更新说明');
});
test('normal slugs and technical terms do not invent tasks, explicit project keys win',()=>{
  const facts={git:{...git,branch:'feature/EDU-17-phase-2'}};
  const summary='修复 UTF-8 编码并校验 SHA-256';
  const input={draft:{...edits,slug:'phase-2',summary}};
  const out=check(input,facts);
  assert.equal(out.decision,'technically-ready');
  assert.equal(out.draft.branch,facts.git.branch);
  assert.equal(out.draft.commit,'docs: EDU-17 '+summary);
  assert.ok(check({...input,knownProjectKeys:['UTF']}).draft.withheld);
  assert.equal(check({knownProjectKeys:['PHASE']},facts).decision,'blocked');
  const cfg={git:{branchPattern:'feature/{issueId}_{slug}'}};
  const separated={git:{...git,branch:'feature/EDU-17_phase-2'}};
  assert.equal(check(input,separated,cfg).draft.branch,separated.git.branch);
  assert.equal(check({knownProjectKeys:['PHASE']},separated).decision,'blocked');
  assert.equal(check({contextIds:['SHA-256']}).decision,'blocked');
});
test('drafts require current identity, commit also needs verified scope and staged files',()=>{
  const d={...edits,slug:'guide'};
  assert.ok(check({state:'unknown',draft:d}).draft.withheld);
  const out=check({before:[{error:'denied'}],scope:'',draft:d});
  assert.equal(out.decision,'unknown');
  assert.equal(out.draft.branch,'feature/EDU-17-guide');
  assert.ok(out.draft.withheld);
  assert.equal(out.draft.commit,undefined);
  assert.equal(check({draft:{...d,reviewedFiles:[]}}).draft.branch,'feature/EDU-17-guide');
  assert.equal(check({draft:{...d,message:'EDU-8 conflict'}}).draft.branch,undefined);
  assert.equal(check({draft:{...d,message:'EDU-8 conflict',reviewedFiles:[]}}).draft.branch,undefined);
  assert.ok(check({draft:{...d,message:'EDU-17 ok',summary:'LIB-3 unrelated'}}).draft.withheld);
});
test('unconfirmed roles and explicit mismatches never become automatic readiness',()=>{
  const unverified={repository:{...repository,binding:'unverified'}};
  assert.equal(check({},unverified).decision,'unknown');
  assert.equal(check({repositoryConfirmed:true},unverified).decision,'technically-ready');
  assert.equal(check({repositoryConfirmed:true},{repository:{...repository,binding:'mismatch'}}).decision,'blocked');
});
test('draft-only and dependency evidence remain separate, stale branch clues cannot override a conflict',()=>{
  assert.equal(check({after:[{error:'denied'}]}).decision,'technically-ready');
  assert.equal(check({engineering:'blocked',error:'denied'}).decision,'blocked');
  assert.equal(check({issue:null,error:'offline'}).decision,'unknown');
  assert.equal(check({draft:edits,contextIds:['LIB-2']}).draft.commit,undefined);
});
test('an errored parent and erroneous link rows cannot certify readiness',()=>{
  const parent={...item('EDU-2'),error:'denied'};
  const out=check({issue:{...issue,parentIssue:{id:parent.id}},parents:[parent],draft:edits});
  assert.equal(out.decision,'unknown');
  assert.equal(out.parents.status,'denied');
  assert.ok(out.draft.withheld);
  assert.equal(check({before:[page(parent)],dependencies:{'EDU-2':'met'}}).decision,'unknown');
});
test('nested query failures cannot certify a task, parent edge, approval or historical commit',()=>{
  const faulty=check({issue:{...issue,error:'offline'},draft:edits});
  assert.equal(faulty.decision,'unknown');
  assert.deepEqual(faulty.reasons,['offline']);
  assert.ok(faulty.draft.withheld);
  const parent=item('EDU-1');
  const edge=check({issue:{...issue,parentIssue:{id:parent.id,error:'denied'}},parents:[parent],draft:edits});
  assert.equal(edge.parents.status,'denied');
  assert.equal(edge.decision,'unknown');
  assert.ok(edge.draft.withheld);
  const row={revision:git.head,url:origin.slice(0,-4)+'/commit/'+git.head};
  const association=rows=>check({issue:{...issue,recentCommits:rows,commitsCount:rows.length},
    revision:git.head}).association;
  assert.equal(association([{...row,error:'offline'}]),'partial');
  assert.equal(association([null]),'partial');
  assert.equal(association([{...row,error:'offline'},row]),'matched');
  for (const commitsCount of [0, -1, '1', 1.5]) {
    assert.equal(check({issue:{...issue,recentCommits:[row],commitsCount},
      revision:git.head}).association,'partial');
  }
  assert.equal(check({approval:{error:'denied'}}).decision,'unknown');
});
test('design conflicts remain blockers during independent task outages',()=>{
  const out=check({issue:null,error:'offline'},{design:{status:'mismatch'}});
  assert.equal(out.decision,'blocked');
  assert.ok(out.reasons.includes('offline'));
  assert.ok(out.reasons.includes('design-mismatch'));
});
