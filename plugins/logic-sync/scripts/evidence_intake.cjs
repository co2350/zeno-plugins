'use strict';
// Bounded, zero-write evidence retrieval. Explicit consult may discover literal
// local instruction-document references; no policy conditions or business
// meaning, readiness, authorization or check success are inferred here.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sourceExt=new Set(['.js','.cjs','.mjs','.ts','.tsx','.jsx','.py','.cs','.go','.rs','.rb','.java','.kt','.c','.h','.cpp']);
const documentExt=new Set(['.md','.rst','.txt']);
const deniedDirs=new Set(['.git','node_modules','vendor','.ssh','.secrets']);
const sensitiveName=/^(?:\.env(?:\..*)?|auth\.(?:json|toml|ya?ml)|(?:credentials|secrets|passwords)(?:\..*)?|id_rsa|id_ed25519)$/i;
const isPrivateName=name=>deniedDirs.has(name.toLowerCase())||sensitiveName.test(name.replace(/[ .]+$/g,''))||/\.(?:pem|key|p12|pfx|ppk)$/i.test(name);
const maximum={files:8,fileBytes:262144,contentBytes:18000,outputBytes:32768,directoryEntries:128,queryDepth:3};

function collect(workspace,options={}){
 if(!workspace || typeof workspace!=='string')throw new Error('Workspace required');
 const lexical=path.resolve(workspace);
 if(fs.lstatSync(lexical).isSymbolicLink())throw new Error('Redirected workspace');
 const root=fs.realpathSync(lexical);
 const out={workspace:root,entry:options.entry??null,files:[],links:[],limitations:[],meaning:'Actual bounded reads only; no semantic validation, readiness, permission, execution or completed check inferred.'};
 const seen=new Set();let contentBytes=0;
 function limited(message){if(out.limitations.length<32)out.limitations.push(message);}
 function safe(rel){
  if(typeof rel!=='string' || !rel || path.isAbsolute(rel) || /[:\0]/.test(rel) || rel.split(/[\\/]/).includes('..'))throw new Error('Invalid relative evidence path');
  const parts=rel.split(/[\\/]/).filter(x=>x&&x!=='.');
  if(parts.some(isPrivateName)||/^(?:\.codex|\.vscode)\/(?:config\.toml|mcp\.json)$/i.test(parts.join('/')))throw new Error('Private or credential evidence path forbidden');
  const dest=path.resolve(root,...parts);
  if(dest!==root && !dest.startsWith(root+path.sep))throw new Error('Evidence path escaped root');
  let current=root;
  for(const part of parts){current=path.join(current,part);if(fs.existsSync(current) && fs.lstatSync(current).isSymbolicLink())throw new Error('Redirected evidence path');}
  return dest;
 }
 function normalized(p){return path.relative(root,p).split(path.sep).join('/');}
 function read(rel,window={},purpose='explicit',observedBytes){
  const p=safe(rel),name=normalized(p);
  if(seen.has(name)){limited('Additional requested window not supplied for already returned file: '+name);return null;}
  if(out.files.length>=maximum.files){limited('File capacity reached; requested evidence omitted.');return null;}
  if(!fs.existsSync(p) || !fs.statSync(p).isFile()){limited('Missing file: '+name);return null;}
  if(fs.statSync(p).size>maximum.fileBytes){limited('Oversized file omitted: '+name);return null;}
  const bytes=observedBytes??fs.readFileSync(p),text=bytes.toString('utf8');safe(rel);
  if(bytes.includes(0) || !Buffer.from(text,'utf8').equals(bytes)){limited('Non-UTF8 or binary file omitted: '+name);return null;}
  const lines=text.split('\n'),total=lines.length;
  const start=window.start??1;
  if(!Number.isInteger(start)||start<1)throw new Error('Invalid bounded line start');
  if(start>total){limited('Requested line range outside current file: '+name);return null;}
  const end=window.end??Math.min(total,start+119);
  if(!Number.isInteger(start) || !Number.isInteger(end) || start<1 || end<start || end-start>=240)throw new Error('Invalid bounded line window');
  const last=Math.min(end,total),selected=lines.slice(start-1,last);let content=selected.join('\n'),actualEnd=last;
  while(selected.length && contentBytes+Buffer.byteLength(content,'utf8')>maximum.contentBytes){selected.pop();content=selected.join('\n');actualEnd=start+selected.length-1;}
  const item={path:name,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),start,end:actualEnd,totalLines:total,truncated:start!==1||actualEnd<total,purpose,content};
  if(actualEnd<last)limited('Content budget limited evidence: '+name);
  contentBytes+=Buffer.byteLength(content,'utf8');out.files.push(item);seen.add(name);
  return {item,text};
 }
 function nativeRuleReferences(){
  const agent=safe('AGENTS.md');
  if(!fs.existsSync(agent)||!fs.statSync(agent).isFile())return;
  if(fs.statSync(agent).size>maximum.fileBytes){limited('Oversized native instruction source not inspected.');return;}
  const bytes=fs.readFileSync(agent),body=bytes.toString('utf8');safe('AGENTS.md');
  if(bytes.includes(0)||!Buffer.from(body,'utf8').equals(bytes)){limited('Native instruction source is not UTF-8 text.');return;}
  // Account for the inspected root file without replaying host instructions or
  // pretending its omitted body has been supplied/read by the model.
  out.files.push({path:'AGENTS.md',sha256:crypto.createHash('sha256').update(bytes).digest('hex'),start:1,end:0,totalLines:body.split('\n').length,truncated:true,purpose:'native-rule-reference-discovery',content:''});
  seen.add('AGENTS.md');
  const candidates=[],discovery={source:'AGENTS.md',references:[],candidates,partial:false,
   meaning:'Literal local document references only, not a complete required-policy list or authority interpretation. Root text is omitted; reuse complete trusted host instructions only when actually supplied. Otherwise read needed actual instructions. These documents are not knowledge readiness, binding or completed checks.'};
  out.projectRuleDiscovery=discovery;
  let inspected=0;
  for(const match of body.matchAll(/\[[^\]\r\n]*\]\(([^)\r\n]+)\)|`([^`\r\n]+)`/g)){
   if(++inspected>32){discovery.partial=true;limited('Native instruction reference discovery capped.');break;}
   const raw=(match[1]??match[2]).trim().split('#')[0];if(!/\.md$/i.test(raw))continue;
   try {
    const p=safe(decodeURIComponent(raw)),rel=normalized(p);
    if(rel==='AGENTS.md'||candidates.includes(rel)||!fs.existsSync(p)||!fs.statSync(p).isFile())continue;
    if(candidates.length===12){discovery.partial=true;limited('Native document reference candidates capped.');break;}
    candidates.push(rel);
   }catch{discovery.partial=true;limited('Unusable native document reference omitted.');}
  }
  if(candidates.length>3)discovery.partial=true;
  for(const rel of candidates.slice(0,3)){
   try {const returned=read(rel,{},'native-rule-reference');if(returned){discovery.references.push(rel);if(returned.item.truncated)discovery.partial=true;}else discovery.partial=true;}
   catch{discovery.partial=true;limited('Native document reference became unavailable.');}
  }
 }
 if(options.ruleReferences===true){try{nativeRuleReferences();}catch{limited('Native instruction reference discovery unavailable.');}}
 const reads=options.reads??[];if(!Array.isArray(reads) || reads.length>6)throw new Error('Bounded explicit reads required');
 for(const request of reads){if(!request || typeof request!=='object')throw new Error('Invalid read');read(request.path,request);}
 if(options.navigation && options.entry){
  let current=options.entry;
  for(let depth=0;depth<3;depth++){
   const value=read(current,{},'entry-navigation');if(!value){limited('Navigation cycle or omitted entry evidence.');break;}
   if(value.item.truncated){limited('Entry window incomplete; automatic navigation stopped.');break;}
   const next=[];
   for(const match of value.text.matchAll(/\]\(([^)]+)\)/g)){
    let ref=match[1].split('#')[0];if(!ref || /^(?:[a-z]+:|\/\/)/i.test(ref))continue;
    try{
     ref=decodeURIComponent(ref);const dest=path.resolve(path.dirname(safe(current)),ref);
     if(!dest.startsWith(root+path.sep))throw new Error('Outgoing navigation');
     const rel=normalized(dest);safe(rel);
     if(out.links.length<12)out.links.push({from:current,target:rel,exists:fs.existsSync(dest)});
     if(documentExt.has(path.extname(dest).toLowerCase()))next.push(rel);
    }catch{limited('Outgoing or redirected link not followed.');}
   }
   const unique=[...new Set(next)];
   if(unique.length!==1){if(unique.length>1)limited('Navigation branch requires caller selection.');break;}
   if(seen.has(unique[0])){limited('Navigation cycle stopped.');break;}
   current=unique[0];if(depth===2)limited('Navigation depth limit; remaining links require caller selection.');
  }
 }
 if(options.rootSources){
  const entries=fs.readdirSync(root,{withFileTypes:true});
  if(entries.some(x=>x.isSymbolicLink()))limited('Redirected root entry omitted; no project absence inferred.');
  if(entries.some(x=>isPrivateName(x.name)&&sourceExt.has(path.extname(x.name).toLowerCase())))limited('Private-named source omitted; no project absence inferred.');
  const candidates=entries.filter(x=>x.isFile()&&!x.name.startsWith('.')&&!isPrivateName(x.name)&&sourceExt.has(path.extname(x.name).toLowerCase())).map(x=>x.name).sort();
  if(candidates.length>2)limited('Small-root source capacity exceeded; select explicit source files.');
  else for(const name of candidates)read(name,{},'explicit-small-root-sources');
 }
 const queries=options.queries??[];
 if(!Array.isArray(queries)||queries.length>3)throw new Error('Bounded scoped queries required');
 for(const query of queries){
  if(!query || !Array.isArray(query.terms)||query.terms.length<1||query.terms.length>4||query.terms.some(x=>typeof x!=='string'||!x||x.length>80))throw new Error('Invalid literal query terms');
  const scope=safe(query.scope);if(scope===root)throw new Error('Recursive root scope forbidden; choose a narrow scope');
  if(!fs.existsSync(scope)||!fs.statSync(scope).isDirectory()){limited('Missing query scope: '+query.scope);continue;}
  const queue=[[scope,0]];let enumerated=0;
  while(queue.length && enumerated<maximum.directoryEntries){
   const [dir,depth]=queue.shift();safe(normalized(dir));
   for(const entry of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
    if(++enumerated>maximum.directoryEntries){limited('Query directory capacity reached.');break;}
    if(entry.name.startsWith('.')||isPrivateName(entry.name))continue;
    const p=path.join(dir,entry.name),rel=normalized(p);
    if(entry.isSymbolicLink()){limited('Redirected query entry skipped.');continue;}
    if(entry.isDirectory()){if(depth<maximum.queryDepth)queue.push([p,depth+1]);else limited('Query depth limited.');continue;}
    if(!entry.isFile()||(!sourceExt.has(path.extname(entry.name).toLowerCase())&&!documentExt.has(path.extname(entry.name).toLowerCase())))continue;
    safe(rel);if(fs.statSync(p).size>maximum.fileBytes){limited('Oversized query source omitted: '+rel);continue;}
    const bytes=fs.readFileSync(p),body=bytes.toString('utf8');
    if(bytes.includes(0)||!Buffer.from(body,'utf8').equals(bytes)){limited('Binary query source omitted: '+rel);continue;}
    const terms=query.terms.map(x=>x.toLowerCase()),lines=body.split('\n'),hits=[];
    for(let i=0;i<lines.length&&hits.length<6;i++)if(terms.some(t=>lines[i].toLowerCase().includes(t)))hits.push(i+1);
    if(!hits.length)continue;
    // This is a literal bounded window, not proof the complete relevant flow fits.
    const start=Math.max(1,hits[0]-16),end=Math.min(lines.length,start+119,hits[hits.length-1]+16);
    read(rel,{start,end},'literal-scoped-query',bytes);
   }
  }
  if(queue.length)limited('Query directory capacity reached before the selected scope was exhausted.');
 }
 if(options.referencedSources){
  const candidates=[];
  for(const item of out.files.filter(x=>documentExt.has(path.extname(x.path).toLowerCase())&&!['native-rule-reference','native-rule-reference-discovery'].includes(x.purpose))){
   const refs=[];
   for(const m of item.content.matchAll(/\]\(([^)]+)\)/g))refs.push(m[1].split('#')[0]);
   for(const m of item.content.matchAll(/(?:^|[\s`[(])((?:\.{1,2}\/|[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.(?:js|cjs|mjs|ts|tsx|jsx|py|cs|go|rs|rb|java|kt|c|h|cpp))(?=$|[\s`)\],.;:])/gm))refs.push(m[1]);
   for(const ref of [...new Set(refs)]){
    if(!ref || /^(?:[a-z]+:|\/\/)/i.test(ref) || !sourceExt.has(path.extname(ref).toLowerCase()))continue;
    try{
     const dest=path.resolve(path.dirname(safe(item.path)),decodeURIComponent(ref));
     if(!dest.startsWith(root+path.sep))throw new Error('Outgoing source');
     const rel=normalized(dest);safe(rel);
     if(fs.existsSync(dest)&&fs.statSync(dest).isFile())candidates.push({from:item.path,ref:rel,unresolved:false});
     else candidates.push({from:item.path,ref,unresolved:true});
    }catch{limited('Outgoing or redirected indexed source not read.');}
   }
  }
  // Common documentation lists a qualified source and then its sibling basename.
  // Resolve only a single existing sibling; never search the repository for it.
  for(const c of candidates.filter(x=>x.unresolved)){
   const folders=[...new Set(candidates.filter(x=>!x.unresolved&&x.from===c.from).map(x=>path.dirname(x.ref)))];
   const possible=folders.map(folder=>path.join(folder,c.ref)).filter(rel=>{try{return !c.ref.includes('/')&&fs.existsSync(safe(rel))&&fs.statSync(safe(rel)).isFile();}catch{return false;}});
   if(possible.length===1){c.ref=normalized(safe(possible[0]));c.unresolved=false;}
   else limited('Unresolved indexed source needs caller selection: '+c.ref);
  }
  const selected=[...new Set(candidates.filter(x=>!x.unresolved).map(x=>x.ref))];
  if(selected.length>2)limited('Indexed source capacity requires caller selection.');
  else for(const rel of selected){
   if(out.files.some(x=>x.path===rel&&!x.truncated))continue;
   read(rel,{start:1,end:160},'indexed-source');
  }
 }
 // Metadata can itself be large (e.g. long Unicode names). Never silently pass
 // an over-budget response or truncate a path into a different file identity.
 while(Buffer.byteLength(JSON.stringify(out),'utf8')>maximum.outputBytes){
  const item=[...out.files].reverse().find(x=>x.content);
  if(item){item.content='';item.truncated=true;item.end=item.start-1;limited('Output byte cap omitted content; select a smaller request.');}
  else if(out.links.length){out.links.pop();limited('Output byte cap omitted navigation metadata.');}
  else throw new Error('Evidence metadata exceeds output byte cap');
 }
 return out;
}
module.exports={collect,isPrivateName};
