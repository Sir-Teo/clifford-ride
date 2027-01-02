// Athletics deck above the garage. Reuse the 3D survey and practice
// court cutbacks without loading the sports meshes in the street atlas.
import {lane,mouth,kerb,gap,railings,backGate,wall,wallX} from './school-east-plan.js';
import {barYardMap} from './school-bar-yard.js';
import {sportsLayout,paintedCourt,laneWidth,sideline,hallPost,postZ,tileBands,crossBands,binX,binZ} from './school-sports-layout.js';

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
  const walk=new Path2D('M250.5 -315V-321L254.1 -325V-351.5H253.25V-402H339V-398H350V-407H355V-402H398V-399.6H358.4V-384H341V-388H350V-394H336V-396H258.23V-351.5H260.6V-323L257.44 -315Z');
  // Covered walk, its corner and the return to the Gate 5 plaza.
  walk.rect(334.73,-390.15,4.8,48.81);
  walk.rect(334.6,sideline,4.15,-327-sideline);
  walk.rect(338.75,sideline,62.01,-336.53-sideline);
  // Barrier lanes and the footpath under the east edge of the deck.
  walk.rect(lane.l,-588.5,lane.r-lane.l,mouth.s+.3+588.5);
  walk.rect(kerb+.1,mouth.s+.3,lane.path-kerb-.1,lane.s-mouth.s-.3);
  walk.rect(lane.path,gap.n,gap.r-lane.path,gap.s-gap.n);
  grass.rect(342.4,-338.217,50,1.47);
  grass.rect(405.45,railings.n+.4,1.1,backGate.n-railings.n-.7);
  grass.rect(405.45,backGate.s+.3,1.1,-349.3-backGate.s);
  for(let i=0;i<8;i++)grass.rect(339.435,(postZ(i)+postZ(i+1))/2-2.092,1.11,4.184);
  const games=courts.map(paintedCourt);
  for(const {x,z,w,d} of games)pads.rect(x-w/2,z-d/2,w,d);
  let lanes,lines,keys,posts,bands;
  function detail(){
    lanes=new Path2D();lines=new Path2D();keys=new Path2D();
    posts=new Path2D();bands=new Path2D();
    for(let i=0;i<=9;i++){
      posts.rect(hallPost-.2755,postZ(i)-.2755,.551,.551);
    }
    for(const x of binX)posts.rect(x-.555,binZ-.236,1.11,.472);
    posts.rect(400.65,-338.54,2.32,3.2);
    posts.rect(404.8,-388.195,.4,62.79);
    posts.rect(wallX-.13,wall.n,.26,wall.s-wall.n);
    posts.rect(railings.x-.1,railings.n,.2,railings.s-railings.n);
    for(const z of tileBands)bands.rect(338.75,sideline+z,62.01,.193);
    for(const x of crossBands)bands.rect(338.75+x,sideline,.191,-336.53-sideline);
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
    if(s>=1.5&&!lines)detail();
    g.fillStyle='#ebdfca';g.fillRect(355.9,-580,40.5,173.5);
    g.fill(walk);g.fillRect(350,-406.5,10.1,2.5);
    g.fillStyle='#b9b2a2';g.fillRect(253.48,-525.2,3.75,29.2);g.fillRect(253.48,-487,3.75,54);
    g.fillStyle='#d89b85';g.fillRect(339.53,-384,56.16,sideline+384);g.fill(track);
    barYardMap(g,s);
    if(s>=1.5){g.fillStyle='#bf8380';g.fill(bands)}
    g.fillStyle='#9dc793';g.fill(grass);
    g.fillStyle='#80b7a4';g.fill(pads);
    if(s<1.5)return;
    g.fillStyle='#6d766e';g.fill(posts);
    g.fillStyle='#d39278';g.fill(keys);
    g.strokeStyle='#ffffef';g.lineWidth=Math.max(.16,.85/s);
    g.stroke(pads);g.stroke(lines);
    if(s>=2.5){g.strokeStyle='#fff5dcaa';g.lineWidth=.65/s;g.stroke(lanes)}
  }
  return {old,draw};
}
