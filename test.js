const {Winter}=require('./world'),assert=require('node:assert/strict');
for(let seed=63;seed<83;seed++){
 const w=new Winter(seed);
 for(let i=0;!w.end&&i<28804;i++){
  w.step(.05);
  assert(w.power>=-1e-8&&w.power<=100);
  for(let b of w.bots){assert(Math.hypot(b.x,b.z)<21);assert(b.bag.length<=4)}
 }
 assert(w.end);assert.equal(w.banked,w.bots.reduce((a,b)=>a+b.score,0));
 console.log(seed,Math.round(w.t),w.live.length,w.banked,w.bots.reduce((a,b)=>a+b.aid,0));
}
const slow=new Winter(65);
slow.ask=()=>{};
for(let i=0;i<3200;i++)slow.step(.05);
assert(slow.banked>0);
const w=new Winter(66),b=w.bots[0];
b.charge=88;b.mode='Thinking';b.plan={opts:['HOME','SEARCH'],action:'SEARCH'};
w.choose(b,'HOME','No niin.');
assert.equal(b.mode,'Returning');
assert.equal(b.say,'No niin.');
w.choose(b,'SEARCH');
assert.equal(b.mode,'Returning');
