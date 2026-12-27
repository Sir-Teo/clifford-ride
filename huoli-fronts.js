// 活力花园 Phase I. Footprints © OpenStreetMap contributors, ODbL.
// The larger eastern Phase II pair has a different plan and is excluded.
import {wallSeed} from './architecture.js';

// Number, plan signature, mirror. The three northern pairs meet along
// wall 15 of the reference plan (wall 4 on the reflected member).
const plans=[
  [5,-158003521,0],[6,246960993,1],[9,-535894933,0],[10,-1920822351,1],
  [8,-608087672,1],[7,826421798,0],[2,-2006623130,0],[3,597786381,0],
  [1,-1782416777,1],[11,543171292,0],[12,-865987256,0],[13,-1386204000,0]
];
export function huoliProfile(index,b,zone){
  const plan=plans[index-875];
  if(!plan||zone!=='祈福新村活力花园'||b?.[0]!==2||b[1]!==18||b[2]!==1||
      b[3]!==plan[0]+'座'||b[4]?.reduce((h,x)=>Math.imul(h,31)+x|0,0)!==plan[1])return null;
  const north=index<=880,mirror=!!plan[2],n=north?20:28;
  return Array.from({length:n},(_,edge)=>{
    const i=mirror?n-1-edge:edge;
    const lake=i===(north?0:12),street=i===(north?8:22);
    const party=north&&i===15,shoulder=i===(north?7:13);
    const blank=party||(north?[1,5,9,10,11,19]:[1,4,5,7,11,15,19,21,23,25,27]).includes(i);
    // Five cells reserve clipped bay envelopes at both ends. A pair of
    // straight balconies and two conventional windows occupy the middle.
    return {huoli:true,index,edge,north,lake,street,party,shoulder,blank,
      left:street!==mirror,nb:lake||street?5:shoulder?2:1,u0:lake||street?2:0};
  });
}

const pitch=3.1,roof=18*pitch,plinth=4*pitch;
const chalk='#f9f6ec',cream='#f3e8cf',chocolate='#694d43',stone='#bdb19e';
const aluminium='#677069',iron='#413934',brass='#977957';
const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const bayRoom=Array.from({length:3},(_,j)=>{
  const l=.002+.082*j,r=l+.082;
  return [[l,.002],[r,.002],[r,.248],[l,.248]];
});
const fabric=['#e8e4d9','#607996','#ad5653','#566771','#b69771','#77978d'];
const tones=[[.074,.103,.11],[.063,.086,.095],[.081,.115,.113],[.066,.1,.114]];
// At the distance of the facing walk-ups the room shader fades out.
// Let a few apartments retain the brighter cast of a blind behind glass.
const upper=['#646c64','#96a095','#4e5751','#757f78','#535f58','#a9a193','#62756b','#7c897f'];
const glazing=(id,f)=>f>=9?upper[id%upper.length]:tones[id%4];
function brick({mats,cv,tex}){
  if(!mats?.plain||!cv||!tex)return 'plain';
  if(!mats.huoliBrick){
    const [canvas,g]=cv(256,256);
    g.fillStyle='#b6ada5';g.fillRect(0,0,256,256);
    for(let y=0;y<32;y++)for(let x=0;x<=8;x++){
      const t=219+wallSeed(875,x%8,y)%36;
      g.fillStyle='rgb('+t+','+t+','+t+')';
      g.fillRect(x*32-y%2*16,y*8,31.25,7.36);
    }
    const mat=mats.plain.clone();
    mat.map=tex(canvas,true);mat.roughness=.88;
    mats.huoliBrick=mat;
  }
  return 'huoliBrick';
}

// u follows the signed exterior edge and d projects outwards.
function facade({buf,lin},p,edge,hi){
  const [x,z]=p[edge],[X,Z]=p[(edge+1)%p.length],L=Math.hypot(X-x,Z-z);
  const dx=(X-x)/L,dz=(Z-z)/L;
  const pt=(u,y,d)=>[x+dx*u-dz*d,hi+y,z+dz*u+dx*d];
  const colour=c=>typeof c==='string'?lin(c):c;
  function side(a,d,b,D,y,Y,c,m='plain',t,id){
    const l=Math.hypot(b-a,D-d),u=(b-a)/l,v=(D-d)/l;
    buf(m,x,z).quad(pt(a,y,d),pt(b,y,D),pt(b,Y,D),pt(a,Y,d),
      [-dz*u-dx*v,0,dx*u-dz*v],t??uv(l/2.56,(Y-y)/2.56),colour(c),id);
  }
  const panel=(a,b,y,Y,d,...args)=>side(a,d,b,d,y,Y,...args);
  const slab=(q,y,n,c)=>buf('plain',x,z).quad(...q.map(([a,d])=>pt(a,y,d)),[0,n,0],uv(),colour(c));
  function box(a,b,y,Y,d,D,c,back=false){
    panel(a,b,y,Y,D,c);
    if(back)panel(b,a,y,Y,d,c);
    side(a,d,a,D,y,Y,c);side(b,D,b,d,y,Y,c);
    const q=[[a,d],[a,D],[b,D],[b,d]];
    slab(q,Y,1,c);slab(q,y,-1,c);
  }
  return {L,panel,side,box,slab};
}

// Three facets with a deep white skirt, dark mullions and a lower transom.
// Each clipped window shares a single room seed across all three facets.
function clipped({side,slab},end,q,w,first){
  const x=q*w;
  const panes=[[x+.11*w,0],[x+.308*w,.84],[x+.692*w,.84],[x+.89*w,0]];
  const skirts=[[x+.08*w,0],[x+.3*w,.96],[x+.7*w,.96],[x+.92*w,0]];
  for(let f=first;f<18;f++){
    const y=f*pitch,id=wallSeed(end.index,end.edge,q+f*8);
    for(let j=0;j<3;j++){
      const [a,d]=panes[j],[b,D]=panes[j+1];
      side(a,d,b,D,y+.22,y+pitch-.22,glazing(id,f),'dquPane',bayRoom[j],id);
      const A=a+.004*(b-a),B=b-.004*(b-a);
      side(A,d+.012,B,D+.012,y+1.06,y+1.105,aluminium,'metal');
      const s=j===1?.5:.958;
      side(a+(b-a)*(s-.028),d+(D-d)*(s-.028)+.017,
        a+(b-a)*(s+.028),d+(D-d)*(s+.028)+.017,y+.22,y+pitch-.22,aluminium,'metal');
    }
  }
  for(let f=first;f<=18;f++){
    const y=f*pitch;
    for(let j=0;j<3;j++){
      side(...skirts[j],...skirts[j+1],y-.23,y+.233,chalk);
      if(f!==first)slab([panes[j],skirts[j],skirts[j+1],panes[j+1]],y-.23,-1,stone);
      if(f<18)slab([panes[j],skirts[j],skirts[j+1],panes[j+1]],y+.233,1,cream);
    }
  }
  slab(skirts,first*pitch-.23,-1,stone);
  slab(skirts,roof+.233,1,cream);
}

function windows({panel},end,a,b,n,first,last=18){
  const w=(b-a)/n;
  for(let f=first;f<last;f++)for(let j=0;j<n;j++){
    const y=f*pitch,h=y+.84,H=y+2.49;
    const m=a+(j+.5)*w,r=Math.min(w*.33,1.04),id=wallSeed(end.index,end.edge,32*f+j+9);
    panel(m-r-.095,m+r+.095,h-.11,H+.1,.016,chalk);
    panel(m-r,m+r,h,H,.034,glazing(id,f),'dquPane',room,id);
    panel(m-.027,m+.027,h,H,.048,aluminium,'metal');
    if(f<5||f>=14&&(end.street||end.lake))panel(m-r,m+r,H-.36,H-.302,.051,aluminium,'metal');
  }
}

function balcony(e,end,a,b,first){
  const {panel,box,side,slab}=e;
  const mid=(a+b)*.5,rail=[.105,.087,.071];
  const q=[[a,0],[a,1.42],[b,1.42],[b,0]];
  for(let f=first;f<18;f++){
    const y=f*pitch,id=wallSeed(end.index,end.edge,32*f+(end.shoulder?27:a<e.L*.45?21:22));
    panel(a+.18,b-.18,y+.12,y+2.68,.032,iron,'metal');
    panel(a+.25,b-.25,y+.15,y+2.61,.046,glazing(id,f),'dquPane',room,id);
    panel(mid-.034,mid+.034,y+.15,y+2.61,.062,aluminium,'metal');
    panel(a+.25,b-.25,y+2.21,y+2.26,.063,aluminium,'metal');
    const low=y-.245,high=y+.136;
    slab(q,low,-1,stone);slab(q,high,1,cream);
    panel(a,b,low,high,1.42,chalk);
    side(a,0,a,1.42,low,high,chalk);
    side(b,1.42,b,0,low,high,chalk);
    // Close both short edges with the same cut-out metal pickets.
    panel(a+.04,b-.04,high,y+1.108,1.353,rail,'rail',uv(2,1));
    for(const u of [a+.045,b-.045])side(u,.03,u,1.36,high,y+1.108,rail,'rail',uv(.8,1));
    panel(a+.02,b-.02,y+1.105,y+1.169,1.37,brass,'metal');
    // Occasional wall-to-wall drying bars sit behind the handrail.
    if(f<13&&id%6===1){
      const top=y+2.21;
      panel(a+.09,b-.09,top,top+.034,.97,iron,'metal');
      for(const t of [a+.1,b-.1])panel(t-.013,t+.013,top+.034,y+pitch-.24,.97,iron,'metal');
      for(let j=0;j<3;j++){
        const u=mid+(j-1)*.72,r=.245+.02*((id+j)%4),s=(id+j)%4/4;
        panel(u-r,u+r,top-.63-.17*((id+j)%3),top+.006,.98,fabric[(Math.floor(id/7)+j)%6],
          'cloth',[[s+.004,0],[s+.246,0],[s+.246,1],[s+.004,1]]);
      }
    }
    if(f<6){
      for(const t of [a+.042,mid,b-.042])
        panel(t-.032,t+.032,high,y+1.152,1.39,iron,'metal');
      panel(a+.04,b-.04,y+.21,y+.24,1.379,iron,'metal');
    }
  }
  box(a,b,roof-.24,roof+.12,0,1.43,chalk);
}

// Open concrete grille above the cantilever. The rear line bears directly
// on the roof and the front line is carried through the screen piers.
const trellisHeight=end=>roof+(end.shoulder?2.92:end.lake?4.56:3.98);
const trellisBack=end=>end.shoulder?-2.06:-2.85;
function crown({box,panel},end,a,b){
  const h=trellisHeight(end),back=trellisBack(end);
  for(const u of [a+.14,b-.14]){
    box(u-.142,u+.142,roof+.1,h,-.39,.15,chalk,true);
    box(u-.142,u+.142,roof+.05,h,back-.14,back+.14,chalk,true);
  }
  for(const d of [back,-.09])box(a-.27,b+.27,h,h+.25,d-.17,d+.17,chalk,true);
  const n=Math.round((b-a)/.84);
  for(let j=0;j<=n;j++){
    const u=a+(b-a)*j/n;
    box(u-.093,u+.093,h+.25,h+.54,back-.38,1.41,chalk,true);
  }
  if(end.lake){
    const u=(a+b)/2;
    box(u-1.94,u+1.94,roof+.03,roof+3.04,-5.88,-3.36,cream,true);
    box(u-2.09,u+2.09,roof+3.04,roof+3.24,-6.04,-3.21,chalk,true);
    panel(u-.87,u+.87,roof+1.1,roof+2.63,-3.34,iron,'metal');
    for(let j=0;j<7;j++)panel(u-.87,u+.87,roof+1.13+j*.21,roof+1.195+j*.21,-3.32,aluminium,'metal');
  }
}

export function huoliEnd(env,end,{p,hi,k,bays,stacks}){
  const {index,edge,nb,street,lake,party,blank,shoulder,left}=end;
  const e=facade(env,p,edge,hi),{L,panel,box}=e;
  // A shared wall may still have a narrow visible step if the two plinth
  // levels differ. No shelves, glazing or secondary trim on that plane.
  panel(0,L,k*pitch,plinth,0,chocolate,brick(env));
  panel(0,L,plinth,14*pitch,0,index%2?cream:'#efe4ca');
  panel(0,L,14*pitch,roof,0,'#f8f4e9');
  if(party)return;
  if(L>3.3){
    panel(.06,L-.06,plinth-.125,plinth+.01,.018,stone);
    if(blank)box(.055,L-.055,14*pitch-.16,14*pitch+.015,0,.155,chalk);
  }
  if(blank||L<2.85)return;
  if(!lake&&!street&&!shoulder){
    windows(e,end,.24,L-.24,Math.max(1,Math.floor(L/3.3)),k);
    return;
  }
  const w=L/nb;
  if(!k)windows(e,end,.15,L-.15,Math.round(L/3.6),0,1);
  if(!shoulder){
    for(const q of [0,4]){
      if(Number.isFinite(bays?.[q]))clipped(e,end,q,w,bays[q]);
      else windows(e,end,q*w,(q+1)*w,1,1);
    }
  }
  const start=shoulder?(left?0:1):(left?1:2),count=shoulder?1:2;
  const plain=shoulder?1-start:left?3:1;
  windows(e,end,plain*w,(plain+1)*w,2,1);
  let supported=true;
  const inset=shoulder?.76:.18;
  for(let q=start;q<start+count;q++){
    const first=stacks.balcony(edge,nb,q,false);
    if(!Number.isFinite(first)){
      windows(e,end,q*w,(q+1)*w,2,1);
      supported=false;
      continue;
    }
    balcony(e,end,q*w+inset,(q+1)*w-inset,first);
  }
  if(!supported)return;
  if(!shoulder){
    const u=(start+1)*w;
    box(u-.18,u+.18,pitch-.245,roof+.12,0,1.42,chalk);
  }
  crown(e,end,start*w+inset,(start+count)*w-inset);
}

// Recover the Phase I elevations only for their original ordered rings.
// The compact height includes the 1.4 m parapet above the eighteenth slab.
export function compactHuoliProfile(t){
  if(t.st!==2||t.floors!==18||Math.abs(t.top-t.lo-roof-1.4)>.001)return;
  const index=plans.findIndex(([n])=>t.name===n+'座')+875;
  if(index<875)return;
  const coords=t.p.flat().map(n=>Math.round(n*10));
  if(t.p.some(([x,z],j)=>x!==coords[j*2]/10||z!==coords[j*2+1]/10))return;
  return huoliProfile(index,[2,18,1,t.name,coords],'祈福新村活力花园');
}
export function compactHuoli(t,B,R,lin){
  const ends=compactHuoliProfile(t);
  if(!ends)return;
  const env={buf:()=>R,lin},top=t.lo+roof;
  const pale=lin(chalk),base=lin(chocolate);
  return function edge(i,bottom){
    const end=ends[i],{index,lake,street,shoulder,left,blank,nb}=end;
    const e=facade(env,t.p,i,t.lo),{L,panel}=e;
    const [x,z]=t.p[i],[X,Z]=t.p[(i+1)%t.p.length];
    const dx=(X-x)/L,dz=(Z-z)/L;
    const P=(s,y,d)=>[x+s*dx-d*dz,y,z+s*dz+d*dx];
    if(blank||L<2.85){
      panel(0,L,bottom-t.lo,plinth,0,base);
      panel(0,L,plinth,roof+1.4,0,pale);
      return true;
    }
    // Occupied floors end at the slab below the parapet. On layout 11
    // cells 1 and 2 are railings, cell 0 is glass. Layout 13 has narrow
    // windows. The shared atlas darkens the base and lights individual rooms.
    panel(0,L,roof,roof+1.4,0,pale);
    let bay=0;
    function stack(a,b,type,u=0,n=1){
      const id=(wallSeed(index,i,bay++)&65520)+type;
      const v=(bottom-t.lo)/pitch;
      B.quad(P(a,bottom,0),P(b,bottom,0),P(b,top,0),P(a,top,0),
        [-dz,0,dx],[[u,v],[u+n,v],[u+n,18],[u,18]],[1.41,1.43,1.48],id,[.65,.65,1,1]);
    }
    if(!lake&&!street&&!shoulder){
      stack(0,L,13,0,Math.max(1,Math.floor(L/3.3)));
      return true;
    }
    const w=L/nb,start=shoulder?(left?0:1):(left?1:2),count=shoulder?1:2;
    const inset=shoulder?.76:.18;
    for(let q=0;q<nb;q++){
      const a=q*w,b=a+w;
      if(q>=start&&q<start+count)stack(a,b,11,1);
      else if(!shoulder&&(q===0||q===4))stack(a,b,11);
      else stack(a,b,13,0,2);
    }
    for(let q=0;q<=count;q++){
      const u=(start+q)*w+(q===0?inset:q===count?-inset:0);
      panel(u-.145,u+.145,pitch,roof,.09,pale);
    }
    // Keep the detailed trellis dimensions. A fascia and a thin soffit
    // stand in for the individual overhead slats on the compact roof.
    const a=start*w+inset,b=(start+count)*w-inset;
    const h=trellisHeight(end),back=trellisBack(end);
    for(const u of [a+.14,b-.14]){
      panel(u-.142,u+.142,roof,h,.1,pale);
      panel(u-.142,u+.142,roof+1.4,h,back,pale);
    }
    panel(a-.27,b+.27,h,h+.54,.08,pale);
    e.slab([[a,back-.38],[a,1.41],[b,1.41],[b,back-.38]],h+.54,1,pale);
    return true;
  };
}
