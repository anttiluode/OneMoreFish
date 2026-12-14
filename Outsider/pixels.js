'use strict';
const $=s=>document.querySelector(s),c=$('canvas').getContext('2d'),g=new Life(),sin=Math.sin,cos=Math.cos,ink='#121b29',cream='#ffedbd',gold='#ffd265';
let t=0,walk=0,paused=false,voice=false,audio=null,talker=null,showLog=false,online=false,mode='WRITTEN CAST',count=0,chooses=0,pending='',hold=0,wide=false,goal=null,routeSource='',focus=g.actor,guest=null;
function R(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
function T(s,x,y,size,color=cream){c.font='bold '+size+'px monospace';c.textAlign='center';c.fillStyle=color;c.fillText(s,Math.round(x),Math.round(y))}
function tag(s,x,y,col=cream){let w=6*s.length+12;R(x-w/2,y-11,w,15,ink);T(s,x,y,10,col)}
function glow(x,y,r){let q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#ffd77b40');q.addColorStop(1,'#ffb23400');R(x-r,y-r,2*r,2*r,q)}
function prop(s,x,y){
 R(x-24,y-6,48,16,ink);R(x-22,y-6,44,12,'#80543d');R(x-22,y-8,44,9,'#c38b58');R(x-22,y-8,44,2,'#edc28a');
 if(['tap','coffee','bottles','booth'].includes(s)){
 for(let i=-2;i<=2;i++){let u=x+i*8;R(u-2,y-17,3,7,ink);R(u-3,y-13,6,9,['#374936','#b25424','#4f7d67'][Math.abs(i)]);R(u-2,y-10,4,3,gold)}
 }else if(['sofa','chair','bench','booth'].includes(s)){R(x-23,y-13,46,16,'#793c42');for(let i=-1;i<=1;i++)R(x-6+i*14,y-11,13,9,'#b76750')}
 else if(['cabbage','flowers','burger','pizza'].includes(s)){for(let i=-2;i<=2;i++){let u=x+i*8;R(u-3,y-13,7,7,s==='cabbage'?'#799847':'#cc513c');R(u-2,y-14,4,3,s==='cabbage'?'#b4d977':gold)}}
 else if(s==='darts'||s==='records'){for(let i=0;i<4;i++)R(x-11+i*3,y-25+i*3,22-i*6,22-i*6,[ink,'#cc4934',cream,ink][i])}
 else if(s==='coat'){for(let i=0;i<4;i++){R(x-19+i*10,y-19,9,13,people[i].color);R(x-16+i*10,y-20,4,3,cream)}}
 else if(s==='box'||s==='bin'){R(x-16,y-20,32,24,s==='box'?'#b68756':'#3e665e');R(x-18,y-20,36,4,ink);R(x-2,y-16,4,18,'#ebd3a562')}
 else {R(x-13,y-23,26,21,ink);R(x-11,y-21,22,17,s==='jukebox'?'#c7543d':'#93abac');R(x-8,y-18,16,8,'#264354');R(x-5,y-16,9,2,gold);R(x+3,y-8,5,2,'#d14530')}
}
function building(h,d){
 let x=h.x*16,y=h.y*16,bar=d===6,home=d<4;
 if(!h.out){
 R(x+6,y+7,256,176,'#0d151c96');R(x,y,256,176,ink);
 let wall=bar?'#93453b':home?'#736056':'#476576';
 R(x+3,y+3,250,169,wall);R(x+3,y+2,250,4,'#adc0bb');
 R(x+16,y+16,224,144,bar?'#82523a':home?'#86624b':'#62777c');
 for(let i=0;i<14;i++)for(let j=0;j<9;j++){
 R(x+16+i*16,y+16+j*16,15,15,(i+j)%2?'#ffffff0d':'#11172112');
 if(bar||home)R(x+16+i*16,y+23+j*16,16,1,'#38272b42')
 }
 R(x+16,y+16,224,7,'#0e122348');R(x+112,y+160,32,16,'#997459');R(x+112,y+172,32,3,gold);
 for(let i of [25,185]){R(x+i,y+4,45,9,ink);for(let j=0;j<4;j++)R(x+i+2+j*11,y+5,9,6,bar?'#ffbf57':'#94c2c8')}
 for(let a of [0,241])for(let i of [33,95]){R(x+a+3,y+i,9,26,ink);R(x+a+4,y+i+2,7,22,'#ecc078')}
 R(x+87,y+48,82,81,bar?'#843837':home?'#6c4a49':'#45565f');R(x+90,y+51,76,75,bar?'#d28e4b':'#b0a585');R(x+92,y+53,72,71,bar?'#873938':'#4a505b');
 if(bar)for(let k=0;k<6;k++){R(x+102+k*10,y+58,5,6,'#cb7450');R(x+102+k*10,y+113,5,6,'#cb7450')}
 }else{
 R(x,y,256,176,'#587067');for(let i=0;i<15;i++)R(x+4+i*17,y+2,13,6,'#304051');
 if(d===15)R(x+87,y+18,82,92,'#366783')
 }
 tag(venues[d],x+128,y+12,bar?gold:cream);
 for(let s of h.spots){
 let u=s.x*16+8,v=s.y*16+8;prop(s.key,u,v);
 R(u-27,v+10,54,10,'#101925db');T(s.key.toUpperCase(),u,v+18,8,'#e1cf9d')
 }
 if(d===15){for(let i=0;i<7;i++)R(x+95+i*9,y+49+sin(i+t)*7,9,2,'#83bdc8')}
 if(bar){glow(x+55,y+44,100);glow(x+201,y+44,100)}
}
function sprite(p){
 let x=Math.round(p.x*16+8),y=Math.round(p.y*16+11),step=p.path.length?Math.sign(sin(t*18)):0;
 R(x-8,y-2,17,5,'#10141e83');for(let i of [-1,1]){R(x-2+3*i,y-6,5,6+step*i,ink);R(x-2+3*i,y-2+step*i,5,2,'#b58c69')}
 y+=step<0?1:0;R(x-8,y-16,16,12,ink);R(x-7,y-15,14,9,p.color);R(x-5,y-14,10,2,'#ffeaba7a');R(x-1,y-12,2,7,ink);
 R(x-7,y-26,14,12,ink);R(x-6,y-24,12,9,'#e2a270');R(x-7,y-26,14,5,['#a9382b','#91392d','#b2aea0','#e6ac50','#945b3a'][p.id]);R(x-8,y-23,16,2,ink);
 if(p.dir===2)R(x-6,y-21,12,6,'#765042');else{R(x-4+p.dir*2,y-20,2,2,ink);R(x+2+p.dir*2,y-20,2,2,ink);if(p.id%2===0)R(x-3,y-17,6,2,'#624030')}
 if(p===g.actor||p===talker||p===guest){tag(p.name,x,y-33,p===talker?gold:cream);if(p===g.actor){R(x-3,y-31,7,2,gold);R(x-1,y-29,3,2,gold)}}
}
let cx=0,cy=0,zoom=1;
function draw(){
 let a=g.actor,ax=a.x*16+8,ay=a.y*16+8;
 let target=wide?.245:a.path.length?.92:1.41;zoom+=(target-zoom)*.045;
 cx+=((wide?640:ax)-cx)*.11;cy+=((wide?512:ay)-cy)*.11;
 c.save();c.translate(288,165);c.scale(zoom,zoom);c.translate(-Math.round(cx),-Math.round(cy));
 R(-2000,-2000,6000,6000,'#263843');
 for(let i=-2;i<7;i++)for(let j=-2;j<7;j++){
 let x=i*320,y=j*256;
 if(Math.abs(x+160-cx)>310/zoom+160||Math.abs(y+128-cy)>185/zoom+128)continue;
 R(x+12,y,296,207,'#768081');R(x+15,y,290,204,'#45585b');
 for(let k=0;k<8;k++)R(x+k*40,y+230,21,2,'#c5bc9b');
 for(let k=0;k<6;k++){R(x-8,y+204+k*8,16,4,'#bdbdab');R(x-1,y+k*33,2,18,'#bdbdab')}
 for(let k of [21,297]){
 for(let l of [53,124,186]){R(x+k-3,y+l-4,6,11,'#231d24');R(x+k-9,y+l-18,18,16,'#203c36');R(x+k-6,y+l-22,12,13,'#416759')}
 R(x+k,y+186,3,18,ink);R(x+k-3,y+182,9,6,gold);glow(x+k,y+186,36)
 }
 if(i>=0&&i<4&&j>=0&&j<4){let d=slots.indexOf(i+j*4);building(towns[d],d)}
 }
 for(let i=0;i<4;i++){
 let x=(t*47+i*275)%1350-35,y=i*256+216;R(x,y,31,14,ink);R(x+2,y+2,27,10,['#9d4342','#61787d','#c58a46','#27333f'][i]);R(x+8,y+2,12,10,'#192b38');R(x+29,y+2,3,3,gold);
 for(let j=0;j<4;j++){let u=(t*17+i*147+j*305)%1280;R(u,y-20,7,8,ink);R(u+1,y-22,5,4,'#efbc84');R(u,y-17,7,3,people[j].color)}
 }
 if(g.hour>=20)R(0,0,1280,1024,'#11113626');
 for(let n of a.path){let [x,y]=xy(n);R(x*16+7,y*16+7,3,3,gold)}
 if(goal!==null){let [x,y]=xy(goal);R(x*16+3,y*16+1+sin(t*5)*2,10,3,gold)}
 for(let p of people)sprite(p);if(guest?.id===4)sprite(guest);
 if(g.weather!=='Overcast')for(let i=0;i<560;i++){
 let x=(i*67+t*19)%1280,y=(i*219+t*(g.weather==='Snow'?35:142))%1024;
 if(zones[cell(x>>4,y>>4)]<0)R(x,y,1,g.weather==='Rain'?5:1,'#d1ebfd8b')
 }
 c.restore()
}
cx=g.actor.x*16;cy=g.actor.y*16;
