// The central beds and the climbing vine follow the school gallery views.
// The paving decal remains below the coping, even at the downhill ends.
const X=307.65,Z=-152.45,TAU=Math.PI*2;
export function clippedLawns({buf,ground,lin}){
  const turf=buf('hedge',X,Z),rim=buf('plain',X,Z);
  const at=([x,z],h)=>[x,ground(x,z)+h,z];
  const up=[0,1,0],cover=[.47,.77,.52],edge=lin('#bab3a7');
  // Wrapped turf coordinates avoid a single magnified leaf pattern.
  function fill(p,shade){
    turf.quad(...p,up,p.map(([x,,z])=>[x*.68,z*.68]),cover,undefined,shade);
  }
  for(const a of [-1,1])for(const b of [-1,1]){
    for(let j=0;j<24;j++){
      const p=(i,r,w)=>{
        const t=Math.asin(w/r),k=t+i*(Math.PI/2-2*t)/24;
        return [X+a*Math.cos(k)*r,Z+b*Math.sin(k)*r];
      };
      const bed=i=>[p(i,7.51,3.27),p(i,20.36,3.27)];
      const l=bed(j),r=bed(j+1);
      fill([l[0],r[0],r[1],l[1]].map(v=>at(v,.231)),[.96,.96,.71,.71]);
      for(const [u,v] of [[l[0],r[0]],[l[1],r[1]],...(j?[]:[[l[0],l[1]]]),...(j<23?[]:[[r[0],r[1]]])]){
        const dx=v[0]-u[0],dz=v[1]-u[1],L=Math.hypot(dx,dz),n=[-dz/L,0,dx/L];
        const q=(p,k,h)=>at([p[0]+n[0]*k,p[1]+n[2]*k],h);
        for(const [h,H,w,W,N] of [[.08,.251,-.064,-.064,n.map(t=>-t)],[.251,.251,-.064,.064,up],[.251,.08,.064,.064,n]]){
          rim.quad(q(u,w,h),q(v,w,h),q(v,W,H),q(u,W,H),N,[[0,0],[L,0],[L,.16],[0,.16]],
            edge,undefined,[h<.1?.25:1,h<.1?.25:1,H<.1?.25:1,H<.1?.25:1]);
        }
      }
    }
  }
  const y=ground(X,Z)+.287;
  const pt=(i,r)=>[X+r*Math.cos(TAU*i/80),y,Z+r*Math.sin(TAU*i/80)];
  for(let i=0;i<80;i++){
    fill([pt(i,.8),pt(i,3.05),pt(i+1,3.05),pt(i+1,.8)],[1,.88,.88,1]);
    if(!(i%2))fill([[X,y,Z],pt(i,.8),pt(i+1,.8),pt(i+2,.8)],[1,1,1,1]);
  }
}

// Pleated curtains with narrow horizontal vent lights. One shared repeat
// covers the broad pale windows, leaving the door glass much darker.
export function classroomGlass({cv,tx,mats,night,compact}){
  if(!cv||!mats?.foyer)return;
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

// The east gallery has a heavy canopy, a vine reaching the left parapet
// and trailing sprays around the lower edge. Share the hedge material.
export function creeper(W,x,y,z,rx,h,rz,rnd){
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
      float r=length(court), course=floor((7.09-r)/.217);
      vec2 p=court/.22;
      vec2 aa=fwidth(p);
      if(r<7.09){
        p.x=(7.09-r)/.217;
        p.y=atan(court.y,court.x)/6.2831853*floor((7.09-.217*course)*29.+.5)+.5*mod(course,2.);
      }
      vec2 width=max(aa,vec2(.012));
      vec2 edge=abs(fract(p+.5)-.5);
      vec2 seam=(1.-smoothstep(vec2(.016),vec2(.023)+width*.66,edge))*(1.-smoothstep(vec2(.05),vec2(.72),width));
      float weather=fract(52.982*fract(dot(floor(p),vec2(.06711,.00584))));
      if(court.x> -29.&&diffuseColor.g<diffuseColor.r)
        diffuseColor.rgb*=1.-.52*max(seam.x,seam.y)-.085*weather;
    `);
  };
  m.customProgramCacheKey=()=>'academyLawn';
}

export function vineSprig({cv,tx,mats,compact,rng}){
  if(!cv||!mats?.white)return;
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
