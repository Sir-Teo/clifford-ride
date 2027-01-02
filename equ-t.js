// 翠湖居 · two flats per landing. The T plan is local to the building,
// with its bowed balconies in +V and the long open light court in −V.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';
import {hupanEnv} from './hupan-kit.js';
import {gardenGlass} from './equ-gardens.js';

const ivory='#f4f1e9',trim='#d5d3c8',shade='#b6b2a8',iron='#393a35',frame='#354746';
const room=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const colours=[[.036,.093,.084],[.042,.089,.086],[.026,.062,.070],[.053,.103,.106]];
const uv=(w,h,start=0)=>[[start,0],[start+w,0],[start+w,h],[start,h]];
const glass=[.38,.69,.64];
const pitch=3.03,sill=8.99,edge=9.975;
export const cuihuTop=s=>pitch*s.floors+.9;

export function cuihuTDoor(s){
  return {u:0,v:sill,x:s.x-Math.sin(s.a)*sill,z:s.z+Math.cos(s.a)*sill,width:1.84};
}

// Offset the edges and intersect their parallels at each corner, including
// the two concave returns at the narrow end of the light court.
function miter(path,i){
  const [x,z]=path[i];
  const unit=([u,v])=>{
    const l=Math.hypot(u-x,v-z);
    return [(u-x)/l,(v-z)/l];
  };
  const [a,b]=unit(path[(i+1)%path.length]),[c,d]=unit(path[(i+path.length-1)%path.length]);
  return [(d-b)/(1-a*c-b*d),(a-c)/(1-a*c-b*d)];
}

function shell({ground,lin,buf,point,quad,block},s){
  const ca=Math.cos(s.a),sa=Math.sin(s.a);
  const path=s.p.map(([x,z])=>[(x-s.x)*ca+(z-s.z)*sa,(z-s.z)*ca-(x-s.x)*sa]);
  const joints=path.map((_,i)=>miter(path,i));
  const foot=Math.min(...s.p.map(p=>ground(...p)))-s.base-.46;
  const plaster=['#f3f0ea','#f4f1e7','#eae8df','#f4f4ed'][s.seed%4];
  // In section, a course of coping above a tiled skirt encloses the flat
  // roof. Carry the stepped moulding around the angled bedroom glazing.
  const top=pitch*s.floors,layers=[
    [foot,0,'#bdb6aa','pave'],[.14,0,plaster],[top-.40,0,shade],
    [top-.40,-.09,trim],[top-.23,-.09,shade],[top-.23,-.18,ivory],
    [top,-.18,'#bd6a4c','tile'],[top+.82,.30,trim],[top+.9,.30,ivory],
    [top+.9,.43,shade],[top+.055,.43]
  ];
  const section=(i,j)=>{
    const [u,v]=path[i],[du,dv]=joints[i],[y,inset]=layers[j];
    return [u+du*inset,y,v+dv*inset];
  };
  for(let i=0;i<path.length;i++){
    const next=(i+1)%path.length;
    for(let j=0;j<layers.length-1;j++){
      const [,,colour,material='plain']=layers[j],p=section(next,j),q=section(i,j),r=section(i,j+1);
      const scale=material==='tile'?1.86:3;
      quad(material,[p,q,r,section(next,j+1)],colour,
        uv(Math.hypot(q[0]-p[0],q[2]-p[2])/scale,
           Math.hypot(q[0]-r[0],q[1]-r[1],q[2]-r[2])/scale));
    }
  }
  const roof=path.map((_,i)=>section(i,layers.length-1));
  const b=buf('plain',s.x,s.z),first=b.nv,stone=lin('#a29e91');
  for(const p of roof)b.v(...point(...p),0,1,0,p[0]/3,p[2]/3,...stone);
  for(const [i,j,k] of ShapeUtils.triangulateShape(roof.map(([x,,z])=>new Vector2(x,z)),[]))
    b.tri(first+i,first+k,first+j);
  block(0,top+.05,4.26,2.36,.52,3.02,trim);
  block(0,top+.56,4.26,2.59,.12,3.25,ivory);
  for(const h of [-1,1]){
    for(let j=0;j<3;j++)block(0,top+.16+j*.099,4.26+h*1.519,1.85,.051,.026,iron,'metal');
    block(h*4.65,top+.05,-.8,.74,.34,1.68,shade);
    block(h*4.65,top+.39,-.8,.87,.07,1.81,trim);
  }
}

// A pane and its projecting mullions follow one segment, even across
// the three planes of a chamfered window. One room ID per opening.
function glazing({quad},a,b,y,h,m,id,c,transom=true){
  const du=b[0]-a[0],dv=b[1]-a[1],w=Math.hypot(du,dv),u=du/w,v=dv/w;
  const at=(s,t,d)=>[a[0]+s*u-d*v,y+t,a[1]+s*v+d*u];
  const panel=(l,r,lo,hi,d,paint,glass=false)=>quad(glass?'dquPane':'metal',
    [at(l,lo,d),at(r,lo,d),at(r,hi,d),at(l,hi,d)],paint,glass?room:undefined,glass?id:undefined);
  panel(0,w,0,h,.012,c);
  panel(.05,w-.05,.055,h-.055,.026,colours[id%4],true);
  for(let j=1;j<m;j++)panel(w*j/m-.021,w*j/m+.021,0,h,.046,c);
  if(transom)panel(.008,w-.008,h-.438,h-.395,.051,c);
  quad('plain',[at(-.045,0,.005),at(-.045,0,.116),at(w+.045,0,.116),at(w+.045,0,.005)],trim);
  panel(-.045,w+.045,-.066,0,.116,trim);
}

// The balcony floors. The first and last arcs are inset to leave a
// clear path to the 2.6 m stair. Short segments carry the bowed ironwork.
function balcony({quad,block},x,y,pattern,open){
  const a=x-2.25,b=x+2.25,wall=edge-.002;
  const line=(u,v,U,V,h,H,c,m='plain',t)=>quad(m,[[u,h,v],[U,h,V],[U,H,V],[u,H,v]],c,t);
  // Return to straight end panels outside the central arch, as on the
  // lower fascia. A shallower concrete brow shades the top sliders.
  const bow=u=>(open?12.585:10.78)-.29*Math.min(1,((u-x)/1.69)**2);
  const rail=(u,v,U,V,t,span)=>{
    const P=(u,v,h,d)=>[u,y+h,v-d];
    if(pattern==='equGlass'){
      // Over the lake: green panes between pale posts, under a pale rail.
      quad(pattern,[P(u,v,.1,.07),P(U,V,.1,.07),P(U,V,.98,.07),P(u,v,.98,.07)],glass);
      quad('plain',[P(u,v,.98,.05),P(U,V,.98,.05),P(U,V,1.06,.05),P(u,v,1.06,.05)],ivory);
      quad('plain',[P(u,v,1.06,.05),P(U,V,1.06,.05),P(U,V,1.06,.12),P(u,v,1.06,.12)],ivory);
      if(t%1)block(u,y+.05,v-.08,.05,.95,.05,ivory);
      return;
    }
    // The iron panels bell out below the handrail. Keep one continuous
    // texture across the bends and a solid top and front to the rail.
    const bands=[[.057,.098,0],[.39,.01,.35],[.89,.105,.87],[1.02,.105,1]];
    for(let j=1;j<bands.length;j++){
      const [h,d,r]=bands[j-1],[H,D,R]=bands[j];
      quad(pattern,[P(u,v,h,d),P(U,V,h,d),P(U,V,H,D),P(u,v,H,D)],
        [1,1,1],[[t,r],[t+span,r],[t+span,R],[t,R]]);
    }
    line(u,v-.072,U,V-.072,y+1.003,y+1.067,iron,'metal');
    quad('metal',[P(u,v,1.067,.072),P(U,V,1.067,.072),
      P(U,V,1.067,.14),P(u,v,1.067,.14)],iron);
  };
  for(let i=0;i<8;i++){
    const u=a+.5625*i,U=u+.5625,v=bow(u),V=bow(U);
    quad('plain',[[u,y,wall],[u,y,v],[U,y,V],[U,y,wall]],'#d6cdbb');
    quad('plain',[[u,y-.23,wall],[U,y-.23,wall],[U,y-.23,V],[u,y-.23,v]],trim);
    line(u,v,U,V,y-.23,y-.106,ivory);
    line(u,v,U,V,y-.106,y-.061,shade);
    line(u,v,U,V,y-.061,y+.06,ivory);
    quad('plain',[[u,y+.06,v],[U,y+.06,V],[U,y+.06,V-.14],[u,y+.06,v-.14]],trim);
    if(open)rail(u,v,U,V,i*.5,.5);
  }
  for(const u of [a,b]){
    const l=u===a?wall:bow(u),r=u===a?bow(u):wall;
    line(u,l,u,r,y-.23,y+.06,ivory);
    if(open){
      const L=u===a?l:l-.105,R=u===a?r-.105:r;
      line(u,L,u,R,y+.057,y+1.02,pattern==='equGlass'?glass:[1,1,1],pattern,uv(2,1));
      line(u,L,u,R,y+1.003,y+1.067,pattern==='equGlass'?ivory:iron,'metal');
    }
  }
  if(open){
    for(const u of [a+.023,b-.023])block(u,y,bow(u)-.104,.047,1.08,.047,pattern==='equGlass'?ivory:iron,'metal');
    block(x,y-.258,11.07,.24,.03,.24,'#fff3d8','white');
    for(const k of [-1,1]){
      const u=x+k*1.81;
      block(u,y-.46,10.226,.18,.255,.502,trim);
    }
  }
}

function entrance({block,quad}){
  const front=(a,b,y,Y,v,c,m='metal')=>quad(m,[[a,y,v],[b,y,v],[b,Y,v],[a,Y,v]],c);
  front(-.96,.96,0,2.45,sill+.01,'#252a28');
  for(const sign of [-1,1]){
    const u=sign*.455;
    front(u-.417,u+.417,.16,2.12,sill+.027,'#9bb6ae','foyer');
    for(const t of [-1,0,1])block(u+t*.205,.16,sill+.05,.022,1.97,.036,iron,'metal');
    block(.104*sign,.87,sill+.099,.035,.57,.071,'#ba9954','metal');
    block(1.11*sign,0,sill+.43,.322,2.41,.86,ivory);
    block(1.11*sign,0,sill+.449,.351,.32,.901,shade);
    block(1.11*sign,2.216,sill+.45,.366,.122,.91,trim);
    // Stepped black lantern brackets on the two reveals.
    block(1.11*sign,1.58,sill+.927,.175,.27,.123,iron,'metal');
    block(1.11*sign,1.61,sill+.988,.122,.193,.034,'#f3e6ba','white');
    block(1.11*sign,1.845,sill+.944,.222,.049,.198,iron,'metal');
  }
  front(-.87,.87,2.19,2.36,sill+.022,'#afc8bc','foyer');
  block(0,2.39,sill+.7,2.58,.15,1.4,ivory);
  block(0,2.36,sill+.9,.47,.03,.18,'#fff2d8','white');
  block(0,2.52,sill+1.399,2.58,.063,.105,shade);
  const roof=[[-1.287,2.567,sill+1.452],[1.287,2.567,sill+1.452],[1.287,3.01,sill],[-1.287,3.01,sill]];
  quad('tile',roof,'#ca7255',uv(1.61,.9));
  for(const k of [-1,1]){
    const u=k*1.286;
    quad('plain',[[u,2.538,sill],[u,2.538,sill+1.45],[u,2.566,sill+1.45],[u,3.009,sill]],ivory);
  }
  // A small entry phone, with no invented number or building name.
  block(1.104,1.21,sill+.891,.112,.221,.052,'#343e3d','metal');
  block(1.104,1.33,sill+.92,.079,.082,.015,'#90a9a8','white');
}

export function cuihuT(env,s){
  const local=hupanEnv(env,{...s,fx:-Math.sin(s.a),fz:Math.cos(s.a)});
  const {point,block,fits}=local;
  shell(local,s);
  entrance(local);
  const c=s.seed%4===0?'#838782':frame,top=pitch*s.floors;
  const pattern=s.lake?'equGlass':s.seed%3?'flowerRail':'crossRail';
  if(s.lake)gardenGlass(env.mats);
  let id=0;
  const light=(a,b,y,h,m=2,key=wallSeed(s.seed,id++))=>glazing(local,a,b,y,h,m,key,c,h>1.35);
  for(let j=0;j<s.floors;j++){
    const y=j*pitch;
    if(j){
      light([-.82,sill],[.82,sill],y+.41,1.97,3);
      block(0,y+.366,sill+.079,1.82,.095,.19,trim);
    }
    light([.73,2],[-.73,2],y+1.21,1.37);
    for(const k of [-1,1]){
      const x=k*3.55;
      light([x-1.68,edge],[x+1.68,edge],y+(j?.06:.45),j?2.36:1.97,4);
      if(j)balcony(local,x,y,pattern,true);
      const foot=j?y+.47:1.24,height=j?1.83:1.25;
      const key=wallSeed(s.seed,id++);
      // The chamfers on each north bay share a single room.
      const rim=[[3.97,-9.48],[3.56,-9.975],[2.37,-9.975],[1.96,-9.48]];
      if(k<0)rim.reverse();
      for(let t=1;t<rim.length;t++){
        const [a,b]=rim[t-1],[u,v]=rim[t];
        light([k*a,b],[k*u,v],foot,height,t===2?2:1,key);
      }
      light([k*6.19+1.11,-8.325],[k*6.19-1.11,-8.325],foot,height,3);
      light([k*6.86-.71,3.1],[k*6.86+.71,3.1],y+.89,1.43);
      const side=(u,v,w,Y,h,n)=>light([k*u,v+k*w/2],[k*u,v-k*w/2],Y,h,n);
      side(7.9,-6.32,1.58,j?y+.79:1.19,j?1.49:1.19,2);
      side(7.9,-3.95,.87,y+1.45,.86,1);
      side(7.9,.52,1.79,y+.79,1.49,2);
      side(5.8,6.48,2.09,y+.77,1.55,3);
      for(const v of [-4.87,-1.32])light([k*1.3,v-k*.43],[k*1.3,v+k*.43],y+1.25,1.07);
      if(fits&&wallSeed(s.seed,j,k+1)%6!==0)
        fits.push([3,...point(k*7.917,y+1.58,-2.64),k*Math.PI/2-s.a,1,1,[.88,.88,.83]]);
    }
  }
  for(const k of [-1,1]){
    // The top balconies over the lake are open to the sky.
    if(!s.lake)balcony(local,k*3.55,top,pattern,false);
    block(k*7.966,.03,2.62,.075,top-.34,.086,trim);
    block(k*5.856,.03,4.52,.078,top-.34,.09,shade);
  }
}
