// The three-level arc opposite the gold fish. 2017 exterior and aerial
// references, including the inferred return, in docs/haiqing-hall.md.
import * as T from './lib/three.module.min.js';
import {hallPoint,doorPoint,hallStep,hallRoof,hallPaths,hallName} from './haiqing-hall-plan.js';

const white='#f0eee6',stone='#d4c9b7',tile='#c8aa89',sill='#c8c5ba',iron='#474e50',
  glass='#224844',alloy='#a9b3af',shade='#344543',lip='#ffffff';
const mid=Math.PI/4,datum=doorPoint(0,20);
function shell({walls,buf,lin,box},roof,base){
  const {p,lo}=roof,deck=base+10.52;
  function face(a,b,c,d,n,col){
    buf('plain',a[0],a[2]).quad(a,b,c,d,n,[a,b,c,d].map(([x,y,z])=>[(x+z)/3,(y+z)/3]),lin(col));
  }
  const up=([x,z],y)=>[x,y,z];
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    walls.push([...a,...b]);
    if(i>=14){
      face(up(b,lo),up(a,lo),up(a,deck),up(b,deck),[dz/l,0,-dx/l],white);
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
      const trim=(y,h,w,d,c,m='plain')=>box(m,x,base+y,z,w,h,d,c,-Math.atan2(dz,dx));
      trim(10.48,.32,l+.06,.21,sill);
      if(l>8){
        for(let j=0;j<3;j++){
          const h=j*3.315;
          trim(h+.71,1.99,5.8,.117,glass,'foyer');
          trim(h+.606,.113,6.1,.41,sill);
          trim(h+2.27,.058,5.81,.145,alloy,'metal');
          trim(h+3.15,.23,l,.45,white);
          for(const u of [-2.83,-1.41,0,1.41,2.83])
            box('metal',x+u*dx/l,base+h+.71,z+u*dz/l,.051,1.99,.16,alloy,-Math.atan2(dz,dx));
        }
      }
    }
  }
  // The deck follows the radial slices. The round core closes its own
  // roof so that the rear of the ring is still open to the sky.
  for(let i=0;i<14;i++){
    const a=i*hallStep/2,b=(i+1)*hallStep/2;
    const pt=(a,r)=>up(hallPoint(a,r),deck);
    face(pt(a,8),pt(b,8),pt(b,18.5),pt(a,18.5),[0,1,0],'#986d5d');
  }
}

// Flush metal glazing bars and printing share the existing opaque batches.
// The local u axis points left when looking at the entrance.
function frontage({buf,lin},base,a){
  const n=[Math.sin(a),0,-Math.cos(a)],uv=[[0,0],[0,1],[1,1],[1,0]];
  return (u,r,y,w,h,c,m='plain',top=w,shift=0)=>{
    const pt=(v,b)=>{const [x,z]=hallPoint(a,r,v);return [x,base+b,z]};
    const p=pt(u-w/2,y);
    buf(m,p[0],p[2]).quad(p,pt(u+shift-top/2,y+h),
      pt(u+top/2+shift,y+h),pt(u+w/2,y),n,uv,lin(c));
  };
}

function arc(W,base,compact){
  const {cyl,box,beam,V}=W;
  for(let i=0;i<7;i++){
    const a=(i+.5)*hallStep,screen=Math.abs(i-3)<=1;
    const panel=(u,r,y,w,h,d,c,m='plain')=>{
      const [x,z]=hallPoint(a,r,u);
      box(m,x,base+y,z,w,h,d,c,-a);
    };
    const flat=frontage(W,base,a);
    const width=r=>2*r*Math.tan(hallStep/2);
    // Inset strips of glass, framed by projecting white bands. Keep the
    // door side flat enough for the glazing bars and canopy to line up.
    panel(0,17.82,-1.54,4.19,11.98,.93,white);
    panel(0,17.48,-1.54,4.2,12.055,1.26,white);
    for(let floor=0;floor<3;floor++){
      const y=[.04,3.99,7.32][floor],h=floor?2.34:2.82;
      const door=!floor&&i===3;
      const w=screen?3.94:3.77;
      panel(0,18.32,y,w,h,.123,door?'#17292c':i%2?glass:'#1b403e','foyer');
      // In the 2017 view across the drive, the two stacked windows
      // over the canopy have three lights. Each side screen has two.
      const screened=floor>0&&screen;
      const bays=screened?(i===3?3:2):4;
      for(let j=0;j<=bays;j++){
        const u=w*(j/bays-.5);
        flat(u,18.391,y,.056,h,door||screen?alloy:'#436460','metal');
      }
      if(!screened)flat(0,18.398,y+h-.41,w,.062,alloy,'metal');
      if(floor){
        panel(0,18.454,y-.11,4.12,.105,.33,sill);
        panel(0,18.438,y-.04,4.14,.07,.32,lip);
        if(screen)for(let j=1;j<=3;j++){
          // Seat the blades against the glass instead of leaving a gap.
          const level=y+h*j/4-.036;
          panel(0,18.55,level,3.62,.072,.344,alloy,'metal');
          if(!compact)flat(0,18.718,level-.031,3.62,.033,shade,'metal');
        }
        // The first unscreened window left of the entrance has pale
        // green fabric at both ends and two low rails visible through it.
        if(i===5&&floor===1){
          for(const side of [-1,1])for(let k=0;k<4;k++)
            flat(side*(1.69-k*.135),18.386,y,.136,h,k%2?'#3c766a':'#315f58','metal');
          for(const offset of [.29,.66])flat(0,18.407,y+offset,w,.032,'#729591','metal');
        }
      }
    }
    for(const y of [3.15,6.53,10.07]){
      panel(0,18.34,y,width(18.61),.29,.57,white);
      panel(0,18.48,y+.27,width(18.74),.074,.53,lip);
    }
    if(screen){
      panel(0,18.32,10.34,4.2,.35,.31,white);
      panel(0,18.32,11.31,4.2,.18,.52,white);
      // Two open parapet lights and the crossed stays visible against the sky.
      for(const u of [-1.96,0,1.96])panel(u,18.32,10.68,.32,.65,.31,white);
      for(const u of [-.98,.98])for(const dir of [-1,1]){
        const at=(t,h)=>{const [x,z]=hallPoint(a,18.32,t);return V(x,base+h,z)};
        beam('metal',at(u-.85,11+dir*.306),at(u+.85,11-dir*.306),.031,.031,iron);
      }
    }else panel(0,18.32,10.34,4.16,.46,.31,white);
  }
  for(let i=0;i<=7;i++){
    const [x,z]=hallPoint(i*hallStep,18.47);
    const r=i===2||i===5?.5:i===3||i===4?.343:.286;
    cyl('plain',x,base-1.54,z,r,11.75,white,compact?12:20);
    cyl('plain',x,base-.1,z,r+.065,.74,stone);
    cyl('white',x,base+.64,z,r+.079,.084,lip);
    cyl('plain',x,base+9.95,z,r+.056,.2,white);
  }
  const [x,z]=doorPoint(0,8.35);
  cyl('plain',x,base-1.53,z,3.017,12.37,white,24);
  cyl('plain',x,base+10.82,z,3.1,.2,lip,24);
  cyl('plain',x,base+11.02,z,2.82,.03,'#856756',24);
}

function porch(W,base,compact){
  const {box,beam,cyl,sign,V,solid,night,mats}=W;
  const flat=frontage(W,base,mid);
  const at=(u,r,h)=>{const [x,z]=doorPoint(u,r);return V(x,base+h,z)};
  function part(u,r,y,w,h,d,c,m='plain'){
    const [x,z]=doorPoint(u,r);
    box(m,x,base+y,z,w,h,d,c,-mid);
  }
  const strap=(a,b,w,c)=>beam('metal',at(...a),at(...b),w,w,c);
  const lamp=mats.haiqingPorch=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffcf83,emissiveIntensity:0});
  night.push([lamp,1.5]);
  // Broad landing and four diminishing treads.
  // Keep the closed doors solid while leaving the landing accessible.
  const [x,z]=doorPoint(0,18.46);
  solid(x,z,3.92,.18,-mid);
  for(let j=0;j<4;j++){
    const r=20.55-j*.325;
    part(0,(r+18.18)/2,-1.17,3.9,1.18-.155*(3-j),r-18.18,tile);
    part(0,r,-.031-.155*(3-j),3.91,.052,.08,stone);
  }
  for(const s of [-1,1]){
    part(s*.108,18.538,.87,.042,.63,.048,'#d2b56d','metal');
    for(const h of [.9,1.45])part(s*.108,18.47,h,.043,.039,.147,alloy,'metal');
    // Overlapping pale notices and narrow side lights beside the doors.
    flat(s*1.29,18.402,1.39,.46,.46,'#e0c7bd');
    flat(s*1.67,18.408,1.22,.41,.63,'#cbb0ac');
    if(!compact)for(let j=0;j<5;j++)flat(s*1.67,18.414,1.69-.075*j,.31,.015,'#855655');
    const [x,z]=doorPoint(s*2.06,18.99);
    cyl('metal',x,base+1.78,z,.061,.08,iron,6,.121);
    cyl('haiqingPorch',x,base+1.86,z,.103,.194,'#eedab5',6,.125);
    cyl('metal',x,base+2.036,z,.165,.15,iron,6,.018);
    strap([s*1.76,20.54,3.09],[s*1.92,18.77,5.09],.032,alloy);
    part(s*1.76,20.53,3.032,.125,.12,.12,iron,'metal');
  }
  for(let j=-3;j<=3;j++)part(j*.611,19.52,2.83,.084,.151,2.42,iron,'metal');
  part(0,19.52,2.99,4.23,.068,2.55,'#98b8ad','foyer');
  part(0,20.79,2.985,4.23,.067,.043,alloy,'metal');
  part(0,18.5,2.404,3.56,.426,.145,stone);
  const [X,Z]=doorPoint(0,18.586);
  sign([hallName.split('').join(' '),'WATERMARK CLUBHOUSE'],X,base+2.61,Z,Math.PI-mid,1.87,.397,
    {fg:'#473629',bg:'#dbd1bd',fill:.88,pixelsPerMetre:260,glow:.19});
  for(const u of [-1.19,1.19])part(u,19.77,2.895,.087,.098,1.48,'#f6ecd4','haiqingPorch');
  // The May 2017 boards differ. Keep the tall pink motif to the
  // viewer's left and the curved pale bands to the right. Text is unclear.
  for(const s of [-1,1]){
    part(s*2.46,21.17,-.32,.085,.93,.095,iron,'metal');
    const u=s*2.46;
    part(u,21.18,.194,1.024,1.62,.121,'#263339','metal');
    flat(u,21.246,.24,.927,1.528,s>0?'#60a6c7':'#4587bb');
    flat(u,21.25,1.631,.73,.053,lip);
    flat(u,21.25,.25,.915,.158,'#256b96');
    if(s>0){
      flat(u,21.256,.428,.625,.104,'#723958','plain',.28);
      flat(u,21.256,.532,.236,1.03,'#bd7c92','plain',.085);
      flat(u,21.262,.532,.128,1.03,'#ecd0c3','plain',.025);
    }else{
      flat(u,21.256,1.12,.91,.32,'#99c8dd','plain',.56,-.175);
      flat(u+.1,21.256,.84,.71,.28,'#d0e1dc','plain',.53,.085);
      flat(u-.146,21.256,.44,.49,.4,'#dab880','plain',.208,.174);
    }
    // White handrails on separate posts above a stepped stone kerb.
    for(const r of [19.87,21.345]){
      const h=r<21?-.026:-.405;
      part(s*2.06,r,-1,.29,h+1,1.51,tile);
      part(s*2.06,r,h+.29,.124,.112,1.55,lip);
      for(const v of [-.688,.688])part(s*2.06,r+v,h,.095,.3,.095,white);
    }
    const [x,z]=doorPoint(s*2.06,20.55);
    solid(x,z,.314,3.12,-mid);
  }
}

export function hallLift(x,z,ground){
  if(x< -720||x> -690||z<161||z>201.5)return 0;
  for(const [X,north,south] of hallPaths)if(Math.abs(x-X)<1.06&&z>north&&z<south)return .092;
  const u=(x+730+z-181.9)*Math.SQRT1_2,r=(x+730-z+181.9)*Math.SQRT1_2;
  // Blend across each riser. Tread centres meet their stone tops,
  // with the first approach following the sloping forecourt.
  if(Math.abs(u)<1.95&&r>=18.4&&r<20.7125){
    const n=Math.min(4,(20.7125-r)/.325);
    const top=ground(...datum)+.78-ground(x,z);
    return n<1?.145+n*(top-.465-.145):top-.155*(4-n);
  }
  return Math.abs(u)<2.13&&r>20&&r<24.21+.317*u?.145:0;
}

function forecourt({buf,lin,ground,solid,box,cyl}){
  function pave(p,lift,col){
    const a=p.map(([x,z])=>[x,ground(x,z)+lift,z]);
    buf('pave',...p[0]).quad(...a,[0,1,0],p.map(([x,z])=>[x/2,z/2]),lin(col));
  }
  for(const [x,z,Z] of hallPaths)for(let i=0;i<9;i++){
    const t=z+(Z-z)*i/9,b=z+(Z-z)*(i+1)/9;
    pave([[x-1.06,t],[x-1.06,b],[x+1.06,b],[x+1.06,t]],.092,'#bca992');
  }
  // A splayed mouth meets the tangent to the south-west kerb.
  for(const [l,r] of [[-2.13,-1.88],[-1.88,1.88],[1.88,2.13]])
    pave([doorPoint(l,20),doorPoint(r,20),doorPoint(r,24.21+.317*r),doorPoint(l,24.21+.317*l)],
      .145,l===-1.88?'#907f6c':stone);
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const a=mid+side*(.123+i*.068);
      const [x,z]=hallPoint(a,20.01),y=ground(x,z);
      const h=i===0?.58:.92;
      box('plain',x,y-.29,z,1.45,h+.29,2.49,tile,-a);
      box('plain',x,y+h,z,1.519,.071,2.56,stone,-a);
      box('hedge',x,y+h+.052,z,1.48,i?.51:.36,1.93,'#aeaa78',-a);
      solid(x,z,1.41,2.49,-a);
    }
    for(const j of [0,1]){
      const [x,z]=doorPoint(side*(5.49+j*4.89),22.01-.82*j),y=ground(x,z);
      cyl('plain',x,y-.18,z,.773,.46,stone,10);
      cyl('plain',x,y+.28,z,.661,.013,'#695746',10);
    }
  }
}

export function hallItems(){
  const items=[];
  for(const s of [-1,1]){
    for(const j of [0,1]){
      const [x,z]=doorPoint(s*(5.49+j*4.89),22.01-.82*j);
      items.push({x,z,k:1,s:1.31-j*.147,lift:.28,stretch:1.25});
    }
    const [x,z]=doorPoint(s*1.359,21.85+s*.245);
    items.push({x,z,k:5,s:Math.PI*.75+s*.14,c:s<0?[.036,.033,.03]:[.22,.026,.013]});
  }
  // Leave both the blue wave pattern and the two connecting paths open.
  for(const [x,z,s] of [[-730,186.9,.87],[-720.6,185.1,.87],[-715.3,188.2,.66],
    [-703.8,171,.64],[-694.3,169,.86],[-687.72,173,.78],[-685.36,182,.69],
    [-689.92,191.74,.66],[-698.2,195.1,.67],[-705.2,194.9,.5],[-714.1,195.14,.56]]){
    items.push({x,z,s,k:0});
    for(let j=0;j<5;j++){
      const a=j*2.394+x,spread=z===191.74?.978:1.59;
      items.push({x:x+spread*Math.cos(a),z:z+spread*Math.sin(a),k:2,s:.69+.097*j,c:[.89,1.08,.75]});
    }
  }
  return items;
}

export function haiqingHall(W,compact){
  const roof=hallRoof(W.ground),base=roof.lo+1.54;
  shell(W,roof,base);
  arc(W,base,compact);
  porch(W,base,compact);
  forecourt(W);
  W.tops.push(roof);
}
