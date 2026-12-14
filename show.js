'use strict';
const $=s=>document.querySelector(s),cv=$('canvas'),c=cv.getContext('2d'),rng=randomSource(211);
let W,H,U,scale,angle,focusX=0,focusZ=0,zoom=1,now=0,dark,storm;
function resize(){W=innerWidth;H=innerHeight;let d=Math.min(devicePixelRatio,1.6);cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);U=Math.min(W/1400,H/760)}
onresize=resize;resize();
const params=new URLSearchParams(location.search);
let seed=Number(params.get('seed'))||Math.floor(Math.random()*1e6),w=new Winter(seed),speed=1,paused=false,tour=true,loop=params.has('loop'),since=0,voice=false,brain='Offline cast',hits=0,queue=[],busy=false;
function status(){
 if(location.protocol==='file:')return;
 fetch('/status').then(r=>r.json()).then(r=>{
  brain=r.mode;w.ask=r.ready?(b,id,req)=>queue.push({b,id,req}):null;
 }).catch(()=>{brain='Offline cast';w.ask=null})
}
status();setInterval(status,7000);
setInterval(async()=>{
 if(busy||!queue.length)return;
 let jobs=queue.splice(0).filter(j=>j.b.serial===j.id);
 if(!jobs.length)return;
 busy=true;
 try{
  let res=await fetch('/think',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(jobs.map(j=>j.req)),signal:AbortSignal.timeout(15000)});
  if(!res.ok)throw Error('brain busy');
  let answers=await res.json();
  jobs.forEach(({b,id},i)=>{if(b.serial===id&&w.bots.includes(b)&&answers[i]?.action){hits++;w.choose(b,answers[i].action,answers[i].line)}})
 }catch(e){console.warn(e)}finally{busy=false}
},180);
function restart(){w=new Winter(++seed);since=hits=0;queue=[];zoom=1;focusX=focusZ=0;status()}
onkeydown=e=>{
 if(e.repeat)return;
 switch(e.key.toLowerCase()){
 case ' ':paused=!paused;break;
 case 'a':audioToggle();break;
 case 'c':tour=!tour;break;
 case 'h':document.body.classList.toggle('clean');break;
 case 'r':if(w.end)restart();break;
 case 'l':loop=!loop;break;
 case 'v':if(window.speechSynthesis){voice=!voice;speechSynthesis.cancel()}break;
 case 's':speed=speed===1?4:speed===4?12:1;break;
 }
};
function rect(x,y,a,b,col,r=0){c.fillStyle=col;if(r){c.beginPath();c.roundRect(x,y,a,b,r);c.fill()}else c.fillRect(x,y,a,b)}
function oval(x,y,a,b,col,rot=0){c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU);c.fillStyle=col;c.fill()}
function path(p){c.beginPath();for(let [x,y] of p)c.lineTo(x,y)}
function poly(p,col){path(p);c.closePath();c.fillStyle=col;c.fill()}
function line(p,col,width=1){path(p);c.lineWidth=width;c.strokeStyle=col;c.stroke()}
function grad(y,z,...colors){let g=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffb74300');rect(x-r,y-r,2*r,2*r,g)}
function txt(s,x,y,col,size,weight=800){c.font=weight+' '+size+'px system-ui';c.fillStyle=col;c.textAlign='center';c.fillText(s,x,y)}
function project(x,z,h=0){
 let a=x-focusX,b=z-focusZ,d=a*sin(angle)+b*cos(angle),k=scale/(1-d*.009);
 return [W*.5+(a*cos(angle)-b*sin(angle))*k,H*.515+(d*.486-h*.85)*k,k]
}
const flakes=Array.from({length:1350},()=>[rng(),rng(),rng()*2+.5]);
const woods=Array.from({length:290},(_,i)=>{let a=TAU*rng(),r=21+rng()*9;return{x:r*sin(a),z:r*cos(a),h:rng()*3+1.6,kind:'tree'}});
const facets=Array.from({length:240},()=>{let a=TAU*rng(),r=20*Math.sqrt(rng());return [r*sin(a),r*cos(a),rng()*2+.25,rng()]});
function sky(){
 rect(0,0,W,H,grad(0,H*.36,'#4166a1','#f49187','#ffdc9e'));
 c.globalAlpha=dark;rect(0,0,W,H,grad(0,H*.44,'#071535','#184371','#0fb6ae'));c.globalAlpha=1;
 for(let j=0;j<90;j++){let [x,y,r]=flakes[j];oval(x*W,y*H*.23,r*.7,r*.7,'#fffadaaa')}
 for(let j=0;j<100;j++){
  let x=W*j/99,y=H*(.07+.035*sin(j*.1+now*.24)+.024*cos(.17*j-now*.19));
  rect(x,y-H*.15,W/95,H*.15,grad(y-H*.15,y,'#2bf6be00','#63ffce55'))
 }
 let y=H*.135,x=W*.245;glow(x,y,H*.18,'#ffdd9ac9');oval(x,y,H*.038,H*.038,'#fff6ce');
 for(let j=0;j<3;j++){
  let p=[[0,H]];
  for(let i=0;i<=120;i++){let f=i*.11+angle*.6+j*2;p.push([i*W/120,H*(.205+j*.039-.062*Math.abs(sin(f))-.03*cos(f*3.3)-.015*flakes[i][1])])}
  poly([...p,[W,H]],['#716a92','#435781','#264466'][j])
 }
 rect(0,H*.255,W,H,grad(H*.255,H,'#beddf1','#4887aa','#203b64'));
}
function lake(){
 let rim=(r)=>Array.from({length:100},(_,i)=>{let a=TAU*i/100,l=r+.5*sin(a*7)+.42*cos(a*13);return project(l*sin(a),l*cos(a))});
 poly(rim(22),'#e7f6ff');poly(rim(20.8),'#95cde0');
 poly(rim(20.4),grad(0,H,'#5988b8','#99dbed','#59b8d3','#346490'));
 for(let [x,z,r,f] of facets){
  let [X,Y,k]=project(x,z);
  if(f<.13)line([[X,Y],project(x+.4,z+.44),project(x-.22,z+1),project(x+.5,z+1.32)],'#e4ffff88',k*.035);
  else oval(X,Y,k*r,k*r*.09,f>.45?'#edffff42':'#057d9b21')
 }
 for(let p of w.tracks){let [x,y,k]=project(p.x,p.z);oval(x+sin(p.t*9)*k*.14,y,k*.11,k*.06,'#31688472',p.yaw+angle)}
 for(let h of w.holes){
  let [x,y,k]=project(h.x,h.z);
  oval(x,y,k*1.05,k*.52,'#d7f6fa88');oval(x,y,k*.78,k*.39,'#f2ffff');oval(x,y,k*.63,k*.31,'#255176');oval(x,y+k*.08,k*.51,k*.2,h.stock?'#153b59':'#9bc7d7');
  if(h.rich&&h.stock)oval(x+sin(now*2+x)*k*.3,y+.1*k,k*.13,k*.05,'#ffc156');
  line([[x+k*.74,y],[x+k*.74,y-k*.94]],'#274462',k*.049);
  poly([[x+k*.74,y-k*.94],[x+k*1.18,y-k*.85],[x+k*.74,y-k*.66]],h.stock?h.rich?'#ff8b38':'#f3ffff':'#7798ac')
 }
 let [x,y,k]=project(0,-5);
 oval(x,y,k*4.5,k*1.8,'#d8f6ff');oval(x,y,k*3.7,k*1.38,'#aecada');
 rect(0,0,W,H,'rgba(9,24,79,'+(.43*dark)+')')
}
function pine(p){
 let [x,y,k]=project(p.x,p.z),h=k*p.h;
 if(y<H*.22){h*=.43;y=Math.max(y,H*.176+sin(p.x)*H*.012)}
 if(y>H*.81)h*=.63;
 if(x<-h||x>W+h)return;
 oval(x,y,h*.33,h*.087,'#0f345342');
 rect(x-h*.04,y-h*.39,h*.08,h*.4,'#392c42');
 for(let i=0;i<3;i++){
  let b=y-h*(.09+.22*i),a=h*(.34-.066*i);
  poly([[x-a,b],[x,b-h*.5],[x+a,b],[x,b+a*.22]],'#173958');
  poly([[x-a,b-a*.2],[x,b-h*.54],[x+a,b-a*.2],[x,b]],dark>.65?'#81a6cb':'#caecfd');
  poly([[x-a,b-a*.2],[x,b-h*.54],[x,b]],dark>.65?'#446896':'#88badb')
 }
}
function cabin(){
 let P=(x,z,h)=>project(x,z-5,h),[X,Y,k]=P(0,0,0),lit=w.power>0;
 let side=angle<0?-1:1;
 function wall(x,z,h,a,b,d,col){poly([P(x,z,h),P(x+a,z+b,h),P(x+a,z+b,h+d),P(x,z,h+d)],col)}
 wall(2.6*side,-1.7,0,0,3.4,2.7,'#603746');
 poly([P(2.6*side,-1.7,2.7),P(2.6*side,1.7,2.7),P(2.6*side,0,4.35)],'#683143');
 wall(-2.6,1.7,0,5.2,0,2.7,'#a64a35');
 for(let i=0;i<10;i++)wall(-2.6,1.7,i*.27,5.2,0,.045,'#6e3235');
 for(let x of [-2.46,2.32])wall(x,1.7,0,.14,0,2.7,'#f9dfbe');
 wall(-.53,1.7,0,1.06,0,2.1,'#542d36');wall(-.38,1.7,.1,.76,0,1.88,'#ea8940');
 for(let x of [-1.6,1.6]){
  wall(x-.61,1.7,.69,1.22,0,1.3,'#f4dfbb');wall(x-.5,1.7,.8,1,0,1.07,lit?'#ffdf67':'#284260');wall(x-.025,1.7,.8,.05,0,1.07,'#814333');wall(x-.5,1.7,1.3,1,0,.055,'#814333');
  if(lit){let [a,b]=P(x,1.7,1.2);glow(a,b,1.95*k,'#ffb02d92');oval(a,Y+k*1.25,k*.68,k*.26,'#ffdb7777')}
 }
 let roof=[P(-3,0,4.48),P(3,0,4.48),P(3,2.14,2.57),P(-3,2.14,2.57)];
 wall(-3,2.14,2.31,6,0,.33,'#513745');poly(roof,'#f5fbff');line([roof[2],roof[3]],'#b1d5ed',k*.2);
 let [x,y]=P(1.7,.24,4.05);rect(x,y-k*1.2,k*.52,k*1.45,'#623a48');rect(x-k*.08,y-k*1.2,k*.69,k*.14,'#e4faff');
 if(lit)for(let i=0;i<10;i++){let q=(now*.32+i*.1)%1;c.globalAlpha=(1-q)*.56;oval(x+k*(.25+q*q*(2+storm*6)),y-k*(1.3+q*3),k*(.22+q*.5),k*(.25+q*.52),'#fff6e2')}c.globalAlpha=1;
 let [a,b]=P(0,1.7,2.2);txt('SAUNA',a,b+k*.085,'#fff5cd',.27*k);
}
function actor(b,beast=false){
 let [x,y,k]=project(b.x,b.z),s=Math.max(k/32,U*.77),swing=sin(now*10+b.i),ink='#10233c',white='#eafaff';
 c.save();c.translate(x,y);c.scale(s,s);oval(2,0,26,8,'#14325852');
 if(beast){
  let col=['#667089','#884536','#fffaf0'][b.i];c.translate(0,Math.abs(swing)*-4);
  for(let j of [-1,1])rect(j*12-5,-16,10,16,ink,4);
  oval(0,-23,23,21,col);
  if(b.i===2){rect(-7,-51,14,33,col,6);oval(0,-51,14,13,col);poly([[-6,-52],[6,-52],[0,-40]],'#ff9224')}
  else{
   for(let j of [-1,1]){
    if(!b.i)poly([[j*22,-33],[j*18,-61],[0,-37]],ink);
    else oval(j*19,-45,10,11,ink)
   }
   rect(-24,-51,48,33,col,12);oval(0,-28,14,10,'#eccda7');oval(0,-32,7,5,ink);
   rect(-21,-47,42,10,ink,4);poly([[-5,-18],[5,-18],[2,-13],[5,-7],[0,-3],[-5,-7],[-2,-13]],'#f33c35')
  }
  for(let j of [-1,1])line([[j*5,-43-b.i*4],[j*14,-46-b.i*4]],b.i===2?ink:'#ffdd49',3);
 }else{
  let col=b.color,m=b.moving?swing:0;
  for(let j of [-1,1])rect(j*8-6,-12,12,13-Math.max(0,j*m*6),ink,4);
  c.translate(0,-Math.abs(m)*3+sin(now*2+b.i)*1.3);
  rect(-15,-32,30,26,ink,7);rect(-12,-30,24,21,col,6);
  rect(-6,-21,12,8,ink,2);rect(-5,-19,10*b.charge/100,4,b.charge<22?'#ff544d':white);
  for(let j of [-1,1]){oval(j*16,-19+j*m*5,5,8,ink);oval(j*16,-21+j*m*5,4,5,col)}
  let tilt=sin(b.yaw+angle)*4;
  if(b.mode==='Fishing'){
   let [hx,hy]=project(b.goal.x,b.goal.z),dx=(hx-x)/s,dz=(hy-y)/s;
   line([[15,-18],[33,-52],[43,-48]],'#612f2a',3);line([[43,-48],[dx,dz]],white,1);oval(dx,dz,3,3,'#ff5533')
  }
  rect(-20,-52,40,28,ink,10);rect(-18,-50,36,23,white,8);rect(-15+tilt*.55,-47,30,18,ink,7);
  for(let j of [-1,1])rect(j*6-2+tilt,-42,4,Math.sin(now*2+b.i)>.994?2:8,b.mode==='Booting'?'#7993a5':col,2);
  oval(0,-50,17,13,col);rect(-20,-55,40,8,col,4);
  line([[-16,-52],[16,-52]],white,2);oval(-3,-64,6,6,white);
  if(b.bag.length){oval(22,-12,9,9,'#ffdd72');txt(b.bag.length,22,-8,ink,12)}
 }
 c.restore()
}
function badge(b,beast){
 let [x,y,k]=project(b.x,b.z),s=Math.max(k/32,U*.77);y-=s*86;
 let col=beast?'#ffb9a4':b.color,sz=15*U;
 let label=beast?b.name.toUpperCase():b.name;
 let l=label.length*sz*.64+20*U;
 rect(x-l/2,y-sz,l,sz*1.6,'#09233bea',8*U);txt(label,x,y+.18*sz,col,sz);
}
function speech(b){
 let [x,y,k]=project(b.x,b.z);y-=Math.max(k/32,U*.77)*102;
 let words=b.say.split(' '),rows=[''];c.font='700 '+18*U+'px system-ui';
 for(let a of words){if(c.measureText(rows.at(-1)+a).width>271*U)rows.push('');rows[rows.length-1]+=a+' '}
 let width=Math.max(...rows.map(r=>c.measureText(r).width))+32*U,h=(rows.length*23+19)*U;
 let q=clamp(x,width/2+6,W-width/2-6),top=clamp(y-h,H*.115,H*.79-h);
 if(top<H*.235&&Math.abs(q-W/2)<W*.25)q=clamp(x+(x<W/2?-1:1)*width*.9,width/2+5,W-width/2-5);
 // Prefer a clear patch of ice if another face sits behind the joke.
 let best=Infinity,base=q;
 for(let shift of [0,-.7,.7,-1,1]){
  let xx=clamp(base+width*shift,width/2+6,W-width/2-6);
  let cost=Math.abs(xx-x)/W;
  for(let o of w.live)if(o!==b){
   let [u,v,k]=project(o.x,o.z);
   if(Math.abs(u-xx)<width*.5+k*.7&&v>top&&v-2.9*k<top+h)cost+=2
  }
  if(cost<best){best=cost;q=xx}
 }
 let tip=clamp(x,q-width/2+18*U,q+width/2-18*U);
 poly([[tip-12*U,top+h-3],[tip+10*U,top+h-3],[x,y+9*U]],'#fff9e9');
 rect(q-width/2,top,width,h,'#fff9e9',15*U);
 rows.forEach((s,i)=>txt(s,q,top+(26+i*23)*U,'#13314d',18*U,700));
 if(voice&&b.spoken!==b.talk){
  b.spoken=b.talk;let a=new SpeechSynthesisUtterance(b.say);a.lang='en-GB';a.pitch=[1.25,.78,.95,1.1][b.i];speechSynthesis.cancel();speechSynthesis.speak(a)
 }
}
function draw(dt){
 now+=dt;dark=w.night;storm=w.snow;
 let cast=w.live,hero=cast.find(b=>b.mode==='Rescuing')||cast.find(b=>b.talk>w.t)||cast[Math.floor(w.t/14)%cast.length];
 let weight=tour&&hero?clamp(.26+.3*sin(now*.18-1),0,.52):0;
 if(hero?.talk>w.t&&hero.z<-8)weight=Math.max(weight,.38);
 let ease=1-Math.exp(-dt*.82);focusX+=((hero?.x||0)*weight-focusX)*ease;focusZ+=((hero?.z||0)*weight-focusZ)*ease;
 zoom+=(1+weight*.79-zoom)*ease;angle=tour?.36*sin(now*.047):0;scale=U*26*zoom;
 sky();lake();
 let actors=[...woods,{...home,kind:'house'},...cast,...w.beasts.filter(p=>p.active)];
 let depth=a=>a.z*cos(angle)+a.x*sin(angle);
 actors.sort((a,b)=>depth(a)-depth(b));
 for(let b of actors){
  if(b.kind==='tree')pine(b);
  else if(b.kind==='house')cabin();
  else actor(b,!!b.title)
 }
 for(let p of w.particles){let [x,y,k]=project(p.x,p.z);for(let i=0;i<32;i++){let f=(w.t-p.t)/4;c.globalAlpha=1-f;rect(x+k*sin(i*7)*f*3,y-k*(1+f*i/6),k*.2,k*.2,p.c)}}c.globalAlpha=1;
 rect(0,0,W,H,'rgba(215,237,251,'+storm*.43+')');
 for(let i=0;i<190+storm*1150;i++){
  let [u,v,r]=flakes[i],x=((u+now*(.009+storm*.16)*r)%1)*W,y=((v+now*.038*r)%1)*H;
  oval(x,y,r*U*(1+storm*5),r*U*.77,'#ffffffaa',storm?.22:.8)
 }
 for(let b of actors)if(!b.kind)badge(b,!!b.title);
 let speaker=cast.filter(b=>b.talk>w.t).sort((a,b)=>b.talk-a.talk)[0];if(speaker)speech(speaker);
}
function hud(){
 let m=Math.floor((w.t/day*1440+480)%1440),pad=n=>('0'+n).slice(-2);
 let info=[['Winter',Math.min(days,1+Math.floor(w.t/day))+' / '+days],[storm>.45?'Whiteout':'Local time',pad(Math.floor(m/60))+':'+pad(m%60)],['Sauna',Math.round(w.power)+' kWh'],['Fish',w.banked]];
 $('#panel').innerHTML=info.map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('');
 $('footer').innerHTML=w.bots.map(b=>'<article style="--c:'+b.color+';opacity:'+(b.dead?.57:1)+'"><span>'+Math.ceil(b.charge)+'%</span><b>'+b.name+'</b><small>'+b.mode+'<strong>'+(b.dead?b.score+' home':b.bag.length+' / 4 fish')+'</strong></small><i><u style="width:'+Math.max(0,b.charge)+'%"></u></i></article>').join('');
 let e=w.events.at(-1);$('#news').style.opacity=w.t-e.t<e.duration?1:0;$('#news').innerHTML='<small>'+e.title+'</small>'+e.msg;
 $('#mode').textContent=(paused?'PAUSED':brain+(hits?' • '+hits+' choices':''))+'   /   '+seed;
 $('#keys').textContent='Space pause    ·    C '+(tour?'cinema':'wide')+'    ·    S '+speed+'×    ·    A sound '+(audio?'on':'off')+'    ·    V voice '+(voice?'on':'off')+'    ·    H hide    ·    L loop '+(loop?'on':'off');
 $('#end').hidden=!w.end;
 if(w.end)$('#end').innerHTML='<small>Lake Kuha  /  Winter '+seed+'</small><h1>'+w.end+'</h1><div>'+w.banked+' fish  ·  '+w.kwh+' kWh  ·  '+w.live.length+' online</div>'+w.bots.map(b=>'<div style="color:'+b.color+'">'+b.name+' &nbsp; '+b.score+' fish &nbsp; '+b.aid+' rescues</div>').join('')+'<small>'+(loop?'Reboot in '+Math.ceil(20-since)+' s':'R to reboot')+'</small>';
}
let last=performance.now(),acc=0,refresh=0;
function frame(ms){
 let dt=Math.min(.25,(ms-last)/1000);last=ms;
 if(!paused){
  if(w.end){since+=dt;if(loop&&since>=20)restart()}
  else{acc+=dt*speed;while(acc>=.05){w.step(.05);acc-=.05}}
 }
 draw(paused?0:dt);if(ms>refresh){hud();refresh=ms+125}requestAnimationFrame(frame)
}
requestAnimationFrame(frame);

// Optional synthesized wind and distant pitched ice. No audio downloads.
let audio=null,wind=null,chime=0;
function audioToggle(){
 if(audio){audio.close();audio=null;return}
 audio=new AudioContext();
 let data=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate);
 let samples=data.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter();
 src.buffer=data;src.loop=true;filter.type='lowpass';filter.frequency.value=440;
 wind=audio.createGain();wind.gain.value=.12;src.connect(filter).connect(wind).connect(audio.destination);src.start()
}
setInterval(()=>{
 if(!audio)return;
 const t=audio.currentTime;
 wind.gain.setTargetAtTime(paused||w.end?0:.1+.34*w.snow,t,.5);
 if(paused||w.end||t<chime)return;
 chime=t+2+Math.random()*6;
 let o=audio.createOscillator(),v=audio.createGain();
 o.frequency.value=[146.83,220,293.66,329.63,440,523.25][Math.floor(Math.random()*6)];
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.034,t+.32);v.gain.exponentialRampToValueAtTime(.0001,t+4);
 o.connect(v).connect(audio.destination);o.start();o.stop(t+4.1)
},250)
