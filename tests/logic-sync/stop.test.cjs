'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {tmpdir} = require('node:os');
const hash = x => require('node:crypto').createHash('sha256').update(x).digest('hex');
const api = require('../../plugins/logic-sync/scripts/logic_sync.cjs');

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'ls-'));
  t.after(() => fs.rmSync(dir, {recursive:true,force:true}));
  const cwd = path.join(dir,'work'), data = path.join(dir,'private');
  fs.mkdirSync(cwd);
  fs.mkdirSync(data);
  const hook = (hook_event_name,extra={}) => api.hook({
    cwd, session_id:'session', turn_id:'turn', hook_event_name, ...extra
  },data);
  const task = JSON.parse(hook('UserPromptSubmit').hookSpecificOutput.additionalContext.match(/"ls3:[^"]+"/)[0]);
  const write = (name,bytes) => fs.writeFileSync(path.join(cwd,name),bytes);
  const pending = () => api.record(task,'PENDING',['note'],['source'],[],[],false);
  const assessment = {applicability:'project',knowledge:'ready',technical:'limited',disposition:'UPDATED'};
  const finish = (options={}) => api.finishMaintenance(task,{
    status:'UPDATED',knowledge:'ready',technical:'limited',targets:['note','second'],
    requiredCheck:true,checks:['result'],...options
  },cwd);
  const stop = extra => hook('Stop',extra);
  const key = hash(fs.realpathSync.native(cwd)+'\0session\0turn');
  const receipt = path.join(data,'receipts',key+'.json');
  const read = () => JSON.parse(fs.readFileSync(receipt,'utf8'));
  const save = value => fs.writeFileSync(receipt,JSON.stringify(value));
  const changed = pattern => {
    const out = stop();
    assert.deepEqual(Object.keys(out),['systemMessage']);
    assert.match(out.systemMessage,/^【Logic Sync · 收尾核验】.*未自动重试/);
    assert.match(out.systemMessage,pattern);
    assert.doesNotMatch(out.systemMessage,/PRIVATE|[a-f0-9]{64}|Error:|stack/);
  };
  write('source','one'); write('note','before'); write('result','{"Status":"OK"}');
  const complete = () => {
    pending(); write('note','after'); write('second','other');
    assert.equal(finish().status,'completed');
  };
  return {cwd,data,key,task,assessment,stop,write,pending,finish,complete,read,save,changed,receipt};
}

test('final snapshots: fail fast, preserve partial work and revalidate in the same task',t=>{
  const f=fixture(t);
  f.pending(); f.write('source','two'); f.write('second','other');
  const partial=f.finish();
  assert.equal(partial.stage,'record');
  assert.deepEqual(partial.completedStages,[]);
  assert.equal(f.read().status,'PENDING');
  f.complete();
  const before=f.read();
  assert.equal(f.finish().status,'existing');
  f.write('unregistered','new');
  assert.deepEqual(f.stop(),{});
  assert.deepEqual(f.read(),before);
  f.write('result','{"Status":"OK","scope":2}');
  f.changed(/检查文件.*变化/);
  f.write('source','three');
  f.changed(/来源文件.*变化/);
  assert.equal(f.finish().stage,'existing-partial');
  assert.throws(()=>api.assess(f.task,f.assessment),/Stale evidence/);
  assert.deepEqual(f.read(),before);
  f.pending();
  assert.equal(f.finish().status,'completed');
  assert.equal(f.read().assessment.technical,'limited');
  assert.deepEqual(f.stop(),{});
  f.write('second','changed'); f.changed(/维护目标.*变化/);
  f.write('note','changed'); f.changed(/已读取的知识.*变化/);
});

test('invalid completed maps cannot certify UPDATED; absent is different from an empty map',t=>{
  const f=fixture(t); f.complete();
  const valid=f.read();
  for(const field of ['reads','sources','targets','checks']){
    const copy={...valid};
    delete copy[field]; f.save(copy);
    f.changed(/收据/);
    assert.throws(()=>api.assess(f.task,f.assessment));
    assert.equal(f.finish().status,'partial');
  }
  for(const patch of [{sources:{}},{targets:{}},{reads:{}},{checks:[]},{checks:null},
                       {checks:{PRIVATE:'bad'}},{turn:'PRIVATE'}]){
    f.save({...valid,...patch}); f.changed(/收据/);
  }
  fs.writeFileSync(f.receipt,'{PRIVATE'); f.changed(/收据/);
  f.save({...valid,targets:{...valid.targets,note:hash('different')}});
  f.changed(/维护目标.*变化/);
  const legacy={...valid,schema:1}; delete legacy.checks;
  f.save(legacy); assert.deepEqual(f.stop(),{});
  api.assess(f.task,f.assessment);
  assert.deepEqual(f.stop(),{});
});

test('first build, assessment-only and optional checks remain valid',t=>{
  const f=fixture(t);
  api.assess(f.task,{...f.assessment,disposition:'NO_DELTA'});
  assert.deepEqual(f.stop(),{});
  api.record(f.task,'PENDING',[],['source'],[],[],false,{initialBuild:true});
  f.write('second','new');
  assert.equal(f.finish({checks:[]}).status,'partial');
  f.write('result','{"Status":"FAIL"}');
  assert.equal(f.finish().status,'partial');
  assert.equal(f.finish({requiredCheck:false,checks:[]}).status,'completed');
  assert.deepEqual(f.stop(),{});
});

test('missing or outside workspace evidence never discloses details or reports a mismatch',t=>{
  const f=fixture(t); f.complete();
  const valid=f.read();
  fs.unlinkSync(path.join(f.cwd,'source'));
  f.changed(/来源文件.*无法读取/);
  const outside=path.join(f.data,'PRIVATE');
  fs.writeFileSync(outside,'one');
  f.save({...valid,sources:{[path.relative(f.cwd,outside)]:hash('one')}});
  f.changed(/来源文件.*无法读取/);
});

test('Stop respects recursion, other turns, user choices and persistence failure ordering',t=>{
  const f=fixture(t); f.complete();
  f.write('source','two');
  assert.deepEqual(f.stop({stop_hook_active:true}),{});
  assert.deepEqual(f.stop({turn_id:'other'}),{});
  api.assess(f.task,{applicability:'project',suppressed:true});
  f.changed(/来源文件/);
  fs.mkdirSync(path.join(f.data,'dedup'),{recursive:true});
  fs.writeFileSync(path.join(f.data,'dedup',hash('failed-write\0'+f.key)+'.json'),'{}');
  f.changed(/收据保存失败/);
  for(const applicability of ['skip','nonproject']){
    api.assess(f.task,{applicability});
    assert.deepEqual(f.stop(),{});
  }
});

test('only a verified unreported issue can request the existing read-only supplement',t=>{
  const f=fixture(t);
  f.write('result','{"Status":"FAIL"}');
  api.record(f.task,'PENDING',['note'],['source'],[],['result'],false);
  f.changed(/当前检查未通过/);
  const last_assistant_message='answer';
  for(const [state,suppressed,block] of [['reported',false,false],['unreported',true,false],['unreported',false,true]]){
    api.assess(f.task,{...f.assessment,disposition:'DEFER',suppressed,stopEvidence:{
      version:1,state,answerSha256:hash(last_assistant_message),issue:{check:'result',anchors:['source']}
    }});
    const out=f.stop({last_assistant_message});
    if(block) assert.equal(out.decision,'block');
    else assert.deepEqual(out,{});
    assert.deepEqual(f.stop({last_assistant_message,stop_hook_active:true}),{});
  }
});

test('a pure thanks can skip intake; reuse covers instructions only',t=>{
  const {cwd,data,task,write}=fixture(t);
  const submit=prompt=>api.hook({cwd,session_id:'session',turn_id:'turn',hook_event_name:'UserPromptSubmit',prompt},data);
  assert.deepEqual(submit('谢谢你！'),{});
  for(const prompt of ['好的','谢谢你，继续核查']) assert.ok(submit(prompt).hookSpecificOutput);
  const first=api.consult(task,'logic-sync',{instructionsOnly:true},cwd);
  assert.ok(first.role.entryContent && first.role.content);
  const request={knownRoleVersion:first.role.versionHash,reads:[{path:'source'}]};
  write('source','current fixture');
  const next=api.consult(task,'logic-sync',request,cwd);
  assert.equal(next.role.reused,true);
  assert.ok(!('entryContent' in next.role) && !('content' in next.role));
  assert.match(JSON.stringify(next.evidence),/current fixture/);
});
