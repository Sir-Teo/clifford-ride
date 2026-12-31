import {atClubWalk} from './club-bridge-walk.js';
import {lobbyLight} from './tower-entry.js';
import {clubClock} from './club-clock.js';
// Club on the east side of 福华路. The export supplies the exterior and
// tennis apron. See docs/water-club.md for the stepped section and sources.
import * as T from './lib/three.module.min.js';
import {clubHall,clubHallMap,clubHallTop,clubHallBlocked} from './club-hall.js';
import {clubVeranda,verandaPlan} from './club-veranda.js';
import {lagoon,canal,gardenDeck,upperWalk,lowerWalk} from './club-water.js';
import {wallSeed} from './architecture.js';

const slab=48.96,shops=45.05,seam=-738;
const wall='#f1ebdc',trim='#fff8e5',base='#9f9181',dark='#353e43',blue='#305984';
const deck=[[635.3,-844.3],[635.6,-773.1],[677,-773.3],[676.7,-844.5]];
const centres=[-826.5,-791].flatMap(z=>[647.3,664.65].map(x=>[x,z]));
const lines=centres.map(([x,z])=>[[x-5.485,z-11.885],[x-5.485,z+11.885],
  [x+5.485,z+11.885],[x+5.485,z-11.885]]);
export const waterClubMap={courts:lines,decks:[deck],hall:clubHallMap,verandaPlan,
  lagoon,canal,gardenDeck,upperWalk,lowerWalk,
  apron:Array.from({length:25},(_,j)=>{
    const a=j*Math.PI/48,r=outerRadius(a);
    return [654.8-r*Math.cos(a),-754.4+r*Math.sin(a)];
  })};

// Keep the survey and metre-based compact outlines on the same check.
// The entrance assumes that the long west face runs from p[5] to p[6].
function clubOutline(ring){
  return ring?.length===44&&ring.every(Number.isInteger)&&
    ring.reduce((h,x)=>Math.imul(h,31)+x|0,0)===556152552;
}
export function clubFootprint(p){
  return p?.length===22&&clubOutline(p.flatMap(([x,z])=>[x*10,z*10]));
}
export const clubParapet=slab+.866;

export function waterClubModel(data){
  const b=data.buildings?.[923],a=data.areas?.[43];
  if(data.waterClub||b?.[0]!==5||b[1]!==3||b[3]!==''||
    !clubOutline(b[4])||
    a?.[2]!=='tennis'||a[1]?.join(',')!==deck.flat().map(v=>Math.round(10*v)).join(',')||
    !data.sport?.some(s=>s.join(',')==='blue,641,-850,671,-783'))return data;
  return {...data,waterClub:b};
}

// A quarter of a circle of striped paving at the rounded corner entrance.
// No part of the upper deck is a collision surface for riders.
function atClock(x,z){
  return x>621.93&&x<635.5&&Math.abs(z+808.7)<(x>=631.62?5.55:x>=629.39?4.44:2.96);
}
export function atWaterClub({x,z,k}){
  if(k<=4&&x>=621.7&&x<636&&z>=-835.9&&z< -812)return true;
  if(clubHallBlocked({x,z,k}))return true;
  if(k<3&&x>622&&z>=-754.6&&z< -728&&x<655){
    const a=Math.atan2(z+754.4,654.8-x);
    if(Math.hypot(x-654.8,z+754.4)<outerRadius(a)+1.46)return true;
  }
  if(k<=2&&x>621.9&&x<636&&Math.abs(z+808.7)<(x>629?5.76:3.58))return true;
  // Exclude the pool garden and the two promenades. Keep the strip of
  // street planting between the southern promenade and 联福路.
  if(x>675&&x<790&&z> -846&&z< -767&&z< -773+Math.max(x-733,0)*.8)return true;
  if(x>731&&x<771&&z> -861+(x-731)*.36&&z< -846)return true;
  if(x>745&&x<768&&z>=-767&&z< -773+(x-734)*.73)return true;
  return atEntrance(x,z);
}
// Fan of granite bands in the municipal street photo. Taper the ends
// around the two parking rows. The middle reaches the curb of road 614.
function outerRadius(a){
  const spread=20+22*Math.sin(2*a);
  return Math.max(20,Math.min(spread,32.82/Math.max(.001,Math.cos(a)),
    (26.2-5.3*Math.max(0,1.5-a*2))/Math.max(.001,Math.sin(a))));
}
function atEntrance(x,z){
  return x<=654.801&&x>=621.95&&z>=-754.401&&z<=-728.1&&
    Math.hypot(x-654.8,z+754.4)<=outerRadius(Math.atan2(z+754.4,654.8-x))+.06;
}
export function waterClubLift(x,z){
  return atEntrance(x,z) ? .085 : atClock(x,z) ? .074 : atClubWalk(x,z) ? .099 : 0;
}

const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
function surface({buf,lin},poly,y,c,mat='plain'){
  const b=buf(mat,...poly[0]),start=b.nv,tint=lin(c);
  const v=poly.map(([x,z])=>new T.Vector2(x,z));
  for(const [x,z] of poly)b.v(x,y,z,0,1,0,x/4,z/4,...tint);
  for(const [a,d,e] of T.ShapeUtils.triangulateShape(v,[]))b.tri(start+a,start+e,start+d);
}

function edge({buf,lin,box},[x,z],[X,Z]){
  const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
  const yaw=Math.atan2(-dz,dx),pos=(u,y,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v];
  const block=(u,y,v,w,h,d,c,m='plain')=>box(m,...pos(u,y,v),w,h,d,c,yaw);
  function panel(a,b,y,Y,v,c,m='plain',id){
    const tex=id!==undefined?room:uv((b-a)/3,(Y-y)/3);
    buf(m,x,z).quad(pos(a,y,v),pos(b,y,v),pos(b,Y,v),pos(a,Y,v),[-dz,0,dx],tex,lin(c),id);
  }
  return {L,yaw,pos,block,panel};
}

// A cut through the south wing demarcates the four lower floors facing
// 联福路. Compute it on both surveyed walls so the two slabs have no gap.
function ends(p){
  return [11,13].map(i=>{
    const [a,b]=p[i],[c,d]=p[i+1];
    return [a+(c-a)*(seam-b)/(d-b),seam];
  });
}

// The west panes face a row of trees, the low shopping arcade and the
// towers behind it. Project a simplified reflection onto those two depth
// planes, so it slides across adjacent panes while the rider goes past.
function westGlass(){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:.09,side:T.DoubleSide});
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 clubPos;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nclubPos=position;');
    s.fragmentShader='varying vec3 clubPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 v=normalize(clubPos-cameraPosition);
      vec2 slope=v.zy/max(.27,abs(v.x));
      vec2 shop=clubPos.zy+42.*slope;
      vec2 tower=clubPos.zy+77.*slope;
      float sky=smoothstep(42.,123.,tower.y);
      vec3 reflected=mix(vec3(.113,.224,.23),vec3(.48,.67,.69),sky);
      float row=step(51.,shop.y);
      vec2 tile=mix(shop/vec2(5.,4.5),tower/vec2(4.4,3.25),row);
      vec2 f=abs(fract(tile)-.5);
      float visibility=1.-smoothstep(.12,.46,length(fwidth(tile)));
      float ledge=smoothstep(.405,.46,max(f.y,f.x))*visibility;
      float pr=abs(fract((tower.x+825.)/67.)-.5);
      float structure=1.-row*smoothstep(.21,.23,pr);
      vec3 building=mix(vec3(.065,.144,.158),vec3(.315,.372,.332),ledge);
      reflected=mix(reflected,building,structure*.67);
      reflected*=.52+.48*smoothstep(30.,43.,shop.y);
      // Slim warm stripes behind the panes and points from the lobby.
      float fz=abs(fract((clubPos.z+808.7)*1.10865)-.5);
      float blind=.85+.15*smoothstep(.32,.43,fz);
      vec3 tint=diffuseColor.rgb;
      float light=1.-smoothstep(.018,.078,abs(clubPos.y-34.52));
      float lobby=1.-smoothstep(2.21,2.81,abs(clubPos.z+808.7));
      diffuseColor.rgb=mix(tint*blind,reflected,.45+.23*abs(v.z));
      diffuseColor.rgb+=vec3(.79,.46,.15)*lobby*light*(1.-smoothstep(.024,.081,fz));
    `);
  };
  m.customProgramCacheKey=()=>'water-club-west-glass';
  return m;
}

function glazing(e,u,w,y,Y,id,recess=false,business=false){
  const {panel,block}=e,a=u-w/2,b=u+w/2;
  panel(a,b,y,Y,.026,dark,'metal');
  if(business)panel(a+.085,b-.085,y+.09,Y-.09,.04,'#3c6164','clubWest');
  else panel(a+.085,b-.085,y+.09,Y-.09,.04,recess?'#293f49':'#49606c','dquPane',id);
  const n=Math.ceil(w/1.24);
  for(let j=1;j<n;j++){
    const t=a+w*j/n;
    panel(t-.035,t+.035,y+.07,Y-.07,.065,'#263942','metal');
  }
  panel(a,b,Y-.62,Y-.55,.077,dark,'metal');
  if(!recess)block(u,y-.14,.116,w+.23,.14,.25,trim);
}

const westCuts=L=>[[.31,30.2],[36,50.9],[61.9,L-.31]];
const mainLevels=[37.64,41.64,45.35,slab];

function frontage(env,i,a,b,south=false){
  const e=edge(env,a,b),{L,block,panel,pos,yaw}=e;
  const cap=south?shops:slab;
  if(i===18)return;
  if(i===17){panel(0,L,26,cap,0,wall);return}
  const round=i>=7&&i<=10||i<4;
  // The two high hall faces share their clerestory with the veranda.
  const highHall=!south&&(i===13||i===14);
  const service=i===14||i===15||i===16||i===21;
  const west=i===5;
  panel(0,L,26,cap,0,south?'#c5af98':wall);
  block(L/2,cap,-.14,L,.73,.28,wall);
  block(L/2,cap+.73,-.11,L,.136,.38,base);
  block(L/2,cap-.58,.085,L,.29,.21,trim);
  if(round){
    // Short facets rather than horizontal strips across the entrance.
    for(const [j,[y,Y]] of [[35.44,38.44],[39,42.21],[42.84,45.83],[46.45,48.03]].entries())
      glazing(e,L/2,L-.39,y,Y,wallSeed(923,i,j),true);
    panel(.11,L-.11,27.1,34.94,.055,'#92a9af',env.entranceGlass??'lobbyGlass');
    if(i>=7&&i<=10){
      const foot=env.ground((a[0]+b[0])/2,(a[1]+b[1])/2)+.09;
      for(const side of [-1,1]){
        block(L/2+side*.142,foot+.91,.187,.042,.84,.093,'#d8b477','metal');
        block(L/2+side*.028,foot,.109,.048,3.27,.071,dark,'metal');
      }
      block(L/2,foot+3.25,.132,L-.21,.15,.125,'#b0966e','metal');
    }
    block(.11,27,.082,.2,7.94,.19,base);
    return;
  }

  const levels=south?[33.91,37.64,41.35,shops]:mainLevels;
  // Divide the long west face around the actual shopping bridge head.
  // No relief or glazing projects through the portal at z=-832.
  const cuts=west?westCuts(L):[[.31,L-.31]];
  for(const [l,r] of cuts){
    const count=Math.max(1,Math.round((r-l)/(service?5.8:4.85))),w=(r-l)/count;
    for(let j=0;j<count;j++){
      const u=l+(j+.5)*w,at=pos(u,0,0),g=env.ground(at[0],at[2]);
      const foot=Math.max(27.85,g+.14);
      const id=wallSeed(923,i,j+Math.round(l)*32);
      // A ventilated stone base steps down to the southern street.
      const sill=Math.max(foot,levels[0]-4.52);
      panel(u-w/2,u+w/2,26,sill,.016,base);
      if(sill-foot>1.3){
        panel(u-w*.31,u+w*.31,sill-.96,sill-.22,.033,dark);
        for(let h=0;h<5;h++)panel(u-w*.32,u+w*.32,sill-.95+h*.145,sill-.88+h*.145,.05,'#827669','metal');
      }
      if(service&&j%2===0){
        for(let h=0;h<8;h++)panel(u-w*.32,u+w*.32,sill+.55+h*.2,sill+.69+h*.2,.055,'#877e77','metal');
      }else{
        const gl=w-(south?.57:.92);
        glazing(e,u,gl,sill+.045,levels[0]-.45,id,true,west);
        if(south){
          // Deep arched heads and a projecting glass shop visor.
          const accent=j===0?'#883969':j%4===3?'#977658':'#e8d5ac';
          block(u,sill-.14,.15,w,.21,.33,base);
          for(const d of [-1,1])block(u+d*(gl/2-.14),sill,.135,.28,levels[0]-sill-.4,.285,accent);
          for(let k=0;k<8;k++){
            const t=Math.PI*(k+.5)/8;
            const a=(gl-.28)/2,h=.83;
            env.box('plain',...pos(u+a*Math.cos(t),levels[0]-1.3+h*Math.sin(t),.13),
              .4*Math.hypot(a*Math.sin(t),h*Math.cos(t)),.19,.22,accent,yaw,0,
              Math.atan2(-h*Math.cos(t),a*Math.sin(t)));
          }
          block(u,levels[0]-.43,.79,w-.015,.085,1.58,'#879c9d','lobbyGlass');
          block(u,levels[0]-.48,1.57,w,.14,.085,'#617576','metal');
          block(u-w*.48,levels[0]-.57,.78,.09,.15,1.61,'#c7c6bd','metal');
        }
      }
      const column=j%3===0;
      block(u-w/2,foot-.46,.135,column?.47:.25,(highHall?41.64:cap)-foot-.24,.29,south?'#9a715a':trim);
      for(let f=1;f<(highHall?2:4);f++){
        const Y=levels[f],y=levels[f-1],scope=service||(!south&&j%5===4&&!west);
        if(scope&&f===2){
          panel(u-w*.34,u+w*.34,y+.4,Y-.32,.037,dark);
          for(let h=0;h<13;h++)panel(u-w*.35,u+w*.35,y+.41+h*.2,y+.54+h*.2,.08,base,'metal');
          continue;
        }
        const wide=south||west;
        glazing(e,u,w-(wide?.71:1.29),y+(wide?.45:.94),Y-.52,wallSeed(923,i,id+f),false,west);
      }
    }
    for(const y of levels.slice(0,-1)){
      if(highHall&&y>42)continue;
      block((l+r)/2,y-.4,.12,r-l,.31,.26,south?'#846e5e':'#d3c6b1');
      block((l+r)/2,y-.09,.13,r-l,.11,.34,trim);
    }
  }
  if(i===12){
    block(7.59,36.49,.279,14.7,.78,.27,'#922e68');
    block(7.59,36.27,.22,14.7,.18,.19,'#b56383');
  }
}

function entrance(env){
  const {box,buf,lin,ground,sign}=env;
  const point=(a,r)=>[654.8-r*Math.cos(a),-754.4+r*Math.sin(a)];
  const approach=(a,r)=>{
    const [x,z]=point(a,r);
    return [x,ground(x,z)+waterClubLift(x,z),z];
  };
  // Fan paving and bowed fascia are concentric with the faceted glazing.
  for(let j=0;j<24;j++){
    const a=Math.PI*j/48,b=Math.PI*(j+1)/48;
    for(let k=0;k<12;k++){
      const r=9.2+.9*k;
      const A=approach(a,r),B=approach(a,r+.9),C=approach(b,r+.9),D=approach(b,r);
      buf('pave',644,-744).quad(A,B,C,D,[0,1,0],uv(1,1),lin(k%4===0?'#938d86':'#c9c2b5'));
    }
    // The outer bands run out towards the street with two darker
    // courses and a border. Sample grade to keep the path on the slope.
    const left=outerRadius(a),right=outerRadius(b);
    for(let k=0;k<16;k++){
      const row=(t,r,m)=>approach(t,20+(r-20)*m/16);
      const A=row(a,left,k),B=row(a,left,k+1),C=row(b,right,k+1),D=row(b,right,k);
      const c=k===15?'#736e6b':k%5===2?'#918e88':j%3===1?'#dad4c8':'#cbc5b9';
      if(j===0||j===23){
        const origin=j===0?A:D,from=j===0?D:A,to=j===0?C:B;
        const q=buf('plain',644,-744),idx=q.nv;
        for(const [x,y,z] of [origin,from,to])q.v(x,y,z,0,1,0,x/3,z/3,...lin(c));
        q.tri(idx,idx+1,idx+2);
      }else buf('plain',644,-744).quad(A,B,C,D,[0,1,0],uv(1,1),lin(c));
      if(k===15)buf('plain',644,-744).quad(B,C,[C[0],C[1]-.19,C[2]],[B[0],B[1]-.19,B[2]],
        [-Math.cos(a),0,Math.sin(a)],uv(1,.071),lin('#867e70'));
    }
    const A=point(a,14.35),B=point(b,14.35);
    const e=edge(env,A,B);
    e.panel(0,e.L,34.15,34.9,0,wall);
    e.block(e.L/2,34.88,0,e.L+.035,.16,.24,trim);
    e.block(e.L/2,34.07,0,e.L+.035,.1,.15,base);
    const corners=[point(a,8.8),A,B,point(b,8.8)];
    surface(env,corners,34.9,'#b1a99b');
    surface(env,corners,34.15,'#b2a48b');
    if(j%4===1){
      const [x,z]=point((a+b)/2,12.6);
      box('metal',x,34.087,z,.56,.067,.31,dark,(b+a)/2-Math.PI/2);
      box('white',x,34.068,z,.48,.024,.24,'#fff3d6',(b+a)/2-Math.PI/2);
    }
  }
  // Close the returns at the two ends of the cantilever.
  for(const t of [0,Math.PI/2]){
    const e=edge(env,point(t,8.8),point(t,14.35));
    e.block(e.L/2,34.11,0,e.L,.84,.095,wall);
  }
  for(const s of [-1,1]){
    const xs=s<0?643.8:655.65,z=s<0?-754.8:-743.55;
    box('plain',xs,34.86,z,1.61,15.41,1.62,wall);
    box('plain',xs,50.27,z,1.16,.68,1.17,trim);
    box('metal',xs,50.95,z,.4,1.24,.4,base);
    for(let j=0;j<3;j++)box('plain',xs-.78,41+j*.38,z+.78,1.34,.18,.32,trim,-Math.PI/4);
  }
  // The two tall side panels in the photograph carry vertical lettering.
  // Use the club name instead of completing a partly hidden advertisement.
  box('plain',639.66,35.59,-754.25,4.95,12.01,.31,'#922e43');
  sign([...'祈福度假俱乐部'],639.66,41.6,-754.08,0,3.62,10.4,{fg:trim,fill:.95,glow:.21});
  box('plain',654.72,35.59,-739.83,.33,12.01,4.98,'#e1d4bb');
  sign([...'祈福水上世界'],654.53,41.6,-739.83,-Math.PI/2,3.51,10.23,{fg:'#997c43',fill:.96,glow:.15});
}

// A single cutout material serves the perimeter mesh and the sagging nets.
// No DOM or external images are required to generate it.
function netMaterial(mats){
  if(!mats||mats.clubMesh)return;
  const size=64,pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4;
    pixels[i]=pixels[i+1]=pixels[i+2]=255;
    pixels[i+3]=((x+y)%32<3||(x-y+64)%32<3)?255:0;
  }
  const map=new T.DataTexture(pixels,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true;
  mats.clubMesh=new T.MeshStandardMaterial({map,alphaTest:.025,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexColors:true,roughness:.74});
}

// Worn patches and tiny repairs in the blue/green acrylic. Generate a
// single mipmapped sheet shared by the four courts and the surrounds.
function courtFinish(){
  const n=512,pixels=new Uint8Array(n*n*4);
  let seed=923;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),u=x*2*Math.PI/n,v=y*2*Math.PI/n;
    const grit=12*(rand()-.5);
    const k=198+grit+5*Math.sin(2*v+Math.cos(3*u))+3*Math.cos(8*u+Math.sin(v*11));
    pixels.set([k,k,k,255],i);
  }
  for(let i=0;i<44;i++){
    const x=rand()*n,y=rand()*n,r=1+rand()**4*19,shade=rand()<.38?-35:40;
    for(let j=0;j<4;j++){
      const s=Math.round(r*(.5+rand()*.54)),X=Math.round(x+(rand()-.5)*s*2),Y=Math.round(y+(rand()-.5)*s*1.7);
      for(let a=-s;a<=s;a++)for(let b=-s;b<=s;b++){
        if(a*a+1.3*b*b>s*s*(.88+.21*rand()))continue;
        const p=4*(((a+X+n)%n)+n*((b+Y+n)%n));
        const value=195+shade+rand()*10;
        pixels.set([value,value,value,255],p);
      }
    }
  }
  const map=new T.DataTexture(pixels,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.16,.16);
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.79});
}

function tennis(env){
  const {buf,box,lin,mats}=env;
  netMaterial(mats);
  const y=slab+.056,green='#214e42';
  mats.clubAcrylic??=courtFinish();
  surface(env,deck,y,'#3a8264','clubAcrylic');
  function net(a,b,u,v,h,H,c){
    const dx=u-a,dz=v-b,L=Math.hypot(dx,dz);
    buf('clubMesh',a,b).quad([a,y,b],[u,y,v],[u,y+H,v],[a,y+h,b],
      [-dz/L,0,dx/L],uv(L*3,h*3),lin(c));
  }
  for(const [i,[x,z]] of centres.entries()){
    const line=(u,v,w,d)=>box('white',x+u,y+.019,z+v,w,.012,d,'#f6f8ec');
    surface(env,lines[i],y+.014,blue,'clubAcrylic');
    for(const d of [-1,1]){
      line(d*5.485,0,.056,23.82);
      line(d*4.115,0,.05,23.77);
      line(0,d*11.885,10.97,.088);
      line(0,d*6.4,8.23,.058);
      line(0,d*11.76,.052,.16);
      box('metal',x+6.387*d,y,z,.092,1.1,.092,green);
    }
    line(0,0,.052,12.8);
    for(let j=-3;j<3;j++){
      const a=j*2.129,b=a+2.129;
      const h=.914+.156*(j/3)**2,H=.914+.156*((j+1)/3)**2;
      net(x+a,z,x+b,z,h,H,'#243538');
      box('white',x+(a+b)/2,y+(h+H)/2-.034,z,2.136,.075,.05,'#ece9de',0,0,Math.atan2(H-h,b-a));
    }
    box('white',x,y,z,.045,.94,.055,trim);
  }
  const ring=[[636.37,-843.6],[636.37,-774.04],[676.04,-774.04],[676.04,-843.6]];
  for(let i=0;i<4;i++){
    const A=ring[i],B=ring[(i+1)%4],e=edge(env,A,B);
    const count=i%2?10:18;
    net(...A,...B,3.72,3.72,green);
    for(let j=0;j<count;j++)e.block(e.L*j/count,y,0,.073,3.82,.073,green,'metal');
    for(const h of [.21,1.85,3.74])e.block(e.L/2,y+h,0,e.L,.071,.067,green,'metal');
    if(i%2)continue;
    for(const j of [2,7,11,16]){
      const u=e.L*j/count;
      e.block(u,y,0,.14,6.69,.14,green,'metal');
      e.block(u,y+6.49,-.39,.12,.095,.85,green,'metal');
      e.block(u,y+6.54,-.68,1.27,.063,.103,green,'metal');
      for(const dx of [-.32,.32]){
        e.block(u+dx,y+6.31,-.7,.528,.35,.39,dark,'metal');
        e.block(u+dx,y+6.282,-.7,.47,.036,.34,'#fff9e3','white');
      }
    }
  }
}

// The west entrance photograph shows a low second fence with inset
// rectangles and diagonal corner braces. It sits on the parapet cap,
// outside the much taller green ball fence around the tennis courts.
function clockRail(env,p){
  const e=edge(env,p[5],p[6]),y=clubParapet,h=1.04,pitch=1.34,n=4;
  const inset=-.119,centre=(-808.7-e.pos(0,0,inset)[2])*e.L/(p[6][1]-p[5][1]);
  const finish='#384748';
  for(const side of [-1,1]){
    const start=centre+side*4.93,mid=start+side*n*pitch/2;
    const left=mid-n*pitch/2,right=mid+n*pitch/2;
    const a=e.pos(left,y,inset),b=e.pos(right,y,inset);
    const normal=[-(b[2]-a[2])/(right-left),0,(b[0]-a[0])/(right-left)];
    env.buf('clubMesh',a[0],a[2]).quad(a,b,e.pos(right,y+h,inset),e.pos(left,y+h,inset),
      normal,uv(n*pitch*5,h*5),env.lin(finish));
    e.block(mid,y+h,inset,n*pitch+.059,.062,.073,finish,'metal');
    for(let j=0;j<=n;j++){
      const u=start+side*j*pitch;
      e.block(u,y,inset,.059,h,.067,finish,'metal');
      if(j%2===0)continue;
      const m=u+side*pitch/2;
      for(const s of [-1,1]){
        e.block(m+s*.205,y+.35,-.091,.042,.34,.038,finish,'metal');
        e.block(m,y+h/2+s*.17-.021,-.091,.452,.042,.038,finish,'metal');
        for(const t of [-1,1]){
          const dx=pitch/2-.205,dy=h/2-.17;
          env.box('metal',...e.pos(m+s*(.205+dx/2),y+h/2+t*(.17+dy/2)-.023,-.091),
            Math.hypot(dx,dy),.046,.038,finish,e.yaw,0,s*t*Math.atan2(dy,dx));
        }
      }
    }
  }
}

// Leave the room and court geometry to full detail. Reuse
// the compact shell behind the entrance and its shared small sign helper.
export function compactClubClock(env,p){
  if(!clubFootprint(p))return;
  netMaterial(env.mats);
  env.mats.clubWest??=westGlass();
  // Two panes per bay over the plaster in compact-blocks. Keep the
  // clock and bridge openings on the same grid as the full frontage.
  const e=edge(env,p[5],p[6]);
  for(const [a,b] of westCuts(e.L)){
    const n=Math.round((b-a)/4.85),w=(b-a)/n;
    for(let j=0;j<n;j++){
      const u=a+w*(j+.5);
      for(let f=0;f<4;f++){
        const y=f?mainLevels[f-1]+.54:33.255,Y=mainLevels[f]-.61;
        e.panel(u-w/2+.44,u+w/2-.44,y,Y,.04,'#3c6164','clubWest');
        e.panel(u-.047,u+.047,y,Y,.065,dark,'metal');
      }
    }
  }
  clubClock(env,36);
  clockRail(env,p);
}

// The curved lobby begins at the short return off the west facade and
// ends at the row of arched shop windows. Only those six edges replace
// the compact shell. Its original ring still supplies the collision walls.
export const clubLobbyEdge=i=>i>=6&&i<=11;
export function compactClubLobby(env,p){
  if(!clubFootprint(p))return false;
  // Light only the four entrance bays. The shop visors share the
  // daylight glass sheet and should not acquire the lobby emission.
  if(env.mats?.foyer&&env.cv&&env.tx&&env.night){
    const [c,g]=env.cv(256,512);
    lobbyLight(g);
    const m=env.mats.clubLobbyGlass=env.mats.foyer.clone();
    m.emissive.set(0xfff2de);
    m.emissiveMap=env.tx(c);
    m.emissiveIntensity=0;
    env.night.push([m,.68]);
    env={...env,entranceGlass:'clubLobbyGlass'};
  }
  const [l,r]=ends(p);
  facades(env,p,l,r,true);
  // Compact has a single roof plane above the stepped retail wing.
  // Close the strip above the lower cornice, up to the existing slab.
  const returnWall=edge(env,l,p[12]);
  returnWall.panel(0,returnWall.L,shops+.866,clubParapet,0,wall);
  entrance(env);
  return true;
}

function roofs(env,p,l,r){
  const {box,cyl}=env;
  surface(env,[...p.slice(0,12),l,r,...p.slice(14)],slab,'#898681');
  surface(env,[l,p[12],p[13],r],shops,'#657768');
  const join=edge(env,l,r);
  join.panel(0,join.L,shops,slab,0,wall);
  for(let j=0;j<12;j++)glazing(join,(j+.5)*join.L/12,3.44,shops+.74,slab-.43,wallSeed(923,24,j));
  // Pale north spans, another white cover beside the dark plant terrace.
  for(const [x,z,w,d] of [[683.6,-755.7,21.5,33.02]]){
    box('plain',x,slab+.025,z,w,.74,d,'#f8efd9');
    for(let j=1;j<d/3;j++)box('metal',x,slab+.765,z-d/2+j*3,w,.071,.058,'#c8bca5');
  }
  for(const [x,z] of [[640,-768],[660,-767],[665,-758]]){
    box('metal',x,slab,z,4.42,1.3,2.21,'#a0998c');
    for(const q of [-1,1]){
      cyl('metal',x+q,slab+1.3,z,.816,.1,dark,12);
      cyl('metal',x+q,slab+1.4,z,.221,.073,base,8);
      for(let j=0;j<3;j++)box('metal',x+q,slab+1.4,z,1.56,.047,.094,base,j*Math.PI/3);
    }
  }
  clubHall(env,p);
  tennis(env);
  clockRail(env,p);
}

function facades(env,p,l,r,lobbyOnly){
  for(let i=0;i<p.length;i++){
    if(lobbyOnly&&!clubLobbyEdge(i))continue;
    const a=p[i],b=p[(i+1)%p.length];
    if(i===11){
      frontage(env,i,a,l);
      frontage(env,i,l,b,true);
    }else if(i===13){
      frontage(env,i,a,r,true);
      frontage(env,i,r,b);
    }else frontage(env,i,a,b,i===12);
  }
}

export function waterClub(env,p){
  env.mats.clubWest??=westGlass();
  const [l,r]=ends(p);
  facades(env,p,l,r,false);
  roofs(env,p,l,r);
  entrance(env);
  clubVeranda(env);
  clubClock(env);
  verandaPlan.forEach((pt,i)=>env.walls.push([...pt,...verandaPlan[(i+1)%verandaPlan.length]]));
  return {lo:27.85,top:clubHallTop,floors:5};
}
