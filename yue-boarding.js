// 月明轩. The lamp and timetable stand on opposite sides of the walk.
// Use the shelter's straight frame so the slabs and the collision surface
// meet at the same shallow fall, including behind the poster cases.
import {yueFringe} from './yue-banks.js';
const X=-996.1,Z=692,L=Math.hypot(15.4,16.8),u=-15.4/L,v=-16.8/L;
const point=(s,t)=>[X+s*u-t*v,Z+s*v+t*u];
const angle=Math.atan2(-v,u);
const start=-31.95,end=-11.25;
// Splay the back edge towards the existing footway where the beds end.
const limit=s=>7.96-.664*Math.max(start-s,s-end,0);
const level=t=>.283-.023*Math.max(0,t-5.83);
export function boardingLift(x,z){
  if(x< -989||z<694||x> -966||z>717)return 0;
  const s=(x-X)*u+(z-Z)*v,t=(z-Z)*u-(x-X)*v;
  return s>=start-2.5&&s<=end+2.5&&t>=4.51&&t<=limit(s)?level(t):0;
}

export function boardingGarden(env){
  const {ground,box,buf,lin,cyl,solid}=env;
  const floor=(s,t)=>ground(...point(s,t));
  function block(s,t,y,w,h,d,c,m='metal',pitch=0){
    const [x,z]=point(s,t);
    box(m,x,y,z,w,h,d,c,angle,pitch);
  }
  function post(s,t,r,h,c,y=0){
    const [x,z]=point(s,t);
    cyl('metal',x,ground(x,z)+y,z,r,h,c,10);
  }
  const path=buf('pave',-978,706);
  const P=(s,t)=>{
    const [x,z]=point(s,t);
    return [x,ground(x,z)+level(t),z];
  };
  for(let i=0;i<26;i++){
    const a=start+(end-start)*i/26,b=start+(end-start)*(i+1)/26;
    for(const t of [4.51,5.2,5.89,6.58,7.27]){
      const q=[P(a,t),P(a,t+.69),P(b,t+.69),P(b,t)];
      path.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.323,z*.323]),lin('#cbc5bc'));
    }
    // The old walk stops short of the burgundy bed.
    const s=(a+b)/2;
    block(s,7.975,floor(s,7.975)-.144,b-a+.016,.414,.116,'#a59a88','plain');
  }

  for(const [s,d] of [[start,-1],[end,1]]){
    for(let i=0;i<4;i++){
      const a=s+d*i*.625,b=a+d*.625;
      const q=[P(a,4.51),P(a,limit(a)),P(b,limit(b)),P(b,4.51)];
      if(d<0)q.reverse();
      path.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.323,z*.323]),lin('#cbc5bc'));
    }
  }

  // The short planting pocket stops at the side frame, clear of the
  // through path behind the shelter and the standing space beneath it.
  const bed=-18.69,edge=5.45,[bx,bz]=point(bed,edge),base=floor(bed,edge)+level(edge);
  block(bed,edge,base-.032,.742,.108,.798,'#726c5b','plain');
  block(bed,edge,base+.067,.711,.19,.737,'#8baf67','hedge');
  if(env.mats?.dquFoliage)yueFringe(env,bx,bz,.67,.446,.312,false,.338);
  solid(bx,bz,.742,.798,angle);

  const silver='#a2aaa6';
  // Conduit, service collar and a shallow angled arm over the waiting box.
  const a=-17.06,t=4.93,Y=floor(a,t);
  post(a,t,.123,.69,'#677476',.17);
  post(a,t,.095,6.49,silver,.7);
  post(a,t,.118,.208,'#c9c6b6',1.35);
  block(a,t-.64,Y+7.213,.072,.073,1.41,silver,'metal',.158);
  block(a,t-1.416,Y+7.313,.29,.106,.702,'#64706e','metal',.158);
  block(a,t-1.441,Y+7.27,.231,.061,.548,'#f1efdb','white',.158);
  const [x,z]=point(a,t-1.441);
  env.canopyLamps?.push({x,z,h:Y+7.252-ground(x,z)});
  solid(...point(a,t),.214,.214,angle);

  // Dark framed public notice case in the bank. The individual sheets
  // are schematic. The lettering on them is too small to transcribe.
  const n=-16.46,b=8.23,H=floor(n,b);
  for(const du of [-.87,.87])post(n+du,b,.049,2.28,'#504940');
  solid(...point(n,b),1.97,.154,angle);
  block(n,b,H+.837,1.961,1.304,.119,'#443e34');
  block(n,b-.071,H+.916,1.812,1.139,.027,'#bfaa7c');
  block(n,b,H+2.118,2.054,.071,.33,'#675c4e');
  const print=buf('plain',...point(n,b)),colour=lin('#758679');
  const face=(s,h)=>{const [x,z]=point(s,b-.115);return [x,H+h,z]};
  for(const [i,c] of ['#a3bda0','#d8dfdd','#ece7d3'].entries()){
    const s=n+(i-1)*.572;
    block(s,b-.091,H+1.041,.511,.899-i*.05,.019,c);
    for(let j=0;j<5;j++){
      const h=1.26+j*.116,w=(.382-.057*(j%3))/2;
      print.quad(face(s-w,h),face(s-w,h+.027),face(s+w,h+.027),face(s+w,h),
        [v,0,-u],[[0,0],[0,1],[1,1],[1,0]],colour);
    }
  }

  // Two round shrubs rise out of the lighter low edging. Leave an
  // opening right across the footway between the two white end frames.
  for(const [a,b,t,red] of [[start,-22.31,5.028,false],[-17.01,-13.21,5.38,false],
      [start,-12.83,8.885,true]]){
    const count=Math.ceil((b-a)/.62),pitch=(b-a)/count;
    for(let i=0;i<count;i++){
      const s=a+(i+.5)*pitch,[x,z]=point(s,t),y=ground(x,z);
      block(s,t,y+.05,pitch+.037,red?1.061:.604,red?1.28:.84,red?'#975762':'#b3ca68','hedge');
      if(env.mats?.dquFoliage)yueFringe(env,x,z,i*4.79,red?.925:.577,red?1.09:.543,red,red?.194:.244);
    }
  }
  for(const [s,t,r] of [[-24.47,4.99,.636],[-30.57,5.04,.613]]){
    const [x,z]=point(s,t),h=ground(x,z)+.973;
    env.ball?.('hedge',x,h,z,r,'#cee27c',.957);
    if(env.mats?.dquFoliage)for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      yueFringe(env,x+Math.sin(a)*r*.788,z+Math.cos(a)*r*.788,j,.217,.416,false,.76);
    }
  }
}

// Continue from the existing gate pier at gate(-13.25,2.18). The wall
// descends along the open lawn, clear of the first curved ground floor.
export function boardingFence({box,solid,ground}){
  const s=-12.392,t=14.962,span=3.31;
  for(let i=1;i<=5;i++){
    const a=s-i*span,[x,z]=point(a,t),Y=ground(x,z);
    box('plain',x,Y-.39,z,.509,3.116,.54,'#cec5ae',angle);
    box('plain',x,Y+2.694,z,.573,.239,.598,'#b5b1a6',angle);
    box('white',x,Y+2.922,z,.625,.127,.659,'#ebe5d7',angle);
    box('metal',x,Y+3.045,z,.607,.046,.644,'#65655d',angle);
    const h=ground(...point(a+span,t)),dy=h-Y;
    const [X,Z]=point(a+span/2,t);
    const tilt=Math.atan(dy/span);
    for(const y of [.243,2.04,2.38])
      box('metal',X,Y+dy/2+y,Z,Math.hypot(span,dy),.067,.071,'#37403e',angle,0,tilt);
    box('plain',X,Y+dy/2-.272,Z,Math.hypot(span,dy),.565,.239,'#a8a396',angle,0,tilt);
    for(let j=0;j<18;j++){
      const d=.346+j*.154,[x,z]=point(a+d,t);
      box('metal',x,Y+dy*d/span+.222,z,.043,2.378,.048,'#273434',angle);
    }
    solid(X,Z,span,.25,angle);
  }
}
export function boardingTrees(){
  return [[-16.24,11.22,1.1],[-22.14,10.73,1.23],[-26.6,12.27,1.18],[-31.34,10.81,1.07]]
    .map(([s,t,size])=>{const [x,z]=point(s,t);return {x,z,k:0,s:size,crown:0,stretch:1.07}});
}
