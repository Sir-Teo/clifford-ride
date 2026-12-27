// 祈福护老公寓. The paired wings flank a north entrance in the
// operator's rendering. In the 2025 aerial the principal approach is
// immediately east of B. Path widths, ramps and planting are estimates.
import {westCampus} from './yuzheng-site.js';

const deck=westCampus.base-.02,school=westCampus.classBase+.03;
const west=-1463,east=-1342.5,gate=[-1399.5,-1390],lane=[-1352,east];
const edge=x=>-64.3-(x+1480.4)*6/179.9+5.9*Math.hypot(1,6/179.9);
const mix=(a,b,t)=>a+(b-a)*t;
// Meet the outside edge of the existing footway of road 1049. At the
// care home, the eastern landing falls 55 cm across to the school walk.
function ramp(x,z,ground,eastern){
  // The last metre beside the school is hidden below a retaining bed.
  // At the outer seam the walk and the school share an exact elevation.
  const end=eastern?(x>=east-.002?-55:-35):-40,from=edge(x);
  const y=eastern?mix(deck,school,(x-lane[0])/(east-lane[0])):deck;
  return z>=end?y:mix(ground(x,from)+.255,y,(z-from)/(end-from));
}
function wing(x,z,ground){
  return x< -1454?Math.max(deck,ground(x,z)+.123):deck;
}
export function yuzhengWalkLift(x,z,ground){
  if(x<west||x>east||z<edge(x)-1e-5||z> -8)return 0;
  let y;
  if(x<gate[1]&&z> -22)return 0;
  if(x>=lane[0])y=ramp(x,z,ground,true);
  else if(x>=gate[0]&&x<=gate[1])y=ramp(x,z,ground,false);
  else if(z<(x<gate[0]?-56.651:-60.001))return 0;
  else y=wing(x,z,ground);
  return Math.max(0,y-ground(x,z));
}

const ivory=[.828,.779,.687],sienna=[.727,.442,.319],sand=[.704,.663,.584];
const stone=[.462,.454,.411],cream=[.688,.675,.625],slate=[.119,.128,.132];
const bronze=[.089,.087,.066],green=[.771,.717,.508],bark=[.224,.103,.044];
const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const tile=([x,,z])=>[x*.658,z*.658];
const up=[0,1,0];
const rows=(a,b,pitch)=>{
  const n=Math.ceil((b-a)/pitch);
  return Array.from({length:n+1},(_,i)=>mix(a,b,i/n));
};

export function makeYuzhengWalk({ground,buf,rng,walls},site){
  const [[ax,az],[,aZ],[aX]]=site.A,[[bx,bz],[,bZ],[bX]]=site.B;
  const trees=[],r=rng(8627139);
  const mesh=(m,p,c,n=up,tex=p.map(tile),shade)=>
    buf(m,p[0][0],p[0][2]).quad(...p,n,tex,c,undefined,shade);
  const rim=([x,y,z],[X,Y,Z],bottom,c=stone,m='plain')=>{
    const len=Math.hypot(X-x,Z-z);
    mesh(m,[[x,bottom,z],[X,bottom,Z],[X,Y,Z],[x,y,z]],c,
      [(z-Z)/len,0,(X-x)/len],uv(len*.43,(y+Y-2*bottom)*.21),[.57,.59,.91,1]);
  };
  const bed=(x,z,X,Z,y,h,c=stone,m='plain',block=false)=>{
    const p=[[x,h,z],[x,h,Z],[X,h,Z],[X,h,z]];
    mesh(m,p,c);
    for(let i=0;i<4;i++)rim(p[i],p[(i+1)%4],y,c,m);
    if(block)walls.push([x,z,x,Z],[x,Z,X,Z],[X,Z,X,z],[X,z,x,z]);
  };
  const field=(x,z,X,Z,c,height=()=>deck)=>{
    const edges=rows(x,X,3),bands=rows(z,Z,3);
    const P=(u,v)=>[u,height(u,v,ground),v];
    for(let i=1;i<edges.length;i++)for(let j=1;j<bands.length;j++){
      const a=edges[i-1],b=edges[i],l=bands[j-1],t=bands[j];
      mesh('pave',[P(a,l),P(a,t),P(b,t),P(b,l)],c);
    }
  };
  const wall=(x,z,X,Z,h,collide=true)=>{
    if(collide)walls.push([x,z,X,Z]);
    rim([x,h,z],[X,h,Z],10);
  };
  const planting=(x,z,X,Z,h,spacing,scale)=>{
    const horizontal=X-x>Z-z;
    const span=horizontal?X-x:Z-z,n=Math.max(1,Math.floor(span/spacing));
    for(let i=0;i<n;i++){
      const a=(i+.5)/n;
      const u=mix(x,X,horizontal?a:.5),v=mix(z,Z,horizontal?.5:a);
      const palm=i%4===2,k=palm?1:0,s=scale*(.91+.16*r());
      trees.push({x:u,z:v,y:h-.082,k,s,azimuth:r()*6.28,c:[.84+.23*r(),.9+.21*r(),.77+.23*r()]});
    }
  };
  // Broadleaf shoots poke through the clipped edge of each bed.
  const hedge=(x,z,X,Z,h,t=.53)=>{
    bed(x,z,X,Z,h-.02,h+t,green,'hedge');
    const span=Math.max(X-x,Z-z),n=Math.ceil(span*3);
    for(let j=0;j<n;j++){
      const u=mix(x+.05,X-.05,r()),v=mix(z+.05,Z-.05,r()),a=r()*6.283;
      const H=h+t+.075+.178*r(),l=Math.floor(r()*4)/4+.006;
      const point=(s,y)=>[u+Math.sin(a)*s,y,v+Math.cos(a)*s];
      mesh('dquFoliage',[point(-.153,h+t-.07),point(.153,h+t-.07),point(.112,H),point(-.112,H)],
        [.808,.777,.595],[Math.cos(a)*.8,.6,-Math.sin(a)*.8],
        [[l,.008],[l+.241,.008],[l+.241,.489],[l,.489]],[.41,.55,1,.87]);
    }
  };
  // Copings and low ironwork at the raised edges of the paved walks.
  const rail=(x,z,X,Z,h)=>{
    const len=Math.hypot(X-x,Z-z),n=Math.ceil(len/3.2);
    const p=(t,y)=>[mix(x,X,t),h+y,mix(z,Z,t)],nx=(z-Z)/len,nz=(X-x)/len;
    for(let i=0;i<=n;i++){
      const [u,,v]=p(i/n,0);
      bed(u-.053,v-.053,u+.053,v+.053,h-.04,h+1.029,bronze,'metal');
    }
    mesh('rail',[p(0,.063),p(1,.063),p(1,.956),p(0,.956)],bronze,[nx,0,nz],uv(len*.835,1));
    if(x===X)bed(x-.043,z,x+.043,Z,h+.959,h+1.012,slate,'metal');
    else bed(x,z-.043,X,z+.043,h+.959,h+1.012,slate,'metal');
    walls.push([x,z,X,Z]);
  };
  const bench=(x,z)=>{
    for(const u of [x-.743,x+.743])bed(u-.094,z-.222,u+.094,z+.273,deck-.013,deck+.456,slate,'metal');
    for(let i=0;i<5;i++){
      const v=z-.249+i*.117;
      bed(x-.974,v,x+.974,v+.099,deck+.429,deck+.487,bark,'white');
    }
    for(const u of [x-.78,x+.78])bed(u-.036,z-.301,u+.036,z-.23,deck+.328,deck+.967,bronze,'metal');
    for(let i=0;i<3;i++){
      const y=deck+.585+i*.123;
      bed(x-.973,z-.249,x+.973,z-.195,y,y+.096,bark,'white');
    }
    walls.push([x-.977,z,x+.977,z]);
  };

  // Thin handrails follow the grade on the two sloping approaches.
  const handrail=(x,z,Z,right)=>{
    const posts=rows(z,Z,2.1);
    const y=v=>ramp(x,v,ground,right);
    for(const [i,v] of posts.entries()){
      bed(x-.029,v-.029,x+.029,v+.029,y(v)-.025,y(v)+.89,slate,'metal');
      bed(x-.065,v-.064,x+.064,v+.064,y(v)-.018,y(v)+.078,bronze,'metal');
      if(!i)continue;
      const u=posts[i-1];
      for(const h of [.627,.887]){
        const point=(a,b,H)=>[x+a,y(b)+h+H,b];
        for(const a of [-.027,.027])
          mesh('metal',[point(a,u,-.027),point(a,u,.027),point(a,v,.027),point(a,v,-.027)],
            bronze,[Math.sign(a),0,0],uv());
        mesh('metal',[point(-.027,u,.027),point(.027,u,.027),point(.027,v,.027),point(-.027,v,.027)],
          stone,up,uv());
      }
    }
    walls.push([x,z,x,Z]);
  };
  // A change of cap material distinguishes the seated side from the
  // taller retaining face. Trails of greenery break up the exposed edge.
  const parapet=(x,z,X,Z,h,side)=>{
    const vertical=x===X,len=Math.hypot(X-x,Z-z);
    const normal=vertical?[side,0,0]:[0,0,side];
    const p=(v,y,d)=>vertical?[x+side*d,y,z+v]:[x+v,y,z+side*d];
    const strip=(l,t,y,Y,d,c,m='plain',tex=uv((t-l)*.65,(Y-y)*.65))=>
      mesh(m,[p(l,y,d),p(t,y,d),p(t,Y,d),p(l,Y,d)],c,normal,tex);
    const n=Math.ceil(len/2.64);
    strip(0,len,h-.124,h+.008,.026,cream);
    strip(0,len,h-.176,h-.124,.035,slate,'metal');
    const Y=(a,b)=>Math.max(10.11,ground(a,b));
    for(let i=0;i<n;i++){
      const k=len*i/n,l=len*(i+1)/n;
      const [u,,v]=p(k,0,.01);
      const y=Y(u,v);
      if(y<h-.258)strip(k+.05,k+.079,y,h-.19,.015,slate,'metal');
      if(y<h-.583&&i%2===0){
        strip(k+.212,k+.38,h-.556,h-.259,.019,bronze,'metal');
        strip(k+.226,k+.364,h-.524,h-.284,.029,[.91,.81,.66],'white');
      }
    }
    for(let i=0;i<Math.floor(len*3.6);i++){
      const v=.17+(len-.344)*r(),l=Math.floor(r()*3)*.25+.005;
      const q=.149+.098*r(),lo=.162+.573*r();
      const a=p(v-q,h+.163,.041),b=p(v+q,h+.177,.042);
      const c=p(v+q*.77,h-lo,.122+.056*r()),d=p(v-q*.77,h-lo,.091+.082*r());
      mesh('dquFoliage',[a,b,c,d],[.8,.714,.49],normal,
        [[l,.004],[l+.241,.004],[l+.241,.489],[l,.489]],[.49,.59,.92,.83]);
    }
  };

  // Wrap the lower wing with a paved service path and sitting areas.
  field(west,-56.65,gate[0],az,ivory,wing);
  field(west,az,ax,aZ,sienna,wing);
  field(west,aZ,gate[0],-22,sand,wing);
  field(aX,az,gate[0],aZ,sienna);
  wall(west,-56.65,west,-22,deck);
  wall(west,-22,gate[0],-22,deck);
  // Strip of warm paving around the edge of the southern wing.
  field(gate[1],-60,bx,bz,ivory);
  field(gate[1],bz,bx,bZ,sienna);
  field(gate[1],bZ,bX,-8,ivory);
  field(bX,bZ,lane[0],-8,ivory);
  wall(gate[1],-8,lane[0],-8,deck);
  wall(gate[1],-22,gate[1],-8,deck);
  // Each ramp meets both decks at grade. Keep the existing sidewalk
  // completely clear, including the slight change in bearing in plan.
  for(const [a,b] of [gate,lane]){
    const right=a===lane[0],end=right?-35:-40,last=right?-8:-22;
    const U=[a,a+.34,a+.488,b-.488,b-.34,b];
    const P=(x,t)=>{
      const z=t>1?last:mix(edge(x),end,t);
      return [x,ramp(x,z,ground,right),z];
    };
    const steps=rows(0,1,.076);
    if(right)steps.push((-60-edge(a))/(end-edge(a)),(-55-edge(b))/(end-edge(b)));
    steps.sort((a,b)=>a-b);
    steps.push(2);
    for(let i=1;i<U.length;i++)for(let j=1;j<steps.length;j++){
      const l=steps[j-1],t=steps[j];
      const p=[P(U[i-1],l),P(U[i-1],t),P(U[i],t),P(U[i],l)];
      mesh('pave',p,[sand,slate,ivory,slate,sand][i-1]);
      if(i===1&&(!right||p[0][2]< -60.0001))rim(p[0],p[1],10);
      if(i===U.length-1&&(!right||p[3][2]< -55.0001))rim(p[2],p[3],10);
      if(j===steps.length-1){
        rim(p[1],p[2],10);
        walls.push([p[1][0],last,p[2][0],last]);
      }
    }
  }
  // Retaining beds to either side of the central approach. The east
  // planter separates the ramp from the higher school path beside C1.
  for(const [x,z,X,Z,h] of [
    [gate[0]-1.33,-56.627,gate[0]+.061,-40.025,deck],
    [gate[1]-.061,-59.974,gate[1]+1.49,-40.024,deck],
    [lane[0]-.07,-59.973,lane[0]+1.21,-35.025,deck],
    [east-1.18,-55,east-.047,-35.028,school]
  ]){
    bed(x,z,X,Z,10,h+.204,stone,'plain',true);
    hedge(x+.107,z+.087,X-.103,Z-.083,h+.212,.42);
    // Leave the sightline from the access road to the brass sign open.
    planting(x,x===lane[0]-.07?-51.36:z+.24,X,Z-.24,h+.215,6.8,.64);
    const side=x===gate[1]-.061||x===east-1.18?-1:1,u=side===1?X:x;
    parapet(u,z,u,Z,h+.204,side);
    handrail(u+.294*side,z+.364,Z-.211,u>lane[0]);
  }
  // Taper the end of the school planter where the two ramps diverge.
  const wedge=(x,X,h,m,c)=>{
    const z=-62.12+.066*h,Z=-55.018-.066*h;
    const p=[[x,11.164+h,z],[x,school+.187+h,Z],[X,school+.187+h,Z],[X,11.164+h,z]];
    mesh(m,p,c);
    for(let i=0;i<4;i++){
      const a=p[i],b=p[(i+1)%4];
      if(!h){rim(a,b,10,c,m);continue}
      const low=([u,y,v])=>[u,y-h-.022,v];
      const len=Math.hypot(a[0]-b[0],a[2]-b[2]);
      mesh(m,[low(a),low(b),b,a],c,[(a[2]-b[2])/len,0,(b[0]-a[0])/len],
        uv(len*.61,.386));
    }
  };
  wedge(east-1.169,east-.053,0,'plain',cream);
  wedge(east-1.051,east-.126,.396,'hedge',green);
  walls.push([east-1.169,-62.12,east-1.169,-55]);
  // Along the north road, low hedges flank the openings into the site.
  for(const [x,z,X] of [[west,-56.65,gate[0]],[gate[1],-60,lane[0]]]){
    // The remaining north and east returns are already on the forecourt.
    wall(X===lane[0]?bx:X,z,x,z,deck,false);
    walls.push([X,z,x,z]);
    bed(x+.038,z-.833,X-.04,z+.232,10,deck+.185,cream);
    hedge(x+.134,z-.661,X-.139,z+.118,deck+.191);
    const last=X===lane[0]?X-5.362:X-.922;
    planting(x+.778,z-.726,last,z+.048,deck+.188,8.8,.715);
    parapet(x+.044,z-.833,X-.04,z-.833,deck+.185,-1);
    rail(x+.265,z+.241,X-.259,z+.241,deck+.143);
  }
  // Three small sitting gardens on the long frontage. Set the seat
  // planks back from the line of travel and retain the end walk.
  for(const x of [-1450,-1435,-1420]){
    bed(x-4.625,-56.329,x+4.625,-54.884,deck-.008,deck+.207,cream,'plain',true);
    hedge(x-4.53,-56.24,x+4.53,-54.971,deck+.209,.537);
    for(const d of [-2.43,2.43])bench(x+d,-54.256);
  }
  hedge(west+.044,-56.126,west+1.623,-23.829,deck,.796);
  planting(west+.043,-56.11,west+1.619,-23.81,deck,6.8,.772);
  rail(west+.107,-55.996,west+.107,-22.122,deck);
  for(let i=0;i<4;i++){
    const x=-1459.18+i*13.52;
    bed(x,-24.054,x+10.946,-22.26,deck-.02,deck+.263,cream,'plain',true);
    hedge(x+.11,-23.949,x+10.837,-22.362,deck+.267,.569);
    planting(x,-24.013,x+10.94,-22.318,deck+.264,5.3,.86);
  }
  for(const [x,X] of [[-1403.911,-1401.72],[-1388.142,-1385.947]]){
    bed(x,-37.143,X,-24.317,deck-.021,deck+.23,cream,'plain',true);
    hedge(x+.107,-37.043,X-.107,-24.417,deck+.243,.506);
    planting(x,-37,X,-24.4,deck+.24,6.125,.771);
  }
  rail(gate[1]+.1,-8.21,-1352.31,-8.21,deck-.024);
  const corner=lane[0]+.196;
  for(const x of [corner,corner+4.245]){
    const v=ramp(x,-8.342,ground,true);
    bed(x,-8.78,x+3.973,-8.148,v-.34,v+.225,stone,'plain',true);
    hedge(x+.137,-8.671,x+3.856,-8.241,v+.233,.567);
  }
  // Guard the level change into the closed school compound.
  rail(east-.703,-34.61,east-.703,-9.18,school+.066);
  return trees;
}
