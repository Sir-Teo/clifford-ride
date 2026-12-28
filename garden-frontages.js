// 绿怡花园十八街. The two facing rows share their party walls. Individual
// gate finishes and planting are illustrative, with no inferred house numbers.
import {scrollGate} from './garden-iron.js';
import {dquPlants} from './dqu-plants.js';
import {SphereGeometry} from './lib/three.module.min.js';

const paints=['#32423c','#48484a','#513c34','#283739'];
// Masonry, darker stone against the soil, height of the exposed course.
const renders=[
  ['#d4cfc0','#908b81',.195],['#e4ded0','#aaa79c',.253],
  ['#d7d7cf','#939895',.287],['#d8c9b6','#9d8f80',.224]
];
const paving=[[.86,.8,.72],[.76,.73,.71],[.83,.69,.57],[.94,.87,.76]];

// The kerbs are built first. Generate the same gate spans in both passes.
export function entranceSpan({x,seed},rng){
  const r=rng(seed+457);
  const [stone,plinth,course]=renders[(seed+Math.floor(r()*4))%4];
  const gate=x+(r()-.5)*.74,half=1.13+r()*.4;
  return {r,stone,plinth,course,gate,half};
}

// The low globes are seated on the same dark shoes as the square lanterns.
// Use the opal glass and night lighting of the corner gate, with fewer rings.
const globe=new SphereGeometry(.137,12,7);
export function pierGlobe(buf,x,y,z){
  const b=buf('gateGlobe',x,z),base=b.nv;
  const {position:p,normal:n}=globe.attributes;
  for(let i=0;i<p.count;i++){
    const light=1-.26*Math.pow(Math.max(0,-n.getY(i)),4);
    b.v(x+p.getX(i),y+p.getY(i),z+p.getZ(i),
      n.getX(i),n.getY(i),n.getZ(i),0,0,light,.965*light,.888*light);
  }
  const ids=globe.index.array;
  for(let i=0;i<ids.length;i+=3)b.tri(base+ids[i],base+ids[i+1],base+ids[i+2]);
}

// A few flowering stems arch over one shoulder of a clipped hedge.
// Start inside the foliage and turn the fans in different directions so
// some of the spray remains visible as the rider passes the garden.
function archingShoots({buf,ground,rng},x,z,front,height,seed){
  const leaves=buf('dquFoliage',x,z),r=rng(seed*137);
  const flower=seed%2?3:0,spread=.37+r()*.17;
  for(let j=0;j<14;j++){
    const t=(j+r())/7-1,angle=(r()-.5)*1.94;
    const c=Math.cos(angle),s=Math.sin(angle);
    const u=x+spread*t,v=z+front*(.03+.065*r());
    const h=ground(u,v)+height-.21;
    const bloom=j%3!==0,cell=bloom?flower:4+Math.floor(r()*4);
    const w=.11+.053*r(),rise=Math.max(.25,.52+.26*r()-.2*t*t+.16*t*front-(bloom?0:.15));
    const out=.107+.105*r(),lean=.226*t+.16*(r()-.5);
    // Fold along the stem. With a single plane a spray disappears briefly
    // when the rider crosses its silhouette.
    const point=(side,k)=>{
      const fold=side?0:.035*front;
      return [u+lean*k+w*side*c-fold*s,h+k*rise,v+front*out*k+w*side*s+fold*c];
    };
    const left=(cell%4+.018)/4,bottom=1-((cell>>2)+.989)/2;
    const light=.79+.21*r();
    for(const side of [-1,1]){
      const a=angle-side*front*Math.atan(.035/w);
      const mid=left+.1205,end=mid+side*.1205;
      leaves.quad(point(0,0),point(side,0),point(side,1),point(0,1),
        [-front*Math.sin(a)*.94,.34,front*Math.cos(a)*.94],[[mid,bottom],[end,bottom],
          [end,bottom+.489],[mid,bottom+.489]],[1.12*light,light,.87*light]);
    }
  }
}

// One continuous strip of leaf texture runs up the side, over the crown
// and down the other side. Accumulate distance on each section to avoid
// a change in scale or direction on the rounded shoulders.
export function gardenBorder({ground,buf,rng},x,z,length,height,tint,alongZ=false){
  const b=buf('hedge',x,z),leaves=buf('gardenLeaf',x,z);
  const n=Math.ceil(length/.17),r=rng(Math.round(8737*x+351*z));
  const direction=(u,h,v)=>alongZ?[-v,h,u]:[u,h,v];
  const normals=[direction(0,0,-1),direction(0,.71,-.71),[0,1,0],direction(0,.71,.71),direction(0,0,1)];
  const uv=[[.5,0],[.02,.42],[.5,1],[.98,.42]];
  const foliage=[[.068,.155,.024],[.095,.211,.038],[.171,.248,.043],[.19,.31,.062]];
  function cut(i){
    const s=length*(i/n-.5),u=(alongZ?z:x)+s,v=alongZ?x:z;
    const y=alongZ?ground(x,u):ground(u,z),end=i===0||i===n;
    const w=.252+.02*Math.cos(7.3*u+v)+(end?-.033:.016*r());
    const h=height+y-.07+.032*Math.sin(u*5.8+v)+.026*Math.cos(12*u-v)+(end?-.07:.025*r());
    const points=[[-w,y-.14],[-w,h-.1],[-w+.1,h],[w-.1,h],[w,h-.11],[w,y-.14]]
      .map(([d,Y])=>alongZ?[x-d,Y,u]:[u,Y,z+d]);
    let distance=0;
    const cross=alongZ?0:2;
    const wrap=points.map((p,k)=>{
      if(k)distance+=Math.hypot(p[1]-points[k-1][1],p[cross]-points[k-1][cross]);
      return [u*1.25,distance*1.25];
    });
    return {points,wrap};
  }
  function tips(X,Y,Z,side){
    // The blades emerge from inside the clipped volume. Vary size,
    // orientation and hue at each internode and keep the new flush pale.
    const start=[X,Y-.018,Z],phase=r()*6.28;
    for(let j=0;j<5;j++){
      const az=phase+j*2.4,L=.041+.044*r(),lift=.028+.066*r();
      const dx=Math.cos(az),dz=Math.sin(az),w=L*.266;
      const mid=[X+dx*L*.42-(alongZ?side*.01:0),Y+lift*.43,Z+dz*L*.42+(alongZ?0:side*.01)];
      const edge=t=>[mid[0]-dz*w*t,mid[1]+.012*r(),mid[2]+dx*w*t];
      const end=[X+dx*L,Y+lift-.025,Z+dz*L];
      const q=Math.hypot(lift,L);
      leaves.quad(start,edge(1),end,edge(-1),[-dx*lift/q,L/q,-dz*lift/q],uv,
        foliage[Math.min(3,Math.floor(r()*2.96+(j===4?.75:0)))]);
    }
  }
  let a=cut(0);
  const shoots=alongZ?[0,1,3]:[1,3];
  for(let i=1;i<=n;i++){
    const p=cut(i);
    for(let k=0;k<5;k++){
      const level=k===2?1:k===1||k===3?.87:.67;
      b.quad(a.points[k],a.points[k+1],p.points[k+1],p.points[k],normals[k],
        [a.wrap[k],a.wrap[k+1],p.wrap[k+1],p.wrap[k]],
        [1.26*level*tint,.68*level,.63*level],undefined,
        alongZ&&k===0?[.25,1,1,.25]:undefined);
    }
    for(const k of shoots)for(let j=0;j<4;j++){
      const t=(j+r())*.25,u=k===0?.237+.746*r():.12+.88*r();
      const [X,Y,Z]=a.points[k].map((v,l)=>{
        const A=v+(a.points[k+1][l]-v)*u;
        const B=p.points[k][l]+(p.points[k+1][l]-p.points[k][l])*u;
        return A+t*(B-A);
      });
      tips(X,Y,Z,k<=1?-1:1);
    }
    if(i===1||i===n){
      const section=i===1?a:p,sign=i===1?-1:1;
      for(let k=0;k<2;k++){
        const q=[k,k+1,4-k,5-k].map(j=>section.points[j]);
        if(sign<0)q.reverse();
        b.quad(...q,direction(sign,0,0),q.map(([X,Y,Z])=>[(alongZ?X:Z)*1.25,Y*1.25]),[.83*tint,.46,.42]);
      }
    }
    a=p;
  }
}

// The front corner pier carries the meter and globe. Continue its line
// alongside the lawn, dropping the masonry below the clipped foliage.
// The oblique street view shows paired top rails, closely spaced
// pickets and pale piers separating the panels. Bay lengths are estimated.
function easternReturn(env,wall,east,edge,end,stone){
  const {ground,box,rng,buf}=env;
  const x=east+.265,front=edge-.12;
  const h=[.893,1.02,.885,.831],tints=[1.18,.9,1.09,1.26];
  const step=(front-end)/h.length,iron='#29292c';
  wall(east,edge,x,front,.44,.16,stone);
  wall(x,end,east,end,.44,.16,stone);
  for(let i=0;i<h.length;i++){
    const a=front-step*i,b=a-step,z=(a+b)/2;
    const base=ground(x,z),foot=ground(x,b);
    wall(x,a,x,b,.44,.16,stone);
    box('plain',x,foot-.11,b,.348,1.475,.348,stone);
    box('white',x,foot+1.365,b,.35,.19,.35,'#efe9da');
    box('plain',x,foot+1.555,b,.391,.056,.391,'#aba799');
    box('white',x,foot+1.611,b,.425,.091,.425,'#faf7eb');
    const length=step-.31;
    for(const height of [.587,1.362,1.496])
      box('metal',x,base+height,z,.048,.041,length,iron);
    const n=Math.round(length/.131);
    for(let j=0;j<n;j++){
      const Z=z+length*((j+.5)/n-.5);
      box('metal',x,base+.474,Z,.028,1.109,.028,iron);
      box('metal',x,base+1.467,Z,.059,.061,.047,'#473e36');
    }
    gardenBorder(env,x+(i%2?.46:.426),z,step+.106,h[i],tints[i],true);
  }
  // A ragged, shaded line of exposed soil separates the clipped face
  // from the mown grass. Keep the ends tucked under the two bushes.
  const soil=buf('kerb',x,front),r=rng(1073);
  const n=Math.ceil((front-end)/.22);
  const section=i=>{
    const z=front-i*(front-end)/n;
    const width=.251+.08*r()+.061*Math.sin(i*.76)+.06*Math.cos(i*.34);
    return [x+.526,x+.526+width].map(X=>[X,ground(X,z)+.027,z]);
  };
  let prev=section(0);
  for(let i=1;i<=n;i++){
    const next=section(i);
    const uv=[...prev,next[1],next[0]].map(([X,,Z])=>[X,Z]);
    soil.quad(...prev,next[1],next[0],[0,1,0],uv,[.247,.191,.108],undefined,[.153,1,1,.153]);
    prev=next;
  }
}

export function gardenFrontage(env,v,wall){
  const {x,z,edge,front,seed}=v;
  const {ground,box,buf,walls,rng}=env;
  const {r,stone,plinth,course,gate,half}=entranceSpan(v,rng),style=seed%4;
  // Plot order follows the two rows in villaPlan, west to east.
  const opal=[2,5,7].includes(v.style);
  const floweringSide=[0,0,1,0,-1,0,0,-1,0,0,1][v.style];
  const arched=v.style===2;
  const iron=paints[style];
  const west=x<150?143.18:x-6.115;
  const corner=front<0&&x>195,opposite=front>0&&x>205;
  const east=opposite?214.115:corner?203.007:x+6.115;
  const depth=Math.abs(edge-z),door=x+front*v.plan.mirror*(v.plan.jamb-1.18)/2;
  const y=ground(gate,edge),pier=arched?.55:.36+.05*style;
  const high=1.49+r()*.24,low=.75+r()*.34;
  const body=high-.31,cap=style===0?.025:.11;

  // At the west end a line of established shrubs borders the lots. Follow
  // the seam between lots farther east, stepping around two mature trunks.
  const back=z+front*2.92;
  if(x<150)wall(west,edge,west,back,1.2,.15,stone);
  const bend=front<0&&x<150?-.59:front>0&&x>155&&x<163?-.56:0;
  const end=corner?-509.05:back;
  if(opposite){
    easternReturn(env,wall,east,edge,z+4.17,stone);
  }else if(bend){
    const start=edge-front*4.3;
    wall(east,edge,east,start,1.18,.15,stone);
    wall(east,start,east+bend,start-front*2.2,1.18,.15,stone);
    wall(east+bend,start-front*2.2,east+bend,end,1.18,.15,stone);
  }else wall(east,edge,east,end,1.18,.15,stone);
  if(corner){
    // Meet the angled garden wall, then return to the recessed side wing.
    wall(east,end,east,back,1.18,.15,stone);
    wall(east,back,x+4.68,back,1.18,.15,stone);
  }

  // Taper the driveway into the narrower porch. Repeat the paving in world
  // metres across each grade break and border it with a contrasting course.
  const finish=depth-4.82;
  const approach=1.4-(gate-179.66)*.00361*front-.147;
  const sections=[[-approach,gate,half+.19],[0,gate,half+.07],[1.34,gate,half+.07]];
  for(let j=1;j<=7;j++){
    const t=j/7;
    sections.push([1.34+(finish-1.34)*t,gate+(door-gate)*t,half+.07+(.85-half-.07)*t]);
  }
  const court=buf(style===2?'gardenTile':'pave',x,z);
  const lines=sections.map(([d,m,w])=>{
    const Z=edge-d*front;
    return [m-w,m-w+.103,m+w-.103,m+w].map(X=>[X,ground(X,Z)+(d<0?.13:.078),Z]);
  });
  for(let j=1;j<lines.length;j++)for(let i=0;i<3;i++){
    const p=lines[j-1],q=lines[j];
    const pts=[p[i],p[i+1],q[i+1],q[i]];
    if(front<0)pts.reverse();
    court.quad(...pts,[0,1,0],pts.map(([X,,Z])=>[X*.36,Z*.36]),
      i===1?paving[style]:[.47,.415,.35]);
  }

  const metal=(X,h,d,w,H,D,c=iron,tilt=0)=>
    box('metal',X,y+h,edge+front*d,w,H,D,c,0,0,tilt);
  const brass=style===1?'#ceb177':'#a49372';
  walls.push([gate-half,edge,gate+half,edge]);
  for(const side of [-1,1]){
    const X=gate+side*(half+pier/2);
    const start=X+side*pier/2,stop=side<0?west:east;
    const span=Math.abs(stop-start),mid=(start+stop)/2;
    wall(start,edge,stop,edge,low,.195,stone);
    // A darker kick course and a cap carried around both cheeks.
    box('plain',mid,ground(mid,edge)-.092,edge,span,course+.092,.222,plinth);
    box('plain',X,y-.18,edge,pier,high+.18,pier,stone);
    box('plain',X,y-.09,edge,pier+.041,course+.172,pier+.041,plinth);
    box('plain',X,y+high-.14,edge,pier+.024,.048,pier+.024,'#b0aa9c');
    box('white',X,y+high,edge,pier+.094,.081,pier+.094,'#f1ebdb');
    walls.push([X-pier/2,edge,X+pier/2,edge]);
    if(opal){
      metal(X,high+.081,0,.15,.027,.15);
      pierGlobe(buf,X,y+high+.233,edge);
    }else if(style!==2){
      metal(X,high+.081,0,.207,.068,.207);
      box('white',X,y+high+.149,edge,.167,.155,.167,'#fff2cb');
      metal(X,high+.304,0,.216,.048,.216);
    }
    if(arched&&side===front){
      metal(X,.547,pier*.5+.013,.409,.724,.03,'#66665e');
      metal(X,.574,pier*.5+.034,.365,.677,.023,'#4b4c47');
      metal(X-.115,.914,pier*.5+.054,.055,.019,.027,'#c6bdae');
    }else if(side===front){
      metal(X,1.08,pier*.5+.022,.14,.214,.048,'#534e48');
      metal(X,1.115,pier*.5+.052,.056,.051,.022,'#ccb886');
    }
    if(style===1||style===3){
      const postCount=Math.ceil(span/1.75);
      for(let j=1;j<postCount;j++)
        metal(start+side*span*j/postCount,low+.024,0,.04,.324,.04);
      for(const h of [.175,.325])metal(mid,low+h,0,span,.031,.033);
    }

    // Pair of framed iron leaves. The high point is at the closing stile.
    const m=gate+side*half/2;
    for(const h of [.145,.298])metal(m,h,0,half-.074,.044,.063);
    if(style===1){
      scrollGate({buf,metal,front,side,gate,edge,y,half,body,gilt:v.style===3});
    }else{
      const rise=u=>body+(arched?.151*(1+Math.cos(Math.PI*u/half)):cap*(1-u/half));
      for(const u of [.043,half-.043])
        metal(gate+side*u,.137,0,.058,rise(u)-.113,.065);
      if(arched){
        // Two parallel curved rails follow the rising pickets. Join short
        // lengths inside each other to hide gaps in the crown at grazing angles.
        for(let i=0;i<7;i++){
          const a=.043+(half-.086)*i/7,b=.043+(half-.086)*(i+1)/7;
          const tilt=side*Math.atan2(rise(b)-rise(a),b-a);
          for(const h of [0,-.151])
            metal(gate+side*(a+b)/2,(rise(a)+rise(b))/2+h,0,
              Math.hypot(b-a,rise(b)-rise(a))+.006,.031,.053,iron,tilt);
        }
      }else{
        metal(m,body-.188,0,half-.074,.044,.063);
        metal(m,body+cap*.5,0,Math.hypot(half-.074,cap),.046,.064,
          iron,-side*Math.atan2(cap,half));
      }
      const count=Math.round(half/.123);
      for(let i=1;i<count;i++){
        const u=half*i/count,X=gate+side*u;
        if(style===2){
          metal(X,.21,0,half/count-.014,body-.37,.026,'#725145');
          metal(X,body-.175,0,.022,rise(u)-body+.18,.024);
        }else{
          metal(X,.185,0,.024,rise(u)-(arched?.073:.142),.026);
        }
      }
      if(style===3){
        const h=body-.54,w=half-.19;
        metal(m,.34+h*.5,.031,Math.hypot(w,h),.044,.027,iron,side*Math.atan2(h,w));
      }
    }
    // Each strap spans the gap from the moving stile to a pin on the
    // inner cheek of the pier. Keep the latch inside the paired stiles.
    for(const h of [.408,body-.236]){
      metal(gate+side*(half-.011),h-.026,.037,.151,.052,.023);
      metal(gate+side*(half-.014),h-.071,.042,.035,.142,.039,'#49473c');
      metal(gate+side*(half-.064),h-.009,.052,.018,.018,.014,brass);
    }
    metal(gate+side*.108,.789,.054,.038,.283,.062,brass);
    metal(gate+side*.107,.72,.034,.105,.411,.028);

    // A recessed green border leaves room for the existing street trees.
    const narrow=opposite&&side>0;
    const length=narrow?1.25:span*.79,hx=narrow?213.35:mid;
    const height=low+.21+r()*.32;
    const outside=arched&&side<0;
    gardenBorder(env,outside?hx+.32:hx,edge+front*(outside?.438:-.49),length,
      outside?.648:height,.81+r()*.21+r()*.1);
    if(side===floweringSide)
      archingShoots(env,hx-side*length*.18,edge-front*.49,front,height,seed);
    // Reuse the glazed flowerpot and shoot atlas, scaled for the ground.
    for(let i=0;i<(side===front?2:1);i++){
      const X=gate+side*(half+.41+i*.1),Z=edge-front*(1.15+i*.98);
      const size=i===0?1.77+r()*.55:1.42;
      const foot=ground(X,Z)+.013;
      const point=(u,h,d)=>[X+size*u,foot+size*h,Z+size*d];
      dquPlants({s:0,y:0,d:0,w:.95,point,buf,x:X,z:Z,dx:1,dz:0,
        rng,seed:seed*47+3*side+i});
    }
  }
}
