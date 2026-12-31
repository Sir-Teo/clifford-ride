// The sunken garden between the resort and the first residential towers.
// Dimensions of the planting islands and fabric shade are photographic fits.
import {Vector3,MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {waterCourt,waterTime,surface,strip,laps,upperWalk,lowerWalk,walkTop} from './club-water.js';
import {canalName,canalWalk,poolBeam} from './club-canal.js';
import {clubCoping} from './club-coping.js';
import {clubWalk,opening,compactEntrance} from './club-walk.js';
import {clubFlume} from './club-flume.js';
import {clubSplash} from './club-splash.js';

const tau=2*Math.PI,V=(...p)=>new Vector3(...p);
const cream='#f6f2dd',green='#526c42';
function shade(env){
  const {cyl,buf,lin}=env,x=737.7,z=-792.5;
  const plinth=laps(x,z,7.58,env.compact?24:64);
  surface(env,'plain',plinth,33.39,'#7bbfcc');
  strip(env,'plain',plinth,33.2,33.39,cream);
  // Radial seams in a stretched, double-pitched mint canopy, with a
  // separate blue valance and a shorter ring of triangular braces.
  const b=buf('white',x,z);
  const p=(i,r,h)=>[x+r*Math.cos(i*tau/32),h,z+r*Math.sin(i*tau/32)];
  const levels=[[.33,40.62],[2.6,39.63],[5.4,39.1],[7.52,38.85],[7.52,38.52]];
  const brace=(a,d,w,c=cream)=>poolBeam(env,'white',a,d,w,c);
  for(let i=0;i<32;i++){
    const t=(i+.5)*tau/32;
    for(let j=0;j<4;j++){
      const [r,h]=levels[j],[R,H]=levels[j+1],a=Math.atan2(h-H,R-r);
      b.quad(p(i,r,h),p(i+1,r,h),p(i+1,R,H),p(i,R,H),
        [Math.sin(a)*Math.cos(t),Math.cos(a),Math.sin(a)*Math.sin(t)],
        [[0,0],[0,1],[1,1],[1,0]],lin(j===3?'#9ed2df':i%2?'#69c9ac':'#8ddbc4'));
      if(!env.compact&&i%2===0&&j<3)brace(p(i,r,h),p(i,R,H),.058,'#e6efcc');
    }
    if(!env.compact)brace(p(i,7.52,38.51),p(i+1,7.52,38.51),.082);
    if(i%4===0){
      brace(p(i,5.44,33.35),p(i,5.44,39.1),.16);
      for(const k of [i-2,i+2])brace(p(i,5.44,36.23),p(k,7.52,38.63),.095);
      brace(p(i,5.44,36.23),p(i,1.24,40.14),.12,'#e1bb5c');
    }
  }
  cyl('white',x,33.35,z,.32,7.31,'#efd17b',env.compact?8:24);
  cyl('white',x,40.6,z,.39,.22,cream,env.compact?8:24);
  if(env.compact)return;
  // Suspended rippled lengths of fabric under the outer membrane.
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    brace(p(i*2,.24,37.76),p(i*2,4.28,34.70),.095,'#edaf4f');
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){
      const pos=(k,t)=>p(i*2+k,.4+3.88*t,37.86-4.87*t+1.73*t*t-.32*k*(2-k)*t);
      b.quad(pos(k,j/3),pos(k+1,j/3),pos(k+1,(j+1)/3),pos(k,(j+1)/3),
        [Math.cos(a)*.59,.81,Math.sin(a)*.59],[[0,0],[0,1],[1,1],[1,0]],lin(i%2?'#2c9cc6':'#327394'));
    }
  }
}
export function garden(env){
  const {cyl,box}=env,plants=[];
  // Keep the variation local so successive loads and both LODs agree.
  let state=2807;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  function plant(x,z,k,s,y,c){
    plants.push({x,z,k,s,y:y-.03,c,azimuth:random()*tau});
  }
  function bush(x,z,y,s=1){
    const v=random(),c=v<.085?[3.97,.57,1.11]:v<.54?[1.25,1.51,1.08]:[.81,1.23,.84];
    plant(x,z,2,s*(.6+random()*.43),y,c);
  }
  function island(x,z,r,s,y=33.26){
    const h=y+.37,n=env.compact?8:32;
    if(env.compact){
      // A single open skirt and top replace three nested cylinders.
      const edge=laps(x,z,r,n);
      strip(env,'plain',edge,y-.16,h,cream);
      surface(env,'plain',edge,h,green);
    }else{
      cyl('plain',x,y-.16,z,r,.47,'#ebdebe',n);
      cyl('white',x,h-.083,z,r+.032,.083,cream,n);
      cyl('plain',x,h-.01,z,r-.16,.022,green,n);
    }
    const ring=Math.ceil(r*7);
    for(let j=0;j<ring;j++){
      const a=j*tau/ring,d=(r-.32)*(.6+random()*.39);
      bush(x+Math.cos(a)*d,z+Math.sin(a)*d,h,Math.min(r,1.55));
    }
    if(s)plant(x,z,1,s,h,[1.12,1.26,1]);
  }
  // Low planting under the first helix. Leave room for the radial arms.
  island(708.3,-792.6,2.35,0,33.17);
  island(719.5,-800.4,1.32,0,33.17);
  for(const [x,z,r,s] of [[700.3,-791.98,1.76,.63],[700.35,-819.45,1.53,.61],
    [731.48,-818.58,1.32,.57]])island(x,z,r,s,33.17);
  for(const [x,z,r,s] of [[693,-816.21,1.2,.74],[727.9,-792.5,1.15,.56],[742.1,-801,1.53,.62],
    [723.23,-824.11,1.75,.75],[717.8,-823.8,1.22,.61],[696,-786.62,1.43,.57],
    [691.32,-796,1.56,.53],[689.3,-825.63,1.59,.69],[728.83,-787.7,1.28,.44]])
    island(x,z,r,s);
  // Narrow planted margins leave a clear circulation strip at pool level.
  function bed(x,z,X,Z,y,count,w=1.6){
    const L=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x);
    const block=(h,W,H,c)=>box('plain',(x+X)/2,h,(z+Z)/2,L,H,W,c,yaw);
    if(env.compact){
      const dx=Math.sin(yaw)*w/2,dz=Math.cos(yaw)*w/2;
      const rim=[[x-dx,z-dz],[X-dx,Z-dz],[X+dx,Z+dz],[x+dx,z+dz]];
      strip(env,'plain',rim,y-.045,y+.38,'#efe7d3');
      surface(env,'plain',rim,y+.38,green);
    }else{
      block(y-.045,w,.405,'#efe7d3');block(y+.355,w-.19,.033,green);
    }
    for(let j=0;j<count;j++){
      const t=(j+.33+random()*.36)/count;
      plant(x+(X-x)*t,z+(Z-z)*t,1,.41+random()*.45,y+.38,[1.18,1.36,1.1]);
    }
    for(let j=0;j<L*1.82;j++){
      const t=(j+.5)/Math.ceil(L*1.82),u=(random()-.5)*(w-.43);
      bush(x+(X-x)*t+Math.sin(yaw)*u,z+(Z-z)*t+Math.cos(yaw)*u,y+.39,1.08);
    }
  }
  bed(695,-829.1,710,-829.1,33.26,4);
  bed(728,-829.44,739.6,-829.44,33.26,3);
  bed(736,-824.36,741,-822.12,33.26,2);
  bed(688,-801.41,688,-786.2,33.26,4);
  bed(697.41,-784.72,705,-784.72,33.26,2);
  bed(716,-784.72,725.2,-784.72,33.26,3);
  bed(746.86,-817.92,747.99,-807.55,33.64,2);
  bed(757.9,-781.12,762.3,-776.9,33.64,0,1.18);
  // The letter line faces the elevated walk across the narrow canal.
  bed(748.46,-802.58,748.83,-783.67,33.64,0,1.41);
  island(748.53,-781.47,1.17,.56,33.64);
  // Keep each planted pocket on the canal, even on phones.
  const margin=plants.length;
  for(const [x,z,s] of [[753.51,-789.73,1.22],[754.04,-789,1.43],[754.74,-788.57,1.12],
    [752.79,-792.56,1.23],[752.8,-793.6,1.49],[752.66,-794.62,1.18],
    [752.48,-795.64,1.42],[752.07,-796.81,1.23]]){
    plant(x,z,2,s*.59,34.29,s>1.4?[3.8,.65,1.05]:[1.4,1.75,1]);
  }
  return plants.filter((t,i)=>{
    if(i>=margin||t.k===1)return true;
    if(t.x>747.5&&t.x<750&&t.z< -783&&t.z> -803)return false; // hidden by signage
    return !env.compact||i%(t.x>740?3:6)===0;
  });
}

// Water from the two parrot beaks. Parameterise the mesh by flight time
// so the fine spray accelerates towards the pool. UV.x holds flight time
// for the jets. Values above two encode a splash phase for the droplets.
// A single uniform drives both, with no per-frame buffer updates.
function jets({mats,buf,lin}){
  if(!mats.clubSpray){
    const m=mats.clubSpray=new MeshStandardMaterial({
      vertexColors:true,transparent:true,depthWrite:false,roughness:.17,side:DoubleSide
    });
    m.onBeforeCompile=s=>{
      s.uniforms.jetTime=waterTime;
      const head='uniform float jetTime; varying vec2 spray;\n';
      s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        spray=uv;
        if(uv.x>1.5){
          float flight=.245+.21*fract(uv.y*6.95);
          float t=fract(jetTime/flight+uv.x);
          vec2 velocity=vec2(cos(uv.y),sin(uv.y))*(.4+.74*fract(uv.x*8.89));
          transformed.xz+=velocity*t*flight;
          transformed.y+=4.905*flight*flight*t*(1.-t);
          spray.y=sin(3.141593*t);
        }else{
          float t=uv.x-jetTime;
          transformed.z+=uv.x*uv.x*(.018*sin(t*35.)+.008*sin(t*58.));
        }`);
      s.fragmentShader=head+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(spray.x>1.5){
          diffuseColor.a=.76*spray.y;
        }else{
          float t=spray.x-jetTime;
          float flow=.5+.3*sin(t*41.+spray.y*3.)+.2*sin(t*68.-spray.y*5.);
          float mist=smoothstep(.16,.78,flow);
          diffuseColor.a=spray.y<1.?(.24+flow*.33):mist*.32;
          diffuseColor.rgb*=.95+flow*.42;
        }`);
    };
    m.customProgramCacheKey=()=>'club-pool-spray';
  }
  const b=buf('clubSpray',706,-805),col=lin('#cff7ff');
  // Each tiny elongated octahedron follows its own parabolic arc.
  // Both endpoints vanish slightly below the surface before recycling.
  const froth=(x,z,n,width)=>{
    for(let i=0;i<n;i++){
      const a=i*2.39996,r=.007+.012*((i*13)%23)/23,spread=width*Math.sqrt((i+.5)/n);
      const X=x+Math.cos(a)*spread,Z=z+Math.sin(a)*spread;
      const start=b.nv,phase=2+(i*37%61)/61,angle=(a+.48*Math.sin(i*9))%tau;
      const add=(u,v,w)=>b.v(X+r*u,33.143+1.27*r*v,Z+r*w,u,v,w,phase,angle,...col);
      add(0,1,0);add(0,-1,0);
      for(let j=0;j<4;j++){
        add(Math.cos(j*tau/4),0,Math.sin(j*tau/4));
        const q=start+2+j,Q=start+2+(j+1)%4;
        b.tri(start,Q,q,start+1,q,Q);
      }
    }
  };
  froth(724.64,-805.24,47,.33);
  froth(704.31,-799.3,24,.18);
  for(const [x,y,z,vx,vz] of [[705.07,36.70,-807.15,-4.19,-.26],[706.97,37.32,-806.35,-4.54,.41]]){
    const vy=1.38,flight=(vy+Math.sqrt(vy*vy+19.62*(y-33.14)))/9.81;
    const hit=(vy+Math.sqrt(vy*vy+19.62*(y-33.17)))/9.81;
    froth(x+vx*hit,z+vz*hit,56,.207);
    for(let k=0;k<3;k++){
      const start=b.nv;
      for(let i=0;i<=26;i++){
        const t=flight*i/26;
        const u=V(vx,vy-9.81*t,vz).normalize(),right=V(-u.z,0,u.x).normalize();
        const up=right.clone().cross(u),r=k?.014:.029+.012*t;
        for(let j=0;j<5;j++){
          const a=j*tau/5,n=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a));
          b.v(x+vx*t+n.x*r,y+vy*t-4.905*t*t+n.y*r,z+vz*t+(k===1?-.14:k===2?.18:0)*t*t+n.z*r,
            n.x,n.y,n.z,t,j/5+k,...col);
          if(i){
            const q=start+(i-1)*5+j,Q=start+(i-1)*5+(j+1)%5;
            b.tri(q,Q,q+5,Q,Q+5,q+5);
          }
        }
      }
    }
  }
}

export function clubPool(env){
  waterCourt(env);
  canalName(env,strip,surface);
  canalWalk(env,{upperWalk,lowerWalk,walkTop,strip,surface,opening});
  if(env.compact){
    compactEntrance(env);
    clubFlume(env);
    shade(env);
    return garden(env);
  }
  clubCoping(env);
  clubFlume(env);
  clubSplash(env);
  jets(env);
  shade(env);
  return [...garden(env),...clubWalk(env)];
}
