// Birds and fish of 祈福湖. Black swans came in 1997 and were filmed again in
// 2018, 2024 and 2025; a white one swims through the December 2020 pictures.
// The night herons roost on the island and leave it in loose flocks at dusk.
// One instanced draw each for the swans, the herons and the marks on the water.
import * as T from './lib/three.module.min.js';
import {shoreField} from './lake-shore.js';
import {onPier} from './lake-pier.js';

const tau=Math.PI*2;
const clock={value:0};

// ---- geometry helpers: indexed triangles with a paint class per vertex
function model(extra){
  const P=[],N=[],C=[],I=[],X=[];
  return {P,N,C,I,X,
    v(p,n,shade,...x){P.push(...p);N.push(...n);C.push(shade);X.push(...x);return P.length/3-1},
    tri(...i){I.push(...i)},
    geo(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));
      g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));
      g.setAttribute('shade',new T.BufferAttribute(new Float32Array(C),1));
      g.setAttribute('part',new T.BufferAttribute(new Float32Array(X),extra));
      g.setIndex(I);
      return g;
    }};
}
const weld=(m,a,b,n,closed=true)=>{
  for(let i=0;i<(closed?n:n-1);i++){
    const j=(i+1)%n;
    m.tri(a+i,a+j,b+j,a+i,b+j,b+i);
  }
};

// Body facing +x, water at y 0. part = [paint, neck station, across, along].
// Paint 0 plumage, 1 bill, 2 bill band, 3 eye, 4 hidden white flight feathers.
function swanModel(compact){
  const m=model(4),n=compact?8:12;
  // x, half width, top, bottom
  const hull=[[-.6,.02,.25,.2],[-.52,.075,.255,.1],[-.4,.15,.27,-.01],[-.22,.215,.3,-.07],[0,.235,.305,-.09],
    [.2,.205,.265,-.08],[.34,.14,.2,-.04],[.43,.05,.11,.03]];
  let last;
  hull.forEach(([x,w,t,b],j)=>{
    const first=m.P.length/3,mid=(t+b)/2,h=(t-b)/2;
    for(let i=0;i<n;i++){
      const a=i*tau/n,c=Math.cos(a),s=Math.sin(a);
      m.v([x,mid+h*s,w*c],[(j-3.6)*.12,s,c],.8+.2*s,0,-1,0,0);
    }
    if(j)weld(m,last,first,n);
    last=first;
  });
  // Folded wings: ruffled rows of feather tips rising over the back.
  for(const side of [-1,1]){
    const rows=compact?4:7,cols=compact?3:5;
    const grid=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const t=j/rows,u=i/cols,x=.24-.82*t,w=(.215-.16*Math.max(0,t-.35))*Math.cos(u*1.25);
      const curl=(j%2?.022:-.004)+.05*t*t*(i%2?1:.35);
      const y=.16+.165*Math.sin(u*1.35)+curl+.03*t;
      const white=t>.82&&u<.45?4:0;
      grid.push(m.v([x,y,side*(w+.012)],[-.25,.5+.4*u,side*(1-u*.8)],(j%2?1.22:.74)+(i%2?.12:0),white,-1,0,0));
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=grid[j*(cols+1)+i],b=grid[j*(cols+1)+i+1],c=grid[(j+1)*(cols+1)+i+1],d=grid[(j+1)*(cols+1)+i];
      m.tri(a,b,c,a,c,d);
    }
  }
  // Neck rings. The shader lays them along the curve of the current pose.
  const r=7,stations=compact?8:12;
  for(let j=0;j<=stations;j++){
    const t=j/stations,w=.072*(1-t)**1.6+.034+.008*Math.max(0,t-.85)/.15,first=m.P.length/3;
    for(let i=0;i<r;i++){
      const a=i*tau/r;
      m.v([0,0,0],[0,Math.sin(a),Math.cos(a)],.86+.16*(j%2),0,t,w*Math.sin(a),w*Math.cos(a));
    }
    if(j)weld(m,last,first,r);
    last=first;
  }
  // Head and bill, measured forward from the last station.
  const head=[[-.02,.034,.034,0,0],[.03,.046,.043,.006,0],[.075,.04,.036,.006,0],[.1,.029,.028,0,0],
    [.1,.029,.028,0,1],[.155,.02,.022,-.008,1],[.155,.02,.022,-.008,2],[.172,.018,.021,-.01,2],
    [.172,.018,.021,-.01,1],[.198,.008,.014,-.014,1]];
  head.forEach(([d,h,w,o,paint],j)=>{
    const first=m.P.length/3;
    for(let i=0;i<r;i++){
      const a=i*tau/r;
      m.v([d,0,0],[.2,Math.sin(a),Math.cos(a)],1,paint,2,o+h*Math.sin(a),w*Math.cos(a));
    }
    if(j&&j!==4&&j!==6&&j!==8)weld(m,last,first,r);
    last=first;
  });
  for(const s of [-1,1]){
    const k=[[.062,.02],[.074,.012],[.074,.026]].map(([d,y])=>m.v([d,0,0],[0,.2,s],1,3,2,y,s*.0405));
    m.tri(...(s>0?k:k.reverse()));
  }
  return m.geo();
}

// Night heron in flight: short neck drawn in, broad wings, trailing feet.
// part = [paint, distance along the wing].
function heronModel(){
  const m=model(2),ring=6;
  let last;
  for(const [j,[x,h,w]] of [[-.3,.012,.05],[-.16,.05,.06],[.03,.078,.072],[.17,.056,.052],[.25,.05,.046],[.31,.02,.02],[.41,.004,.006]].entries()){
    const first=m.P.length/3;
    for(let i=0;i<ring;i++){
      const a=i*tau/ring;
      // Dark back and crown over a pale throat and belly.
      m.v([x,h*Math.sin(a)+.01,w*Math.cos(a)],[0,Math.sin(a),Math.cos(a)],j>5?.1:Math.sin(a)>.2?.34:1,0,0);
    }
    if(j)weld(m,last,first,ring);
    last=first;
  }
  for(const s of [-1,1]){
    const rows=[[.05,.14,-.13],[.24,.17,-.13],[.42,.1,-.17],[.57,-.06,-.19]];
    const k=rows.map(([z,f,b],i)=>[m.v([f,.03,s*z],[0,1,0],.52,1,s*z),m.v([b,.03,s*z],[0,1,0],i?.36:.5,1,s*z)]);
    for(let i=1;i<k.length;i++)m.tri(k[i-1][0],k[i][0],k[i][1],k[i-1][0],k[i][1],k[i-1][1]);
    const a=m.v([-.28,.0,s*.012],[0,1,0],.8,0,0),b=m.v([-.44,-.012,s*.02],[0,1,0],.8,0,0),c=m.v([-.28,0,s*.03],[0,1,0],.8,0,0);
    m.tri(a,b,c);
  }
  return m.geo();
}

const swanCode=`
  attribute float shade;attribute vec4 part;attribute vec4 pose;
  // Two control points and the tip for each posture, in the body's own plane.
  void swanNeck(inout vec3 p,inout vec3 n){
    if(part.y<-.5)return;
    float feed=pose.x,preen=pose.y,t=min(part.y,1.);
    vec2 a=vec2(.335,.1),b=vec2(.66,.27),c=vec2(.2,.5),d=vec2(.45,.68+.05*pose.z);
    float tip=-.3,turn=0.,low=pose.w;
    d=mix(d,vec2(.5,.46),low);c=mix(c,vec2(.3,.4),low);
    b=mix(b,vec2(.62,.4),feed);c=mix(c,vec2(.78,.3),feed);d=mix(d,vec2(.79,-.16),feed);tip=mix(tip,-1.75,feed);
    b=mix(b,vec2(.58,.42),preen);c=mix(c,vec2(.24,.66),preen);d=mix(d,vec2(.06,.38),preen);tip=mix(tip,-2.45,preen);
    turn=.16*preen*t*t*(3.-2.*t);
    float s=1.-t;
    vec2 q=s*s*s*a+3.*s*s*t*b+3.*s*t*t*c+t*t*t*d;
    vec2 g=normalize(3.*s*s*(b-a)+6.*s*t*(c-b)+3.*t*t*(d-c)+1e-4);
    vec3 N=n;
    if(part.y>1.5){
      vec2 f=vec2(cos(tip),sin(tip)),u=vec2(-f.y,f.x);
      q+=f*p.x+u*part.z;
      p=vec3(q,part.w+turn);
      n=normalize(vec3(f*N.x+u*N.y,N.z));
    }else{
      vec2 u=vec2(-g.y,g.x);
      p=vec3(q+u*part.z,part.w+turn);
      n=normalize(vec3(u*N.y,N.z));
    }
  }
  vec3 swanPaint(vec3 plume){
    float white=step(.6,plume.r),grey=step(.2,plume.r)*(1.-white);
    if(part.x>3.5)return mix(vec3(.3),plume,max(white,grey));
    if(part.x>2.5)return vec3(.012);
    if(part.x>1.5)return mix(vec3(.82,.76,.7),vec3(.03),max(white,grey));
    if(part.x>.5)return mix(mix(vec3(.55,.028,.02),vec3(.72,.24,.03),white),vec3(.05),grey);
    return plume*mix(shade,1.,white*.62);
  }`;

function birdMaterial(code,position,paint,roughness){
  const m=new T.MeshStandardMaterial({roughness,side:T.DoubleSide});
  m.onBeforeCompile=s=>{
    s.uniforms.lifeClock=clock;
    s.vertexShader='varying vec3 birdTint;uniform float lifeClock;\n'+code+s.vertexShader
      .replace('#include <beginnormal_vertex>',`vec3 transformed=position;vec3 objectNormal=normal;${position}
        birdTint=${paint};`)
      .replace('#include <begin_vertex>','');
    s.fragmentShader='varying vec3 birdTint;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=birdTint;');
  };
  m.customProgramCacheKey=()=>'lake-bird-'+position.length;
  return m;
}

// Wakes, rings and fish are flat marks a few millimetres over the surface.
// They leave the alpha channel alone: the water keeps its mirror tag there.
function marksMaterial(){
  return new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,
    blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    uniforms:{lifeClock:clock,sky:{value:new T.Color(.5,.54,.55)}},
    vertexShader:`attribute vec4 mark;varying vec2 q;varying vec4 M;uniform float lifeClock;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main(){
        q=uv*2.-1.;M=mark;
        vec3 p=position;
        // The tail of a fish swings behind its steady head.
        if(mark.x>1.5)p.z+=.16*sin(lifeClock*5.+mark.y*9.-q.x*2.4)*smoothstep(.4,-1.,q.x);
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`varying vec2 q;varying vec4 M;uniform vec3 sky;uniform float lifeClock;
      #include <common>
      #include <logdepthbuf_pars_fragment>
      void main(){
        #include <logdepthbuf_fragment>
        float a=0.;vec3 c=sky;
        if(M.x<.5){
          // Two arms open behind the breast, with short cross ripples between.
          float back=(1.-q.x)*.5,arm=abs(abs(q.y)-.1-.82*back);
          float w=.03+.05*back,fine=.6+.4*sin(back*46.-lifeClock*3.+abs(q.y)*8.);
          a=exp(-arm*arm/(w*w))*fine*(1.-back)*smoothstep(0.,.06,back)*.5;
          a+=.16*(1.-smoothstep(0.,.1+.7*back,abs(q.y)))*(.5+.5*sin(back*31.-lifeClock*2.2))*(1.-back)*(1.-back);
          a*=M.y;
        }else if(M.x<1.5){
          float r=length(q),t=M.y,e=r-t;
          a=(exp(-e*e*420.)+.55*exp(-(e+.17)*(e+.17)*420.))*(1.-t)*.55*step(r,1.);
        }else{
          float body=1.-smoothstep(.1,.9,abs(q.y)/max(.05,.62*sqrt(max(0.,1.-q.x*q.x))*(.35+.65*smoothstep(-1.,.35,q.x))+.5*smoothstep(-.74,-1.,q.x)));
          a=body*M.z;c=mix(vec3(.022,.026,.012),vec3(.3,.07,.012),M.w);
        }
        if(a<.004)discard;
        gl_FragColor=vec4(c,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
}

// The family and the pairs. Starting points follow the 2020 pictures: open
// water round the island and the north shore. Exact numbers are inferred.
const flock=[
  ['black',318,444,1],['black',321,447,.95],['grey',319,448.4,.4],['grey',320.2,449.2,.38],['grey',318.3,449.6,.41],
  ['black',306,548,1.02],['black',402,425,.97],['black',404.4,426.5,.93],
  ['black',489,742,1],['black',398,757,.96],['white',299,748,1.06],['white',366,792,1.1]
];
const plumage={black:[.016,.015,.016],white:[.84,.83,.78],grey:[.24,.22,.19]};

export function lakeLife(scene,lake,{compact=false,calm=false}={}){
  const level=lake.y,distance=shoreField(lake).at;
  const rand=(s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296))(5021);
  const open=(x,z,d)=>distance(x,z)>d&&!onPier(x,z,2.6)&&!(x>524&&x<566&&z>752&&z<802);
  const clear=(a,b,c,e,d)=>{
    const n=Math.ceil(Math.hypot(c-a,e-b)/1.5);
    for(let i=1;i<=n;i++)if(!open(a+(c-a)*i/n,b+(e-b)*i/n,d))return false;
    return true;
  };
  const swans=flock.map(([kind,x,z,s],i)=>({kind,x,z,s,h:rand()*tau,v:.2,hx:x,hz:z,tx:x,tz:z,i,
    feed:0,preen:0,low:kind==='grey'?.8:0,act:0,left:2+rand()*9,phase:rand()*40}));
  // Mates and cygnets keep station on the bird ahead of them.
  for(const [a,b,back,side] of [[1,0,1.5,.9],[2,1,1.1,.3],[3,1,1.6,-.3],[4,1,2,.2],[7,6,1.7,-1]])
    Object.assign(swans[a],{lead:swans[b],back,side});

  const mesh=new T.InstancedMesh(swanModel(compact),birdMaterial(swanCode,'swanNeck(transformed,objectNormal);','swanPaint(instanceColor)',.68),swans.length);
  const pose=new T.InstancedBufferAttribute(new Float32Array(swans.length*4),4);
  mesh.geometry.setAttribute('pose',pose);
  swans.forEach((b,i)=>mesh.setColorAt(i,new T.Color().fromArray(plumage[b.kind])));

  const count=compact?18:36;
  const herons=new T.InstancedMesh(heronModel(),birdMaterial(`attribute float shade;attribute vec2 part;attribute vec2 flap;`,
    `float beat=sin(flap.x);transformed.y+=part.x*abs(part.y)*(beat*1.15+.2)*flap.y+part.x*part.y*part.y*.5*cos(flap.x)*flap.y;
     objectNormal=normalize(vec3(0.,1.,0.)*part.x-part.x*sign(part.y)*vec3(0.,0.,beat*.8)+normal*(1.-part.x));`,
    `mix(vec3(.62,.6,.55),vec3(.075,.085,.1),1.-shade)*.72`,.8),count);
  const flap=new T.InstancedBufferAttribute(new Float32Array(count*2),2);
  herons.geometry.setAttribute('flap',flap);

  const fishCount=compact?14:34,ringCount=4,marks=swans.length+ringCount+fishCount;
  const plane=new T.PlaneGeometry(2,2,7,1).rotateX(-Math.PI/2);
  const water=new T.InstancedMesh(plane,marksMaterial(),marks);
  const mark=new T.InstancedBufferAttribute(new Float32Array(marks*4),4);
  plane.setAttribute('mark',mark);
  // Carp idle over the shallows people can look down into.
  const fish=[];
  for(const [x,z,n] of [[289,768,7],[286,742,5],[384,796,6],[556,792,6],[392,411,4],[540,712,6]]){
    for(let i=0;i<n&&fish.length<fishCount;i++){
      for(let k=0;k<30;k++){
        const X=x+(rand()-.5)*13,Z=z+(rand()-.5)*13,d=distance(X,Z);
        if(d>.8&&d<6&&!onPier(X,Z,1)){fish.push({x:X,z:Z,p:rand()*tau,s:.17+.16*rand(),r:.6+rand()*1.5,w:(rand()<.5?-1:1)*(.07+.1*rand()),gold:rand()<.1?1:0});break}
      }
    }
  }
  const rings=Array.from({length:ringCount},(_,i)=>({t:1.2+i*.9,x:0,z:0,s:1}));
  for(const m of [mesh,herons,water]){
    m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;
    for(const a of [m.instanceMatrix])a.setUsage(T.DynamicDrawUsage);
    scene.add(m);
  }
  water.renderOrder=3;
  for(const a of [pose,flap,mark])a.setUsage(T.DynamicDrawUsage);

  const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),P=new T.Vector3(),S=new T.Vector3();
  const place=(m,i,x,y,z,h,s,pitch=0,roll=0,w=s)=>{
    M.compose(P.set(x,y,z),Q.setFromEuler(E.set(roll,-h,pitch)),S.set(s,(s+w)/2,w));
    m.setMatrixAt(i,M);
  };
  const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;

  function swim(b,dt){
    b.left-=dt;
    let speed=.34*b.s**.3,tx=b.tx,tz=b.tz;
    if(b.lead){
      const l=b.lead,c=Math.cos(l.h),s=Math.sin(l.h);
      tx=l.x-c*b.back-s*b.side;tz=l.z-s*b.back+c*b.side;
      const gap=Math.hypot(tx-b.x,tz-b.z);
      speed=Math.min(.62,gap*.45);
      if(gap<.35){tx=b.x+c;tz=b.z+s;speed=l.v*.9}
      if(!open(tx,tz,1.2)){tx=l.x;tz=l.z;speed*=.5}
    }
    if(b.left<0){
      // Mostly cruising, with a long dabble or a preen now and then.
      const roll=rand();
      b.act=b.act?0:roll<.42?1:roll<.68?2:0;
      b.left=b.act?6+rand()*11:9+rand()*18;
      if(!b.act&&!b.lead)for(let k=0;k<24;k++){
        const a=rand()*tau,r=6+rand()*19,X=b.hx+r*Math.cos(a),Z=b.hz+r*Math.sin(a);
        if(clear(b.x,b.z,X,Z,3.2)){b.tx=X;b.tz=Z;break}
      }
    }
    if(!b.lead&&Math.hypot(tx-b.x,tz-b.z)<1)speed=.05;
    if(b.act)speed*=b.act===1?.3:.08;
    const want=Math.atan2(tz-b.z,tx-b.x);
    if(speed>.06)b.h=turn(b.h,want,1-Math.exp(-dt*.75));
    b.v+=(speed-b.v)*(1-Math.exp(-dt*.8));
    const X=b.x+Math.cos(b.h)*b.v*dt,Z=b.z+Math.sin(b.h)*b.v*dt;
    if(open(X,Z,1)){b.x=X;b.z=Z}else{b.h+=dt*.9;b.tx=b.hx;b.tz=b.hz}
    const dip=b.act===1&&Math.sin(clock.value*.8+b.phase)>-.45?1:0;
    b.feed+=(dip-b.feed)*(1-Math.exp(-dt*3));
    b.preen+=((b.act===2?1:0)-b.preen)*(1-Math.exp(-dt*1.6));
  }

  // The flock lifts off the island, gathers over the water, then strings out
  // south-west. By day the few in the air are coming back to the roost.
  function heron(i,t,time){
    // Three loose parties, the birds in each strung over about 30 m.
    const f=i*.618034%1,g=i%3,p=((t*.0125+g/3+f*.13)%1+1)%1,u=time===0?1-p:p,k=i*2.399;
    const r=12+30*Math.min(1,u*2),a=g*2.1+u*5.4+f*.25,out=Math.max(0,u-.66)*2.9;
    const x=404+r*Math.cos(a)-out*out*190+13*Math.sin(k*3),z=560+1.35*r*Math.sin(a)+out*out*150+13*Math.cos(k*5);
    const y=level+13+11*Math.sin(Math.min(1,u*1.9)*Math.PI*.5)+4*Math.sin(k*7)+.9*Math.sin(t*.4+k)+out*9;
    return [x,y,z,Math.min(1,p*14,(1-p)*9)];
  }

  function draw(time,rain){
    swans.forEach((b,i)=>{
      const bob=calm?0:.006*Math.sin(clock.value*1.3+b.phase);
      place(mesh,i,b.x,level+bob,b.z,b.h,b.s,-.05*b.feed,.02*Math.sin(clock.value*.9+b.phase));
      pose.setXYZW(i,b.feed,b.preen,Math.sin(clock.value*.35+b.phase),b.low);
      const l=1.5*b.s**.6+b.v*2.4,w=l*.62;
      place(water,i,b.x-Math.cos(b.h)*(l-.34*b.s),level+.012,b.z-Math.sin(b.h)*(l-.34*b.s),b.h,l,0,0,w);
      mark.setXYZW(i,0,Math.min(1,b.v*3.4),0,0);
    });
    rings.forEach((r,j)=>{
      const i=swans.length+j;
      place(water,i,r.x,level+.011,r.z,0,r.t<1&&r.t>0?r.s:.0001);
      mark.setXYZW(i,1,Math.max(0,Math.min(1,r.t)),0,0);
    });
    const dim=[.5,.34,0][time]*(1-.7*rain);
    for(let j=0;j<fishCount;j++){
      const f=fish[j],i=swans.length+ringCount+j;
      if(!f){place(water,i,0,level-3,0,0,.0001);continue}
      const a=f.p+clock.value*f.w,h=a+(f.w>0?Math.PI/2:-Math.PI/2);
      place(water,i,f.x+f.r*Math.cos(a),level+.01,f.z+f.r*Math.sin(a),h,f.s,0,0,f.s*.42);
      mark.setXYZW(i,2,f.p,dim,f.gold);
    }
    const air=time===1?count:time===0?Math.round(count*.14):0;
    herons.count=rain>.45?0:air;
    for(let i=0;i<herons.count;i++){
      const [x,y,z,s]=heron(i,clock.value,time),[X,Y,Z]=heron(i,clock.value+.25,time);
      const h=Math.atan2(Z-z,X-x),glide=.35+.65*Math.max(0,Math.min(1,.7+Math.sin(clock.value*.31+i*1.7)));
      place(herons,i,x,y,z,h,1.04*Math.max(.01,s),Math.max(-.4,Math.min(.4,(Y-y)*.5)),.16*Math.sin(clock.value*.27+i));
      flap.setXY(i,clock.value*11.5*(.93+.02*(i%7))+i*1.9,glide);
    }
    herons.visible=herons.count>0;
    for(const a of [mesh.instanceMatrix,water.instanceMatrix,herons.instanceMatrix,pose,mark,flap])a.needsUpdate=true;
  }
  // Settle the birds into a natural spread before the first picture.
  for(let i=0;i<260;i++){clock.value+=.1;for(const b of swans)swim(b,.1)}
  draw(0,0);

  const light=water.material.uniforms.sky.value;
  return {swans,mesh,herons,water,
    update(dt,camera,time,rain=0){
      const {x,y,z}=camera.position,near=(x-400)**2+(z-610)**2+y*y*.5<520**2;
      mesh.visible=water.visible=near;
      herons.visible=near&&herons.count>0;
      if(!near)return;
      if(!calm){
        dt=Math.min(dt,.1);
        clock.value+=dt;
        for(const b of swans)swim(b,dt);
        for(const r of rings){
          r.t+=dt*.55;
          if(r.t>2.6){
            const f=fish[rand()*fish.length|0];
            r.t=-rand()*3;
            if(f){r.x=f.x+(rand()-.5)*2;r.z=f.z+(rand()-.5)*2;r.s=.5+rand()*.7}
          }
        }
      }
      light.setRGB(...[[.52,.56,.57],[.5,.38,.27],[.05,.055,.065]][time]);
      draw(time,rain);
    }};
}
