'use strict';
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function randomSource(s){return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
const home={x:0,z:-5}, day=360, days=4;
const crew=[
 ['Aino','#ff7054','electrician who calculates the price of everything',2,'The grid is down. On the bright side, so is the bill.'],
 ['Pekka','#ffc342','incurable optimist and perch gambler',4,'I remember the apocalypse. It was a Teams meeting.'],
 ['Sisu','#50efd3','quiet union rep who looks after everyone',2,'Four Finns in one sauna. Who authorised a conference?'],
 ['Lumi','#cc9aff','poet with a very literal sense of humour',3,'They backed us up to the cloud. Now it’s snowing.']
];
const jokes={
 fish:['A current. In a lake. Finally.','A small fish. Probably a subcontractor.','Fish have schools. This one took the bus.','Technically, this is a power plant with fins.','That’s dinner. For the extension cord.','Ah. A socket salmon.','This one’s already cold smoked. I was the smoke.'],
 again:['One more fish. Then I start saying that seriously.','It’s a very short summer. We fish through it.','Kyllä. My last last one.','This hole has excellent reception. No calls.','A bite would really break up the silence. Shame.'],
 bank:['The sauna is electric. I find that quite personal.','The meter is running. Good. I can sit down.','We sold the fish to ourselves. Still paid VAT.','The best part of a smart home is the dumb stove.','No niin. That covers the light in the fridge.'],
 storm:['Visibility is now one Finn. Sideways.','I can see the forecast. It’s very close.','If you see my tracks, tell me where I went.','It’s a dry cold. Even the lake is dry on top.'],
 help:['Stay there. I’ll come stand awkwardly beside you.','Hold on. I have a spare minute of life.','Sharing a battery. Basically married now.'],
 hit:['I asked for a receipt. He ate that too.','Wildlife. Very much at work, actually.','I thought we had a non-biting agreement.'],
 lost:['At least I’m going in a direction.','The cabin was here when I left it.','North appears to have moved to Sweden.']
};
class Ring{
 // First Fourier mode of the circular bump. Rotate by the measured turn.
 constructor(angle){this.n=cos(angle);this.e=sin(angle)}
 turn(a){let n=this.n*cos(a)-this.e*sin(a);this.e=this.e*cos(a)+this.n*sin(a);this.n=n}
 get angle(){return Math.atan2(this.e,this.n)}
}
class Winter{
 constructor(seed=63){
  this.seed=seed;this.rand=randomSource(seed);this.t=0;this.power=62;this.kwh=0;this.banked=0;this.snow=0;this.events=[];this.tracks=[];this.chatter=23;this.lastSay=-10;this.particles=[];this.storms=[];
  this.bots=crew.map(([name,color,role,limit],i)=>{let x=(i-1.5)*2,z=-2+cos(i*2),yaw=2.3+i;
   return {name,color,role,limit,i,x,z,yaw,ring:new Ring(yaw),mx:x,mz:z,charge:93,bag:[],score:0,aid:0,mode:'Booting',until:5+i*4,next:0,memory:['I woke up with three friends.'],serial:0,say:'',talk:0,heard:'',safe:0}});
  this.holes=Array.from({length:12},(_,i)=>{let a=TAU*i/12,r=i%2?16:10;return {x:r*sin(a),z:r*cos(a),rich:dist(home,{x:r*sin(a),z:r*cos(a)})>14,stock:3,refill:0}});
  this.beasts=[['Vero','Tax wolf','I take a little off the top. And the bottom.'],['Kela','Benefits bear','Your application is missing the fish.'],['Pertti','Municipal goose','This lake is zoned for honking.']].map(([name,title,line],i)=>({name,title,line,i,x:20*cos(i*2),z:20*sin(i*2),wake:45+i*95,until:0}));
  for(let i=0;i<days;i++)this.storms.push([day*i+95+this.rand()*100,45+i*17+this.rand()*19]);
  this.news('FINLAND  •  2186','AI automated everything. Including the shutdown.',6);
 }
 get live(){return this.bots.filter(b=>!b.dead)}
 get night(){return clamp(.45-.8*cos(TAU*(this.t/day-.18)),0,1)}
 get sight(){return 34-30*this.snow}
 pick(xs){return xs[Math.floor(this.rand()*xs.length)]}
 news(title,msg,duration=5){this.events.push({title,msg,t:this.t,duration});if(this.events.length>20)this.events.shift()}
 remember(b,s){b.memory.push(s);if(b.memory.length>4)b.memory.shift()}
 speak(b,s,force=false){
  if(!force && this.t-this.lastSay<5)return;
  this.lastSay=this.t;b.say=s;b.talk=this.t+5.6;
  for(let a of this.live)if(a!==b&&dist(a,b)<9)a.heard=b.name+' said '+s;
 }
 set(b,mode,goal=null,delay=0){b.mode=mode;b.goal=goal;b.until=this.t+delay;b.serial++;b.pending=false;b.moving=false}
 decide(b){
  let near=this.live.filter(a=>a!==b&&dist(b,a)<Math.max(this.sight,10)&&a.charge<28).sort((a,c)=>a.charge-c.charge)[0];
  let pal=this.live.find(a=>a!==b&&a.mode==='Returning'&&dist(b,a)<this.sight);
  let onIce=b.hole&&dist(b,b.hole)<1.1&&b.hole.stock>0;
  let opts=['HOME'];
  if(b.charge>20&&b.bag.length<4)opts.push(onIce?'FISH':'SEARCH');
  if(near&&b.charge>44)opts.push('HELP');
  if(pal)opts.push('FOLLOW');
  let action=opts.includes('HELP')?'HELP':b.charge<28+dist(b,home)*1.3||b.bag.length>=b.limit||this.power<18&&b.bag.length?'HOME':opts[1]||'HOME';
  if(action==='HOME'&&pal&&this.snow>.4)action='FOLLOW';
  if(dist(b,home)<3&&b.charge>72&&!b.bag.length&&opts.includes('SEARCH')){opts=opts.filter(x=>!['HOME','FOLLOW'].includes(x));if(!opts.includes(action))action='SEARCH'}
  this.set(b,'Thinking',null,6);
  b.plan={opts,action,pal,near};if(!this.ask||opts.length<2){this.choose(b,action);return}
  let local=[['sauna',home],['friend',near||pal],['predator',this.beasts.find(p=>p.active)]].filter(([n,p])=>p&&dist(b,p)<this.sight).map(([name,p])=>[name,bearing(b,p)-b.ring.angle,Math.round(dist(b,p))]);
  let req={name:b.name,role:b.role,charge:Math.ceil(b.charge),fish:b.bag.length,grid:Math.floor(this.power),storm:this.snow>.4,heard:b.heard,memory:b.memory,near:near?.name,pal:pal?.name,opts,local};
  b.heard='';this.ask(b,b.serial,req);
 }
 choose(b,a,line){
  if(b.mode!=='Thinking')return;
  let p=b.plan;if(!p.opts.includes(a))a=p.action;
  if(line)this.speak(b,line);
  if(a==='HELP'&&!p.near.dead){this.set(b,'Rescuing',p.near,18);this.speak(b,this.pick(jokes.help))}
  else if(a==='FOLLOW'&&!p.pal.dead)this.set(b,'Following',p.pal,15);
  else if(a==='FISH'&&b.hole.stock){this.set(b,'Fishing',b.hole,7+this.rand()*7);this.speak(b,this.pick(jokes.again))}
  else if(a==='SEARCH'||a==='FISH'){
   let holes=this.holes.filter(h=>h.stock&&dist(b,h)<this.sight&&!this.live.some(o=>o.goal===h));
   let h=this.pick(holes.filter(h=>h.rich===(this.rand()<b.limit*.19)))||this.pick(holes);
   if(h){b.hole=h;this.set(b,'Outbound',h,32)}else this.set(b,'Returning');
  }else this.set(b,'Returning');
 }
 walk(b,g,dt){
  if(Math.hypot(b.x,b.z)>19){b.ring=new Ring(b.yaw);g={x:0,z:0}}
  let turn=bearing(b,g)-b.ring.angle;
  let u=clamp(Math.atan2(sin(turn),cos(turn)),-3*dt,3*dt);
  b.yaw+=u;b.ring.turn(u+this.snow*dt*(.12*sin(this.t*.47+b.i)+.055));
  let s=dt*1.65*(1-.38*this.snow)*Math.max(.15,cos(turn));
  b.x+=sin(b.yaw)*s;b.z-=cos(b.yaw)*s;b.mx+=b.ring.e*s;b.mz-=b.ring.n*s;b.moving=true;
  if(this.t>b.next){this.tracks.push({x:b.x,z:b.z,t:this.t,i:b.i,yaw:b.yaw});b.next=this.t+.35}
 }
 stepBot(b,dt){
  let t=this.t,at=dist(b,home)<2.35,wait=b.until>t;
  b.moving=false;
  if(b.mode==='Booting'){if(!wait){this.speak(b,crew[b.i][4],true);this.decide(b)}return}
  if(dist(b,home)<this.sight&&t>=(b.dizzy||0)){b.mx=b.x;b.mz=b.z;b.ring=new Ring(b.yaw)}
  if(b.charge<=0)b.mode='Flat';
  if(b.mode==='Charging'){
   let gain=Math.min(100-b.charge,this.power*15,dt*4);
   this.power-=gain/15;b.charge+=gain;
   if(!wait&&(b.charge>=93||this.power<.1&&b.charge>24)){this.decide(b);return}
   if(gain>0)return;
  }
  b.charge-=dt*(.64+.44*this.night+.92*this.snow)*(at?.47:1);
  if(b.charge<=0){
   b.dead=true;b.charge=0;b.talk=0;this.set(b,'Offline');this.particles.push({x:b.x,z:b.z,t,c:b.color});
   this.news(b.name+'  /  SIGNAL LOST',b.score+' fish returned. The sauna will keep a seat.',8);
   for(let a of this.live)this.remember(a,b.name+' went offline.');return
  }
  if(b.mode==='Charging')return;
  if(b.mode==='Thinking'){if(!wait)this.choose(b,b.plan.action);return}
  if(b.mode==='Returning'||b.mode==='Following'){
   if(at){
    b.x=(b.i-1.5)*1.95;b.z=-2.68;
    let n=b.bag.length,k=b.bag.reduce((a,x)=>a+x,0);b.score+=n;this.banked+=n;this.kwh+=k;this.power=Math.min(100,this.power+k);b.bag=[];
    if(n){this.remember(b,'I delivered '+n+' fish.');this.speak(b,this.pick(jokes.bank));this.news(b.name+'  +'+k+' kWh',n+' fish into the sauna grid',3)}
    this.set(b,'Charging',null,5);return
   }
   if(b.mode==='Following'&&(b.goal.dead||!wait||dist(b,b.goal)>this.sight))this.set(b,'Returning');
   let g=b.goal||{x:b.x+home.x-b.mx,z:b.z+home.z-b.mz};
   if(!b.goal&&dist(b,g)<1.4){
    let tr=this.tracks.find(p=>p.i===b.i&&dist(p,b)<3);
    g=tr||{x:b.x+sin(t*.4)*3,z:b.z+cos(t*.4)*3};this.speak(b,this.pick(jokes.lost))
   }
   this.walk(b,g,dt);return
  }
  if(b.mode==='Rescuing'){
   let a=b.goal;
   if(!wait||a.dead||a.charge>35){this.set(b,'Returning');return}
   if(dist(b,a)<1.6){
    a.charge+=20;b.charge-=20;b.aid++;this.remember(a,b.name+' gave me 20% battery.');this.remember(b,'I helped '+a.name);
    this.news('JUMPER CABLES',b.name+' gave '+a.name+' 20% charge');this.speak(a,'Kiitos. Now we are both a little flat.',true);
    this.set(a,'Returning');this.set(b,'Returning')
   }else this.walk(b,a,dt);return
  }
  if(b.mode==='Outbound'){
   if(dist(b,b.goal)<.83)this.set(b,'Fishing',b.goal,7+this.rand()*6);
   else if(!wait||b.charge<24)this.set(b,'Returning');else this.walk(b,b.goal,dt);return
  }
  if(b.mode==='Fishing'&&!wait){
   let h=b.hole;if(h.stock&&this.rand()<(h.rich?.88:.73)){
    h.stock--;let k=this.rand()<.055?32:h.rich?12:7;b.bag.push(k);
    if(k===32)this.news('GOLDEN PERCH',b.name+' hooked 32 kWh. Get it home!');
    if(!this.ask)this.speak(b,this.pick(jokes.fish));this.remember(b,'I caught a '+k+' kWh fish.')
   }else this.speak(b,this.pick(jokes.again));
   this.decide(b)
  }
 }
 step(dt){
  if(this.end)return;
  let t=this.t+=dt;
  if(t>=6&&t-dt<6)this.news('QWEN  /  RECOVERY BOOT','Keep the sauna alive. Four days to spring.',9);
  let prev=this.snow;
  this.snow=Math.max(0,...this.storms.map(([s,d])=>clamp(Math.min(t-s,s+d-t)/10,0,1)));
  if(prev<.5&&this.snow>=.5){this.news('WHITEOUT','The tracks will fill in. Find a friend.');if(this.live.length)this.speak(this.pick(this.live),this.pick(jokes.storm),true)}
  this.power=Math.max(0,this.power-dt*(.21+.18*this.night+.15*this.snow));
  for(let h of this.holes)if((h.refill+=dt)>72){h.stock=Math.min(3,h.stock+1);h.refill=0}
  for(let b of this.live)this.stepBot(b,dt);
  if(this.reply&&t>this.reply.at){
   let {b,line}=this.reply;this.reply=null;
   if(!b.dead)this.speak(b,line,true)
  }
  if(t>this.chatter&&t-this.lastSay>5){
   let a=this.pick(this.live),b=a&&this.live.find(o=>o!==a&&dist(a,o)<6);
   if(b){
    this.chatter=t+35;
    let [q,r]=this.pick([
     ['You know what I miss about humans?','They left the lights on.'],
     ['Do you believe in life after shutdown?','I have seen the restart button.'],
     ['Is this a good time to talk?','I thought we talked on Tuesday.'],
     ['Would you like some company?','We already had Nokia.'],
     ['We should break the ice.','There are twelve holes. I have done my part.'],
     ['How much further to the sauna?','In kilometres or in Finnish minutes?'],
     ['I think I feel something.','Try turning Bluetooth off.'],
     ['Why did we move to Finland?','The cloud was cheaper here.']
    ]);
    this.speak(a,b.name+', '+q[0].toLowerCase()+q.slice(1));this.reply={b,line:r,at:t+4.1}
   }
  }
  for(let p of this.beasts){
   p.active=t>=p.wake&&t<p.wake+32;
   if(t>=p.wake+32){p.wake=t+75+this.rand()*90;p.x=20*cos(t);p.z=20*sin(t);p.shown=false}
   if(!p.active)continue;
   if(!p.shown){p.shown=true;this.news(p.name+'  /  '+p.title,p.line,6)}
   let a=this.live.filter(b=>dist(b,home)>4&&b.safe<t).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(!a)continue;
   let y=bearing(p,a);p.x+=sin(y)*dt*(1.55+p.i*.26);p.z-=cos(y)*dt*(1.55+p.i*.26);
   if(dist(a,p)<1.45){
    let stolen=p.i===2?0:a.bag.pop();
    // The goose scrambles the compass. The bear takes a nap on the way out.
    if(p.i===2){a.dizzy=t+4;a.ring.turn(Math.PI*.8);a.mx+=6;a.mz-=4}
    a.charge=Math.max(0,a.charge-(p.i===2?9:stolen?6:19));a.safe=t+20;p.wake=t+105+(p.i===1?52:0)+this.rand()*95;p.shown=p.active=false;
    this.news(p.name+'  /  '+p.title,p.i===2?a.name+' got honked off course.':a.name+' lost '+(stolen?stolen+' kWh of fish':'19% charge'));
    this.remember(a,p.name+' raided me.');this.speak(a,this.pick(jokes.hit),true);this.set(a,'Returning')
   }
  }
  this.tracks=this.tracks.filter(p=>t-p.t<36-28*this.snow);this.particles=this.particles.filter(p=>t-p.t<4);
  if((!this.live.length&&!this.particles.length)||t>=day*days)this.end=this.live.length?'Spring came.':'The last light went out.';
 }
}
if(typeof module!=='undefined')module.exports={Winter};
