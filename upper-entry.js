import {highX,highZ,highY} from './secondary-stair.js';

// The school facilities photo faces the silver-framed entrance from
// the circular lawn. Anchor the passage on that same north-south line.
export const upperX=307.65,upperZ=-188.04;
export const upperY=ground=>ground(upperX,-174.15)+.22;

// The survey joins the light well to the facade with a pair of lines
// 20 cm apart. Above the corridor keep the original building. At the
// walking level the lines would slice through the hall and the desks.
export function upperDoorWall(batch,a,b,n,bottom,top,ground,paint,
  coords=[[0,0],[1,0],[1,1],[0,1]],shade){
  const [x,z]=a,[u,v]=b;
  const north=z===highZ&&v===highZ&&Math.min(x,u)<highX&&Math.max(x,u)>highX;
  const seam=x===u&&(x===307||x===307.2)&&Math.max(z,v)===-188;
  if(!north&&!seam&&(Math.min(z,v)< -188.31||Math.min(x,u)>upperX+1.01||
    Math.max(x,u)<upperX-1.01||u===x))return false;
  const quad=([x,z],[u,v],lo,hi)=>{
    if(hi>lo&&(x!==u||z!==v))
      batch.quad([x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z],n,coords,paint,undefined,shade);
  };
  let from=a,to=b;
  if(seam){
    if(z<v)from=[x,-207.76];
    else to=[x,-207.76];
  }else{
    const at=t=>[x+t*(u-x),z+t*(v-z)];
    const centre=((north?highX:upperX)-x)/(u-x),radius=1.01/Math.abs(u-x);
    if(centre>radius)from=at(centre-radius);
    if(centre+radius<1)to=at(centre+radius);
  }
  const floor=north?highY(ground):upperY(ground);
  quad(a,from,bottom,top);
  quad(to,b,bottom,top);
  quad(from,to,bottom,Math.min(top,floor-.012));
  quad(from,to,Math.max(bottom,floor+(north?2.41:seam?3.62:2.53)),top);
  return true;
}

// Pairs of tall framed side lights, four divisions each, with a
// continuous row of short lights over the clear central passage.
export function upperPortal({block}){
  const silver='#acb4b5',glass='#40585c',rim='#647175';
  const frame=(x,y,w,h,z=.294,d=.085,c=silver)=>block(x,y,z,w,h,d,c,'metal');
  for(const s of [-1,1]){
    const x=s*1.427;
    frame(x,-.14,.966,2.744,.103,.162,glass);
    for(let j=0;j<=2;j++)frame(s*(.94+.486*j),.053,.056,2.518);
    for(let j=0;j<=4;j++)frame(x,.088+j*.612,1.01,.056);
    frame(x,.105,.911,.151,.32,.051,rim);
    frame(.927*s,.091,.058,2.472,.064,.572,rim);
    frame(2.677*s,-.142,1.515,3.55,.102,.162,glass);
  }
  frame(0,2.55,3.86,.796,.111,.17,glass);
  frame(0,3.315,6.88,1.057,.103,.17,rim);
  for(let j=-4;j<=4;j++)frame(j*.478,2.52,.052,.812);
  for(const y of [2.535,3.32])frame(0,y,3.867,.076);
  frame(0,2.508,1.875,.081,.046,.568);
  // A shallow stone threshold with a slim contrasting tread strip.
  block(0,-.093,.47,3.786,.184,.721,'#b8ad9a');
  frame(0,.091,3.713,.006,.736,.039,rim);
  frame(0,.091,3.713,.006,.642,.039,rim);
}
