// Hospital north car park, November 2019. The loop is local paving
// between the mapped aisles, without a change to the routing graph.
import {kerbFrame} from './kerb-frame.js';
export const aislePath=[[-381.2,-811.8],[-407.6,-805.3],[-427.3,-800.3],[-437.8,-797.5],
  [-446.1,-794.6],[-447.7,-790.3],[-445.2,-786.5],[-440.6,-784]];
// Overlap the two road caps slightly so the seam stays continuous even
// at the exact end of the first road's last triangle.
const {point,span,station,spans}=kerbFrame([[-380.715,-811.9194],...aislePath,[-439.86,-783.598]],.5);
// The estate edge is only 5.5 m north of the aisle at the bend.
// Use the short compact model in the two shallower northern rows.
const rows=[[2,-1,7,6.31],[27.9,-1,4,5.85],[2,1,6,8.45],[25,1,6,8.45]],pitch=2.86;
const outside=(x,z)=>x< -454||x> -374||z< -823||z> -777;
function onBay(d,t,pad){
  return rows.some(([l,s,n,w])=>Math.abs(t)<w+pad&&s*t>0&&d>=l-pad&&d<=l+n*pitch+pad);
}
export function aisleLift(x,z){
  if(outside(x,z))return 0;
  const p=station(x,z,-8.46,8.46);
  return p&&(Math.abs(p[1])<=2.94||onBay(...p,0)) ? .146 : 0;
}
// These four inferred spaces block the photographed hospital junction
// and the parking entrance beside the speed table. Keep each vehicle in
// its original fleet slot and use vacant stalls in the two deep rows.
export const wardBay=(x,z)=>x===-3119&&z===-6925||
  x===-2985&&(z===-6834||z===-6779||z===-6723);
export function aisleVerge(items){
  const displaced=[];
  let n=0;
  const vacant=[[2,1],[2,3],[3,2],[3,4]];
  for(const t of items){
    if(t.k===4&&wardBay(t.x*10,t.z*10)){
      const [r,j]=vacant.pop(),d=rows[r][0]+(j+.5)*pitch,{u,v}=span(d);
      [t.x,t.z]=point(d,5.69);
      t.s=Math.atan2(-v,u);
      t.parkModel=2;
    }
    if(!outside(t.x,t.z)){
      if(t.k===4&&[[-430.7,-783.5],[-438.5,-781.4],[-425.5,-784.9]].some(([x,z])=>t.x===x&&t.z===z)){
        displaced.push(t);
        continue;
      }
      if(t.k<3){
        const p=station(t.x,t.z,-10,10);
        if(p&&(Math.abs(p[1])<3.84||onBay(...p,1.12))){
          if(t.k===2)continue;
          const [d,v]=p;
          if(v<0)[t.x,t.z]=point(d>40?d:d<12?23.62:26.07,-4.66);
          // Keep trunks behind the south stalls, clear of the 603 return.
          else [t.x,t.z]=point(d,d>54?5.25:8.65);
        }
      }
    }
    items[n++]=t;
  }
  items.length=n;
  const paint=[[.041,.044,.051],[.79,.81,.812],[.36,.36,.375],[.042,.05,.078],[.43,.026,.019]];
  for(const [r,pattern] of ['041.2.1','1.31','2.1.03','12.3.1'].entries()){
    const [l,s,,w]=rows[r];
    for(const [j,k] of [...pattern].entries())if(k!=='.'){
      const d=l+(j+.5)*pitch,[x,z]=point(d,s<0?1.976-w:5.69),{u,v}=span(d);
      items.push(Object.assign(displaced.pop()||{k:4},{x,z,s:Math.atan2(-v,u)+(s<0?Math.PI:0),
        c:paint[+k],parkModel:s<0?4:k==='1'?2:7}));
    }
  }
}
export function hospitalAisle(W){
  const lane=W.buf('lane',-415,-802),plain=W.buf('plain',-415,-802);
  const at=(d,t,h)=>{const [x,z]=point(d,t);return [x,W.ground(x,z)+h,z]};
  function strip(l,r,a,b,h,color,B=lane){
    const n=Math.ceil((r-l)/1.24),m=Math.ceil(Math.abs(b-a)/1.78);
    const p=(i,j)=>at(l+(r-l)*i/n,a+(b-a)*j/m,h);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      B.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.643,z*.643]),color);
    }
  }
  for(const {s,l} of spans)strip(s,s+l,-2.94,2.94,.146,[.267,.253,.238]);
  // White directional arrow beside the first lamp.
  const ivory=[.786,.758,.692];
  strip(3.14,5.86,-.18,.18,.163,ivory,plain);
  const tip=[at(5.77,-.64,.163),at(5.77,.64,.163),at(7.21,.026,.163),at(7.21,-.026,.163)];
  plain.quad(...tip,[0,1,0],[[0,0],[0,1],[1,1],[1,0]],ivory);
  for(const d of [8.9,12.23])strip(d,d+.48,-.93,.93,.163,[.084,.081,.073],plain);
  for(const [l,s,n,w] of rows){
    const a=s<0?-w:2.94,b=s<0?-2.94:w;
    strip(l,l+n*pitch,a,b,.146,[.328,.312,.297]);
    for(let i=0;i<=n;i++){
      const d=l+i*pitch;
      strip(d-.036,d+.036,a+.17,b-.17,.162,[.76,.731,.675],plain);
    }
  }

  // A low clipped bed, a chain on striped posts and the two slim lamps
  // on the hospital side. Leave the outside of the bend unobstructed.
  const charcoal='#37383a';
  for(const d of [23.39,45.56]){
    const [x,y,z]=at(d,5.56,0),{u,v}=span(d),a=Math.atan2(-v,u);
    W.box('metal',x,y-.14,z,.128,5.68,.128,charcoal,a);
    W.box('metal',x-.118,y+5.41,z-.418,.281,.165,1.21,charcoal,a);
    W.box('plain',x-.143,y+5.38,z-.515,.239,.04,.923,'#ece1ba',a);
    W.solid(x,z,.15,.15,a);
  }
  let last;
  for(let i=0;i<=7;i++){
    const d=42.89+i*2.42,t=3.49+(i===7?.72:0),[x,y,z]=at(d,t,0);
    const a=Math.atan2(-span(d).v,span(d).u);
    W.box('metal',x,y-.09,z,.093,.921,.093,charcoal,a);
    for(const h of [.23,.51,.736])W.box('metal',x,y+h,z,.098,.093,.098,'#e8b133',a);
    const post=W.V(x,y+.728,z);
    if(last){
      const mid=last.clone().lerp(post,.5);
      mid.y-=.213;
      W.beam('metal',last,mid,.023,.023,charcoal);
      W.beam('metal',mid,post,.023,.023,charcoal);
      W.solid(mid.x,mid.z,2.44,.093,a);
    }
    last=post;
    const [X,Y,Z]=at(d,4.78+(i===7?.49:0),0);
    W.box('hedge',X,Y-.165,Z,2.46,.728,1.173,'#78a346',a);
  }
}
