import test from 'node:test';
import assert from 'node:assert/strict';
import {generateFeed,score,validateWeights,DEFAULT_WEIGHTS,decay} from '../src/algorithms/ranking.reference.mjs';
const now=Date.now();
const reel=(id,category,extra={})=>({id,creatorId:id,category,kind:'VIDEO',
  status:'PUBLISHED',assetStatus:'READY',canView:true,trending:.5,discovery:.5,
  publishedAt:now,...extra});
const signal=category=>({terms:[category],timestamp:now,strength:1});
const a={likes:[signal('construction')],search:[signal('construction')]};
const b={likes:[signal('food')],search:[signal('food')]};
const c=reel('c','construction'),f=reel('f','food');
test('distinct preferences reverse ranking',()=>{
  assert.ok(score(c,a,{},now)>score(f,a,{},now));
  assert.ok(score(f,b,{},now)>score(c,b,{},now));
});
test('recent signal outweighs stale signal',()=>{
  assert.equal(decay(now-7*86400000,now),.5);
  const p={likes:[signal('construction'),{...signal('food'),timestamp:now-30*86400000}]};
  assert.ok(score(c,p,{},now)>score(f,p,{},now));
});
test('visibility, block, hide, report and seen gates',()=>{
  const list=[c,f,reel('hidden','food'),reel('removed','food',{status:'DELETED'}),
    reel('private','food',{canView:false}),reel('processing','food',{assetStatus:'PROCESSING'}),
    reel('reported','food'),reel('seen','food')];
  const p={...a,blockedCreators:new Set(['f']),hiddenIds:new Set(['hidden']),
    reportedIds:new Set(['reported']),seenIds:new Set(['seen'])};
  assert.deepEqual(generateFeed(list,p).map(r=>r.id),['c']);
});
test('following feed contains only followed creators',()=>{
  assert.deepEqual(generateFeed([c,f],{followedCreators:new Set(['f'])},{},10,'following').map(r=>r.id),['f']);
});
test('70/20/10 mix, no duplicate, and ineligible content never fills slots',()=>{
  const candidates=Array.from({length:18},(_,i)=>reel(String(i),i%2?'food':'construction'));
  const feed=generateFeed(candidates,a);
  assert.equal(feed.length,10);
  assert.equal(new Set(feed.map(r=>r.id)).size,10);
  assert.equal(feed.filter(r=>r.reason==='personalized').length,7);
  assert.equal(feed.filter(r=>r.reason==='trending').length,2);
  assert.equal(feed.filter(r=>r.reason==='discovery').length,1);
});
test('invalid settings rejected and skip lowers score',()=>{
  assert.throws(()=>validateWeights({...DEFAULT_WEIGHTS,likes:1},DEFAULT_WEIGHTS));
  assert.ok(score(c,{...a,skips:[signal('construction')]},{},now)<score(c,a,{},now));
});
test('disabled personalized algorithm and cold start do not use personalized slots',()=>{
  const list=Array.from({length:12},(_,i)=>reel(String(i),'food'));
  assert.ok(generateFeed(list,a,{enabled:false}).every(r=>r.reason!=='personalized'));
  assert.ok(generateFeed(list,{}).every(r=>r.reason!=='personalized'));
});
