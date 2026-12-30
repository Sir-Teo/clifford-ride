import {SphereGeometry} from './lib/three.module.min.js';

// 13S, west of the first long row on the east side. See ac-unmatched.md.
// Fit the camera-facing entrance to the continuous opening between roofs.
const x=1066.84,a=-83.941,b=-48.575;
export function aquPassageLift(u,z){
  return u>=x-.86&&u<=x+.86&&z>=a&&z<=b ? .209 : 0;
}

export function passageVerge(items){
  const tree=items.find(t=>t.k===0&&t.x===1066.3&&t.z===-49.5);
  if(tree)tree.x=1063.47;
  // Clipped planting at the mouth with low tufts along the west wall.
  for(const s of [-1,1])for(let j=0;j<12;j++){
    const u=x+s*(1.47+.13*Math.sin(j*7)),z=-49.22-j*.74;
    items.push({x:u,z,k:2,s:.52+.1*Math.cos(j),azimuth:j*2.1,stretch:1.12,
      c:[.79,.92,.68],fuxiang:true});
  }
}

export function aquPassage({ground,buf,lin,put,at,cyl,solid,canopyLamps}){
  const u=1064.75,z=-58.54,y=ground(u,z);
  cyl('plain',u,y-.05,z,.049,2.49,'#364037',7);
  cyl('plain',u,y+2.39,z,.054,.11,'#465147',8,.137);
  put('white',new SphereGeometry(.181,8,5),at(u,y+2.64,z),'#fff5df');
  canopyLamps.push({x:u,z,h:2.64});
  solid(u,z,.12,.12);
  const p=buf('pave',x,-66),stone=lin('#bdb7a9'),edge=lin('#ded2b8');
  const pt=(u,z,h=.209)=>[x+u,ground(x+u,z)+h,z];
  const face=(q,n,c)=>p.quad(...q,n,q.map(([X,Y,Z])=>[X*.61,(Z+Y)*.61]),c);
  for(let i=0;i<12;i++){
    const l=a+(b-a)*i/12,r=a+(b-a)*(i+1)/12;
    face([pt(-.76,l),pt(-.76,r),pt(.76,r),pt(.76,l)],[0,1,0],stone);
    for(const s of [-1,1]){
      const u=s*.86,v=s*.76,L=s>0?l:r,R=s>0?r:l;
      face([pt(v,L),pt(v,R),pt(u,R),pt(u,L)],[0,1,0],edge);
      face([pt(u,L),pt(u,R),pt(u,R,-.04),pt(u,L,-.04)],[s,0,0],stone);
    }
  }
  for(const s of [-1,1]){
    const z=s<0?a:b,u=.86*s;
    face([pt(-u,z),pt(-u,z,-.04),pt(u,z,-.04),pt(u,z)],[0,0,s],edge);
  }
}
