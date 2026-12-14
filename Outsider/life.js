'use strict';
const pick=a=>a[Math.floor(Math.random()*a.length)],euro=n=>'€'+(n/100).toFixed(2);
const people=[
 ['Jari',49,'Former forklift driver. You fix radios. Marja left for Turku. Mum lives across the railway. You hate asking for help.','#cb7742',1840],
 ['Minna',46,'Former florist. You miss your ex Salla and save every receipt. Dad is dead. You feed the pigeons in his coat.','#ab5355',5200],
 ['Reijo',57,'Ex night guard. Divorced from Tuula. Your parents are gone. Secretly a fine ballroom dancer.','#547d83',320],
 ['Päivi',51,'Former bus driver. You care for your mother. Ex Ari still borrows your car. You collect bad news and records.','#938455',9200]
].map(([name,age,bio,color,cash],id)=>({name,age,bio,color,cash,id,box:false,scroll:0,beers:0,food:4,aid:false,attempt:0,mem:[],bottles:0,trust:[0,0,0,0]}));
const shops=['Jari’s flat','Minna’s flat','Reijo’s flat','Päivi’s flat','Kela','Ale-Säästö','Baari Viimeinen','Employment office','Railway underpass','Flea market','Family visit','Bus stop','Grillikioski','Bottle return'];
const lines={
 bar:['The bar has changed owners. I’m still here.','One small one. I have big plans for the change.','A pint used to cost a pint.','The foam is free. I checked.','Last orders. A very Finnish form of optimism.'],
 job:['They want three years of experience being twenty.','I applied for my old job. I lack the qualifications.','I got a rejection at once. The service has improved.','The vacancy was for a sign saying VACANCY.'],
 kela:['I took a number. For a while I had something.','The queue moved. They took away a chair.','I brought proof I exist. It expired on Tuesday.'],
 reject:['Apparently I earned too little to explain how little I earn.','They want a statement from my bank. It would be a short speech.','The door opens automatically. On the way out.'],
 phone:['A man on TikTok just taught me to retire at thirty.','Marja liked my picture. It was of a potato.','I watched someone clean a kitchen in Dubai. Mine is still dirty.','The phone says I walked six kilometres. Mostly with my thumb.'],
 bottles:['A deposit. Finally I’m in banking.','Someone had a lovely evening. I found twelve pieces of it.','This is the only return I get on anything.'],
 rich:['That car has heated seats. My flat has seats.','I used to drive one of those. From the ship to the car park.','I wonder if they have a separate fridge for the light.'],
 broke:['I put the cabbage back. We weren’t ready.','I went in to check on my pizza. It’s still there.','I can afford the smell.'],
 food:['Salad dressing. The salad is a long-term project.','They reduced the price because it dies today. Fair enough.','I cut it in four. Now I have guests.'],
 home:['I kept the good mug. We only had one.','No niin. The fridge has started humming our song.','I moved the chair. It’s like going abroad.'],
 box:['Corner apartment. Two flaps and a view of the railway.','It said keep dry. I’m doing my best.'],
 family:['Mum slipped me five euros. I’m nearly fifty.','Same curtains. Even the flies look familiar.'],
 grave:['I told him the score. Left out the rest.','I brought the coffee. He’s had time to cool down.'],
 call:['Are you busy? I could be quiet at yours.','Do you remember when Friday was different?','Is your heating on? Just asking romantically.'],
 answer:['Come over. Bring your own chair.','Joo. I was just about to do nothing.','Give me ten minutes. I’ve just sat down.','I know. It’s been that sort of year.']
};
// Enforce nonnegative integer cents for every source of debits.
for(const p of people){
 let balance=p.cash;
 Object.defineProperty(p,'cash',{enumerable:true,get(){return balance},set(v){
  if(!Number.isSafeInteger(v))throw Error('Invalid amount');
  balance=Math.max(0,v)
 }})
}
class Life{
 constructor(){this.turn=0;this.actor=people[0];this.where=6;this.weather='Rain';this.ledger='Rent due in 7 days';this.history=[];this.visitor=people[2];this.event='The jukebox takes coins. Nobody has touched it since June.'}
 get day(){return 1+Math.floor((this.turn+4)/6)}
 get month(){return 1+Math.floor(this.turn/42)}
 get hour(){return [8,11,14,17,20,23][(this.turn+4)%6]}
 remember(p,s){p.mem.push(s);if(p.mem.length>7)p.mem.shift()}
 advance(){
  this.turn++;
  if(this.turn%3===0)this.weather=pick(['Rain','Snow','Rain','Overcast','Mist']);
  if((this.turn+4)%6===0)for(let p of people){
   p.food=Math.max(0,p.food-1);
   if(p!==this.actor){
    if(Math.random()<.54&&!p.aid){p.cash+=37000;p.aid=true;this.remember(p,'Kela paid me this month.')}
    p.cash=Math.max(0,p.cash-650);
   }
  }
  if(this.turn%42===0)for(let p of people){
   let bill=p.box?1200:33800;
   p.aid=false;p.attempt=0;p.copy=p.ticket=false;
   let missed=p.cash<bill;p.cash=Math.max(0,p.cash-bill);
   if(missed)p.box=true;
   let s=missed?'Bankrupt. My address is a cardboard box under the railway.':'Paid '+euro(bill)+' for '+(p.box?'the phone.':'rent, heat and phone.');
   this.remember(p,s);if(p===this.actor)this.ledger=s
  }
  if(this.turn%12===0)this.actor=people[(this.actor.id+1)%4]
 }
 options(){
  let p=this.actor,f=pick(people.filter(x=>x!==p)),a=[];
  function add(k,d,label){a.push({k,d,label})}
  if(!p.aid&&p.attempt<3)add('kela',4,'Apply at Kela for monthly support');
  if(p.box&&p.cash>=28500)add('rent',p.id,'Get a flat for €285');
  if(p.bottles)add('return',13,'Redeem '+p.bottles+' bottles');
  add('find',8,'Collect empty bottles');
  if(!p.cash)return a.filter(m=>p.bottles?m.k==='return':m.k==='find'||m.k==='kela');
  add('beer',6,'Meet '+f.name+' at the bar, beer €4.50');
  add('call',p.box?8:p.id,'Call '+f.name);
  add('visit',f.box?8:f.id,'Visit '+f.name);
  add('phone',11,'Scroll TikTok at the bus stop');
  add('job',7,'Ask about jobs');
  add('family',10,p.id===0||p.id===3?'Visit Mum':'Visit Dad’s grave');
  add('store',5,'Buy cheap groceries');
  add('grill',12,'Get pizza or a burger');
  add('coat',9,'Try on a secondhand coat');
  add('rest',p.box?8:p.id,'Go home');
  let fresh=a.filter(m=>m.k!==p.last);
  for(let m of fresh)m.friend=f;
  return fresh
 }
 fallback(a){
  let p=this.actor,find=k=>a.find(m=>m.k===k);
  return (p.cash<450&&(find('return')||find('find')))||find('rent')||(Math.random()<.37&&find('kela'))||(p.food<2&&find('store'))||(Math.random()<p.scroll*.025&&find('phone'))||(Math.random()<.23&&find('beer'))||pick(a)
 }
 resolve(m){
  if(!this.actor.cash&&!this.options().some(o=>o.k===m.k))throw Error('Broke: income action required');
  let p=this.actor,f=m.friend,k=m.k,old=p.cash,tag='',v=null,msg='',item;
  p.last=k;this.where=m.d;
  switch(k){
   case 'kela':
    p.attempt++;v={name:'Sirpa',id:4,color:'#477d87',bio:'A weary Kela clerk with a broken printer. You follow the decision exactly. Never give real advice.',mem:[]};
    if(Math.random()<.49){p.aid=true;p.cash+=37000;msg='Kela pays €400 less €30 tax. Sirpa stamps the form.';tag='kela'}
    else{msg=pick(['Application rejected. Sirpa asks for last year’s electricity bill.','Security shows you out after a dispute over a missing page.','The printer is on strike. Sirpa closes the office.']);tag='reject'}break;
   case 'rent':p.box=false;p.cash-=28500;msg='A key, a mattress, one month paid in advance.';tag='home';break;
   case 'find':{let n=6+Math.floor(Math.random()*20);p.bottles+=n;msg=n+' bottles found under the railway.';tag='bottles';break}
   case 'return':p.cash+=p.bottles*20;msg=p.bottles+' empties accepted. The machine says kiitos.';p.bottles=0;tag='bottles';break;
   case 'beer':v=f;tag='bar';
    if(p.cash>=450){p.cash-=450;p.beers++;msg='A small lager. '+f.name+' is in the usual seat.'}
    else if(f.cash>=450&&f.trust[p.id]>0){f.cash-=450;p.beers++;msg=f.name+' buys you a beer.';this.remember(f,'I bought '+p.name+' a beer.')}
    else msg='No money for beer. Two glasses of tap water.';break;
   case 'call':case 'visit':v=f;tag='call';msg=k==='call'?'On the phone with '+f.name+'.':'At '+f.name+'’s place. '+(f.box?'Mind the wet cardboard.':'Coffee in mismatched mugs.');break;
   case 'phone':p.scroll=Math.min(24,p.scroll+2);msg='TikTok • '+(15+p.scroll*6)+' minutes gone. '+pick(['A stranger shows off a new sauna.','An ex posts a wedding photo.','A millionaire explains thrift.']);tag='phone';break;
   case 'job':msg=pick(['No openings. The last forklift drives itself.','Interview cancelled. The boss hired his nephew.','A rejection letter. Even the signature is printed.']);tag='job';break;
   case 'family':if(p.id===0||p.id===3){p.cash+=500;msg='Mum slips €5 into your coat.';tag='family'}else{msg='At the cemetery. You clear the leaves off Dad’s name.';tag='grave'}break;
   case 'grill':case 'store':
    item=pick(k==='grill'?[['a burger',280],['a pizza',390]]:[['a cabbage',95],['salad dressing',115],['a frozen pizza',185]]);
    if(p.cash>=item[1]){p.cash-=item[1];p.food=Math.min(9,p.food+2);msg='Bought '+item[0]+'.';tag='food'}
    else{msg='Left '+item[0]+' at the till.';tag='broke'}break;
   case 'coat':msg='Through the flea market window, a couple unloads a new car.';tag='rich';if(p.cash>=650){p.cash-=650;p.color=pick(['#bf6537','#607863','#a75660','#687895']);msg+=' A used coat for €6.50.'}break;
   default:msg=p.box?'Home under the railway. The box is damp.':'Back home. The upstairs neighbour plays accordion.';tag=p.box?'box':'home'
  }
  if(v&&v.id<4){p.trust[v.id]++;v.trust[p.id]++;this.remember(v,p.name+' and I met. '+msg)}
  this.visitor=v;this.event=msg;this.remember(p,msg);this.tag=tag;
  if(old!==p.cash)this.ledger=(old<p.cash?'+':'−')+euro(Math.abs(old-p.cash))+'  ·  '+p.name;
 }
}
if(typeof module!=='undefined')module.exports={Life,people}
