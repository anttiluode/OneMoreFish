const assert=require('node:assert/strict'),{Life,people}=require('./life');
let game=new Life(),p=game.actor;
function doIt(k){let m=game.options().find(x=>x.k===k);assert(m);game.resolve(m)}
p.cash=-20;assert.equal(p.cash,0);assert.deepEqual(game.options().map(x=>x.k),['kela','find']);
assert.throws(()=>game.resolve({k:'beer'}));p.aid=true;assert.deepEqual(game.options().map(x=>x.k),['find']);assert.equal(p.cash,0);doIt('find');let n=p.bottles;assert.deepEqual(game.options().map(x=>x.k),['return']);doIt('return');assert.equal(p.cash,20*n);
game.turn=41;game.advance();assert(p.box);p.cash=31000;doIt('rent');assert(!p.box);
let seen=new Set(),boxes=0;
for(let i=0;i<5000;i++){
 let a=game.options();let m=game.fallback(a);assert(a.includes(m));game.resolve(m);seen.add(m.k);game.advance();
 for(let b of people){assert(b.cash>=0&&Number.isFinite(b.cash));assert(b.mem.length<=7);if(b.box)boxes++}
}
console.log('5000 turns',seen.size,'actions',boxes,'turns of homelessness across all residents')
const fs=require('node:fs'),vm=require('node:vm');
vm.runInNewContext(fs.readFileSync('life.js','utf8')+'\n'+fs.readFileSync('map.js','utf8')+`
const g=new Life();
for(let h of towns)for(let k of towns)for(let spot of k.spots){
 let at=h.center;
 for(let n of pathTo(at,spot.at)){assert(!wall[n]);assert([1,W].includes(Math.abs(n-at)));at=n}
 assert.equal(at,spot.at)
}
let hero=people[0],balance=hero.cash;
sideJob(hero,9,'records');sideJob(hero,6,'jukebox');
assert.equal(hero.cash,balance+300);
console.log('1024 routes and a two-location errand passed');
`,{assert,console})
