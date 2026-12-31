// The north yard follows the 2022 flight. The south pair follows
// the 2025 aerial. See docs/academy-west.md for the two dates.
import {busBays,graduationBay,halfWidth,halfLength,pitchCentres,pitchHalf,
  walkX,firstBay,bays,pitch} from './academy-west-plan.js';

let fleet,single,pitches,beds,paint,parking,lights,rungs;
function prepare(){
  function coaches(bays){
    const p=new Path2D();
    for(const [x,z] of bays)p.rect(x-halfWidth,z-halfLength,halfWidth*2,halfLength*2);
    return p;
  }
  fleet=coaches(busBays);single=coaches(graduationBay);
  beds=new Path2D();pitches=new Path2D();
  for(let z=-269;z<=-199;z+=10){
    beds.rect(272.885,z-3.815,1.45,7.63);
    beds.rect(275.875,z-4.32,.73,8.64);
  }
  for(const v of pitchCentres)pitches.rect(256.62,-120+v-14,13.76,28);
}
function detail(){
  paint=new Path2D();parking=new Path2D();lights=new Path2D();
  for(const v of pitchCentres){
    const z=v-120;
    paint.rect(256.8,z-pitchHalf,13.4,pitchHalf*2);
    paint.moveTo(256.8,z);paint.lineTo(270.2,z);
    paint.moveTo(265.62,z);paint.arc(263.5,z,2.12,0,2*Math.PI);
    for(const k of [-1,1]){
      paint.rect(258.98,z+k*pitchHalf,9.04,-k*3.71);
      paint.rect(261.19,z+k*pitchHalf,4.62,-k*1.89);
    }
  }
  rungs=new Path2D();
  rungs.rect(257.81,-284.18,.14,16.51);
  for(let i=0;i<=20;i++)rungs.rect(257.93,-284.18+i*.82,1.77,.14);
  for(const x of [2.26,6.18,10.1])parking.rect(257.5+x-.08,-284.63,.16,81.26);
  for(const z of [12.55,26.49,42.43,58.37,80.75])parking.rect(267.66,z-286,3.88,.16);
  for(let i=0;i<bays;i+=2){
    const z=firstBay+pitch*(i+.5);
    lights.moveTo(walkX+.56,z);lights.arc(walkX,z,.56,0,2*Math.PI);
  }
}

export function drawWestYards(g,s,graduation=false){
  if(!fleet)prepare();
  g.fillStyle='#b5b5a6';g.fillRect(257.5,-286,15,84);
  g.fillStyle='#e9dbc2';g.fillRect(263,-302.5,4,16.5);g.fillRect(271,-125,7,72);
  g.fillStyle='#d58e78';g.fillRect(256,-120,15,67);
  g.fillStyle='#6aaa83';g.fill(pitches);g.fill(beds);
  g.fillStyle='#f2bc45';g.fill(graduation?single:fleet);
  if(s<1.5)return;
  if(!paint)detail();
  g.fillStyle='#ffefc8';g.fill(parking);
  g.fillStyle='#709b98';g.fill(lights);g.fillRect(253.625,-254.24,2.31,4.28);
  g.lineWidth=Math.max(.13,.75/s);g.strokeStyle='#fffcec';g.stroke(paint);
  g.fillStyle='#ffda82';g.fill(rungs);
  for(const [x,z] of graduation?graduationBay:busBays){
    g.fillStyle='#405b61';g.fillRect(x-1.05,z-4.18,2.1,.66);
    g.fillStyle='#ffe095';g.fillRect(x-.81,z-.74,1.62,3.39);
  }
  g.strokeStyle='#926523';g.stroke(graduation?single:fleet);
}
