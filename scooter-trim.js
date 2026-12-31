// Near trim for the +Z-facing packed scan. See docs/scooter-trim.md.
import * as T from './lib/three.module.min.js';
import {merge} from './models.js';

function registrations(){
  const c=document.createElement('canvas');
  c.width=768;c.height=480;
  const ctx=c.getContext('2d');
  for(let i=0;i<16;i++){
    ctx.save();
    ctx.translate(i%4*192,Math.floor(i/4)*120);
    ctx.fillStyle='#f2f1ea';
    ctx.fillRect(0,0,192,120);
    ctx.strokeStyle=ctx.fillStyle='#182025';
    ctx.lineWidth=2.6;
    ctx.beginPath();
    ctx.roundRect(5,5,182,110,7);
    ctx.stroke();
    ctx.textAlign='center';
    ctx.font='bold 33px "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('广州市',96,40);
    // Invented serials, including a conspicuous I as on the game's cars.
    const digits=String(23754+i*4789);
    const label=digits.slice(0,2)+'I'+digits.slice(2);
    ctx.font='bold 73px monospace';
    for(let n=0;n<label.length;n++)ctx.fillText(label[n],26+28*n,102,25);
    for(const x of [26,166]){
      for(const [r,ink] of [[7,'#4a5052'],[5,'#a4aaa9'],[2,'#363c40']]){
        ctx.beginPath();ctx.arc(x,27,r,0,2*Math.PI);ctx.fillStyle=ink;ctx.fill();
      }
    }
    ctx.restore();
  }
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function scooterTrim(){
  const parts=[],up=new T.Vector3(0,1,0);
  const rubber='#232933',steel='#a7b1ba',shell='#3c454b';
  function rod(a,b,r0,r1,color,sides=8,open=false){
    const axis=b.clone().sub(a);
    const geom=new T.CylinderGeometry(r1,r0,axis.length(),sides,1,open);
    geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()));
    geom.translate(...a.clone().lerp(b,.5).toArray());
    parts.push([geom,null,color]);
  }
  for(const side of [-1,1]){
    const at=(x,y,z)=>new T.Vector3(x*side,y,z);
    const foot=at(.198,1.079,.263),bend=at(.198,1.132,.263),pivot=at(.258,1.19,.26);
    rod(foot,bend,.006,.006,steel,8,true);
    rod(foot,at(.198,1.114,.263),.019,.012,rubber);
    rod(at(.198,1.113,.263),at(.198,1.121,.263),.011,.011,steel,6);
    rod(bend.clone().lerp(pivot,-.05),pivot,.006,.006,steel);
    rod(bend.clone().lerp(pivot,.66),pivot,.009,.014,rubber);
    // The scan includes just one detached mirror. Both housings follow
    // its measured centre and slope, enclosing the ragged scan on +X.
    const axis=at(-.74,-.218,-.637).normalize();
    const center=at(.253,1.237,.244);
    const housing=new T.LatheGeometry([[0,-.037],[.046,-.032],[.072,-.021],[.073,.016],[.07,.026]]
      .map(pair=>new T.Vector2(...pair)),16);
    housing.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis));
    housing.translate(...center.toArray());
    parts.push([housing,null,shell]);
    const rim=new T.RingGeometry(.064,.07,16),glass=new T.CircleGeometry(.064,16);
    for(const disc of [rim,glass]){
      disc.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis));
      disc.translate(...center.clone().addScaledVector(axis,.026).toArray());
    }
    parts.push([rim,null,rubber],[glass]);
  }
  // The mudguard slopes rearward 45 mm over 100 mm of vertical drop.
  const place=(geom,d)=>geom.translate(0,0,d).rotateX(.423).translate(-.027,.548,-.808);
  parts.push([place(new T.BoxGeometry(.208,.134,.034),.006),null,rubber]);
  const face=place(new T.PlaneGeometry(.204,.13).rotateY(Math.PI),-.0115);
  parts.push([face]);
  const g=merge(parts);
  const {position,color,uv}=g.attributes;
  // Only the last two triangles sample the registration. Tint the mirror
  // glass with a soft ground-to-sky gradient at no extra draw cost.
  for(let j=0;j<position.count-face.index.count;j++){
    uv.setXY(j,-1,-1);
    if(color.getX(j)===1){
      const t=T.MathUtils.smoothstep(position.getY(j),1.18,1.28);
      color.setXYZ(j,.16+.44*t,.21+.5*t,.24+.56*t);
    }
  }
  const m=new T.MeshStandardMaterial({map:registrations(),vertexColors:true,roughness:.38,metalness:.18});
  // Parked instances compact their visible list. Pick by position there
  // and by stable scooter ID for moving bikes. Ignore body paint on trim.
  m.customProgramCacheKey=()=>'scooter-trim';
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader
      .replace('#include <common>',`
        #include <common>
        #ifndef USE_INSTANCING_COLOR
          attribute float scooterID;
        #endif
      `)
      .replace('#include <color_vertex>','vColor=color;')
      .replace('#include <uv_vertex>',`
        #include <uv_vertex>
        float tile=0.;
        #ifdef USE_INSTANCING_COLOR
          tile=mod(dot(floor(instanceMatrix[3].xz*4.),vec2(3.,7.)),16.);
        #elif defined(USE_INSTANCING)
          tile=mod(scooterID,16.);
        #endif
        if(uv.x>=0.)vMapUv=(mix(vec2(.01),vec2(.99),uv)+vec2(mod(tile,4.),3.-floor(tile/4.)))*.25;
      `);
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
      'if(vMapUv.x>=0.){\n#include <map_fragment>\n}');
  };
  return {g,m};
}
