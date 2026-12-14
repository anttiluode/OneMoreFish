'use strict';
// Välilän valssi — original minor-key waltz, scored in half-beats.
const harmony=[
 [38,53,57,62],[43,55,58,62],[36,52,55,60],[41,53,57,60],
 [34,50,53,58],[40,52,55,58],[33,52,55,61],[38,53,57,62]
];
const tunes=[
 [[69,0,65,64,62,0],[62,0,58,0,62,65],[67,0,64,0,60,62],[65,0,0,0,64,65],
 [70,0,69,65,62,0],[67,0,65,64,62,0],[61,0,64,0,69,67],[65,64,62,0,0,0]],
 [[62,0,65,0,69,72],[70,0,0,69,67,65],[64,0,67,0,72,70],[69,0,0,0,67,65],
 [62,0,65,0,70,69],[67,0,64,0,62,0],[61,0,57,0,61,64],[62,0,0,0,0,0]],
 [[57,0,0,0,53,0],[55,0,0,0,58,0],[60,0,0,0,55,0],[57,0,0,0,0,0],
 [58,0,0,0,62,0],[64,0,0,0,62,0],[61,0,0,0,57,0],[50,0,0,0,0,0]]
];
function mood(){
 if(!g.actor.cash||g.actor.box||g.tag==='reject'||g.tag==='grave')return 2;
 if(!walk&&(g.where===6||g.tag==='records'))return 1;
 return 0
}
function sound(){
 if(audio){audio.close();audio=null;return}
 const a=audio=new AudioContext(),master=a.createGain(),delay=a.createDelay(),wet=a.createGain();
 master.gain.value=.45;master.connect(a.destination);master.connect(delay);delay.delayTime.value=.24;
 wet.gain.value=.18;delay.connect(wet).connect(a.destination);
 const reed=a.createPeriodicWave(new Float32Array(7),Float32Array.from([0,1,.36,.19,.09,.04,.05]));
 function play(note,at,dur,level,type,detune=0){
  let o=a.createOscillator(),v=a.createGain();
  if(type==='reed')o.setPeriodicWave(reed);else o.type=type;
  o.frequency.value=440*2**((note-69)/12);o.detune.value=detune;
  let attack=type==='reed'?.073:.012;
  v.gain.setValueAtTime(.0001,at);v.gain.linearRampToValueAtTime(level,at+attack);
  v.gain.linearRampToValueAtTime(level*.65,at+dur*.66);v.gain.exponentialRampToValueAtTime(.0001,at+dur+.09);
  o.connect(v).connect(master);o.start(at);o.stop(at+dur+.1)
 }
 let next=a.currentTime+.06,bar=0;
 function schedule(){
  if(audio!==a){clearInterval(timer);return}
  if(a.state!=='running')return;
  master.gain.setTargetAtTime(voice&&talker? .19:.45,a.currentTime,.12);
  if(next>a.currentTime+.2)return;
  next=Math.max(next,a.currentTime+.02);
  let style=mood(),unit=30/[78,94,64][style],i=bar%8,ch=harmony[i],mel=tunes[style][i];
  play(ch[0],next,unit*1.94,.18,'triangle');
  for(let b of style===2?[2]:[2,4])for(let n of ch.slice(1))play(n,next+b*unit,unit*1.25,.04,style===1?'reed':'triangle');
  for(let j=0;j<6;j++){
   if(!mel[j])continue;
   let end=j+1;while(end<6&&!mel[end])end++;
   let n=mel[j],at=next+j*unit,dur=(end-j)*unit*.95;
   play(n,at,dur,.093,style===2?'triangle':'reed');
   if(style===1)play(n,at+.013,dur,.041,'reed',7);
   if(style===2||bar%16>=8)play(n+12,at,dur*.67,.028,'sine')
  }
  next+=6*unit;bar++
 }
 let timer=setInterval(schedule,80);if(paused)a.suspend();else a.resume();schedule()
}
