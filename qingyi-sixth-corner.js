// Green hanging plaque inside the gate beside the end patio. The
// adjacent blue panel is unreadable in the walking footage.
import {meadowsSign} from './sixteen-sign.js';
import {eastArm} from './qingyi-east.js';

const ivory='#deded0',iron='#393636',aluminium='#a0a6a3';
const left=-200.74,right=-192.49,z=-263.07;
const uv=[[0,0],[0,1],[1,1],[1,0]];
export const sixthPole=[-192.84,-261.16];

function matches(D){
  const b=D?.buildings?.[409];
  return !!D?.eastArm&&b?.[3]==='六街2栋'&&b[4].length===32&&
    b[4].slice(0,6).join()==='-2123,-2647,-1925,-2648,-1925,-2686';
}
// Retire only the east run of the old iron sheet. Keep the gate
// opening and the fence on the other side of the door.
export function sixthFront(D,x,z,X,Z){
  return Math.abs(x+200.75)<.02&&Math.abs(z+264.758)<.02&&
    Math.abs(X+192.5)<.001&&Math.abs(Z+264.8)<.001&&matches(D);
}

export function sixthCorner(site){
  if(!matches(site.D)||!eastArm(site.roads?.[78]))return;
  meadowsSign(site,sixthPole,Math.PI+.52,'青怡六街');
  porch(site);
  sixthCamera(site,-195.179,-261.336,1);
  planting(site);
}

function porch({box,buf,ground,solid,lin}){
  const span=(right-left)/3;
  for(let j=0;j<=3;j++){
    const x=left+span*j,y=ground(x,z)+(j?0:.182);
    box('plain',x,y-.279,z,.339,2.086,.345,ivory);
    box('plain',x,y+1.74,z,.396,.119,.395,'#c2bfae');
    box('white',x,y+1.859,z,.448,.078,.449,'#edecdf');
  }
  // Flat bar scrolls with an alternating pair of inward curls.
  const metal=buf('metal',right,z),colour=lin(iron);
  const strip=(y,[x,h],[X,H])=>{
    const r=.0085/Math.hypot(X-x,H-h),w=(H-h)*r,d=(x-X)*r;
    const p=[[x+w,y+h+d,z],[x-w,y+h-d,z],[X-w,y+H-d,z],[X+w,y+H+d,z]];
    metal.quad(...p,[0,0,1],uv,colour);
    metal.quad(...p.reverse(),[0,0,-1],uv,colour);
  };
  for(let i=0;i<3;i++){
    const start=left+i*span,c=start+span/2,w=span-.34,y=ground(c,z);
    box('plain',c,y-.226,z,span,.617,.216,ivory);
    box('plain',c,y+.391,z,span,.089,.269,'#b7b6ab');
    for(const h of [.517,1.41,1.593])box('metal',c,y+h,z,w,.045,.049,iron);
    for(let j=0;j<15;j++)box('metal',start+.172+j*w/14,y+.478,z,.026,1.15,.027,iron);
    for(let j=0;j<7;j++)for(const side of [-1,1]){
      const a=start+.17+(j+.5)*w/7;
      function curl(k){
        const r=.098-k*.0047,t=k*.429;
        return [a+side*(.09-r*Math.cos(t)),.932+r*Math.sin(t)];
      }
      strip(y,[a,1.405],curl(0));
      for(let k=0;k<13;k++)strip(y,curl(k),curl(k+1));
    }
    box('plain',c,y-.103,z-.548,span,.418,1.094,'#c4b198');
  }
  solid((left+right)/2,z,right-left+.339,.338);
  // Return to the corner of the tiled wall. Leave the doorway to the west clear.
  const x=right+.022,y=ground(x,z);
  box('plain',x,y-.13,-263.923,.199,.563,1.706,ivory);
  for(const h of [.485,1.55])box('metal',x,y+h,-263.923,.051,.053,1.706,iron);
  for(let i=0;i<9;i++)box('metal',x,y+.43,-264.668+i*.174,.029,1.161,.029,iron);
  solid(x,-263.923,.195,1.706);
}

export function sixthCamera({box,ground,cyl,solid},x,z,side){
  const y=ground(x,z);
  cyl('metal',x,y-.071,z,.062,3.892,ivory,10);
  solid(x,z,.126,.126);
  box('metal',x-.013,y+3.676,z+side*.297,.053,.069,.726,ivory);
  box('metal',x-.013,y+3.72,z+side*.609,.114,.099,.112,aluminium);
  box('white',x-.013,y+3.812,z+side*.602,.152,.132,.357,'#edece3',side*.46,-side*.18);
  box('metal',x+.062,y+3.78,z+side*.76,.122,.115,.032,iron,side*.46,-side*.18);
  box('metal',x-.208,y+2.69,z,.365,.494,.296,aluminium);
  box('metal',x-.208,y+2.705,z+side*.156,.335,.461,.023,'#c1c7c3');
  for(let i=0;i<4;i++)box('metal',x-.208,y+2.764+i*.036,z+side*.174,.144,.015,.023,'#818889');
}

function planting({buf,ground,lin,cyl}){
  const m=buf('hedge',right,z),edge=z+.154;
  for(let j=0;j<24;j++){
    const point=(i,v,high)=>{
      const x=left+(right-left+.124)*i/24,Z=edge+v;
      return [x,ground(x,Z)+(high?.638+.043*Math.sin(i*2.58):-.086),Z];
    };
    const face=(a,b,c,d,n)=>m.quad(a,b,c,d,n,[[0,0],[0,.518],[.538,.518],[.538,0]],[.765,.964,.72]);
    if(j===0)face(point(0,0,0),point(0,.9,0),point(0,.9,1),point(0,0,1),[-1,0,0]);
    if(j===23)face(point(24,0,0),point(24,0,1),point(24,.9,1),point(24,.9,0),[1,0,0]);
    face(point(j,0,0),point(j,0,1),point(j+1,0,1),point(j+1,0,0),[0,0,-1]);
    face(point(j,0,1),point(j,.9,1),point(j+1,.9,1),point(j+1,0,1),[0,1,0]);
    face(point(j,.9,0),point(j+1,.9,0),point(j+1,.9,1),point(j,.9,1),[0,0,1]);
  }
  // Slender blades bend over the clipped hedge beside the pier.
  const foliage=buf('plain',right,z),tones=['#375336','#648045','#435d32','#4f6a3c'].map(lin);
  for(let j=0;j<7;j++)for(let i=0;i<17;i++){
    const x=right-.56+.29*Math.sin(j*4),Z=z+.54+.218*Math.cos(j*4);
    const y=ground(x,Z)+.647+j*.249,a=i*2.4-j*.78;
    if(!i)cyl('plain',x,ground(x,Z)+.12,Z,.023,y-ground(x,Z)-.1,'#52603c',6);
    const point=(d,t,h)=>[x+d*Math.cos(a)-t*Math.sin(a),y+h,Z+d*Math.sin(a)+t*Math.cos(a)];
    const n=[.6*Math.cos(a),.8,.6*Math.sin(a)],c=tones[(i+j)%4];
    const r=.45+.058*(i%6),h=.21+.085*(i%3);
    const leaf=[point(0,0,0),point(r*.45,.032,h),point(r,0,h-.126-.095*(i%4)),point(r*.45,-.032,h)];
    foliage.quad(...leaf,n,uv,c);
    foliage.quad(...leaf.reverse(),n.map(k=>-k),uv,c);
  }
}
