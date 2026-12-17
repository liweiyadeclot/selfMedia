const {modes,customers,queue,runs,wallet,moneyRuns,ageOn}=require('./model.js');
const assert=require('node:assert/strict');
assert.equal(ageOn('2000-02-29','2024-02-29'),24);
assert.equal(ageOn('2006-12-13','2026-12-13'),20);
assert.ok(isNaN(ageOn('2027-01-01','2026-12-13')));
for(let i=1;i<=24;i++){
  const a=customers(i,60,2);
  for(const k of [0,1,2]){
    let r=queue(a,3,k,true);
    assert.equal(r.frames.at(-1).done,60);
    assert.equal(r.waits.length,60);
    for(const f of r.frames){
      const ids=[...f.tills.filter(x=>x>=0),...f.lines.flat()];
      assert.equal(new Set(ids).size,ids.length);
    }
  }
  const w=wallet(i);
  for(let t of [0,100,1000,10000,100000]){
    let x=w(t);
    assert.equal(x.sum,10000);assert(x.lo>=0&&x.gini>=0&&x.gini<=1);
  }
}
const w=wallet(7);
console.log(runs(),moneyRuns(),[0,100,1000,10000,100000].map(t=>{let {hi,lo,gini,paid}=w(t);return {t,hi,lo,gini,paid}}));
