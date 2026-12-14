function update(){
 let p=g.actor;
 $('#info').innerHTML='<b>'+p.name+' &nbsp; <i>'+euro(p.cash)+'</i></b><small>'+(p.box?'CARDBOARD BOX':'FLAT '+(p.id+1))+' &nbsp; / &nbsp; FEED '+p.scroll+' &nbsp; / &nbsp; '+p.bottles+' empties &nbsp; / &nbsp; '+p.beers+' beers</small><small>'+g.ledger+'</small>';
 $('#clock').innerHTML='Day '+g.day+' &nbsp; '+String(g.hour).padStart(2,'0')+':00<small>'+g.weather+' &nbsp; / &nbsp; '+(walk?'Walking':g.where===10&&[1,2].includes(p.id)?'Cemetery':venues[g.where])+'</small>';
 $('#scene').textContent=g.event;$('footer').textContent='M map · V voice · A '+(audio?['Waltz','Bar','Lament'][mood()]:'music')+' · H clean · T transcript · Space pause';
 $('#status').textContent=(paused?'PAUSED':mode)+'  /  '+count+' Qwen lines  ·  '+chooses+' choices  '+pending;
}
let last=performance.now();
function frame(ms){
 if(!paused){let dt=Math.min(.1,(ms-last)/1000);t+=dt;for(let p of people)move(p,dt)}
 last=ms;draw();update();requestAnimationFrame(frame)
}
function sleep(seconds){let end=t+seconds;return new Promise(ok=>{let id=setInterval(()=>{if(!paused&&t>=end){clearInterval(id);ok()}},60)})}
function log(s){g.history.push(s);if(g.history.length>120)g.history.shift();if(showLog)$('#log').textContent=g.history.slice().reverse().join('\n\n')}
async function status(){
 if(location.protocol==='file:')return;
 try{let r=await (await fetch('/status',{signal:AbortSignal.timeout(2500)})).json();online=r.ready;mode=r.mode}
 catch{online=false;mode='WRITTEN CAST'}
}
async function request(p,extra){
 if(!online)return {};
 pending='  •  '+p.name+' thinking';
 try{
 let state=p.id===4?'Working the Kela desk':euro(p.cash)+', '+p.bottles+' bottles, '+(p.box?'sleeping in a box':'rented flat')+', food '+p.food+'/9, phone habit '+p.scroll+'/24. '+(p.aid?'Received support.':'No support yet.');
 if(p.job!==undefined)state+=' Errand: '+errands[p.job][4];
 let r=await fetch('/think',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:p.name,bio:p.bio,state,memory:p.mem.slice(-3).join(' '),scene:venues[g.where]+', '+g.weather+', '+g.hour+':00. '+g.event,...extra}),signal:AbortSignal.timeout(60000)});
 if(!r.ok)throw Error('HTTP '+r.status);return await r.json()
 }catch(e){log('Fallback • '+e.message);return {}}
 finally{pending=''}
}
async function say(p,line,source){
 await sleep(0);if(source==='Qwen')count++;talker=p;hold=t+Math.max(3,line.length*.052);
 $('#speaker').textContent=p.name+'    /    '+source;$('#caption span').textContent='“'+line+'”';
 log('Day '+g.day+' · '+p.name+' ['+source+']  '+line);
 if(voice&&window.speechSynthesis){
 let a=new SpeechSynthesisUtterance(line);a.lang='en-GB';a.pitch=[.86,1.13,.68,1.01,1.21][p.id];speechSynthesis.cancel();speechSynthesis.speak(a)
 }
 await sleep(Math.max(3.35,line.length*.056));talker=null
}
async function choose(p,options,defaultItem){
 let a=options.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 let r=a.length===1?{}:await request(p,{options:a.map(m=>m.label)});
 await sleep(0);
 let choice=a.length===1?a[0]:a[r.index]||defaultItem;
 if(a[r.index])chooses++;
 routeSource=a[r.index]?'Qwen':'Local';
 log(routeSource+' • '+p.name+' chose '+choice.label);
 return choice
}
async function travel(p,n){
 goal=n;p.path=pathTo(p.tile,n);walk=1;
 while(p.path.length)await sleep(.08);
 goal=null;walk=0
}
const recent=[];
function normalize(line){return (line||'').toLowerCase().replace(/[^a-z0-9äö]+/g,' ').trim()}
function echo(line,event){
 let a=normalize(line);if(!a)return true;
 return recent.concat(normalize(event)).some(b=>{
 if(a===b||a.length>16&&b.includes(a))return true;
 let x=new Set(a.split(' ')),y=new Set(b.split(' '));
 return x.size>=5&&[...x].filter(k=>y.has(k)).length/Math.max(x.size,y.size)>.76
 })
}
async function chat(p,v,reason,turns){
 let showing=Promise.resolve(),previous='';
 for(let i=0;i<turns;i++){
 let who=i%2?v:p,other=who===p?v:p;
 let result=await request(who,{last:previous,to:other?.name||'yourself'});
 await showing;
 if(echo(result.line,reason))result.line='';
 let line=result.line||(i===0&&localTalk[g.tag]?pick(localTalk[g.tag]):i===0&&lines[g.tag]?pick(lines[g.tag]):who.id===4?'Please take a number. Even if you already have one.':pick(lines.answer));
 if(echo(line,reason))line=pick(lines.answer.filter(s=>!echo(s,reason)))||'No niin.';
 recent.push(normalize(line));if(recent.length>10)recent.shift();
 showing=say(who,line,result.line?'Qwen':online?'Written fallback':'Written');

 previous=who.name+': '+line
 }
 await showing;
 if(v&&v.id<4)g.remember(v,reason);
 $('#speaker').textContent='';$('#caption span').textContent=''
}
async function explore(p,d,v){
 let h=towns[d],remaining=h.spots.slice(),round=0;
 while(remaining.length&&p.cash>0){
 let a=[];
 for(let s of remaining){
 let [x,y]=xy(s.at);
 let way=(x-p.x)+' east, '+(y-p.y)+' south';
 for(let i of [0,1])a.push({s,i,label:errand[s.key][i]+' at '+s.key+' ('+way+')'})
 }
 if(round>=2)a.push({label:'Leave this place now',exit:true});
 let delivery=p.job===undefined?null:errands[p.job];
 let task=delivery&&delivery[2]===d?a.find(x=>x.s?.key===delivery[3]):null;
 if(task)task.label+=' • '+delivery[4];
 let m=await choose(p,a,task||(round>=2&&Math.random()<.42?a.at(-1):pick(a)));
 if(m.exit)break;
 remaining=remaining.filter(s=>s!==m.s);round++;
 g.event=routeSource+' • '+p.name+' → '+errand[m.s.key][m.i];
 if(v&&v.id<4){v.path=pathTo(v.tile,m.s.at+(m.s.x<h.x+8?2:-2))}
 await travel(p,m.s.at);p.dir=2;
 await sleep(1.1);
 g.event=incident(p,m.s.key,m.i,d);g.tag=m.s.key;
 let job=p.cash?sideJob(p,d,m.s.key):'';if(job)g.event+=' '+job;g.remember(p,g.event);log(p.name+' · '+g.event);
 if(!p.cash)break;
 await chat(p,v,g.event,v?2:1);await sleep(.5)
 }
}
async function recover(p){
 guest=null;
 let denied=false;
 while(!p.cash){
 let options=g.options();
 let m=options.find(x=>x.k==='return')||(!denied&&options.find(x=>x.k==='kela'))||options.find(x=>x.k==='find');
 g.event=p.name+' • €0.00 → '+m.label;
 log(g.event);await travel(p,towns[m.d].spots[m.k==='kela'?2:m.k==='find'?3:0].at);
 g.resolve(m);denied=true;log(g.event);await sleep(2);
 }
}
async function episode(){
 await status();setInterval(status,4500);
 while(!online&&/LOADING|IMPORT|CHECKING|DOWNLOADING/.test(mode)){
 g.event='Waiting for the local model • D starts the written cast';
 if(skip)break;await sleep(.3)
 }
 g.tag='bar';guest=g.visitor;g.event='Friday evening. Reijo has news about the factory closing.';
 await chat(g.actor,g.visitor,g.event,3);
 await explore(g.actor,6,g.visitor);
 for(;;){
 let p=g.actor;guest=null;
 if(!p.cash)await recover(p);
 let loc=zones[p.tile];if(loc>=0)g.where=loc;
 g.event=p.name+' at '+venues[g.where]+'. Where next?';
 let a=g.options();
 if(p.job!==undefined){let j=errands[p.job];a.push({k:'errand',d:j[2],label:j[4]})}
 a.push({k:'walk',d:14,label:'Explore the market square'},{k:'walk',d:15,label:'Walk along the lake'});
 let m=await choose(p,a,p.job!==undefined&&Math.random()<.66?a.find(x=>x.k==='errand'):g.fallback(a));
 let h=towns[m.d],target=h.center;
 if(m.k==='visit'||m.k==='beer')m.friend.path=pathTo(m.friend.tile,h.center+2);
 g.event=routeSource+' • '+p.name+' → '+m.label;
 let route=pathTo(p.tile,target);
 if(route.length>18){
 await travel(p,route[Math.floor(route.length*.45)]);
 g.where=zones[p.tile]>=0?zones[p.tile]:g.where;let options=[{label:'Keep walking to '+venues[m.d]},{label:'Stop to look for empty bottles',key:'bin'},{label:'Stop to scroll TikTok',key:'phone'}];
 let stop=await choose(p,options,Math.random()<.65?options[0]:pick(options));
 if(stop.key){g.event=incident(p,stop.key,0,m.d);g.tag=null;g.remember(p,g.event);await chat(p,null,g.event,1)}
 g.event=p.name+' → '+venues[m.d]
 }
 await travel(p,target);
 if(m.k==='visit'||m.k==='beer')while(m.friend.path.length)await sleep(.1);
 if(m.k==='errand'||m.k==='walk'){g.where=m.d;g.visitor=null;g.event=m.label;g.tag='bench'}else g.resolve(m);log(p.name+' · '+g.event);let v=g.visitor;
 if(m.k!=='call')guest=v;
 if(v?.id===4)spawn(v,h.center+2);
 if(!p.cash)await recover(p);
 else await chat(p,v,g.event,v?3:1);
 if(g.where===m.d)await explore(p,m.d,m.k==='call'?null:v);
 if(!p.cash)await recover(p);
 g.advance()
 }
}
let skip=false;
onkeydown=e=>{
 if(e.repeat)return;
 switch(e.key.toLowerCase()){
 case 'm':wide=!wide;break;
 case 'd':skip=true;break;
 case ' ':paused=!paused;if(audio)paused?audio.suspend():audio.resume();break;
 case 't':showLog=!showLog;$('#log').textContent=showLog?g.history.slice().reverse().join('\n\n'):'';break;
 case 'h':document.body.classList.toggle('clean');break;
 case 'a':sound();break;
 case 'v':voice=!voice;window.speechSynthesis?.cancel();break
 }
};
requestAnimationFrame(frame);episode()
