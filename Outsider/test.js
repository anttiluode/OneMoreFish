const assert=require('node:assert/strict'),{Life,people}=require('./life');
let game=new Life(),p=game.actor;
function doIt(k){let m=game.options().find(x=>x.k===k);assert(m);game.resolve(m)}
p.cash=0;doIt('store');assert.equal(p.cash,0);doIt('find');let n=p.bottles;doIt('return');assert.equal(p.cash,20*n);
game.turn=41;game.advance();assert(p.box);p.cash=31000;doIt('rent');assert(!p.box);
let seen=new Set(),boxes=0;
for(let i=0;i<5000;i++){
 let a=game.options();let m=game.fallback(a);assert(a.includes(m));game.resolve(m);seen.add(m.k);game.advance();
 for(let b of people){assert(b.cash>=0&&Number.isFinite(b.cash));assert(b.mem.length<=7);if(b.box)boxes++}
}
console.log('5000 turns',seen.size,'actions',boxes,'turns of homelessness across all residents')
