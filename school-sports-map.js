// Athletics deck above the garage. Reuse the 3D survey and practice
// court cutbacks without loading the sports meshes in the street atlas.
import {sportsLayout,paintedCourt,laneWidth,sideline} from './school-sports-layout.js';

function oval(path,d){
  const r=46.5-d;
  path.moveTo(305.5-r,-531.5);
  path.arc(305.5,-531.5,r,Math.PI,2*Math.PI);
  path.arc(305.5,-451.5,r,0,Math.PI);
  path.closePath();
}
function circle(p,x,z,r){
  p.moveTo(x+r,z);p.arc(x,z,r,0,2*Math.PI);
}
export function sportsMap(data){
  const layout=sportsLayout(data);
  if(!layout)return;
  const {old,courts}=layout;
  const track=new Path2D(),grass=new Path2D(),pads=new Path2D();
  oval(track,0);oval(grass,8*laneWidth);
  for(const x of [259,352-8*laneWidth])track.rect(x,-560,8*laneWidth,137);
  // Gate 5 to the gym apron, then east along the back of the hall.
  const walk=new Path2D('M250.5 -315V-321L254.1 -325V-351.5H253.25V-402H339V-398H350V-407H355V-398H394V-388H350V-394H336V-396H258.23V-351.5H260.6V-323L257.44 -315Z');
  const games=courts.map(paintedCourt);
  for(const {x,z,w,d} of games)pads.rect(x-w/2,z-d/2,w,d);
  let lanes,lines,keys;
  function detail(){
    lanes=new Path2D();lines=new Path2D();keys=new Path2D();
    for(let i=1;i<8;i++){
      oval(lanes,i*laneWidth);
      for(const x of [259+i*laneWidth,352-i*laneWidth]){
        lanes.moveTo(x,-560);lanes.lineTo(x,-531.5);
        lanes.moveTo(x,-451.5);lanes.lineTo(x,-423);
      }
    }
    lines.rect(273.5,-544,64,105);
    lines.moveTo(273.5,-491.5);lines.lineTo(337.5,-491.5);
    circle(lines,305.5,-491.5,9.15);
    for(const k of [-1,1]){
      const z=-491.5+52.5*k;
      lines.rect(285.34,z,40.32,-16.5*k);
      lines.rect(296.34,z,18.32,-5.5*k);
    }
    for(const {x,z,w,d,kind,half} of games){
      if(kind==='tennis'){
        lines.moveTo(x,z-d/2);lines.lineTo(x,z+d/2);
        lines.rect(x-w/2,z-d/2+1.4,w,d-2.8);
      }else{
        if(!half){lines.moveTo(x-w/2,z);lines.lineTo(x+w/2,z)}
        if(kind==='basketball'){
          if(!half)circle(lines,x,z,1.8);
          keys.rect(x-2.45,z-d/2,4.9,5.8);
          if(!half)keys.rect(x-2.45,z+d/2-5.8,4.9,5.8);
        }
      }
    }
  }
  function draw(g,s){
    g.fillStyle='#ebdfca';g.fillRect(355.9,-580,40.5,173.5);
    g.fill(walk);g.fillRect(350,-406.5,10.1,2.5);
    g.fillStyle='#b9b2a2';g.fillRect(253.48,-549,3.75,53);g.fillRect(253.48,-487,3.75,54);
    g.fillStyle='#d89b85';g.fillRect(341,-388,51,sideline+388);g.fill(track);
    g.fillStyle='#9dc793';g.fill(grass);
    g.fillStyle='#80b7a4';g.fill(pads);
    if(s<1.5)return;
    if(!lines)detail();
    g.fillStyle='#d39278';g.fill(keys);
    g.strokeStyle='#ffffef';g.lineWidth=Math.max(.16,.85/s);
    g.stroke(pads);g.stroke(lines);
    if(s>=2.5){g.strokeStyle='#fff5dcaa';g.lineWidth=.65/s;g.stroke(lanes)}
  }
  return {old,draw};
}
