import {porchSill} from './cuiyi-porch-plan.js';
import {kangyiGardenId} from './diewu-site.js';
import {slotReach} from './kangyi-slots.js';
import {gardenReach,eastGarden} from './kangyi-north.js';
import {southTenth,fittedCourt} from './diewu-south.js';
import {kangyiPorch} from './kangyi-porch.js';

// Entrance positions are estimates. See docs/diewu-doors.md.
// All rings use the winding and metre coordinates of makeBuildings.
const itemKey=(x,z,k)=>(Math.round(x*10)*65536+Math.round(z*10))*8+k;

// Test each wall segment against the whole approach, including narrow
// returns between the corners. Also reject an enclosing footprint.
function obstructed(p,{x,z,dx,dz},half,depth){
  let inside=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[c,d]=p[j];
    const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz;
    const s=(c-x)*dx+(d-z)*dz,t=(d-z)*dx-(c-x)*dz;
    if((v>1)!==(t>1) && u+(1-v)*(s-u)/(t-v)>0)inside=!inside;
    if(Math.min(u,s)>half||Math.max(u,s)<-half||Math.max(v,t)<.01||Math.min(v,t)>depth)continue;
    if(Math.abs(u*(t-v)-(v-(depth+.01)*.5)*(s-u))<=half*Math.abs(t-v)+(depth-.01)*.5*Math.abs(s-u))return true;
  }
  return inside;
}

// Qingyi and Cuiyi have a central stair between two runs of balconies.
export function entranceBays(length,centered){
  return centered&&length>=9?Math.max(3,1+2*Math.round((length/3.38-1)/2)):Math.max(1,Math.round(length/3.4));
}

// The photographed 康怡居 stair occupies a whole bay midway between
// two balcony stacks. A pair of windows still needs to fit at the ends.
export function kangyiCentre(site,length,bay){
  const count=entranceBays(length,false);
  return site?.side==='south'&&length>13&&count>=5&&count%2===1&&bay===(count-1)/2;
}

export function planDiewuDoors(tops,{ground,roadGap,items=[]}){
  const blocks=tops.filter(t=>t.diewu||t.qingyi||t.cuiyi),clear=new Set();
  if(!blocks.length)return ()=>false;
  const bounds=p=>{
    const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);
    return {p,l:Math.min(...X),r:Math.max(...X),a:Math.min(...Z),b:Math.max(...Z)};
  };
  const site=bounds(blocks.flatMap(t=>t.p));
  const near=({l,r,a,b})=>l<site.r+16&&r>site.l-16&&a<site.b+16&&b>site.a-16;
  const rings=tops.map(t=>bounds(t.p)).filter(near),cells=new Map();
  const cell=(x,z)=>Math.floor(x/16)*8192+Math.floor(z/16);
  for(const item of items){
    const x=item[0]/10,z=item[1]/10;
    if(x<site.l-16||x>site.r+16||z<site.a-16||z>site.b+16)continue;
    const key=cell(x,z);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push({x,z,k:item[2],angle:item[3]/100});
  }
  for(const t of blocks){
    const {p,lo}=t,sitePlan=t.diewu||t.qingyi||t.cuiyi,centered=!t.diewu,{l,r,a,b}=bounds(p);
    const gardenId=kangyiGardenId(t.diewu);
    const extend=gardenId||fittedCourt(t.diewu?.roadIndex,p)||t.diewu?.roadIndex===486||(t.diewu?.roadIndex===481&&southTenth(p));
    const radius=sitePlan.garden?24:t.cuiyi?14:6;
    const walls=rings.filter(q=>q.l<r+radius&&q.r>l-radius&&q.a<b+radius&&q.b>a-radius);
    const edges=sitePlan.inset&&!sitePlan.garden?[sitePlan.firstRow?0:23]:sitePlan.frontEdges||[sitePlan.frontEdge];
    let best=null;
    for(const edge of edges){
      const [X,Z]=p[edge],[U,V]=p[(edge+1)%p.length],L=Math.hypot(U-X,V-Z);
      const dx=(U-X)/L,dz=(V-Z)/L,nx=-dz,nz=dx;
      const count=entranceBays(L,centered),width=L/count;
      // Keep the outer cells available for corner window stacks.
      const margin=L>9?1:0;
      for(let bay=margin;bay<count-margin;bay++){
        const porch=t.diewu?.porch||t.diewu?.upper;
        if(porch&&(porch.edge!==edge||porch.bay!==bay))continue;
        const s=(bay+.5)*width,x=X+dx*s,z=Z+dz*s;
        const at=(u,d)=>[x+dx*u+nx*d,z+dz*u+nz*d];
        const entry={edge,bay,x,z,width,dx,dz,nx,nz};
        // The 2.2–2.3 m stair slots have a narrower, inset porch.
        // The outside wings stay clear of the entire 1.88 m path.
        if(sitePlan.inset)entry.inset=true;
        // Slight skew in the 2.2–2.3 m recesses. Check the full
        // 1.88 m walk plus 1 cm on either side.
        const narrow=sitePlan.firstRow===950||sitePlan.slotRow||sitePlan.upper&&entry.inset;
        const half=narrow?.95:entry.inset?1.04:1.35;
        if(width<(entry.inset?2.19:2.65)||walls.some(q=>obstructed(q.p,entry,half,2.45)))continue;
        // Sampling the approach in 0.6 m intervals leaves room for
        // the canopy even at a bend in the kerb.
        let gap;
        if(sitePlan.upper)gap=sitePlan.upper.depth+.18;
        else if(sitePlan.slotRow){
          const i=sitePlan.roadIndex;
          gap=Math.min(slotReach(i,entry,-1.17),slotReach(i,entry,1.17));
        }else{
          gap=sitePlan.garden?gardenReach(x,z):99;
          for(let j=-2;j<=2;j++)gap=Math.min(gap,roadGap(...at(j*.6,0)));
        }
        if(gap<(t.cuiyi?1.85:1.92))continue;
        let depth=t.cuiyi?Math.min(12,gap-.22,t.cuiyi.faces.find(f=>f.edge===edge).gap-.12):Math.min(4.5,gap-.53);
        if(extend)depth=gap-.18;
        // The west end of 九街 and 八街 is closer to the side lane than to
        // its own approach. Continue along the selected front normal.
        if(extend===1072||extend===1061){
          while(depth<6.9&&[-1.29,1.29].every(u=>roadGap(...at(u,depth+.02))>.18))depth+=.02;
        }
        while(depth>2.45&&walls.some(q=>obstructed(q.p,entry,half,depth)))depth-=.25;

        const hits=[];
        let penalty=0;
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          for(const o of cells.get(cell(x+16*i,z+16*j))||[]){
            const u=(o.x-x)*dx+(o.z-z)*dz,v=(o.x-x)*nx+(o.z-z)*nz;
            if(v<-.1||v>depth+3||Math.abs(u)>4)continue;
            if(o.k===4){
              // Project the parked car's padded envelope onto the two
              // axes of the approach. Heading is measured from world Z.
              const c=Math.cos(o.angle),s=Math.sin(o.angle);
              const side=Math.abs(s*dx+c*dz),ahead=Math.abs(c*dx-s*dz);
              if(Math.abs(u)>1.1+2.6*side+1.2*ahead||v>depth+2.6*ahead+1.2*side)continue;
            }else if(Math.hypot(Math.max(0,Math.abs(u)-1.08),Math.max(0,v-depth))>(o.k===2?.6:.36))continue;
            hits.push(itemKey(o.x,o.z,o.k));
            penalty+=o.k===4||o.k===3?14:o.k===2?.55:2;
          }
        }
        const grades=[];
        for(const u of [-1,0,1])for(const d of [0,.8,1.4])grades.push(ground(...at(u,d)));
        const low=Math.min(...grades),high=Math.max(...grades);
        if(high-low>(centered?1.22:.42))continue;
        const grade=ground(...at(0,1.38))+.055;
        // Deep downhill foundations need a lower vestibule. Limit the
        // exterior flight to three risers, with the rest inside.
        const y=Math.min(lo,centered?Math.max(high+.06,grade+.48):grade+.48);
        if(y<high+.04||y<=grade)continue;
        const steps=Math.max(1,Math.ceil((y-grade)/.17));
        if(steps>4)continue;
        const score=penalty+Math.abs(s-L/2)*(centered?26:.47)+(centered&&edge!==sitePlan.frontEdge?40:0)+4*(high-low)+Math.max(0,lo-y)+.06*gap;
        if(!best||score<best.score)best={...entry,y,steps,low,grade,depth,hits,score};
      }
    }
    // Meet the slanting kerb at both corners of the paved strip.
    if(best&&sitePlan.upper&&Math.abs(sitePlan.upper.depth-best.depth)<.01)best.ends=sitePlan.upper.ends;
    if(best&&sitePlan.slotRow){
      best.ends=[-.94,.94].map(u=>slotReach(sitePlan.roadIndex,best,u)-.18);
    }
    if(best&&extend===1099){
      const {x,z,dx,dz,nx,nz,depth}=best;
      best.ends=[-.94,.94].map(u=>{
        let d=depth,limit=depth+1.5;
        for(let j=0;j<8;j++){
          const m=(d+limit)/2;
          if(roadGap(x+u*dx+m*nx,z+u*dz+m*nz)>.18)d=m;else limit=m;
        }
        return d;
      });
    }
    // Keep the setback of the original iron fence when lengthening
    // only the last 35 cm of pavement up to the opening in the kerb.
    if(best&&gardenId)best.gardenDepth=best.depth-.35;
    if(t.cuiyi&&best)porchSill(t.cuiyi,best,ground);
    t.walkup=best;
    if(best)for(const key of best.hits)clear.add(key);
  }
  return ({x,z,k})=>clear.has(itemKey(x,z,k));
}

export function diewuDoors(tops,{ground,box,buf,walls,numberPlate}){
  for(const {p,diewu,walkup:entry,lo} of tops){
    if(!diewu||!entry)continue;
    if(diewu.northRow===989&&walls)eastGarden({ground,box,buf,walls});
    const a=p[entry.edge],b=p[(entry.edge+1)%p.length];
    if(kangyiCentre(diewu,Math.hypot(b[0]-a[0],b[1]-a[1]),entry.bay)){
      kangyiPorch(entry,lo,{ground,box,buf,numberPlate,p});
      continue;
    }
    const {x,z,dx,dz,nx,nz,width,y,low,grade,depth,steps}=entry;
    const angle=Math.atan2(-dz,dx),normal=[nx,0,nz];
    const scale=entry.inset?.79:1;
    const point=(s,h,d)=>[x+dx*s*scale+nx*d,y+h,z+dz*s*scale+nz*d];
    const block=(s,h,d,w,H,D,c,m='plain')=>box(m,...point(s,h,d),w*scale,H,D,c,angle);
    const trim='#e7e2d6',stone='#a59c8b',dark='#293633';
    const tile=diewu.group==='diewu'?[.93,.8,.73]:[1,.95,.87];
    // Ground floor surround seals the original painted bay at grade.
    block(0,low-y-.08,.035,(width-.025)/scale,lo-low+3.05,.09,trim);
    block(0,0,.126,1.78,2.44,.11,'#526d65','lobbyGlass');
    const rail=buf('rail',x,z);
    rail.quad(point(-.88,.12,.19),point(.88,.12,.19),point(.88,2.16,.19),point(-.88,2.16,.19),
      normal,[[0,0],[1.7,0],[1.7,1],[0,1]],[.022,.033,.03]);
    for(const side of [-1,1]){
      block(side*.995,0,.21,.24,2.49,.42,stone);
      block(side*.11,.86,.225,.035,.6,.105,'#c2b18b','metal');
      // Black wall lantern with a tapered frosted pane and sloping lid.
      const s=side*.995,uv=[[0,0],[1,0],[1,1],[0,1]];
      block(s,1.78,.49,.19,.28,.16,'#222320','metal');
      buf('lobbyGlass',x,z).quad(point(s-.057,1.82,.582),point(s+.057,1.82,.582),
        point(s+.077,2.03,.582),point(s-.077,2.03,.582),normal,uv,[1,.87,.62]);
      buf('metal',x,z).quad(point(s-.13,2.055,.61),point(s+.13,2.055,.61),
        point(s+.037,2.16,.412),point(s-.037,2.16,.412),
        [nx*.47,.883,nz*.47],uv,[.025,.025,.022]);
    }
    block(0,0,.2,.066,2.42,.056,dark,'metal');
    block(0,2.13,.19,1.8,.085,.06,dark,'metal');
    numberPlate?.(p,entry,2.216,.239);
    block(0,2.43,.61,2.51,.16,1.24,trim);
    // The short tile roof is tucked between the projecting balconies.
    const cap=buf('tile',x,z),uv=[[0,0],[1.26,0],[1.26,.68],[0,.68]];
    cap.quad(point(-1.29,2.59,1.25),point(1.29,2.59,1.25),
      point(1.29,2.97,0),point(-1.29,2.97,0),[nx*.291,.957,nz*.291],uv,tile);
    for(const side of [-1,1]){
      const s=side*1.28;
      const q=[point(s,2.57,1.245),point(s,2.57,0),point(s,2.968,0),point(s,2.59,1.245)];
      buf('plain',x,z).quad(...(side<0?q.reverse():q),[side*dx,0,side*dz],uv,[.76,.74,.69]);
    }
    block(.995,1.19,.437,.135,.24,.042,dark,'metal');
    for(let i=0;i<steps;i++){
      const D=1.37-.28*i,h=grade+(y-grade)*(i+1)/steps;
      box('plain',x+nx*D/2,low-.18,z+nz*D/2,entry.inset?1.994:2.17,h-low+.18,D,i===steps-1?trim:stone,angle);
    }
    // The apron strips on 482 and 483 are nearly planar. At 1.6 m
    // intervals their midpoints follow the ground within 4 mm.
    const step=diewu.upper||fittedCourt(diewu.roadIndex,p)?1.6:.75;
    const pad=buf('pave',x,z),n=Math.ceil(((entry.ends?Math.max(...entry.ends):depth)-1.25)/step);
    const foot=(u,j)=>{
      const d=entry.ends?.[u>0?1:0]??depth;
      const p=point(u*.94/scale,0,1.25+(d-1.25)*j/n);
      p[1]=ground(p[0],p[2])+.055;
      return p;
    };
    for(let j=0;j<n;j++){
      const corners=[foot(1,j),foot(-1,j),foot(-1,j+1),foot(1,j+1)];
      pad.quad(...corners,[0,1,0],corners.map(([u,,v])=>[u*.7,v*.7]),[.85,.78,.7]);
    }
  }
}
