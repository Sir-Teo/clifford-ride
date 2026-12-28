import {roadBrush} from './road-brush.js';
// 山泉居. Both residential branches are signed for two-way traffic.
// At the north fork the two red discs face back into the development.
import {noEntry} from './garden-traffic.js';
import {straightAhead} from './aqu-corner.js';
import {paintRect} from './road-markings.js';
import {at} from './road-surface.js';
import {inlet} from './road-wear.js';

export const poles=[
  [-1159.42,131.83,-.97,'closed'],[-1155.37,142.93,-.97,'closed'],
  [-1178.05,127.71,.63,'both'],[-1172.97,197.22,2.14,'both'],
  [-1153.9,194.32,-2.16,'ahead']
];
const green='#1b423b',grey='#a5a8a4';
function disc(g,r,c){
  g.beginPath();g.arc(50,50,r,0,Math.PI*2);g.fillStyle=c;g.fill();
}
function twoWay(g,w,h){
  g.scale(w/100,h/100);
  disc(g,50,grey);
  disc(g,48,'#185399');
  g.fillStyle='#efefdc';
  for(const s of [1,-1]){
    g.beginPath();
    for(const [u,v] of [[-5,28],[5,28],[5,-11],[14,-9],[0,-32],[-14,-9],[-5,-11]])
      g.lineTo(50+s*(17+u),50+s*v);
    g.closePath();g.fill();
  }
}
function back(g,w,h){
  g.scale(w/100,h/100);
  disc(g,50,grey);
}

export function forkSigns(W){
  const {box,cyl,ground,sign,walls}=W;
  for(const [x,z,yaw,kind] of poles){
    const base=ground(x,z),y=base+2.25,dx=Math.sin(yaw),dz=Math.cos(yaw);
    cyl('metal',x,base-.19,z,.044,2.738,green,12);
    cyl('metal',x,base-.15,z,.084,.492,green,12);
    walls.push([x-.059*dz,z+.059*dx,x+.059*dz,z-.059*dx]);
    for(const h of [-.16,.16])
      box('metal',x+.037*dx,y+h,z+.037*dz,.48,.035,.075,'#797f77',yaw);
    if(kind==='closed')noEntry(W,x+.086*dx,y,z+.086*dz,yaw);
    else{
      sign('',x+.093*dx,y,z+.093*dz,yaw,.76,.76,
        {draw:kind==='ahead'?straightAhead:twoWay,streetPlate:true,glow:.135,day:.045});
      sign('',x+.074*dx,y,z+.074*dz,yaw+Math.PI,.76,.76,{draw:back,glow:0});
    }
  }
}

// Distances and lateral offsets fitted to the visible groups of lids.
// The two arms meet the ring obliquely. Keep each cast collar entirely
// on one ribbon, including where two sections of pavement overlap.
export const covers={
  12:[[21.02,-.245],[5.91,-1.13],[1.37,-.98]],
  15:[[45.08,1.24],[105.37,-.075],[109.89,-.097],[112.17,1.276]],
  22:[[251.42,-.645],[263.49,-.968]]
};
export function forkLids(r,surface,buf){
  if(!covers[r.i])return;
  // Clip both the pair on the southern curve and the pair beside
  // the five steps to their actual road triangles before mapping slots.
  const pair=r.i===22?[235.12,236.04]:r.i===12?[18.36,19.28]:[];
  streetCastings(r,surface,buf,pair.map(d=>[d,-2.435]),covers[r.i]);
}

export function streetCastings(r,surface,buf,grates,lids){
  for(const [d,o] of grates){
    const [x,z,tx,tz]=at(r,d);
    const b=buf('kerb',x,z),first=b.nv;
    paintRect(b,surface,d-.425,d+.425,o-.275,o+.275);
    for(let i=first;i<b.nv;i++){
      const u=b.P[3*i]-x,v=b.P[3*i+2]-z;
      b.U[i*2]=u*tx+v*tz;
      b.U[i*2+1]=v*tx-u*tz-o;
      b.C[i*4+3]=inlet;
    }
  }
  for(const [d,o] of lids){
    const [x,z,tx,tz]=at(r,d);
    const b=buf('laneIron',x,z),first=b.nv;
    paintRect(b,surface,d-.46,d+.46,o-.46,o+.46);
    for(let i=first;i<b.nv;i++){
      const u=b.P[3*i]-x,v=b.P[3*i+2]-z;
      b.U[i*2]=.5+(u*tx+v*tz)/.92;
      b.U[i*2+1]=.5+(v*tx-u*tz-o)/.92;
    }
  }
}

// Keep-clear boxes sit just inside the kerb at the two western walks.
// Keep a clear gap to the paired gullies on the intervening curve.
export function southHatches(surface,buf,lin){
  const line=roadBrush(surface,buf('plain',-1189,211),lin('#d9ac44'));
  for(const [a,b] of [[227.87,233.06],[241.59,245.32]]){
    const l=-2.48,h=-1.08;
    for(const v of [l,h])line(a,v,b,v);
    for(const d of [a,b])line(d,l,d,h);
    line(a,l,b,h);line(a,h,b,l);
  }
}
