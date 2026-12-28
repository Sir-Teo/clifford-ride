import {courtWindows} from './shan-court-windows.js';
import {starWing,starWindows} from './shan-star-wing.js';
// Long apartment faces along the residential promenades, 山泉居.
// See docs/shan-fronts.md for source photographs and limits on placement.
import {northHome} from './shan-north-doors.js';
import {southWindows} from './shan-casements.js';
import {guardMaterial} from './yue-crescent.js';
import {hupanEnv} from './hupan-kit.js';
import {fitYue,yueApproach,yuePoint} from './yue-site.js';
import {eastApartments} from './shan-east-bays.js';
import {shanTerrace,hasShanFront} from './shan-terrace.js';
import {dquPlants} from './dqu-plants.js';

const pitch=2.96,deck=pitch*6;
const chalk='#f3f1e8',rim='#bebdb6',metal='#e1e1db',stone='#b8b1a2';
const railUV=w=>[[0,0],[w,0],[w,1],[0,1]];

// Match the three chords of the compact corner windows. Above the sixth
// floor, a separate curved parapet carries an open metal sunshade.
function compactCorners({quad},s){
  for(const sign of [-1,1])for(const [l,r] of [[0,3],[15,18]]){
    const k=sign===1?0:23;
    const pt=(i,y,d=0)=>{
      const [u,v]=s.outline[k+i];
      const spread=[-1,-.48,.48,1][i-l];
      return [u+sign*d*spread,y,v+sign*d*((i===l||i===r)?.13:1)];
    };
    for(let i=l;i<r;i++){
      const panel=(d,y,h,c)=>quad('metal',[pt(i,y,d),pt(i+1,y,d),pt(i+1,y+h,d),pt(i,y+h,d)],c);
      panel(.014,deck-.081,.681,chalk);
      for(let j=0;j<6;j++)panel(.061,j*pitch+.44,.083,rim);
      for(const y of [deck+.49,deck-pitch-.12]){
        panel(.387,y,.118,'#7b8283');
        quad('metal',[pt(i,y+.118,.387),pt(i+1,y+.118,.387),
          pt(i+1,y+.118,.279),pt(i,y+.118,.279)],metal);
        quad('metal',[pt(i,y,.279),pt(i+1,y,.279),pt(i+1,y,.387),pt(i,y,.387)],rim);
      }
    }
    quad('white',[l,l+1,l+2,r].map(i=>pt(i,deck+.6)),rim);
    for(let i=l;i<=r;i++)for(const y of [deck+.55,deck-pitch-.065]){
      const a=pt(i,y),b=pt(i,y,.389);
      const dx=(b[2]-a[2])*.11,dz=(a[0]-b[0])*.11;
      const edge=([x,h,z],q)=>[x+q*dx,h,z+q*dz];
      quad('metal',[edge(b,-1),edge(b,1),edge(a,1),edge(a,-1)],chalk);
    }
  }
}

function entrance({ground,block,quad},s){
  const {y0,flights,width}=yueApproach(s,ground),t=s.entry;
  const p=(u,h,v)=>[u*t,h,v*t];
  // The compact door is painted on the curved line of the entrance,
  // instead of recessed as in the detailed stair. Return the hood and
  // stone jambs just far enough to keep the opening visible on the slope.
  for(const side of [-1,1]){
    block(...p(1.494*side,y0-.23,s.sill),.159,2.755,.345,stone);
    for(let j=0;j<4;j++)
      block(...p(1.494*side,y0+.31+.547*j,s.sill),.169,.025,.354,chalk);
  }
  block(...p(0,y0+2.49,s.sill+.117),3.153,.122,.597,chalk);
  block(...p(0,y0+2.61,s.sill+.143),3.18,.041,.604,rim);
  block(...p(1.493,y0+1.21,s.sill+.202),.168,.334,.072,'#465957','metal');
  block(...p(1.493,y0+1.4,s.sill+.247),.104,.088,.036,'#7ba0aa','white');
  // The compact walking surface already interpolates these same flights.
  // Follow both changes in grade without adding another pavement.
  for(const {v,V,h,Y,steps} of flights)if(steps){
    for(const side of [-1,1]){
      const u=side*width;
      for(const [d,y] of [[v,h],[V,Y]])block(...p(u,y-.04,d),.055,.923,.055,'#505655','metal');
      quad('metal',[p(u,h+.81,v),p(u,Y+.81,V),p(u,Y+.88,V),p(u,h+.88,v)],'#505655');
    }
  }
}

// Keep every plan segment of the detailed gardens, including their
// individual uphill steps. Gaps at the common stair stay fully open.
export const shanWalls=s=>hasShanFront(s)?garden:undefined;
function garden(local,s){
  for(const sign of [-1,1])beds(local,s,sign);
}

function beds({block,quad,ground,walls},s,sign){
  const start=s.bow+.05,width=s.width/2-.06-start;
  const n=Math.ceil(width/2.15),d=s.depth/2+2.12;
  for(const side of [-1,1])for(let i=0;i<n;i++){
    const u=side*(start+width*(i+.5)/n),w=width/n;
    const p=(q,y,v)=>[sign*(u+q),y,sign*v];
    const grade=q=>ground(...yuePoint(s,sign*(u+q),sign*d))-s.base;
    const a=grade(-w/2),b=grade(w/2),y=Math.max(a,b)+.932,bottom=Math.min(a,b)-.18;
    const ends=[-w/2,w/2].flatMap(q=>yuePoint(s,sign*(u+q),sign*d));
    walls.push(ends);
    // The wall top is inside the coping and its foot is underground.
    // Keep both ends visible where adjoining panels step down the hill.
    const l=-w/2,r=w/2,f=d+.1055,rear=d-.1055;
    for(const [a,z,A,Z] of [[l,f,r,f],[r,f,r,rear],[r,rear,l,rear],[l,rear,l,f]])
      quad('plain',[p(a,bottom,z),p(A,bottom,Z),p(A,y,Z),p(a,y,z)],'#e7e4db');
    block(...p(0,y-.055,d),w,.081,.262,'#c5beaf');
    quad('walkupIron',[p(-w/2,y,d),p(w/2,y,d),p(w/2,y+.53,d),p(-w/2,y+.53,d)],chalk,railUV(w));
    block(...p(0,y+.53,d),w,.038,.066,metal,'metal');
    block(...p(-side*w/2,y,d),.055,.612,.055,metal,'metal');
    if(i===n-1)block(...p(side*w/2,y,d),.055,.612,.055,metal,'metal');
    if(sign!==s.entry&&s.row!=='w4')continue;
    // Plants sit behind the rail, leaving the old line of external
    // shrubs and the curved bay windows on either side of the bed.
    const high=y+.183+.113*Math.cos(s.index*.36+u);
    block(...p(0,bottom,d-.528),w+.014,high-bottom,.688,[1.25,1.16,.872],'hedge');
    for(let j=0;j<5;j++){
      const x=w*((j+.44)/5-.5),h=.145+.061*Math.sin(i*2+j*5+s.index+side);
      const u0=((j+i+s.index)%4)/4;
      quad('dquFoliage',[p(x-.165,high-.031,d-.416),p(x+.165,high-.031,d-.416),
        p(x+.161,high+h,d-.305),p(x-.17,high+h,d-.305)],'#c7d6a4',
        [[u0+.004,.004],[u0+.246,.004],[u0+.246,.496],[u0+.004,.496]]);
    }
  }
}

// Follow the compact shell's eight chords. Stop the handrails at
// the first enclosed floor below the sunshade, as on the full model.
function balconies({quad,point,buf,rng},s,sign,compact){
  const split=s.entry===sign||s.northDoor,w=s.bow,reach=sign>0?s.reachFront:s.reachBack;
  const front=x=>s.depth/2+reach-1.39*(x/w)**2;
  const p=(x,y,d)=>[sign*x,y,sign*d];
  const panel=(x,X,d,D,y,Y,c,m='white',uv)=>
    quad(m,[p(x,y,d),p(X,y,D),p(X,Y,D),p(x,Y,d)],c,uv);
  if(compact){
    const stops=Array.from({length:9},(_,i)=>w*(i/4-1));
    for(let i=0;i<8;i++){
      const x=stops[i],X=stops[i+1],d=front(x),D=front(X);
      for(let j=1;j<(s.glazed?5:6);j++){
        const y=j*pitch;
        // Return the soffit and the slab behind the curved glass. There
        // is room for a planter between the compact shell and the rail.
        panel(x,X,d+.336,D+.336,y-.17,y+.012,chalk);
        quad('white',[p(x,y-.17,d),p(X,y-.17,D),p(X,y-.17,D+.336),p(x,y-.17,d+.336)],rim);
        quad('white',[p(x,y,d+.336),p(X,y,D+.336),p(X,y,D),p(x,y,d)],rim);
        panel(x,X,d+.303,D+.303,y+.073,y+.98,'#a5bdc0','yueGuard');
        panel(x,X,d+.321,D+.321,y+.963,y+1.025,metal,'metal');
        panel(x,X,d+.321,D+.321,y+.066,y+.106,metal,'metal');
        panel(x-.026,x+.026,d+.329,d+.329,y,y+1.024,metal,'metal');
        if(i===7)panel(X-.026,X+.026,D+.329,D+.329,y,y+1.024,metal,'metal');
      }
    }
  }
  // Sparse pots stand inside the railing, following the local tangent.
  for(const side of [-1,1]){
    const j=1+(s.index+(side>0?1:2)+(sign>0?1:0))%3;
    if((s.index+2*j+sign*side)%4===0)continue;
    const x=side*(split?3.45:2.55),d=front(x),y=j*pitch;
    const slope=-2.78*x/(w*w),v=1/Math.hypot(1,slope),u=slope*v;
    const at=(a,h,b)=>point(...p(x+a*v-b*u,h,d+a*u+b*v));
    dquPlants({s:0,y:y+.002,d:compact?.134:-.312,w:.935,point:at,buf,rng,
      x:s.x,z:s.z,dx:sign*(v*s.fz+u*s.fx),dz:sign*(u*s.fz-v*s.fx),
      seed:s.seed+j*127+sign*41+side*359});
  }
}

// Some second-floor curved bedroom windows carry an individual shade
// on an open metal frame. The upper pair belongs to the corner model.
// Placement of the lower fittings is inferred.
function lowerShade({quad},s,side,sign,compact){
  const a=s.width/2,b=s.depth/2;
  const half=Math.min(1.38,(a-s.bow-.82)/2),centre=side*(a-half-.419);
  const pt=(j,y,r)=>{
    const theta=(j/6-.5)*2.33;
    const dx=(half+r)*Math.sin(theta)/Math.sin(1.165);
    const dz=(1.062+r)*(Math.cos(theta)-Math.cos(1.165))/(1-Math.cos(1.165));
    return [centre+sign*dx,y,sign*(b+dz+(compact?.27:0))];
  };
  const y=2*pitch-.246;
  for(let j=0;j<6;j++){
    const at=(i,r,H=0)=>pt(j+i,y+H,r);
    quad('metal',[at(0,.415),at(1,.415),at(1,.415,.108),at(0,.415,.108)],'#7b8283');
    quad('metal',[at(0,.415,.108),at(1,.415,.108),at(1,.318,.108),at(0,.318,.108)],rim);
    quad('metal',[at(0,.318),at(1,.318),at(1,.415),at(0,.415)],rim);
    const p=at(0,-.165,.059),q=at(0,.415,.059);
    const dx=(q[2]-p[2])*.074,dz=(p[0]-q[0])*.074;
    const edge=([x,h,z],v)=>[x+v*dx,h,z+v*dz];
    quad('metal',[edge(q,-1),edge(q,1),edge(p,1),edge(p,-1)],metal);
  }
}

export function shanFront(local,s,compact=false){
  if(!hasShanFront(s))return;
  if(compact){
    guardMaterial(local);
    shanTerrace(local,s);
    compactCorners(local,s);
    entrance(local,s);
    garden(local,s);
  }
  courtWindows(local,s,compact);
  if(starWing(s))starWindows(local,s,compact);
  else if(s.row.startsWith('e'))eastApartments(local,s,compact);
  else if(s.row==='w1'||s.row==='w2')northHome(local,s,compact);
  else if(s.row>='w6')southWindows(local,s,compact);
  for(const sign of [-1,1]){
    balconies(local,s,sign,compact);
    if((s.index+sign)%3===0)lowerShade(local,s,s.index%2?1:-1,sign,compact);
  }
}

// Only the compact facade's drawn height changes. Leave the original
// roof table intact for navigation, reflections and the building index.
export function compactShanFronts(env,blocks){
  const key=t=>t.p.flat().map(n=>Math.round(n*100)).join();
  const sites=new Map(env.D.shan.sites.filter(hasShanFront).map(s=>[key(s),s]));
  for(let i=0;i<blocks.length;i++){
    const t=blocks[i];
    if(t.st!==1||t.floors!==7||t.p?.length!==46||Math.abs(t.top-t.lo-21.48)>.011)continue;
    const site=sites.get(key(t));
    if(!site)continue;
    const s=fitYue(site,env.ground);
    if(Math.abs(t.lo-s.base)>.006)continue;
    blocks[i]={...t,lo:s.base,top:s.base+deck};
    shanFront(hupanEnv(env,s),s,true);
  }
}
