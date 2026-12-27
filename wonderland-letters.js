// Freestanding letters on 钟屏岔道. Outlines are in arbitrary design units
// with cap height 20. Holes are through-openings in the steel letters.
import {ExtrudeGeometry,Shape,Path,Matrix4,Vector2} from './lib/three.module.min.js';

const circle=(r,n)=>Array.from({length:n},(_,i)=>[10+r*Math.cos(i*2*Math.PI/n),10+r*Math.sin(i*2*Math.PI/n)]).flat();
const arc=(r,a,b)=>Array.from({length:19},(_,i)=>{
  const t=a+(b-a)*i/18;
  return [10+r*Math.cos(t),10+r*Math.sin(t)];
}).flat();
const glyphs={
  C:[[...arc(10,.77,5.51),...arc(4.24,5.51,.77)]],
  L:[[0,0,14,0,14,5.4,6.3,5.4,6.3,20,0,20]],
  I:[[0,0,6.2,0,6.2,20,0,20]],
  F:[[0,0,6.2,0,6.2,7,14,7,14,12,6.2,12,6.2,14.8,15,14.8,15,20,0,20]],
  O:[circle(10,24),circle(4.33,20)],
  R:[[0,0,6.2,0,6.2,6.1,10.55,0,17.65,0,12.43,7.16,15.1,9,16.2,11.5,
    16.22,14.5,15,17.12,12.7,19.11,9.6,20,0,20],[6.2,10,8.6,10,10,10.8,10.5,12.69,10,14.3,8.6,14.9,6.2,14.9]],
  D:[[0,0,9.5,0,13,1,16.2,3.1,18,6.45,18.6,10,18,13.5,16.2,16.86,13,19,9.5,20,0,20],
    [6.3,5.37,8.71,5.37,11.18,6.7,12.22,10,11.18,13.27,8.71,14.63,6.3,14.63]],
  W:[[0,20,6.69,0,12.52,0,15.42,10,18.51,0,24.3,0,30.99,20,24.3,20,21.1,9,18.5,20,12.47,20,9.8,9,6.61,20]],
  N:[[0,0,6,0,6,9.52,13.6,0,19,0,19,20,13.1,20,13.1,10.2,5.4,20,0,20]],
  E:[[0,0,15,0,15,5.25,6,5.25,6,7.8,14,7.8,14,12.33,6,12.33,6,14.8,15,14.8,15,20,0,20]],
  A:[[0,0,6.5,0,7.5,3.11,13.2,3.11,14.2,0,20.8,0,13.3,20,7.5,20],[8.3,7.4,12.3,7.4,10.3,13.1]]
};
const text='CLIFFORD WONDERLAND',scale=.0998;
const tints={5:'#ec3739',7:'#f1a123',10:'#a4c83b',12:'#318cc7',18:'#27a979'};
const cx=306.64,cz=-997.48,yaw=Math.atan2(-17.9,-45.8),C=Math.cos(yaw),S=Math.sin(yaw);
const pt=(u,v=0)=>[cx+C*u+S*v,cz-S*u+C*v];
const path=a=>Array.from({length:a.length/2},(_,i)=>new Vector2(a[2*i]*scale,a[2*i+1]*scale));

function matched(road){
  return road?.n==='钟屏岔道'&&road.w===11&&road.p[1]?.join()==='309.4,-1008.3'&&
    road.p[2]?.join()==='355.2,-1026.2';
}

// Retain the original item order and relocate the trees rather than
// reseeding the traffic and planting elsewhere in the estate.
export function letterVerge(t,road){
  if(t.x<278||t.x>346||t.z> -984||t.z< -1036||t.k>3||!matched(road))return;
  if(t.k===3){
    if(t.x===316&&t.z===-1004.4)[t.x,t.z]=pt(-20.49,1.94);
    return;
  }
  const v=(t.x-cx)*S+(t.z-cz)*C;
  if(v> -2.3&&v<2.1){
    t.x-=S*8.9;t.z-=C*8.9;t.s*=1.25;
  }else if(v>15.4&&v<18.2){
    t.s*=.42;
    if(t.x===302.2)t.x+=2.2;
    t.x+=S*2.18;t.z+=C*2.18;
  }
}

export function wonderlandLetters({roads,box,put,ground,solid}){
  if(!matched(roads?.[288]))return [];
  let cursor=0;
  const letters=[];
  for(const [i,glyph]of [...text].entries()){
    if(glyph===' '){cursor+=.837;continue}
    const [outside,...holes]=glyphs[glyph];
    const shape=new Shape(path(outside));
    shape.holes=holes.map(loop=>new Path(path(loop)));
    letters.push({shape,tint:tints[i]??'#f4f2ea',start:cursor});
    cursor+=Math.max(...outside.filter((_,j)=>!(j%2)))*scale+.11;
  }
  const width=cursor-.11,y=ground(cx,cz)+.386;
  for(const {shape,start,tint}of letters){
    const geom=new ExtrudeGeometry(shape,{depth:.387,bevelEnabled:true,bevelSegments:1,
      bevelSize:.017,bevelThickness:.022});
    const [x,z]=pt(start-width/2,-.1935);
    put('white',geom,new Matrix4().makeRotationY(yaw).setPosition(x,y,z),tint);
  }
  box('plain',cx,y-.736,cz,width+.22,.602,.74,'#757565',yaw);
  box('metal',cx,y-.14,cz,width+.17,.14,.58,'#5f6256',yaw);
  solid(cx,cz,width+.22,.76,yaw);
  const items=[];
  // A continuous shaded background behind the white faces. Leave the
  // grass strip directly in front of the letters clear.
  for(let i=-6;i<=6;i++){
    const [x,z]=pt(i*3.69,-2.05);
    box('hedge',x,ground(x,z)-.13,z,3.75,1.34+.1*Math.sin(i),1.71,[.68,.82,.74],yaw);
    const [a,b]=pt(i*3.69,-4.83-1.4*Math.sin(i*4));
    items.push({x:a,z:b,k:0,s:1.04+.18*Math.cos(i*2.15),c:[.58,.72,.66],azimuth:i*1.37});
    for(const t of [-1,1]){
      const [X,Z]=pt(i*3.69+t*.92,-1.92);
      items.push({x:X,z:Z,k:2,s:1.47+.29*Math.sin(i*5+t),c:[.81,.87,.53],azimuth:i*2.9+t});
    }
  }
  return items;
}
