'use strict';
// Each counter, shelf and workbench occupies real blocked cells.
const venues=['JARI • A14','MINNA • B06','REIJO • C12','PÄIVI • D03','KELA','ALE-SÄÄSTÖ','BAARI VIIMEINEN','TYÖPAIKAT','UNDERPASS','KIRPPIS','MUM / MEMORIAL','BUS 55','GRILLI','PALAUTUS','TORI','LAKE'];
const slots=[0,3,12,15,5,6,9,1,13,10,2,7,8,11,4,14];
const W=80,H=64,cell=(x,y)=>y*W+x,xy=n=>[n%W,Math.floor(n/W)];
const wall=new Uint8Array(W*H),zones=new Int16Array(W*H).fill(-1);
const amenities=[
 ['radio','fridge','letter','sofa'],['flowers','fridge','letter','sofa'],['records','fridge','letter','sofa'],['radio','fridge','letter','sofa'],
 ['ticket','copies','clerk','appeal'],['cabbage','pizza','sale','cashier'],['jukebox','darts','tap','booth'],['vacancy','printer','phone','chair'],
 ['box','bin','bench','bottles'],['coat','records','radio','haggle'],['flowers','chair','coffee','letter'],['timetable','bench','phone','bin'],
 ['burger','pizza','coffee','chair'],['machine','bin','voucher','bench'],['flowers','bench','bottles','coffee'],['bench','bin','bottles','phone']
];
const towns=slots.map((n,d)=>{
 let x=n%4*20+2,y=Math.floor(n/4)*16+1,out=[8,11,14,15].includes(d);
 for(let i=0;i<16;i++)for(let j=0;j<11;j++){
  let h=cell(x+i,y+j);zones[h]=d;
  if(!out&&(i===0||i===15||j===0||j===10&&i!==7&&i!==8))wall[h]=1
 }
 let spots=amenities[d].map((key,i)=>{
  let u=x+[3,12,3,12][i],v=y+[2,2,7,7][i];
  for(let k=-1;k<=1;k++)wall[cell(u+k,v)]=1;
  return {key,x:u,y:v,at:cell(u,v+1)}
 });
 return {x,y,spots,out,center:cell(x+8,y+5)}
});
function pathTo(start,end){
 if(start===end)return [];
 const prev=new Int32Array(W*H).fill(-1),q=[start];prev[start]=start;
 for(let i=0;i<q.length;i++){
  let p=q[i];
  for(let n of [p-1,p+1,p-W,p+W]){
   if(n<0||n>=prev.length||wall[n]||prev[n]!==-1||Math.abs(n%W-p%W)>1)continue;
   prev[n]=p;q.push(n);
   if(n===end){let a=[];while(n!==start){a.push(n);n=prev[n]}return a.reverse()}
  }
 }
 throw Error('No path '+start+' to '+end)
}
function spawn(p,n){p.tile=n;[p.x,p.y]=xy(n);p.dir=0;p.path=[]}
people.forEach((p,i)=>spawn(p,i===0?towns[6].center:i===2?towns[6].center+2:towns[i].center));
function move(p,dt){
 let n=p.path[0];if(n===undefined)return;
 let [x,y]=xy(n),a=x-p.x,b=y-p.y,k=Math.hypot(a,b),step=dt*4.05;
 p.dir=a>0?1:a<0?-1:b<0?2:0;
 if(k<=step){p.tile=p.path.shift();p.x=x;p.y=y}else{p.x+=a*step/k;p.y+=b*step/k}
}
const errand={
 radio:['Repair the radio','Turn the dial'],fridge:['Check the fridge','Make supper'],letter:['Open the post','Read an old postcard'],sofa:['Check the cushions','Sleep for a while'],
 flowers:['Water the flowers','Look for a vase'],records:['Flip through old singles','Try a tango record'],ticket:['Take a queue number','Ask who is last'],copies:['Copy a statement','Unjam the copier'],clerk:['Ask Sirpa for an explanation','Challenge the decision'],appeal:['Write an appeal','Check the deadline'],
 cabbage:['Buy a cabbage','Compare prices'],pizza:['Buy a pizza','Wait for the markdown'],sale:['Check the clearance bin','Read the expiry dates'],cashier:['Ask for a discount','Check the receipt'],
 jukebox:['Put €0.50 in the jukebox','Look in the coin return'],darts:['Throw three darts','Watch the local champion'],tap:['Order a beer for €4.50','Ask for tap water'],booth:['Share the corner booth','Read the names carved in the table'],
 vacancy:['Study the noticeboard','Look for weekend shifts'],printer:['Print a CV','Check the paper tray'],phone:['Scroll TikTok','Check old messages'],chair:['Wait for a name to be called','Sit down'],
 box:['Patch the roof','Build a windbreak'],bin:['Look for empties','Read the discarded paper'],bench:['Take a breather','Check beneath the bench'],bottles:['Pick up empties','Sort the broken glass'],
 coat:['Check the pockets','Try on a winter coat'],haggle:['Offer half price','Ask about a job'],coffee:['Have coffee','Put the kettle on'],timetable:['Check the next bus','Check the last bus'],burger:['Buy a burger','Ask about leftovers'],machine:['Try the bottle machine','Clear a jam'],voucher:['Redeem the deposit','Check for forgotten vouchers']
};
function incident(p,key,n,d){
 let start=p.cash,win=Math.random()<.54,add=(v,s)=>{p.cash+=v;return s},buy=(price,s)=>p.cash>=price?add(-price,s):'Short of cash. Put it back.';
 let result=()=>{
 switch(key){
 case 'radio':return n?'An old weather bulletin predicts a fine 1998.':win?add(150,'Repaired a neighbour’s radio for €1.50.'):'One screw left over. No reception.';
 case 'records':return n?'An old tango. You remember all the wrong steps.':pick(['A signed record. Signed by the previous owner.','Your ex sold the records you bought together.']);
 case 'fridge':if(!n)return 'The fridge holds '+p.food+' portions.';if(!p.food)return 'Only a cold light inside.';p.food--;return 'Cooked a meal. One plate to wash.';
 case 'sofa':case 'coat':return !n&&win?add(80,'Found €0.80 in the lining.'):n?'A spring digs into your back.':'Someone has already checked.';
 case 'letter':return n?'A postcard from before the divorce.':win?'Another envelope addressed to the previous tenant.':p.cash>=120?add(-120,'Paid a €1.20 reminder fee.'):'A final reminder arrives.';
 case 'ticket':p.ticket=true;return 'Queue '+(12+Math.floor(Math.random()*80))+'. Sirpa is on a break.';
 case 'copies':p.copy=true;return 'One legible copy at last. Keep this for the appeal.';
 case 'clerk':return n?'Sirpa says to file an appeal with a copy.':'Sirpa circles the empty box in red.';
 case 'appeal':if(p.aid)return 'Already paid this month.';if(n)return 'The appeal needs a queue ticket and a copy.';
 if(!p.copy||!p.ticket)return 'Missing a ticket or a copy.';p.ticket=p.copy=false;if(win){p.aid=true;return add(37000,'Appeal allowed. €370 after tax.')}return 'Appeal returned without a signature.';
 case 'tap':if(n)return 'Tap water. The lemon belongs to the house.';if(p.cash>=450)p.beers++;return buy(450,'One more lager.');
 case 'darts':return n?'The champion brought his own carpet.':win?'Bullseye. Even the barman saw it.':'A dart hits the price list. No reduction.';
 case 'jukebox':return n?win?add(20,'Twenty cents in the slot.'):'Empty slot.':buy(50,pick(['An accordion solo starts.','The same waltz, twice.','The record skips on the word forever.']));
 case 'booth':return n?'Two initials in a heart. One is yours.':'Someone saved you a seat.';
 case 'phone':if(n)return 'An old text says “nearly home”.';p.scroll=Math.min(24,p.scroll+2);return 'Another '+(15+p.scroll*6)+' minutes on TikTok.';
 case 'bin':case 'bottles':case 'bench':if(n===(key==='bench'?1:0)){let b=Math.floor(Math.random()*7);p.bottles+=b;return b+' intact bottles found.'}return 'A train goes past without stopping.';
 case 'machine':case 'voucher':if(!n&&p.bottles){let sum=p.bottles*20;p.bottles=0;return add(sum,'Empties returned for '+euro(sum)+'.')}return win?'A red light flashes.':'Someone left a receipt for €0.00.';
 case 'cabbage':case 'burger':case 'pizza':{let cost={cabbage:95,burger:280,pizza:185}[key];if(n&&!win)return 'No discounts today.';if(n)cost=Math.ceil(cost/2);if(p.cash>=cost)p.food++;return buy(cost,'Bought '+key+' for '+euro(cost)+'.')}
 case 'haggle':if(n)return 'They need volunteers. Full time.';if(win&&p.cash>=200){p.color=pick(['#b35535','#477d87','#80705f']);return add(-200,'A replacement coat for €2.')}return 'The seller politely raises the price.';
 case 'printer':return win?'The CV prints on the back of a rejection.':'The machine only takes A3.';
 case 'vacancy':return win?'Night shift. Own forklift required.':'The only ad is for office space.';
 case 'sale':case 'cashier':return win?'The red sticker covers a cheaper red sticker.':'The offer expired yesterday.';
 case 'timetable':return n?'The last bus left six minutes ago.':'A replacement service is being considered.';
 case 'box':return win?'The roof holds for now.':'Water finds a different way in.';
 case 'coffee':return n?'The kettle whistles over the conversation.':'The coffee has been here since breakfast.';
 case 'flowers':return win?'One flower opens.':'The vase is an old mustard jar.';
 default:return pick(['The clock has stopped.','Another name is called.'])
 }
 };
 let msg=result();if(start!==p.cash)g.ledger=p.name+'  '+(p.cash>start?'+':'−')+euro(Math.abs(start-p.cash));
 return msg
}
const localTalk={
 tap:['I asked for a small one. He knows my bank balance.','This table has seen more paydays than I have.'],
 darts:['Three darts. Two holes. One apology.','I aimed for the middle. Very Finnish politically.'],
 booth:['Someone has put our initials together again.','I used to sit here with somebody who finished my sentences.'],
 jukebox:['A sad song costs the same as a happy one. Better value.','That was our wedding song. Both minutes of it.'],
 ticket:['I have a number. For a while there I had nothing.'],
 clerk:['Could you underline the part where I was meant to understand?'],
 appeal:['Can I appeal the decision to make me appeal?'],
 copies:['That machine has a permanent position here.'],
 coat:['It fits. I suspect it used to be mine.'],
 records:['The B-side is our whole marriage.'],
 radio:['The forecast says rain. Good to have a second opinion.'],
 fridge:['The light still comes on for me.'],
 letter:['I recognise that handwriting. I used to wait for it.'],
 phone:['Everyone is in Spain. Somebody should tell the tax office.'],
 box:['I asked for a balcony. They cut another hole.'],
 vacancy:['They need somebody flexible. My trousers qualify.'],
 bench:['You sit here long enough and the whole town goes past.'],
 bottles:['I can tell you who had a good night by the bag.'],
 bin:['One person’s recycling is another person’s lunch.']
};
const errands=[
 [9,'records',6,'jukebox','Take the tango single to the bar','The barman plays your record and pays €3.'],
 [6,'booth',9,'haggle','Take the lost scarf to Kirppis','The scarf finds its owner. €2 reward.'],
 [4,'copies',7,'printer','Deliver the forms to the job office','The clerk pays €1.50 for the delivery.'],
 [0,'radio',9,'radio','Bring Jari’s radio to the flea market','A collector pays €4 for the radio.']
];
function sideJob(p,d,key){
 if(p.job!==undefined){
 let j=errands[p.job];
 if(d===j[2]&&key===j[3]){
 let amount=[300,200,150,400][p.job];p.cash+=amount;g.ledger=p.name+' +'+euro(amount);delete p.job;return j[5]
 }
 }else{
 let i=errands.findIndex(j=>j[0]===d&&j[1]===key);
 if(i>=0){p.job=i;return 'Errand • '+errands[i][4]}
 }
 return ''
}
