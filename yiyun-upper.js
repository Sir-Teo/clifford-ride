// The continuation of the booth 129 drive. A section is [north x,z,
// south x,z], with the skew first seam shared with the original drive.
import {ground} from './road-surface.js';
const sections=[
  [-1083.355248,649.664559,-1079.639491,655.641426],
  [-1092,650.57,-1092,656.75],
  [-1102,651.24,-1102,657.64],
  [-1119.4,651.24,-1119.4,657.64],
  [-1131,647.71,-1131,654.11],
  [-1144,643.58,-1144,649.98]
];
const start=-1102,end=-1119.4,front=651.24,back=645.62;
const fleet=[['#323234',1],['#f0c126',0],null,['#c4c1bb',1],['#ac4338',0],['#222225',2]];
const lerp=(a,b,t)=>a+(b-a)*t;
const centre=i=>start-2.9*(i+.5);
const at=(a,b,t)=>a.map((u,i)=>lerp(u,b[i],t));
export function onUpper(x,z,pad=0){
  if(x< -1144-pad||x> -1079.63+pad||z<643-pad||z>658+pad)return false;
  if(x<=start+pad&&x>=end-pad&&z>=back-pad&&z<=front+pad)return true;
  for(let j=1;j<sections.length;j++){
    const [a,b,c,d]=sections[j-1],[e,f,,h]=sections[j];
    if(x<e-pad||x>lerp(a,c,(z-b)/(d-b))+pad+.000001)continue;
    if(z>=lerp(b,f,(x-a)/(e-a))-pad&&z<=lerp(d,h,(x-c)/(e-c))+pad)return true;
  }
  return false;
}

// A shallow crossfall over the bays and the aisle keeps all four tyres
// against the same plane. Ease the outer end back to natural ground.
function bed(x,z,h){
  if(x> -1083.4)return h;
  const y=x> -1092?54.09-(x+1092)*.206:x>start?54.92-(x-start)*.083:54.92+(x-start)*.071;
  const slope=Math.max(0,end-x);
  const top=y-.097*slope+.024*(z-front+.307*slope);
  return h+Math.max(0,top-h)*Math.min(1,(x+1144)/6,(-1083.4-x)/2);
}
export function upperLift(x,z){
  if(!onUpper(x,z))return 0;
  const h=ground(x,z);
  return .171+bed(x,z,h)-h;
}
export const yiyunBed=base=>(x,z)=>{
  const h=base(x,z);
  return onUpper(x,z)?bed(x,z,h):h;
};
export function upperCars(paint){
  const row=[];
  for(const [i,car] of fleet.entries())if(car){
    const q=[Math.round(10*centre(i)),6484,4,0];
    row.push(q);
    paint.set(q,{yiyunBay:true,parkModel:car[1],c:car[0].slice(1).match(/../g).map(v=>(parseInt(v,16)/255)**2.2)});
  }
  return row;
}
export function upperDrive(W){
  const B=W.buf('lane',-1110,652),C=W.buf('plain',-1110,652);
  const grid=W.buf('westPaver',-1110,648);
  const top=(x,z)=>[x,bed(x,z,W.ground(x,z))+.171,z];
  function edge(a,b){
    const foot=([x,,z])=>[x,W.ground(x,z)-.09,z];
    const l=Math.hypot(a[0]-b[0],a[2]-b[2]),n=[(b[2]-a[2])/l,0,(a[0]-b[0])/l];
    const uv=[[0,0],[1,0],[1,1],[0,1]];
    C.quad(a,b,foot(b),foot(a),n,uv,[.268,.237,.206]);
    C.quad(b,a,foot(a),foot(b),n.map(v=>-v),uv,[.268,.237,.206]);
  }
  function section(a,b,n,k,exclude=-1){
    function pt(i,j){
      const [x,z,u,v]=at(a,b,i/n);
      return top(lerp(x,u,j/k),lerp(z,v,j/k));
    }
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
      if(exclude===1){
        // Five dotted dividers on worn grass blocks. The surface is the
        // actual tyre support, sharing its edges with the concrete lane.
        grid.quad(...q,[0,1,0],q.map(([x,,z])=>[x*1.42,z*1.42]),
          j===0?[.48,.422,.304]:[.416,.412,.231]);
      }else B.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.643,z*.643]),[.304,.249,.208]);
      if(!j&&exclude!==0)edge(q[0],q[1]);
      if(j===k-1&&exclude!==1)edge(q[2],q[3]);
      if(exclude===1&&i===0)edge(q[0],q[3]);
      if(i===n-1&&(exclude===1||b[0]===-1144))edge(q[1],q[2]);
    }
  }
  for(let i=1;i<sections.length;i++)section(sections[i-1],sections[i],i===3?6:12,i===3?2:6,i===3?0:-1);
  section([start,back,start,front],[end,back,end,front],6,2,1);
  // Return the bed along the exposed edge of the bend.
  for(const i of [1,3,4]){
    const a=sections[i],b=sections[i+1];
    const n=5,l=Math.hypot(a[0]-b[0],a[1]-b[1])/n,az=Math.atan2(b[1]-a[1],a[0]-b[0]);
    for(let j=0;j<n;j++){
      const [x,z]=at(a,b,(j+.5)/n),y=top(x,z)[1];
      W.box('hedge',x,y-.38,z,l+.041,.969,.46,'#74934a',az,0,i===1?-.083:.137);
      W.solid(x,z,l,.46,az);
    }
  }
  for(const x of [start,end]){
    W.box('hedge',x,top(x,648.43)[1]-.21,648.43,.31,.872,5.61,'#74934a',0,-.024);
    W.solid(x,648.43,.31,5.61,0);
  }
  // Two blue bins against the kerb beyond the dark end car.
  for(const x of [-1122.15,-1122.86]){
    const z=front+(x-end)*.304+.72,y=top(x,z)[1];
    W.box('plain',x,y-.045,z,.55,.924,.576,'#246397',-.295);
    W.box('plain',x,y+.876,z,.611,.078,.636,'#183c68',-.295);
    W.solid(x,z,.57,.6,-.295);
  }
  // Short pale dividers at the perpendicular stalls. The planted edge
  // closes the exposed side of the retaining wall behind the cars.
  for(let j=0;j<=6;j++){
    const x=start-2.9*j;
    if(j>0&&j<6)for(let i=0;i<14;i++){
      const z=646.13+.37*i;
      const mark=(u,v)=>[u,top(u,v)[1]+.012,v];
      C.quad(mark(x-.051,z),mark(x-.051,z+.135),mark(x+.051,z+.135),mark(x+.051,z),
        [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[.78,.743,.681]);
    }
    if(j===6)break;
    const X=centre(j),y=top(X,back)[1];
    W.box('hedge',X,y-.16,back,2.94,.891,.51,'#759653',0,0,.071);
    W.solid(X,back,2.9,.51,0);
  }
}
