// Residential walks east of the two Spring Garden drives. See
// docs/shan-east-bays.md for the paired windows and patio canopies.
import {casement} from './shan-casements.js';
import {hupanEnv} from './hupan-kit.js';
import {yuePoint} from './yue-site.js';
import {endHome} from './shan-west-homes.js';
import {dquPlants} from './dqu-plants.js';

const tile='#f4f3ed',seal='#bdbaaf',aluminium='#e5e5e1',pipe='#d8d5ca',iron='#625f54';
const pitch=2.96,steel='#aaa99f';
const bays=new Set([4,9,15,24,30,36]);

// U points out to the parking on either street. Two narrow stacks come
// forward from the cheeks, preserving the gap down the centre and
// leaving the last metre of each side clear for the condenser shelves.
export function utility({block,windowBay,quad,walls,ground},s){
  const a=s.width/2,c=a-s.cut,h=s.well,inset=h-.822;
  const back=c+.325,front=a-1.244,mid=(back+front)/2,w=front-back;
  for(const d of [-1,1]){
    const z=d*inset,edge=d*h;
    const corners=[[back,edge],[back,z],[front,z],[front,edge]];
    for(let j=1;j<4;j++)
      walls.push([...yuePoint(s,...corners[j-1]),...yuePoint(s,...corners[j])]);
    block(mid,s.foundation,(edge+z)/2,w,17.78-s.foundation,.822,tile);
    block(mid,17.78,(edge+z)/2,w+.054,.078,.876,seal);
    // Light drain stacks occupy the rear strip between the room and
    // the barred service windows, with a short collar above each sill.
    const v=d*(h-.73),u=c+.173;
    block(u,s.foundation,v,.099,17.93-s.foundation,.104,pipe,'metal');
    block(u,s.foundation,v+d*.162,.067,17.93-s.foundation,.066,'#ac9d89','metal');
    for(let j=0;j<6;j++){
      const y=pitch*j;
      block(u,y+.86,v,.126,.061,.137,iron,'metal');
      windowBay(front,y+.812,(edge+z)/2,.814,1.57,1,aluminium,2);
      windowBay(mid,y+.812,z,w-.062,1.57,2,aluminium,-d);
      block(mid,y+2.396,(edge+z)/2,w+.13,.079,.954,seal);
    }
  }
  if(s.index===3||s.index===4||s.index===9||s.index===15){
    for(let j=0;j<5;j++){
      if(s.index===9&&j===2)continue;
      fan(block,quad,c,pitch*j+2.582,s.index===15?.419:-.141);
      if(s.index===15&&j!==3)fan(block,quad,c,pitch*j+3.059,-.411);
    }
  }
  if(s.source===5442)fifthEnd({block,quad,ground,windowBay},s,c,front);
  // Vertical guards over the two lowest rear windows. The projected
  // bays leave both the bars and the pipes visible from the parking.
  const reach=s.source===5442?.203:.143;
  for(let j=0;j<2;j++){
    const y=pitch*j+.852;
    for(let i=-6;i<=6;i++){
      const z=i*.164;
      quad('metal',[[c+reach,y,z+.014],[c+reach,y,z-.014],
        [c+reach,y+1.53,z-.014],[c+reach,y+1.53,z+.014]],iron);
    }
    for(const h of [.164,1.28])block(c+reach+.026,y+h,0,.046,.033,2.079,iron,'metal');
  }
}

// The end of the 五街 row opposite the 三街 gardens. At the back of
// the slot two separate windows sit a little out of level. Keep the
// lower condensers above the bars, with room beneath for a narrow box.
function fifthEnd({block,quad,ground,windowBay},s,c,front){
  for(let i=0;i<6;i++){
    const y=i*pitch;
    for(const d of [-1,1]){
      block(c+.071,y,d*.469,.108,2.96,.938,tile);
      windowBay(c+.127,y+.801+(d>0?.166:0),d*.469,.856,1.53,2,aluminium,2);
    }
  }
  for(const [i,d] of [[0,-1],[0,1],[1,-1],[1,1],[2,1],[3,-1],[3,1],[4,-1]])
    fan(block,quad,c+.128,pitch*i+(d>0?2.736:2.471),d*.443);
  const y=ground(...yuePoint(s,c+.32,.41))-s.base;
  const iron='#595146',bronze='#75634d';
  block(c+.242,y+.588,.421,.276,.745,.784,iron,'metal');
  block(c+.394,y+.627,.421,.047,.665,.72,bronze,'metal');
  block(c+.43,y+.756,.421,.028,.191,.516,'#2675a0','metal');
  for(const z of [.246,.613,-.476]){
    const top=z<0?.853:1.048;
    block(c+.26,y-.261,z,.073,top+.261,.074,bronze,'metal');
    block(c+.26,y+.368,z,.099,.062,.102,iron,'metal');
  }
  block(c+.26,y+.815,-.224,.071,.069,.579,bronze,'metal');
  // The right-hand leaves swing outwards into the side of the slot.
  for(const i of [1,2]){
    const base=i*pitch+.88,span=.342,H=1.055;
    const at=(r,h)=>[front+.066+r*.8,base+h,-s.well+.074+r*.6];
    for(const r of [0,span])block(...at(r,0),.036,H,.035,aluminium,'metal');
    for(const h of [0,H-.037])block(...at(span/2,h),span,.037,.036,aluminium,'metal',-Math.atan2(.6,.8));
    quad('yueGuard',[at(0,0),at(span,0),at(span,H),at(0,H)],'#99bdb5');
  }
}

// Smaller units on separate rear brackets, visible between the two
// glazed corners. Draw a circular fan recess and thin horizontal bars.
function fan(block,quad,x,y,z){
  block(x+.222,y-.064,z,.435,.066,.766,seal);
  block(x+.201,y,z,.384,.532,.722,'#d3d1ca','metal');
  const p=(u,h)=>[x+.405,y+.266+h,z-.076-u];
  const rim=i=>p(.204*Math.cos(i*Math.PI/6),.204*Math.sin(i*Math.PI/6));
  for(let i=1;i<=9;i+=2)quad('metal',[rim(0),rim(i),rim(i+1),rim(i+2)],'#525657');
  for(let i=-3;i<=3;i++){
    const h=i*.052,w=Math.sqrt(.204**2-h*h),at=(a,b)=>[x+.42,y+.266+h+b,z-.076-a];
    quad('metal',[at(-w,0),at(w,0),at(w,.009),at(-w,.009)],steel);
  }
  block(x+.406,y+.367,z+.221,.028,.048,.094,'#7a4d35','metal');
}

export function eastApartments(local,s,compact){
  if(s.source===5443){
    endHome(local,s,compact,true);
    pots(local,s,[1.92,2.636,3.425]);
  }
  if(s.source===5456){
    casement(local,s,compact,-1,1);
    pots(local,s,[.95,1.82,2.49,3.46,4.14,4.97]);
  }
  if(s.source===5432)awning(local,s);
  if(s.source===5437)shade(local,s);
  if(bays.has(s.index)){
    const t={...s,fx:-s.fx,fz:-s.fz,entry:-s.entry};
    utility(hupanEnv(local,t),t);
  }
}

// A red awning to the left of the recessed stair on 二街. Both support
// arms return to the underside of the curved balcony in the full model.
function awning({block,quad},s){
  const l=-5.07,r=-1.917,m=(l+r)/2;
  const front=-s.sill-1.23,back=-s.sill+1.146;
  const at=(u,z,h=0)=>[u,2.193+(z-front)*.204+h,z];
  const cover=[at(l,back),at(r,back),at(r,front),at(l,front)];
  quad('white',cover,'#cc3832');
  quad('white',cover.map(([x,h,z])=>[x,h-.027,z]).reverse(),'#a22527');
  block(m,2.057,front,r-l+.032,.141,.044,'#b62924');
  for(const u of [l+.068,r-.068]){
    const p=[at(u,front),at(u,back),at(u,back,-.067),at(u,front,-.067)];
    quad('metal',p,seal);
    quad('metal',p.map(([x,h,z])=>[x+.046,h,z]).reverse(),seal);
    block(u,2.624,back,.064,.191,.086,steel);
  }
}

// The 二街 and 三街 garden canopies stand on opposite sides. Fit
// it between the existing return and the back of the apartment.
export function shade({block,quad,walls,ground},s,side=-1,y=-.786){
  const x=side*(s.width/2-.075),X=side*(s.bow+.17);
  const z=-s.depth/2-6.35,Z=-s.depth/2-2.12;
  const u=(x+X)/2,v=(z+Z)/2,w=Math.abs(X-x);
  const base=Math.min(...[x,X].flatMap(a=>[z,Z].map(b=>ground(...yuePoint(s,a,b)))))-s.base-.344;
  block(u,base,v,w,y-base-.062,Z-z,'#ded7c9');
  block(u,y-.062,v,w+.032,.062,Z-z+.032,'#a69b87');
  // Finish the last side of the existing private return.
  block(X,y,v,.133,.802,Z-z,tile);
  block(X,y+.802,v,.159,.093,Z-z,seal);
  walls.push([...yuePoint(s,X,z),...yuePoint(s,X,Z)]);
  const roof=y+2.218;
  for(const a of [-1,1]){
    for(const b of [-1,1])block(u+1.72*a,y,v+1.48*b,.075,2.257,.075,iron,'metal');
    block(u+1.72*a,roof-.048,v,.069,.093,3.02,iron,'metal');
    block(u,roof-.048,v+1.48*a,3.51,.093,.069,iron,'metal');
  }
  // Raised vent cap over four gently folded faces, with a narrow
  // grey skirt. An open band separates the cap from the main shade.
  function fabric(w,d,h,a,b,H,panels){
    for(const sign of [-1,1])for(const turn of [0,1]){
      const p=(r,t,q=0)=>{
        const W=w+(a-w)*t,D=d+(b-d)*t;
        const j=turn?W:r*W,k=turn?-r*D:D;
        return [u+sign*j,roof+h+(H-h)*t+q,v+sign*k];
      };
      for(let i=0;i<panels;i++){
        const l=i*2/panels-1,r=(i+1)*2/panels-1;
        const q=i%2?.016:0,Q=i%2?0:.016;
        const top=[p(l,0,q),p(r,0,Q),p(r,1,Q),p(l,1,q)];
        quad('white',top,i%2?'#dedbd5':'#f3f1ea');
        quad('white',top.map(([x,y,z])=>[x,y-.029,z]).reverse(),'#b7afa3');
        quad('white',[p(l,0,-.106),p(r,0,-.106),p(r,0,Q),p(l,0,q)],'#bab7ac');
      }
    }
  }
  fabric(1.976,1.763,0,.533,.452,.484,12);
  for(const a of [-1,1])for(const b of [-1,1])
    block(u+a*.542,roof+.442,v+b*.461,.046,.154,.046,iron,'metal');
  fabric(.763,.655,.566,.045,.045,.734,6);
  block(u,roof+.715,v,.096,.107,.096,iron,'metal');
}

function pots({point,buf,rng,ground},s,offsets){
  const u=-s.width/2+.075,b=s.depth/2;
  const y=Math.max(...[b,b+6.35].map(d=>ground(...yuePoint(s,u,-d))))-s.base+2.198;
  for(const d of offsets)
    dquPlants({point:(a,h,v)=>point(u-v,h,-b-d+a),buf,rng,dx:s.fx,dz:s.fz,
      x:s.x,z:s.z,w:.742,s:0,y,d:0,seed:s.seed+Math.round(100*d)});
}
