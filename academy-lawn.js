// The central beds and the climbing vine follow the school gallery views.
// The paving decal remains below the coping, even at the downhill ends.
import {vineClump,clippedGlobe,leafy} from './xueyuan-planting.js';
const X=307.65,Z=-152.45,TAU=Math.PI*2;
export function clippedLawns({buf,ground,lin}){
  const turf=buf('academyTurf',X,Z),rim=buf('plain',X,Z);
  const at=([x,z],h)=>[x,ground(x,z)+h,z];
  const up=[0,1,0],cover=[.482,.74,.19];
  const edges=['#b1a896','#bdb7a7','#b6afa1','#c2bbad','#b2ada0'].map(c=>lin(c));
  // Subtle bands of warmer and cooler green, darker along the raised
  // coping and at the canopy. Use vertex tint, not a second ground map.
  const green=(x,z)=>.907+.074*Math.sin(1.32*x+.071*z)+.055*Math.cos(z*1.73+x*.21)
    +.034*Math.sin(3.88*z+1.776*x);
  // Mix fine blades with the broader dry patches visible at ball height.
  // Shade each shared point once, after the same colour packing as a
  // MeshBuffer quad. Keep the original diagonals on the sloping beds.
  function vertex([x,y,z],shade){
    const k=turf.v(x,y,z,0,1,0,x*.67-z*.23,z*.67+x*.23,...cover);
    const f=green(x,z)*shade;
    for(let j=k*4;j<k*4+3;j++)turf.C[j]*=f;
    return k;
  }
  const fill=(a,b,c,d)=>turf.tri(a,b,c,a,c,d);
  // Offset both sides of each joint along the angle bisector, so the
  // straight stones meet the arcs without the old open triangular gaps.
  function coping(loop){
    const normals=loop.map(([x,z],i)=>{
      const [X,Z]=loop[(i+1)%loop.length],l=Math.hypot(X-x,Z-z);
      return [(z-Z)/l,0,(X-x)/l];
    });
    const sections=loop.map(([x,z],i)=>{
      const n=normals[i],p=normals.at(i-1),w=.064/(1+n[0]*p[0]+n[2]*p[2]);
      const side=d=>at([x+d*w*(n[0]+p[0]),z+d*w*(n[2]+p[2])],.251);
      const l=side(-1),r=side(1),foot=([x,y,z])=>[x,y-.171,z];
      return [foot(l),l,r,foot(r)];
    });
    for(const [i,b] of sections.entries()){
      const a=sections.at(i-1),n=normals.at(i-1),col=edges[i%5];
      for(const [j,N] of [n.map(v=>-v),up,n].entries()){
        const u=j===0?.32:1,v=j===2?.32:1;
        rim.quad(a[j],a[j+1],b[j+1],b[j],N,[[0,0],[0,.16],[1,.16],[1,0]],col,undefined,[u,v,v,u]);
      }
    }
  }
  const radii=[0,.022,.13,.25,.375,.5,.625,.75,.87,.978,1];
  for(const a of [-1,1])for(const b of [-1,1]){
    const bed=(i,t)=>{
      const r=7.51+12.85*t,edge=Math.asin(3.27/r);
      const k=edge+i*(Math.PI/2-2*edge)/24;
      return [X+a*Math.cos(k)*r,Z+b*Math.sin(k)*r];
    };
    const row=i=>radii.map(t=>vertex(at(bed(i,t),.231),
      (i===0||i===24?.62:1)*(t===0||t===1?.67:1.04-.29*t*t)));
    let prev=row(0);
    for(let j=0;j<24;j++){
      const next=row(j+1);
      for(let k=1;k<radii.length;k++)fill(prev[k-1],next[k-1],next[k],prev[k]);
      prev=next;
    }
    const arc=t=>Array.from({length:25},(_,i)=>bed(i,t));
    const line=i=>Array.from({length:9},(_,j)=>bed(i,(j+1)/10));
    coping([...arc(0),...line(24),...arc(1).reverse(),...line(0).reverse()]);
  }
  const y=ground(X,Z)+.287,centre=vertex([X,y,Z],1);
  const ring=(r,f)=>Array.from({length:80},(_,i)=>
    vertex([X+r*Math.cos(TAU*i/80),y,Z+r*Math.sin(TAU*i/80)],f));
  const inner=ring(.8,1),mid=ring(2.85,1),outer=ring(3.05,.65);
  for(let i=0;i<80;i++){
    const j=(i+1)%80;
    fill(inner[i],mid[i],mid[j],inner[j]);
    fill(mid[i],outer[i],outer[j],mid[j]);
    if(!(i%2))fill(centre,inner[i],inner[j],inner[(i+2)%80]);
  }
}

// The shot at 01:27.83 resolves the continuous channel around each lawn.
// One pale tile separates it from the coping. Intersect each offset arc
// with its straight edges so the mitres meet even at the inside corners.
export function lawnDrains({buf,ground,lin,mats,cv,tx}){
  if(mats?.white&&cv&&tx&&!mats.academyGrate){
    const [sheet,g]=cv(96,32);
    g.fillStyle='#514e49';g.fillRect(0,0,96,32);
    g.fillStyle='#79736c';g.fillRect(0,1,96,2);g.fillRect(0,29,96,2);
    for(let i=0;i<8;i++){
      const u=i*12+2;
      g.fillStyle='#8b7d6e';g.fillRect(u,5,8,22);
      g.fillStyle='#171616';g.fillRect(u,4,7,22);
      g.fillStyle='#28221f';g.fillRect(u,4,7,2);
    }
    g.fillStyle='#1d1c19';g.fillRect(94,0,2,32);
    const m=mats.academyGrate=mats.white.clone();
    m.map=tx(sheet);m.map.anisotropy=8;m.roughness=.76;
  }
  const b=buf(mats?.academyGrate?'academyGrate':'metal',X,Z);
  const uv=[[0,0],[1,0],[1,1],[0,1]],ink=lin(mats?.academyGrate?'#e0dfdd':'#373532');
  for(const a of [-1,1])for(const s of [-1,1]){
    function vertex(section,t,offset){
      const u=3.27-offset,r=7.51-offset,R=20.36+offset;
      const v=Math.sqrt(r*r-u*u),w=Math.sqrt(R*R-u*u);
      let dx,dz;
      if(section===0){dx=u;dz=v+(w-v)*t}
      else if(section===2){dz=u;dx=w+(v-w)*t}
      else{
        const radius=section===1?R:r,angle=Math.asin(u/radius);
        const theta=angle+(Math.PI/2-2*angle)*(section===1?1-t:t);
        dx=radius*Math.cos(theta);dz=radius*Math.sin(theta);
      }
      const x=X+a*dx,z=Z+s*dz;
      return [x,ground(x,z)+.135,z];
    }
    for(const [section,count] of [24,44,24,10].entries())for(let j=0;j<count;j++){
      const p=(i,k)=>vertex(section,(j+i)/count,k?.366:.17);
      b.quad(p(0,0),p(1,0),p(1,1),p(0,1),[0,1,0],uv,ink);
    }
  }
}

// Pleated curtains with narrow horizontal vent lights. One shared repeat
// covers the broad pale windows, leaving the door glass much darker.
export function classroomGlass({cv,tx,mats,night,compact}){
  if(!cv||!mats?.foyer||mats.academyPane)return;
  const [c,g]=cv(compact?96:192,compact?96:192);
  if(!compact)g.scale(2,2);
  g.fillStyle='#97a4a8';g.fillRect(0,0,96,96);
  for(let j=0;j<96;j++){
    const v=135+Math.floor(48*Math.abs(Math.sin(.57*j+.51*Math.cos(.2*j)))+9*Math.sin(j*.22));
    g.fillStyle='rgb('+v+','+(v+5)+','+(v+7)+')';
    g.fillRect(j,3,1,92);
  }
  g.fillStyle='#5761636b';g.fillRect(0,0,96,39);
  for(const v of [0,39,68,93]){
    g.fillStyle='#536066';g.fillRect(0,v,96,3);
    g.fillStyle='#e1e7e3';g.fillRect(0,v+1,96,1);
  }
  g.fillStyle='#454f5366';g.fillRect(0,1,96,6);
  const m=mats.academyPane=mats.foyer.clone();
  m.map=tx(c);m.roughness=.33;m.metalness=.14;
  m.emissiveMap=m.map;m.emissive.setHex(0xffdcac);m.emissiveIntensity=0;
  // Reuse the glass and curtains in unlit rooms.
  mats.academyQuiet=m.clone();
  night.push([m,.22]);
}

// Reuse the porch joints on the shafts. A narrow soldier course wraps
// the foot below the taller rectangular tiles visible at 00:11.65.
export function tiledColumn(W,x,z,top,lift=.224){
  const y=W.ground(x,z)+lift,sides=18;
  const b=W.buf(W.mats?.northTile?'northTile':'white',x,z);
  const tone=W.lin('#fff7e9');
  W.solid(x,z,.47,.47);
  const point=(i,h)=>[x+.231*Math.cos(TAU*i/sides),h,z+.231*Math.sin(TAU*i/sides)];
  const rings=[[y-.018,0,.46],[y+.155,1/6,.95],[y+.477,1/6,1],[top-.333,1.5,.91],[top+.04,1/6,.51]];
  for(let i=0;i<sides;i++){
    const a=TAU*(i+.5)/sides,n=[Math.cos(a),0,Math.sin(a)];
    for(let j=1;j<rings.length;j++){
      const [h,,l]=rings[j-1],[H,t,r]=rings[j];
      // Two narrow upright tiles to each facet, about 40 mm wide.
      const u=i/3,v=(i+1)/3;
      b.quad(point(i,h),point(i+1,h),point(i+1,H),point(i,H),n,
        [[u,0],[v,0],[v,t],[u,t]],tone,undefined,[l,l,r,r]);
    }
    // The roof beams can be narrower than the shaft at their crossing.
    if(i%2===0)b.quad([x,top+.04,z],point(i,top+.04),point(i+1,top+.04),point(i+2,top+.04),
      [0,1,0],[[.08,.08],[.04,.04],[.04,.12],[.12,.12]],tone);
  }
}

// Ground cover and clipped hedges behind the four gallery arcs. The
// pockets fit around the existing tree count, leaving the paths open.
export function galleryGarden(W,x,z,sx,sz){
  const dark=W.lin('#bcb19d'),grass=W.buf('hedge',x,z),edge=W.buf('plain',x,z);
  const pos=(u,v,h)=>{
    const X=x+u*.707-sx*sz*v*.707,Z=z+v*.707+sx*sz*u*.707;
    return [X,W.ground(X,Z)+h,Z];
  };
  // The west palm stands on a change of grade. The paving rises across
  // the middle of this pocket, so split its turf at metre intervals.
  const w=2.15,d=3.04,level=sz>0?.144:.13;
  // Park the low shrubs on the gallery edge of each pocket. Keep a
  // generous setback from the outer line of columns.
  const a=-sx*1.55,[X,,Z]=pos(a,0,0);
  W.solid(X,Z,1.13,5.34,-sx*sz*Math.PI/4);
  for(let k=0;k<5;k++){
    const [X,h,Z]=pos(a,-2.12+1.06*k,.13);
    if(leafy(W)&&k===2)clippedGlobe(W,X,h+.98,Z,.62,.96,
      {panels:10,courses:6,shoots:W.compact?30:80,leaf:W.compact?1.5:1.1,tint:[.17,.37,.075]});
    if(leafy(W))clippedGlobe(W,X,h+.3,Z,.56+.05*Math.sin(k*2.1+z),.78,
      {panels:8,courses:4,shoots:W.compact?26:64,leaf:W.compact?1.5:1.15,tint:[.16,.345,.07]});
    else creeper(W,X,h,Z,.672,.746+.063*Math.sin(k),.662,W.rng(Math.round(z*139+k)));
  }
  const corner=(i,t,y)=>pos(w*i,d*t,y);
  const n=sz>0&&sx<0?4:2;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const a=2*i/n-1,b=2*j/n-1;
    const uv=[[a,b],[a+2/n,b],[a+2/n,b+2/n],[a,b+2/n]];
    const p=uv.map(([u,v])=>corner(u,v,level));
    grass.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.69,z*.69]),[.46,.74,.37],undefined,
      uv.map(([u,v])=>.54+.13*(u*u+v*v)));
  }
  for(const t of [-1,1]){
    const n=[t*.707,t*sx*sz*.707];
    for(const [u,v,U,V,nx,nz] of [[t,-1,t,1,...n],[-1,t,1,t,-n[1],n[0]]]){
      edge.quad(corner(u,v,-.023),corner(U,V,-.023),corner(U,V,level),corner(u,v,level),
        [nx,0,nz],[[0,0],[2,0],[2,.14],[0,.14]],dark,undefined,[.25,.25,1,1]);
    }
  }
}

// Climbing vines at the Administration parapet and trailing sprays.
export function creeper(W,x,y,z,rx,h,rz,rnd){
  if(vineClump(W,x,y,z,rx,h,rz,rnd))return;
  const b=W.buf('hedge',x,z),n=5;
  if(W.mats?.academyVine){
    const spray=W.buf('academyVine',x,z);
    for(let j=0;j<n;j++){
      const a=(j+rnd()*.3)*TAU/n,s=Math.sin(a),c=Math.cos(a),r=.9+rnd()*.2;
      const edge=(d,v)=>[x+c*rx*r-s*d,y+v,z+s*rz*r+c*d];
      const k=.56+rnd()*.37;
      spray.quad(edge(-k,-.32),edge(k,-.27),edge(k,h+.35),edge(-k,h+.33),
        [c,0,s],[[0,0],[1,0],[1,1],[0,1]],[.8,1,.72]);
    }
  }
  const rings=[[.14,0],[1,.29],[.85,.83],[.18,1]];
  const scale=Array.from({length:n},()=>.77+.44*rnd());
  const point=(i,j)=>{
    const t=i*TAU/n,r=rings[j][0]*scale[i%n];
    return [x+rx*r*Math.cos(t),y+h*rings[j][1],z+rz*r*Math.sin(t)];
  };
  const tone=.7+.37*rnd(),tint=[tone*.61,tone, tone*.63];
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const a=(i+.5)*TAU/n,m=[-.75,.09,.77][j],d=Math.sqrt(1-m*m);
    const p=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
    const fade=[.44,.71,.93,1];
    b.quad(...p,[d*Math.cos(a),m,d*Math.sin(a)],p.map(([u,v,w])=>[(u+w)*.79,v*.93]),
      tint,undefined,[fade[j],fade[j],fade[j+1],fade[j+1]]);
  }
}

// Concentric courses quickly fall below a texel on a phone. Keep the
// broad red bands in the paving canvas and resolve the joints where the
// angle to the walk still allows a rider to see the individual stones.
export function jointLines(mesh){
  if(!mesh)return;
  const m=mesh.material,previous=m.onBeforeCompile;
  m.onBeforeCompile=shader=>{
    previous(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 court=vMapUv*vec2(88.,-65.)+vec2(-53.65,27.45);
      float r=length(court), course=floor((7.09-r)/.11);
      vec2 p=court/.11;
      bool arrival=court.x< -29.;
      // The two reception desks stand on larger indoor tiles.
      bool reception=abs(court.x)<3.45 && abs(court.y+32.48)<3.07;
      if(reception)p=court/.66;
      if(arrival){
        p=court/vec2(.59,.39);
        p.x+=.5*mod(floor(p.y),2.);
      }
      vec2 aa=fwidth(p);
      if(r<7.09){
        p.x=(7.09-r)/.11;
        p.y=atan(court.y,court.x)/6.2831853*floor((7.09-.11*course)*57.12+.5)+.5*mod(course,2.);
      }
      vec2 width=max(aa,vec2(.012));
      vec2 edge=abs(fract(p+.5)-.5);
      vec2 seam=(1.-smoothstep(vec2(.018),vec2(.03)+width*.46,edge))*(1.-smoothstep(vec2(.05),vec2(.62),width));
      float weather=fract(52.982*fract(dot(floor(p),vec2(.06711,.00584))));
      if(diffuseColor.g<diffuseColor.r)
        diffuseColor.rgb*=1.-((arrival||reception)?.31:.82)*max(seam.x,seam.y)-.103*weather;
    `);
  };
  m.customProgramCacheKey=()=>'academyLawn';
}

export function vineSprig({cv,tx,mats,compact,rng}){
  if(!cv||!mats?.white||mats.academyVine)return;
  const [canvas,g]=cv(compact?96:192,compact?96:192),r=rng(5776);
  if(!compact)g.scale(2,2);
  for(let i=0;i<17;i++){
    let x=8+r()*80,y=23+r()*12;
    const n=6+Math.floor(r()*7);
    for(let j=0;j<n;j++){
      x+=r()*4-2;y+=r()*3+1.9;
      const a=(j%2?1:-1)*(.78+r()*.59);
      const t=22+Math.floor(r()*19);
      g.fillStyle='hsl('+(83+r()*29)+',44%,'+t+'%)';
      g.beginPath();
      g.ellipse(x+3.4*Math.sin(a),y,r()*1.7+2.3,r()*3+4,-a,0,TAU);
      g.fill();
    }
  }
  const m=mats.academyVine=mats.white.clone();
  m.map=tx(canvas);m.alphaTest=.44;m.roughness=.88;
}
