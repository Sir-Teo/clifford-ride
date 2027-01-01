// The two pairs of pontoons form combs on either side of the fixed deck.
// See docs/lake-recreation.md for the aerial and the inferred fittings.
import {pierPoint,pierAxis,pierTip,pierTop,dockRows,dockFingers,dockHalfWidth,dockEnd,dockTop,rampTop,shortDock} from './lake-pier.js';
import {bakeGardenLight,gardenReceiver} from './garden-lighting.js';
import {deckMaterial} from './lake-deck.js';
export {pierPoint};
const ivory='#e8e1d3',wood='#8b674c',rubber='#333937',yaw=Math.PI/4;
export const hull=[[-.64,-1.37],[.64,-1.37],[.80,-1.09],[.8,.75],[.61,1.24],
  [.22,1.49],[-.22,1.49],[-.61,1.24],[-.8,.75],[-.8,-1.09]];

// The aerial does not show the former rows of bright canopies. Keep
// most slips clear, with three low pedal boats between the fingers.
export function berths(rng){
  const r=rng(4),boats=[];
  for(const [index,j,direction,colour] of [
    [0,1,1,'#426562'],[0,0,-1,'#496477'],[0,1,-1,'#937353']
  ]){
    const row=dockRows[index],finger=dockFingers[j];
    const s=row+direction*2.92,t=finger+1.51;
    const point=(u,v)=>pierPoint(s+direction*v,t+direction*u);
    boats.push({s,t,finger,row,point,side:direction,colour,seat:r()});
  }
  return boats;
}

export function vessel({buf,lin,box,cyl},level,{point,side,colour,seat}){
  const yaw=side>0?-Math.PI*.75:Math.PI*.25;
  const [x,z]=point(0,0),mesh=buf('lakeFleet',x,z);
  const P=(u,v,h)=>{const [a,b]=point(u,v);return [a,level+h,b]};
  const piece=(u,v,h,w,d,H,col,m='white')=>{
    const [a,b]=point(u,v);
    box(m,a,level+h,b,w,H,d,col,yaw);
  };
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const wall=(a,b,c,d,col)=>{
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],U=c[0]-a[0],V=c[1]-a[1],W=c[2]-a[2];
    const A=v*W-w*V,B=w*U-u*W,C=u*V-v*U,L=Math.hypot(A,B,C);
    mesh.quad(a,b,c,d,[A/L,B/L,C/L],uv,col);
  };
  // Each hull actually cuts the water plane. The rub strake, lip and
  // recessed footwell are continuous around the tapered bow.
  const rings=[[.76,-.24],[.986,.215],[1,.29],[.982,.376],[.75,.376],[.67,.184]];
  const bands=[colour,rubber,ivory,ivory,'#a3afa9'].map(lin);
  for(let i=0;i<hull.length;i++){
    const A=hull[i],B=hull[(i+1)%hull.length];
    const edge=([u,v],[r,h])=>P(u*r,v*r,h);
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      wall(edge(A,a),edge(B,a),edge(B,b),edge(A,b),bands[j-1]);
    }
  }
  // Tie bow and stern to separate cleats on the nearest pontoon.
  for(const end of [-1,1]){
    const u=-1.34*side,v=end*1.21;
    const [a,b]=point(u,v);
    cyl('metal',a,level+.49,b,.037,.095,'#6b706b',8);
    piece(u,v,.578,.066,.239,.039,'#828984','metal');
    // A continuous line with a triangular section, capped by the rim and cleat.
    const hemp=lin('#d9c49a');
    let last;
    for(let i=0;i<=4;i++){
      const f=i/4,h=.371+.183*f-.32*f*(1-f);
      const p=(r,b)=>P(-side*(.704+.636*f)+end*.47*r,end*(.87+.34*f)+side*.882*r,h+b);
      const row=[p(0,.013),p(.011,-.007),p(-.011,-.007)];
      if(last)for(let j=0;j<3;j++){
        const k=(j+1)%3;
        wall(last[j],last[k],row[k],row[j],hemp);
      }
      last=row;
    }
    // Touch the rub strip instead of floating in the gap beside the hull.
    piece(-.88*side,.68*end,.102,.172,.246,.285,rubber);
  }
  const floor=mesh.nv;
  for(const [u,v] of hull)mesh.v(...P(u*.67,v*.67,.184),0,1,0,u,v,...lin('#768386'));
  for(let i=2;i<hull.length;i++)mesh.tri(floor,floor+i-1,floor+i);
  piece(0,.89,.18,.96,.46,.188,colour);
  piece(0,-.85,.18,1.13,.41,.17,ivory);
  const seatColour=seat>.46?ivory:colour;
  for(const u of [-.294,.294]){
    piece(u,-.29,.175,.526,.47,.211,seatColour);
    piece(u,-.486,.38,.526,.083,.43,seatColour);
    piece(u,.291,.18,.248,.223,.108,rubber);
  }
  piece(0,.332,.181,.064,.072,.423,'#5d686a','metal');
  piece(0,.332,.587,.42,.085,.056,rubber);
  for(const u of [-.33,.33]){
    piece(u,.292,.27,.076,.034,.34,'#42504d','metal');
    piece(u,.27,.6,.37,.17,.04,'#374549');
  }
}

export function lakeMarina(site,level){
  const {box,cyl,buf,lin,mats,rng,walls}=site;
  mats.lakeFleet=mats.white;
  mats.jettyDeck=deckMaterial(rng);
  const boards=buf('jettyDeck',547,779),r=rng(853);
  const post=(s,t,top,radius=.107)=>{
    const [x,z]=pierPoint(s,t);
    cyl('plain',x,level-1.3,z,radius,top+1.3,wood,8);
    cyl('metal',x,level+top-.063,z,radius+.018,.081,'#45515a',8);
  };
  const block=(s,t,h,length,width,H,c,m='plain')=>{
    const [x,z]=pierPoint(s,t);
    box(m,x,level+h,z,width,H,length,c,yaw);
  };
  function platform(s,S,t,T,y,along,paint,ramp=false){
    block((s+S)/2,(t+T)/2,y-.253,S-s,T-t,.246,'#625242');
    const span=along?T-t:S-s,colour=lin(paint);
    const n=Math.ceil((along?S-s:T-t)/.176);
    const point=(f,u)=>{
      const [a,b]=pierPoint(s+(S-s)*(along?f:u),t+(T-t)*(along?u:f));
      return [a,level+(ramp?rampTop(t+(T-t)*f):y),b];
    };
    // The crosswalks exchange the long and short axes. Walk the grain
    // backwards there to keep the top face up and the same grain direction.
    const left=along?0:1,right=1-left;
    let A=point(0,left),B=point(0,right);
    for(let j=0;j<n;j++){
      const b=(j+1)/n,offset=r(),row=Math.floor(r()*8)/8;
      const start=offset+left*span/3.35,end=offset+right*span/3.35;
      const C=point(b,right),D=point(b,left);
      const light=.82+.18*r();
      // Positive t runs northeast. Follow the slope with the plank normal.
      const slope=(C[1]-B[1])*n/(T-t),len=Math.hypot(1,slope);
      const nx=-slope*Math.SQRT1_2/len;
      boards.quad(A,B,C,D,[nx,1/len,-nx],[[start,row],[end,row],[end,row+.125],[start,row+.125]],
        colour,undefined,[light,light,.94*light,.94*light]);
      A=D;B=C;
    }
  }
  // A flared stone neck joins the pavilion at the same height.
  const neck=3.76,lo=pierAxis-2.5,hi=pierAxis+2.5;
  platform(-1.65,neck,pierAxis-3.32,pierAxis+3.32,pierTop,true,'#d8c6aa');
  platform(neck,pierTip,lo,hi,pierTop,true,'#d5b990');
  // Inset marker lights face inward onto the fixed deck. Their spill
  // is stored on the plank vertices, without adding scene lights.
  const lamps=[];
  function rail(a,b,t){
    const n=Math.ceil((b-a)/2.6);
    for(let i=0;i<=n;i++){
      const s=a+(b-a)*i/n;
      post(s,t,1.83,.083);
      block(s,t,.79,.265,.265,.16,'#524638');
      if(site.night&&i%3===0){
        const side=Math.sign(pierAxis-t);
        block(s,t+.079*side,1.455,.111,.043,.159,'#333937','metal');
        block(s,t+.106*side,1.47,.077,.014,.069,'#ffebbd','jettyLight');
        const [x,z]=pierPoint(s,t+.17*side);
        lamps.push([x,level+1.50,z]);
      }
    }
    for(const h of [.96,1.29,1.72])block((a+b)/2,t,h,b-a,.113,.084,wood);
    walls.push([...pierPoint(a,t),...pierPoint(b,t)]);
  }
  if(site.night){
    const light=mats.jettyLight=mats.white.clone();
    light.emissive.set(0xffcd87);
    light.emissiveIntensity=0;
    site.night.push([light,1.29]);
  }
  for(const side of [-1,1]){
    const t=pierAxis+2.4*side;
    rail(-1.55,neck,pierAxis+3.21*side);
    let start=neck;
    for(const row of dockRows){
      rail(start,row-dockHalfWidth,t);
      start=row+dockHalfWidth;
    }
    rail(start,pierTip-.13,t);
    walls.push([...pierPoint(neck,t),...pierPoint(neck,pierAxis+3.21*side)]);
    for(const h of [.96,1.29,1.72])block(neck,t+side*.405,h,.109,.81,.084,wood);
  }
  for(const h of [.96,1.29,1.72])block(pierTip-.13,pierAxis,h,.115,4.8,.084,wood);
  walls.push([...pierPoint(pierTip-.13,lo),...pierPoint(pierTip-.13,hi)]);
  const edge=(s,t,S,T)=>walls.push([...pierPoint(s,t),...pierPoint(S,T)]);
  for(const s of dockRows){
    const west=dockEnd(s),a=s-dockHalfWidth,b=s+dockHalfWidth;
    platform(a,b,west,lo,dockTop,false,'#817360',true);
    platform(a,b,hi,18.05,dockTop,false,'#817360',true);
    for(const u of [a,b]){
      edge(u,west,u,lo);
      edge(u,hi,u,18.05);
      // Close the wedge under each ramp at both exposed edges.
      for(const side of [-1,1]){
        const t=pierAxis+side*2.5,T=t+side*2.4;
        const point=(v,h)=>{
          const [x,z]=pierPoint(u,v);
          return [x,level+h,z];
        };
        const d=u===a?Math.SQRT1_2:-Math.SQRT1_2;
        const q=[point(t,pierTop),point(T,dockTop),point(T,dockTop-.12),point(t,dockTop-.12)];
        const uv=[[0,0],[2.4,0],[2.4,.12],[0,.42]];
        if(d*side>0){q.reverse();uv.reverse()}
        buf('plain',547,779).quad(...q,[d,0,d],uv,lin('#625242'));
      }
    }
    edge(a,18.05,b,18.05);
    if(s!==dockRows[0])edge(a,west,b,west);
    for(const t of dockFingers){
      for(const dir of [-1,1]){
        const tip=s+dir*4.6;
        platform(Math.min(tip,s+dir*dockHalfWidth),Math.max(tip,s+dir*dockHalfWidth),t-.32,t+.32,dockTop,true,'#91806c');
        post(tip-dir*.16,t,.85);
        block(tip,t,.19,.084,.657,.27,rubber,'metal');
      }
    }
  }
  const [a,b,l,h]=shortDock;
  platform(a,b,l,h,dockTop,true,'#d5bc96');
  edge(a,l,b,l);edge(a,l,a,h);edge(b,l,b,h);
  edge(a,h,dockRows[0]-dockHalfWidth,h);edge(dockRows[0]+dockHalfWidth,h,b,h);
  for(const s of [12.53,22.57])for(const t of [-24.06,-22.39])post(s,t,.93);
  if(lamps.length){
    bakeGardenLight(boards,lamps);
    gardenReceiver(mats.jettyDeck,site.night,.38);
  }
  for(const boat of berths(rng))vessel(site,level,boat);
}
