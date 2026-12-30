import {CylinderGeometry,CircleGeometry} from './lib/three.module.min.js';
import {paintRect} from './road-markings.js';
import {parkingKerb} from './qingyi-entry.js';
import {at} from './road-surface.js';
import {roadProfile} from './road-wear.js';
// The eastern arm of 青怡六街, from the kettle to the split gate.
// Routing follows the outbound half. Keep all three existing junctions.
export const sixthBends=[[-276.5,-243.5],[-272,-245.5],[-269,-246.9],[-266,-247.6],
  [-199.4,-247.6],[-196.6,-247.1],[-193.2,-245.6],[-190.4,-244.1],[-188,-243.5],[-186.2,-243.4]];
export const eastArm=r=>r?.i===78&&r.c===7&&r.n==='青怡六街'&&r.w===5.5&&
  r.p.slice(1,-2).join()===sixthBends.join()&&r.p[0].join()==='-279.5,-242.9';
const centre=-249.5,axis=-247.6,inner=-254.85,outer=-243.78;
// Centre the concrete joints and wheel marks across both halves.
// Taper back to the original width ahead of the two road junctions.
const slab={w:Math.round((outer-inner)*20)/20,len:Infinity};
export function eastArmWear(d){
  const t=Math.max(0,Math.min(1,(d-2)/13,(96-d)/15));
  const width=5.5+t*(slab.w-5.5);
  return [roadProfile({w:width,len:Infinity},d),(axis-(inner+outer)/2)*t];
}
// Use the same grid for the stall boundaries, parking and raised lips.
// Slots at all three pairs of porches remain open.
const rows=[[-262.25,2],[-250.75,7],[-223.45,6]],pitch=3.1;
const gaps=[-253.25,-225.9,-202.5];
const north=[0,1,2,3,5,6,7,8,9,10,11,13,14],south=[0,1,2,4,5,6,7,8,9,11,12,13,14];
export function eastArmPlan(D,graded){
  if(!D.qiNorth||D.eastArm||D.qingyiBays?.size!==13)return D;
  const old=[...D.qingyiBays].filter(([x])=>x< -1900);
  if(old.length!==11)return D;
  const spots=rows.flatMap(([x,n])=>Array.from({length:n},(_,j)=>Math.round((x+pitch*(j+.5))*10)));
  const cars=north.map(j=>[spots[j],-2576,4,j%4===1?314:0])
    .concat(south.map(j=>[spots[j],-2410,4,j%5===3?0:314]));
  const moves=new Map(),parkingMouth=new Map(D.parkingMouth),qingyiBays=new Set(D.qingyiBays);
  const bays=D.bays.map(t=>{
    const index=old.indexOf(t);
    if(index<0)return t;
    const car=cars[index],bay=[car[0],car[1],0];
    moves.set(t[0],car);
    qingyiBays.delete(t);qingyiBays.add(bay);
    parkingMouth.set(bay,parkingMouth.get(t));parkingMouth.delete(t);
    return bay;
  });
  // Preserve all survey seeds, including the eleven cars. Pull the
  // former roadside planting behind both rows, clear of door links.
  let count=0;
  const items=D.items.map(t=>{
    const [x,z,k,s]=t;
    if(k===4&&z>=-2490&&z<=-2487&&moves.has(x)){count++;return moves.get(x)}
    if(k>2||x< -2780||x> -1870||z< -2620||z> -2360)return t;
    if(x< -2670&&z<=-2450){
      if(z< -2550)return t;
      if(k===0)return x< -2760?[-2762,-2539,k,s]:[-2719,-2555,k,s];
      return [x,-2542+Math.round((x+2720)/6)-(x===-2765?8:0),k,s];
    }
    if(x< -2670||x> -1930&&z< -2550||x> -1980&&z> -2410)return t;
    const top=z< -2450;
    const gap=gaps.find(u=>Math.abs(x*.1-u)<2.38);
    const X=gap?Math.round(gap*10)+(x<gap*10?-25:25):x;
    if(k===2&&top&&z< -2540)return [X,-2619,k,s];
    if(k===0&&x===-2131)return [-2091,-2622,k,s];
    if(k===0&&x===-1915)return [-1888,-2611,k,s];
    if(k===2&&x===-2264)return [-2280,-2367,k,s];
    if(k===2&&x===-2032)return [-2053,-2366,k,s];
    return [X,top?(k===2?-2611:-2623):(k===2?-2376:-2369),k,s];
  });
  if(count!==old.length)return D;
  const paint=new Map(D.qiBays.paint);
  const palette=[[.68,.69,.684],[.025,.026,.032],[.132,.162,.199],[.524,.503,.498],[.64,.628,.599],[.354,.019,.016]];
  for(const [i,t] of cars.entries())if(i>=old.length){
    paint.set(t,{c:palette[(i+2)%6],parkModel:i%3});
    items.push(t);
  }
  // Silver saloon, two darker cars, white saloon and pale SUV.
  // Preserve the eleven existing colour draws for the rest of the estate.
  for(const [j,[c,parkModel]] of [[3,0],[1,1],[2,2],[0,0],[4,6]].entries())
    paint.set(cars[j],{c:palette[c],parkModel,samplePaint:true});
  for(const bay of qingyiBays)graded.add(bay);
  return {...D,bays,items,parkingMouth,qingyiBays,qiBays:{...D.qiBays,paint},eastArm:{cars}};
}

// The northern edge lines up with the wide gate apron. Taper into the
// kettle on the west, leaving the outer ring free of the divider.
const edges=[[-279,-246,-242],[-276,-249.4,-242.6],[-272,-252.2,-243.2],
  [-266,inner,outer],[-199.4,inner,outer],[-196,inner,-243.3],[-192,inner,-242.3],
  [-188,-254.9,-242.5],[-186,-255,-245.88]];
export function eastArmLift(x,z){
  if(x< -279||x> -168||z< -261||z> -237)return 0;
  if(x> -186)return z>=-255&&z<=-246.15?.108:0;
  if(z<inner||z>outer){
    if(z>=inner-5.6&&z<=outer+5.6&&rows.some(([a,n])=>x>=a&&x<=a+n*pitch))return .143;
    if(z>=inner-5.6&&z<=outer+5.6&&gaps.some(u=>Math.abs(x-u)<2.41))return .116;
  }
  for(let i=1;i<edges.length;i++){
    const [a,l,r]=edges[i-1],[b,L,R]=edges[i];
    if(x>b)continue;
    const t=(x-a)/(b-a);
    if(z>=l+t*(L-l)&&z<=r+t*(R-r))return .13;
    break;
  }
  return 0;
}

// Road 78 follows the outbound lane. The inbound strip is also usable
// from the gate to the circle, past the starting car’s local apron.
// Keep the parking rows, porch landings and grass outside this strip.
export function eastArmDrive(x,z){
  if(x< -279||x> -168||z< -255||z> -242)return false;
  const slab=eastArmLift(x,z);
  return slab===.13||slab===.108;
}

// A shared transition to the existing inbound gate channel. Opposing
// scooters stay on either side of the drums. Walkers follow the bay ends.
export function eastArmLane(r,d,dir,side,walk){
  const point=u=>{
    const [x,z]=at(r,u);
    const t=Math.min(1,Math.max(0,(x+279.5)/13.5),Math.max(0,(-154-x)/14));
    const ease=t*t*(3-2*t);
    const target=side<0?(walk?inner+.94:-252.1):z+(walk?2.64:.56);
    const home=z+side*(walk?1.98:1.14);
    const pinch=walk&&side>0?Math.max(0,Math.min(1,(x+173)/5,(-156-x)/5)):0;
    return [x,home+ease*(target-home)-pinch*1.24];
  };
  const [x,z]=point(d),[a,b]=point(Math.max(0,d-1)),[c,e]=point(Math.min(r.len,d+1));
  const sign=dir/Math.hypot(c-a,e-b);
  return [x,z,(c-a)*sign,(e-b)*sign];
}

export function eastArmPaving({ground,buf,lin},r){
  const top=[0,1,0],lane=buf('lane',...r.p[0]),paint=buf('paint',...r.p[0]);
  const tint=lin('#c7ccd2'),lip=lin('#b2a997'),grey=lin('#aaa99e'),white=lin('#faf7df');
  const point=(x,z,h)=>[x,ground(x,z)+h,z];
  const quad=(p,c=tint,b=lane)=>b.quad(...p,top,p.map(([x,,z])=>[x*.21,z*.21]),c);
  const band=(a,b,l,k,h,c,mat)=>quad([point(a,l,h),point(a,k,h),point(b,k,h),point(b,l,h)],c,mat);
  // Match the main ribbon's station spacing and diagonal under the
  // yellow strip and inlets. End the two shoulders at the flush bays.
  const start=at(r,15)[0],end=at(r,78)[0];
  for(let d=15;d<78;d+=3){
    const x=at(r,d)[0];
    for(const [a,b] of [[inner,axis-2.75],[axis+2.75,outer]]){
      const l=a-(inner+outer)/2,h=b-(inner+outer)/2;
      lane.quad(point(x,a,.13),point(x,b,.13),point(x+3,b,.13),point(x+3,a,.13),
        top,[[l,d],[h,d],[h,d+3],[l,d+3]],tint,roadProfile(slab,d));
    }
  }
  // Tuck the flares under the surveyed ribbon at the two bends.
  const flare=(a,l,k,b,L,K)=>{
    const n=Math.ceil((b-a)/2.5);
    const P=(i,j)=>{
      const t=i/n,z=l+(L-l)*t;
      return point(a+(b-a)*t,z+(k+(K-k)*t-z)*j/5,.108);
    };
    for(let i=0;i<n;i++)for(let j=0;j<5;j++)
      quad([P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)]);
  };
  for(let i=1;i<edges.length;i++){
    const [x,z,Z]=edges[i-1],[u,v,V]=edges[i];
    if(x===-266){
      // Overlap both shoulders so the 22 mm lip cannot reveal turf at a low angle.
      flare(x,z,Z,start+.34,z,Z);
      flare(end-.34,z,Z,u,v,V);
    }else flare(x,z,Z,u,v,V);
  }
  for(const side of [-1,1]){
    const edge=side<0?inner:outer;
    for(const x of gaps)for(let j=0;j<3;j++)
      band(x-2.41,x+2.41,edge+j*side*5.6/3,edge+(j+1)*side*5.6/3,.116,tint);
    for(const [x,n] of rows){
      for(let j=0;j<=n;j++){
        const a=x+j*pitch;
        if(j<n)for(let k=0;k<3;k++)
          band(a,a+pitch,edge+k*side*5.6/3,edge+(k+1)*side*5.6/3,.143,grey);
        band(a-.043,a+.043,edge+.38*side,edge+5.53*side,.158,white,paint);
      }
      // Two stalls per straight kerb span follow the grade within 8 mm.
      parkingKerb(buf('kerb',x,edge),(u,v,h)=>point(u,edge+side*v,h),
        x,x+n*pitch,Math.ceil(n/2),side,lip,5.6);
    }
  }
}

export const drums=[-260,-254,-248,-242,-236,-230,-224,-218,-212,-206,-200];
export function eastArmDrums(site){
  const {ground,solid,put,at,box}=site;
  dutyBoard(site);
  const yellow='#e2b943',black='#29292b';
  // Reuse open bands across the row. Cap both levels so the wide
  // base stays closed when the narrower upper bands leave trim range.
  const band=(r,R,h,H,c)=>[new CylinderGeometry(R,r,H,12,1,true),h+H/2,c];
  const lid=(r,h,c)=>[new CircleGeometry(r,12).rotateX(-Math.PI/2),h,c];
  const base=[band(.266,.262,-.021,.172,black),band(.262,.211,.151,.131,yellow),lid(.211,.282,yellow)];
  const top=[band(.211,.207,.282,.157,black),band(.207,.203,.439,.157,yellow),
    band(.203,.191,.596,.015,'#b6943c'),lid(.191,.611,'#b6943c')];
  for(const [i,x] of drums.entries()){
    const z=centre,y=ground(x,z)+.13;
    for(const group of [base,top])for(const [shape,h,c] of group)
      put('metal',shape,at(x,y+h,z),c,group===top);
    for(const side of [-1,1]){
      box('metal',x,y+.391,z+side*.207,.05,.166,.012,'#a94427');
      box('metal',x+side*.207,y+.464,z,.012,.052,.05,black);
    }
    solid(x,z,.51,.51);
    if(i<2)continue;
    // Two short rails approximate the shallow sag of the dark link.
    const a=drums[i-1],h=ground(a,z)+.13,m=(a+x)/2,k=(h+y)/2-.064;
    for(const [u,v,b,c] of [[a,m,h,k],[m,x,k,y]])
      box('metal',(u+v)/2,(b+c)/2+.264,z,Math.hypot(v-u,c-b),.026,.026,black,0,0,Math.atan2(c-b,v-u));
    solid(m,z,x-a,.06);
  }
}

// Slim palms in the remaining strips of garden behind the bumpers.
// Specify all four varying attributes so these instances draw no seeds.
export function eastArmPalms(){
  const out=[];
  const add=(x,z,i)=>out.push({x,z,k:1,s:.581+.037*(i%3),azimuth:2.23*i,
    stretch:1.12+.086*(i%4),c:[.91,.96,.827]});
  for(const [i,x] of [-247,-240.1,-220.7,-205.9].entries())add(x,-262.24,i);
  for(const [i,x] of [-260.15,-244.5,-238.8,-230.2,-219.33,-213.6,-207.9].entries())add(x,-236.98,i);
  // The taller palm stands on the bare corner just west of the
  // first silver car, followed by a row of shorter crowns.
  out.push({x:-264.38,z:-260.87,k:1,s:.984,azimuth:1.68,stretch:1.27,c:[.88,.93,.71]});
  for(const [i,x] of [-258.99,-256.41,-250.1,-243.07,-236.94].entries())add(x,-262.33,i+2);
  return out;
}

// The first divider is accompanied by a temporary folding notice in
// the Fang photo. The heading and exact offset are estimates.
export const dutyX=-261.16;
export function dutyBoard({ground,box,solid,sign}){
  const x=dutyX,z=centre,y=ground(x,z)+.13;
  const silver='#d1cabc',tube='#ece7dd';
  const h=.718,t=.258,a=Math.atan2(t,h),len=Math.hypot(h,t);
  box('metal',x,y+h-.004,z,.616,.031,.031,tube);
  for(const side of [-1,1]){
    const depth=side*t*.5;
    for(const e of [-1,1]){
      box('metal',x+e*.289,y+h/2-len/2,z+depth,.024,len,.024,tube,-side*a);
      for(const end of [1,-1]){
        const leg=end<0?h-.024:.032;
        box('metal',x+e*.277,y+leg-.016,z+side*t*(1-leg/h),.051,.032,.033,silver,-side*a);
      }
    }
    box('metal',x,y-.005,z+side*t,.542,.024,.026,tube);
    for(const u of [.18,.84])
      box('metal',x,y+h*u-.017,z+side*t*(1-u),.575,.034,.024,tube,-side*a);
    box('metal',x,y+h*.51-len*.316,z+side*t*.49,.548,len*.632,.017,silver,-side*a);
    if(side>0){
      const face=sign('执勤点',x,y+h*.51+.014*Math.sin(a),z+t*.49+.014*Math.cos(a),0,.506,.431,
        {bg:'#594d86',fg:'#fffdf2',day:.04,glow:.16,pixelsPerMetre:326,fill:.69});
      if(face)face.rotation.x=-a;
    }
  }
  solid(x,z,.598,.525);
}

export function eastArmDash(r,surface,buf){
  // A single pale bar crosses the neck between the kettle circle and
  // the yellow pair. Follow the flared ribbon without covering road 68.
  paintRect(buf('paint',...r.p[0]),surface,3.14,3.41,-2.06,2.06);
  const x=-257.16,d=r.L[4]+x-r.p[4][0];
  paintRect(buf('paint',x,centre),surface,d-1.55,d+1.55,centre-axis-.064,centre-axis+.064);
}

// Keep the small discoveries by the same street. The original seeded
// positions fall inside the westbound carriageway or on the yellow teeth.
export function eastArmFind(type,x,z){
  if(!eastArmLift(x,z))return;
  if(type==='sit'&&x> -198&&x< -190)return [-195.45,-256.35];
  if(type==='erhu'&&x> -269&&x< -262)return [-266.34,-256.58];
  if(type==='claypot'&&x> -263&&x< -256)return [-264.37,-256.42];
}
