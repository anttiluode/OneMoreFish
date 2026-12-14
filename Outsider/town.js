'use strict';
const $=s=>document.querySelector(s),c=$('canvas').getContext('2d'),g=new Life(),sin=Math.sin,cos=Math.cos,ink='#101a1e',cream='#f1d8ac',gold='#ffbc54';
let t=0,walk=0,from=6,to=6,paused=false,voice=false,audio=null,talker=null,showLog=false,online=false,mode='WRITTEN CAST',count=0,chooses=0,pending='',hold=0;
function R(x,y,w,h,col,r=0){c.fillStyle=col;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
function O(x,y,w,h,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()}
function P(col,...p){c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
function L(x,y,u,v,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function T(s,x,y,size,color=cream,font='Arial'){c.font='bold '+size+'px '+font;c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)}
function grad(y,a,b,h){let v=c.createLinearGradient(0,y,0,y+h);v.addColorStop(0,a);v.addColorStop(1,b);return v}
function glow(x,y,r,col){let q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'#ffb23400');R(x-r,y-r,2*r,2*r,q)}
function local(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
let seed=334;function rand(){return (seed=seed*16807%2147483647)/2147483647}
const particles=Array.from({length:680},()=>[rand(),rand(),rand()]);
let grain=document.createElement('canvas');grain.width=grain.height=400;
let gc=grain.getContext('2d'),data=gc.createImageData(400,400);
for(let i=0;i<data.data.length;i+=4){data.data[i]=data.data[i+1]=data.data[i+2]=rand()>.5?255:0;data.data[i+3]=rand()*19}
gc.putImageData(data,0,0);let texture=c.createPattern(grain,'repeat');
function person(p,x,y,s,dir,move=false,phone=false){
 local(x,y,s,()=>{
 c.scale(dir,1);
 let i=p.id,coat=p.color,hair=['#5c4033','#ae5835','#b4ab92','#372d32','#c9a466'][i],skin='#e2a479',dark='#a4614d',step=move?sin(t*8):0;
 O(0,0,72,8,'#080e1280');
 for(let j of [-1,1]){
 let a=j*(16+step*23),b=-Math.max(0,j*cos(t*8))*Number(move)*13;
 L(j*13,-100,a,b-10,ink,28);L(j*13,-100,a,b-10,j===1?'#354553':'#293441',22);
 R(a-14,b-16,40,17,ink,6);R(a-14,b-4,41,4,'#876756')
 }
 c.translate(0,Math.abs(step)*4+sin(t*2+i)*1.6);
 P(ink,-46,-78,-43,-166,-26,-185,24,-185,46,-154,50,-78);
 P(coat,-42,-83,-39,-165,-23,-180,20,-180,42,-150,46,-83);
 P('#1721294d',-42,-83,-39,-167,1,-166,-7,-91,42,-83);
 L(24,-167,31,-81,ink,3);R(0,-122,21,5,ink);R(0,-116,19,17,'#16212642');
 R(-33,-159,27,64,coat,12);L(-21,-98,3,-116,ink,16);L(-20,-103,2,-119,coat,13);
 R(-32,-144,25,5,cream);R(-32,-136,25,3,cream);
 if(phone||(!move&&g.where===6)){
 L(39,-123,64,-144,coat,20);O(65,-148,11,12,skin);
 if(phone){R(65,-180,12,35,ink,3);R(65,-177,4,26,'#9be5ef');glow(60,-175,58,'#6be2ff58')}
 else{R(61,-174,25,40,'#ffac29',4);R(61,-174,25,9,'#fff2c7');R(65,-162,4,20,'#ffe7a4');R(62,-139,23,4,'#e1e7db')}
 }
 R(-24,-203,42,30,dark,7);
 if(i===1||i===3)O(-16,-219,44,55,hair);
 R(-30,-254,63,75,ink,20);R(-28,-251,58,68,skin,18);
 P(dark,-26,-243,-9,-229,-6,-199,23,-185,-17,-183,-30,-203);
 O(-24,-213,10,12,skin);O(-24,-213,5,6,dark);
 P('#c57859',25,-225,42,-207,25,-203);O(26,-209,9,6,'#d88765');
 L(6,-228,25,-226,hair,5);if(sin(3*t+i)<.99)O(19,-220,3,4,ink);else L(13,-220,24,-220,ink);
 L(9,-216,21,-214,dark,1.4);
 if(i===0||i===2)R(4,-204,29,7,hair,3);
 O(21,-195,8,talker===p&&t<hold?2+2*Math.abs(sin(t*16)):1,ink);
 if(i===2||i===4){R(2,-228,27,18,ink,6);R(5,-225,21,12,'#b1bdb9');L(-22,-225,5,-220,ink,3)}
 if(i===0||i===3){O(-3,-248,38,31,ink);R(-43,-253,80,17,i===0?'#ab452f':'#e0ad54',4);for(let n=-39;n<35;n+=7)L(n,-251,n,-237,ink,1)}
 else{O(-6,-247,38,21,hair);P(hair,-38,-248,6,-251,-25,-217);if(i===2)O(9,-255,23,11,skin)}
 if(i===1||i===3){R(-33,-186,68,15,'#f3bf67',5);R(-1,-177,15,37,'#d58d43')}
 })
}
function skyline(){
 let night=g.hour>=20;
 R(-1000,-100,3900,950,grad(0,night?'#132932':'#526973',night?'#a16a59':'#c3c0ac',550));
 for(let j=0;j<20;j++){
 let x=j*154-500-(t*2%154),y=230+sin(j*3.3)*100;
 R(x,y,147,550,night?'#26363f':'#65767a');
 for(let i=0;i<5;i++)for(let k=0;k<8;k++)R(x+11+i*27,y+17+k*39,15,22,(i*k+j)%8===0?'#e4b66b':'#354953')
 }
 for(let x=-100;x<2000;x+=440){
 R(x,92,9,530,'#263238');L(x-35,123,x+38,123,ink,5);
 for(let y of [114,133]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+215,y+95,x+440,y);c.strokeStyle=ink;c.lineWidth=2;c.stroke()}
 }
 R(-2000,556,6000,400,grad(556,'#586365','#172730',330));
 for(let [a,b,r] of particles.slice(0,160))R(a*2200-300,560+b*320,4+r*105,1+r*2,'#b9dbe01e');
}
function bottle(x,y,col){R(x-4,y-42,8,16,col);R(x-9,y-30,18,30,col,4);R(x-8,y-21,16,12,cream);R(x-6,y-19,12,3,'#af503c')}
function car(x,y){
 local(x,y,1,()=>{O(0,0,161,10,'#10151d99');P(ink,-158,-16,-150,-61,-74,-74,-41,-110,57,-110,112,-69,155,-58,159,-17);
 P('#789195',-61,-74,-33,-103,2,-103,2,-74);P('#627b82',9,-103,52,-103,94,-74,9,-74);
 L(-145,-66,144,-59,'#bec9be',2);for(let u of [-100,101]){O(u,-22,27,27,'#0b1014');O(u,-22,15,15,'#acaa99');O(u,-22,7,7,ink)}
 R(128,-55,30,9,'#fff4cd');glow(149,-49,84,'#fff5b4aa');R(-148,-57,16,15,'#fe4d32')})
}
function street(d){
 let building=['A 14','B 06','C 12','D 03','KELA','ALE-SÄÄSTÖ','VIIMEINEN','TYÖPAIKAT','VR   1968','KIRPPIS','KOTI','VÄLILÄ','GRILLI','PALAUTUS'][d];
 let col=['#706766','#786655','#7d8174','#79656b','#365975','#97612e','#803a31','#42585a','#484f4f','#4e7368','#85513d','#315662','#ac4932','#3b6b57'][d];
 if(d===11){R(362,235,840,352,'#45667199');for(let x of [362,650,950,1190])R(x,235,12,365,ink);R(332,218,906,28,ink);R(507,497,506,17,'#553e33');R(1102,177,76,62,'#ffc752');T('55',1140,220,35,ink)}
 else if(d===8){R(-300,140,2250,120,'#383d40');for(let x of [220,1150]){P('#525351',x,254,x+221,254,x+166,590,x+36,590);T('KOTI',x+102,410,36,'#a38565')}for(let i=0;i<3;i++){R(960+i*82,510,80,80,'#9f7349');R(993+i*82,510,12,80,'#ceaa77')}T(building,780,220,40,'#9ca8a3')}
 else if(d===10&&[1,2].includes(g.actor.id)){for(let j=0;j<8;j++){R(60+j*205,445+j%2*30,135,133,'#344043',20);T('✝',125+j*205,513,31,'#afaca4')}}
 else{
 R(285,-50,1030,629,'#4e5554');R(295,2,1006,572,'#68706a');
 for(let i=0;i<12;i++)R(295,13+i*52,1006,2,'#19283045');
 for(let j=0;j<7;j++){R(337+j*136,24,90,137,ink);R(343+j*136,30,78,123,j%3===0?'#ffcd79':'#34474d');R(398+j*136,30,5,125,ink)}
 R(275,219,1050,100,col);T(building,800,290,61,'#ffe6ad');R(251,314,1098,19,ink);
 for(let j=0;j<4;j++){
 let x=317+j*248;R(x,339,235,237,ink);R(x+7,347,221,202,grad(347,'#4b5957','#b28b60',200));R(x+148,347,6,202,ink);
 for(let i=0;i<5;i++){R(x+12+i*42,423+9*sin(i),33,119,'#18252965');R(x+8+i*41,356,6,186,'#e2efe91a')}
 }
 R(686,335,193,245,ink);R(698,346,169,222,'#384a49');R(708,357,149,130,'#dbaf6c');R(837,464,8,53,cream);
 if(d===5||d===12){R(379,388,136,124,'#db4f2b');T(d===5?'KAALI':'PIZZA',447,436,26);T(d===5?'0,95':'3,90',447,483,40)}
 }
 for(let x of [145,1430]){R(x,183,10,413,ink);R(x-48,178,106,14,ink);R(x-37,192,80,8,'#fff4b1');glow(x,208,130,'#ffcf708c');P('#fff3bc14',x-37,205,x+38,205,x+170,597,x-170,597)}
 if(d===8)for(let j=0;j<8;j++)bottle(330+j*97,615+sin(j)*16,'#3f582b');
}
function room(d){
 let bar=d===6,flat=d<4||d===10,office=d===4||d===7;
 R(-400,-100,2400,690,grad(0,bar?'#12282c':flat?'#5e493e':'#41585b',bar?'#495a4f':flat?'#a88666':'#9fa79b',600));
 for(let j=0;j<57;j++)R(j*35-200,0,2,565,'#071c2024');
 R(-200,535,2100,450,grad(535,'#4d3830','#172126',350));
 for(let i=0;i<35;i++)L(i*74-540,536,i*112-1110,920,'#101b1e90');
 for(let x of [65,1245]){
 R(x,157,290,352,ink);c.save();c.beginPath();c.rect(x+10,167,270,330);c.clip();skyline();weather();c.restore();R(x+133,165,11,336,ink);R(x,269,290,12,ink);R(x-12,500,310,14,'#5a4131')
 }
 if(bar){
 R(398,208,807,292,'#192322');for(let j=0;j<3;j++){
 for(let i=0;i<26;i++)local(425+i*30,314+j*67,1+sin(i)*.21,()=>bottle(0,0,['#8b4425','#a58237','#416347','#446b67'][i%4]));
 R(397,314+j*67,808,10,'#744934');R(397,324+j*67,808,3,'#f29344')
 }
 R(560,191,480,88,'#2c1919',10);glow(805,235,274,'#ee472e55');c.shadowColor='#ff5731';c.shadowBlur=16;T('VIIMEINEN',800,257,58,'#ffad73','Georgia');c.shadowBlur=0;
 R(365,462,887,136,'#442d29');for(let i=0;i<44;i++)R(371+i*20,462,4,128,'#1c2021');R(357,451,907,21,'#ad693e');R(359,471,903,5,'#ffba51');
 for(let x of [192,1225]){R(x-85,475,206,102,'#723733',19);R(x-111,559,253,66,'#53292a',13)}
 }else if(flat){
 let accents=['#95442e','#455e4c','#405565','#825659','#5a3b2b'],accent=accents[d]||accents[4];
 R(340,140,935,406,accent+'80');
 for(let x of [68,1250])for(let i=0;i<5;i++)R(x-5+i*14,154,16,370,accent);
 R(450,226,194,144,'#50372a');R(460,236,174,124,'#c7ab7c');P('#476061',460,321,538,251,634,340,634,360,460,360);
 R(398,415,509,144,'#735142',30);R(381,508,552,85,'#584134',20);R(440,438,107,82,'#a89053',13);
 R(969,476,271,102,'#553728');R(989,322,230,158,ink,12);R(1000,333,208,131,'#557479',9);T('YLE   1',1105,403,26);L(1085,326,1031,262,ink,3);
 O(765,607,370,54,'#924937');O(765,607,322,39,accent);
 T(['RADIO  •  1977','KUKKIA','TANGO','LINJA  55','ÄITI'][d<4?d:4],806,262,24);
 if(d===0){R(410,369,141,55,'#3b2921',7);O(440,396,17,17,ink);R(470,381,69,12,gold);L(421,369,386,303,ink)}
 if(d===1||d===10){R(1260,442,61,65,accent);for(let n=0;n<11;n++){L(1290,459,1290+sin(n)*52,393+cos(n)*30,'#355138',5);O(1290+sin(n)*52,393+cos(n)*30,13,13,n%2?gold:'#cb5956')}}
 if(d===2)for(let i=0;i<4;i++){O(705+i*53,342,36,36,ink);O(705+i*53,342,9,9,gold)}
 if(d===3){R(678,299,246,52,ink);T('55    VÄLILÄ',800,335,30,gold)}
 }else{
 R(413,202,773,225,'#d6ceae');R(427,217,745,196,'#385566');
 T(office?(d===4?'KELA     042':'TYÖPAIKAT    0'):['ALE-SÄÄSTÖ','PALAUTUS','GRILLI','KIRPPIS'][[5,13,12,9].indexOf(d)],800,294,57);
 T(office?'ODOTA   •   PLEASE WAIT':'TERVETULOA',800,367,24,gold);
 R(402,461,781,131,'#827664');R(388,450,811,16,'#ddd1b9');
 if(d===5)for(let j=0;j<12;j++){O(429+j*60,436,30,22,'#708b46');O(432+j*60,427,19,14,'#adc068')}
 else if(d===12){for(let j=0;j<6;j++)R(490,437-j*12,170,10,'#d7b17e');R(930,395,34,55,'#ae3f29',6)}
 else if(d===9){for(let j=0;j<6;j++){let x=501+j*110;P(people[j%4].color,x,390,x+54,390,x+77,430,x+54,426,x+54,450,x,450,x,427,x-22,437)}}
 else if(d===13){O(899,400,52,48,ink);for(let j=0;j<7;j++)bottle(497+j*35,450,'#396236')}
 else for(let i=0;i<6;i++)R(585+i*78,410+i*3,71,41-i*3,['#bd8538','#e3dcc3','#779063'][i%3]);
 }
 for(let x of [440,1150]){R(x,0,4,250,ink);P(ink,x-66,265,x-24,212,x+24,212,x+66,265);O(x,265,60,7,'#ffeab2');glow(x,291,174,'#ffb33887')}
}
function weather(){
 if(!['Snow','Rain'].includes(g.weather))return;
 for(let [a,b,r] of particles){
 let snow=g.weather==='Snow',x=((a+t*(snow?.024:.095))%1)*1850-130,y=((b+t*(snow?.065:.74)*(.5+r))%1)*900;
 if(snow)O(x+sin(t+b*40)*10,y,r*3+.4,r*3+.4,'#f1ffff9c');else L(x,y,x+4,y-21*r,'#cbf0ff52',1.4)
 }
}
function draw(){
 let d=g.where,p=g.actor,v=g.visitor,inside=!walk&&(d<8||[9,12,13].includes(d)||d===10&&[0,3].includes(p.id));
 c.save();let z=1.05+sin(t*.19)*.028;c.translate(800,450);c.scale(z,z);c.translate(-800+sin(t*.21)*24,-450);
 if(inside)room(d);else{
 skyline();
 if(walk){
 let shift=walk*1800;
 local(-shift,0,1,()=>street(from));local(1800-shift,0,1,()=>street(to))
 }else street(d);
 for(let j=0;j<3;j++){let x=1790-((t*64+j*687)%2100);person({id:[4,2,1][j],color:['#444353','#34373f','#735458'][j]},x,598,.6,-1,true)}
 car((t*152)%2370-320,621);
 for(let i=0;i<4;i++){let x=(t*93+i*517)%2160-280,y=619+sin(t*2+i)*25;P('#171d21',x-24,y-32,x-4,y-42,x+8,y-57,x+9,y-38,x+28,y-27,x+22,y,x-13,y-4)}
 }
 let x=walk?602+walk*280:v?650:797;
 person(p,x,683,1.15,1,!!walk,!walk&&['phone','call'].includes(p.last));
 if(!walk&&v){
 if(p.last==='call'){R(997,292,264,370,'#0e191d',27);R(1007,302,244,350,'#456165',23);person(v,1128,606,.93,-1,false,true);T('☎  '+v.name,1125,628,22)}
 else person(v,955,677,1.1,-1)
 }
 if(!walk&&d===6){
 R(795,581,17,125,ink);O(801,696,89,14,ink);O(800,583,144,31,'#412c29');O(800,574,144,27,'#976041');bottle(817,570,'#233c25');R(745,565,48,11,'#e1c89d')
 }
 if(!inside){weather();for(let [a,b,r] of particles.slice(0,98))R(a*1650,630+b*186,64*r,2,'#dfdfc136')}
 c.restore();R(0,0,1600,900,texture)
}
function update(){
 let p=g.actor;
 $('#info').innerHTML='<b>'+p.name+' &nbsp; <i>'+euro(p.cash)+'</i></b><small>'+(p.box?'CARDBOARD BOX':'FLAT '+(p.id+1))+' &nbsp; / &nbsp; FEED '+p.scroll+' &nbsp; / &nbsp; '+p.bottles+' empties &nbsp; / &nbsp; '+p.beers+' beers</small><small>'+g.ledger+'</small>';
 $('#clock').innerHTML='Day '+g.day+' &nbsp; '+String(g.hour).padStart(2,'0')+':00<small>'+g.weather+' &nbsp; / &nbsp; '+(walk?'Walking':g.where===10&&[1,2].includes(p.id)?'Cemetery':shops[g.where])+'</small>';
 $('#scene').textContent=g.event;
 $('#status').textContent=(paused?'PAUSED':mode)+'  /  '+count+' Qwen lines  ·  '+chooses+' choices  '+pending;
}
let last=performance.now();
function frame(ms){
 if(!paused)t+=Math.min(.2,(ms-last)/1000);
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
 let r=await fetch('/think',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:p.name,bio:p.bio,state,memory:p.mem.join(' '),scene:g.weather+', '+g.hour+':00. '+g.event,...extra}),signal:AbortSignal.timeout(45000)});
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
 await sleep(Math.max(4.5,line.length*.067));talker=null
}
async function episode(){
 await status();setInterval(status,4500);
 await say(g.actor,'They closed the factory on a Friday. Very considerate.','Prologue');
 await say(g.visitor,'Yes. We had the weekend to find jobs.','Prologue');
 for(;;){
 let p=g.actor,a=g.options();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 let r=await request(p,{options:a.map(m=>m.label)});
 let m=a[r.index]||g.fallback(a);if(a[r.index])chooses++;
 await sleep(0);
 from=g.where;to=m.d;g.event=p.name+'   /   '+m.label;
 $('#speaker').textContent='';$('#caption span').textContent='';
 if(from!==to){let start=t;do{walk=Math.max(.001,Math.min(1,(t-start)/5.5));await sleep(.04)}while(walk<1);walk=0}
 g.resolve(m);log(p.name+' · '+g.event);let v=g.visitor,lastLine='',cast=v?[p,v,p]:[p];
 for(let who of cast){
 let other=who===p?v:p;
 let result=await request(who,{last:lastLine||g.event,to:other?.name||'yourself'});
 let line=result.line||(who===p&&!lastLine?pick(lines[g.tag]):who.id===4?'Perhaps you could queue again, with the original copy.':pick(lines.answer));
 await say(who,line,result.line?'Qwen':online?'Written fallback':'Written');
 g.remember(p,who.name+': '+line);if(v&&v.id<4)g.remember(v,who.name+': '+line);
 lastLine=who.name+': '+line
 }
 await sleep(1);g.advance()
 }
}
function sound(){
 if(audio){audio.close();audio=null;return}
 audio=new AudioContext();let b=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),samples=b.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*.06-.03;
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.frequency.value=1300;src.buffer=b;src.loop=true;src.connect(filter).connect(audio.destination);src.start()
}
setInterval(()=>{
 if(!audio||paused)return;
 let o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
 o.type='triangle';o.frequency.value=pick([110,164.81,220,246.94,261.63,329.63]);v.gain.setValueAtTime(.0001,now);v.gain.linearRampToValueAtTime(.04,now+.12);v.gain.exponentialRampToValueAtTime(.0001,now+4);
 o.connect(v).connect(audio.destination);o.start();o.stop(now+4)
},2000);
onkeydown=e=>{
 if(e.repeat)return;
 switch(e.key.toLowerCase()){
 case ' ':paused=!paused;break;
 case 't':showLog=!showLog;$('#log').textContent=showLog?g.history.slice().reverse().join('\n\n'):'';break;
 case 'h':document.body.classList.toggle('clean');break;
 case 'a':sound();break;
 case 'v':voice=!voice;window.speechSynthesis?.cancel();break
 }
};
requestAnimationFrame(frame);episode()
