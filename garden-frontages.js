// 绿怡花园十八街. The two facing rows share their party walls. Individual
// gate finishes and planting are illustrative, with no inferred house numbers.
import {dquPlants} from './dqu-plants.js';

const paints=['#32423c','#48484a','#513c34','#283739'];
const renders=['#d4cfc0','#e4ded0','#d7d7cf','#d8c9b6'];
const paving=[[.86,.8,.72],[.76,.73,.71],[.83,.69,.57],[.94,.87,.76]];

// The kerbs are built first. Generate the same gate spans in both passes.
export function entranceSpan({x,seed},rng){
  const r=rng(seed+457),stone=renders[Math.floor(r()*4)];
  const gate=x+(r()-.5)*.74,half=1.13+r()*.4;
  return {r,stone,gate,half};
}

// One continuous strip of leaf texture runs up the side, over the crown
// and down the other side. Accumulate distance on each section to avoid
// a change in scale or direction on the rounded shoulders.
export function gardenBorder({ground,buf,rng},x,z,length,height,tint){
  const b=buf('hedge',x,z),leaves=buf('gardenLeaf',x,z);
  const n=Math.ceil(length/.17),r=rng(Math.round(8737*x+351*z));
  const normals=[[0,0,-1],[0,.71,-.71],[0,1,0],[0,.71,.71],[0,0,1]];
  const uv=[[.5,0],[.02,.42],[.5,1],[.98,.42]];
  const foliage=[[.068,.155,.024],[.095,.211,.038],[.171,.248,.043],[.19,.31,.062]];
  function cut(i){
    const X=x+length*(i/n-.5),y=ground(X,z),end=i===0||i===n;
    const w=.252+.02*Math.cos(7.3*X+z)+(end?-.033:.016*r());
    const h=height+y-.07+.032*Math.sin(X*5.8+z)+.026*Math.cos(12*X-z)+(end?-.07:.025*r());
    const points=[[-w,y-.14],[-w,h-.1],[-w+.1,h],[w-.1,h],[w,h-.11],[w,y-.14]]
      .map(([d,Y])=>[X,Y,z+d]);
    let distance=0;
    const wrap=points.map(([,Y,Z],k)=>{
      if(k)distance+=Math.hypot(Y-points[k-1][1],Z-points[k-1][2]);
      return [X*1.25,distance*1.25];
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
      const mid=[X+dx*L*.42,Y+lift*.43,Z+dz*L*.42+side*.01];
      const edge=t=>[mid[0]-dz*w*t,mid[1]+.012*r(),mid[2]+dx*w*t];
      const end=[X+dx*L,Y+lift-.025,Z+dz*L];
      const q=Math.hypot(lift,L);
      leaves.quad(start,edge(1),end,edge(-1),[-dx*lift/q,L/q,-dz*lift/q],uv,
        foliage[Math.min(3,Math.floor(r()*2.96+(j===4?.75:0)))]);
    }
  }
  let a=cut(0);
  for(let i=1;i<=n;i++){
    const p=cut(i);
    for(let k=0;k<5;k++){
      const level=k===2?1:k===1||k===3?.87:.67;
      b.quad(a.points[k],a.points[k+1],p.points[k+1],p.points[k],normals[k],
        [a.wrap[k],a.wrap[k+1],p.wrap[k+1],p.wrap[k]],
        [1.26*level*tint,.68*level,.63*level]);
    }
    for(const k of [1,3])for(let j=0;j<4;j++){
      const t=(j+r())*.25,u=.12+.88*r();
      const [X,Y,Z]=a.points[k].map((v,l)=>{
        const A=v+(a.points[k+1][l]-v)*u;
        const B=p.points[k][l]+(p.points[k+1][l]-p.points[k][l])*u;
        return A+t*(B-A);
      });
      tips(X,Y,Z,k===1?-1:1);
    }
    if(i===1||i===n){
      const section=i===1?a:p,sign=i===1?-1:1;
      for(let k=0;k<2;k++){
        const q=[k,k+1,4-k,5-k].map(j=>section.points[j]);
        if(sign<0)q.reverse();
        b.quad(...q,[sign,0,0],q.map(([,Y,Z])=>[Z*1.25,Y*1.25]),[.83*tint,.46,.42]);
      }
    }
    a=p;
  }
}

export function gardenFrontage(env,v,wall){
  const {x,z,edge,front,seed}=v;
  const {ground,box,buf,walls,rng}=env;
  const {r,stone,gate,half}=entranceSpan(v,rng),style=seed%4;
  const iron=paints[style];
  const west=x<150?143.18:x-6.115;
  const corner=front<0&&x>195,opposite=front>0&&x>205;
  const east=opposite?214.115:corner?203.007:x+6.115;
  const depth=Math.abs(edge-z),door=x+front*v.plan.mirror*(v.plan.jamb-1.18)/2;
  const y=ground(gate,edge),pier=.36+.05*style;
  const high=1.49+r()*.24,low=.75+r()*.34;
  const body=high-.31,cap=style===0?.025:style===1?.23:.11;

  // At the west end a line of established shrubs borders the lots. Follow
  // the seam between lots farther east, stepping around two mature trunks.
  const back=z+front*2.92;
  if(x<150)wall(west,edge,west,back,1.2,.15,stone);
  const bend=front<0&&x<150?-.59:front>0&&x>155&&x<163?-.56:0;
  const end=corner?-509.05:back;
  if(bend){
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
    box('plain',mid,ground(mid,edge)-.092,edge,span,.345,.222,'#aaa79c');
    box('plain',X,y-.18,edge,pier,high+.18,pier,stone);
    box('plain',X,y-.09,edge,pier+.041,.425,pier+.041,'#a39e91');
    box('plain',X,y+high-.14,edge,pier+.024,.048,pier+.024,'#b0aa9c');
    box('white',X,y+high,edge,pier+.094,.081,pier+.094,'#f1ebdb');
    walls.push([X-pier/2,edge,X+pier/2,edge]);
    if(style!==2){
      metal(X,high+.081,0,.207,.068,.207);
      box('white',X,y+high+.149,edge,.167,.155,.167,'#fff2cb');
      metal(X,high+.304,0,.216,.048,.216);
    }
    if(side===front){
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
    const rise=u=>body+cap*(1-u/half);
    for(const u of [.043,half-.043])
      metal(gate+side*u,.137,0,.058,rise(u)-.113,.065);
    for(const h of [.145,.298,body-.188])metal(m,h,0,half-.074,.044,.063);
    metal(m,body+cap*.5,0,Math.hypot(half-.074,cap),.046,.064,
      iron,-side*Math.atan2(cap,half));
    const count=Math.round(half/.123);
    for(let i=1;i<count;i++){
      const u=half*i/count,X=gate+side*u;
      if(style===2){
        metal(X,.21,0,half/count-.014,body-.37,.026,'#725145');
        metal(X,body-.175,0,.022,rise(u)-body+.18,.024);
      }else{
        metal(X,.185,0,.024,rise(u)-.142,.026);
        if(i%2===1&&style===1)metal(X,rise(u)+.029,0,.041,.067,.041,brass);
      }
    }
    if(style===3){
      const h=body-.54,w=half-.19;
      metal(m,.34+h*.5,.031,Math.hypot(w,h),.044,.027,iron,side*Math.atan2(h,w));
    }
    metal(gate+side*.108,.789,.054,.038,.283,.062,brass);
    metal(gate+side*.107,.72,.034,.105,.411,.028);

    // A recessed green border leaves room for the existing street trees.
    const narrow=opposite&&side>0;
    const length=narrow?1.25:span*.79,hx=narrow?213.35:mid;
    gardenBorder(env,hx,edge-front*.49,length,low+.21+r()*.32,.81+r()*.21+r()*.1);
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
