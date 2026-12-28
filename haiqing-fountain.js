// 水景环岛. The elevated camera sees a shallow bowl inside the main
// pool, with four pale projections on its rim. Heights relative to the
// lower water. The number and relief of the fish are estimates.
import * as T from './lib/three.module.min.js';

const tau=Math.PI*2,X=-706,Z=148.3;
const P=(r,t)=>[X+r*Math.cos(t),Z+r*Math.sin(t)];
const gold='#d2a03d',shine='#f3cd76',ochre='#946326';
const profile=(a,n=48)=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),n);

// Darker foliage in the southwest and northeast quadrants. Preserve the
// thirty-eight shrub slots but recess their roots into the planting.
function parterre({buf,box},y,plants){
  const b=buf('hedge',X,Z);
  const yellow=[1.04,.91,.48],green=[.39,.56,.31],wine=[.73,.092,.69];
  const n=96,t=tau/n;
  const pos=(r,h,u)=>[X+r*Math.cos(u),y+h+.013*Math.cos(23*u+4*r),Z+r*Math.sin(u)];
  function strip(r,h,R,H,tint){
    const w=Math.hypot(R-r,H-h);
    for(let i=0;i<n;i++){
      const a=t*i,c=a+t,v=a+t*.5;
      const q=[pos(r,h,a),pos(r,h,c),pos(R,H,c),pos(R,H,a)];
      const normal=[Math.cos(v)*(h-H)/w,(R-r)/w,Math.sin(v)*(h-H)/w];
      const tex=q.map(([x,,z],j)=>Math.abs(R-r)>.08?[x*.83,z*.83]:
        [(i+(j===1||j===2))*t*r*.82,j>1?w*.82:0]);
      b.quad(...q,normal,tex,typeof tint==='function'?tint(i):tint);
    }
  }
  const border=(r,R,h)=>{
    strip(r,-.445,r,h-.056,yellow);
    strip(r,h-.056,r+.054,h,yellow);
    strip(r+.054,h,R-.055,h,yellow);
    strip(R-.055,h,R,h-.064,yellow);
    strip(R,h-.064,R,-.445,yellow);
  };
  border(4.12,4.5,.013);border(5.78,6.19,-.026);
  const colour=i=>Math.floor(i/24)%2?wine:green;
  strip(4.49,-.115,5.79,-.115,colour);
  for(let i=0;i<38;i++){
    const a=2.45+i*(tau-.44)/37,r=5.12+.126*Math.cos(4.7*i),[x,z]=P(r,a);
    const crimson=colour(Math.floor(a/t))===wine;
    plants.push({x,z,y:y-.375,k:2,s:.397+.037*Math.cos(i*7),
      c:crimson?[2.38,.14,1.34]:[.92,1.36,.67]});
  }
  for(let i=0;i<4;i++){
    const a=i*tau/4,[x,z]=P(5.14,a);
    box('hedge',x,y-.398,z,1.32,.344,.26,'#f7f7aa',-a);
  }
  // Flush rectangular green cover in the dark southwest bed.
  const angle=2.23,[x,z]=P(5.23,angle);
  box('metal',x,y-.436,z,.68,.354,1.19,'#576c59',-angle);
  box('metal',x,y-.082,z,.627,.016,1.134,'#7c9986',-angle);
}

function fish({mesh,bead},y){
  // Three curved spines wrap the stem of the upper saucer. Taper each
  // towards the tail, then broaden the head above the water.
  const curve=new T.CatmullRomCurve3([
    [.27,1.29,-.18],[.255,1.11,-.122],[.243,.836,-.082],[.386,.639,-.041],
    [.574,.608,0],[.713,.688,0],[.811,.83,0]
  ].map(p=>new T.Vector3(...p)));
  const skin=new T.TubeGeometry(curve,18,1,12,false),p=skin.attributes.position;
  const radii=[.055,.08,.09,.096,.105,.111,.134,.139,.141,.144,.145,
    .15,.155,.162,.17,.165,.137,.098,.047];
  for(let i=0;i<radii.length;i++){
    const q=curve.getPointAt(i/18);
    for(let j=i*13;j<i*13+13;j++){
      const v=new T.Vector3().fromBufferAttribute(p,j).sub(q).multiplyScalar(radii[i]);
      v.z*=.82;
      p.setXYZ(j,q.x+v.x,q.y+v.y,q.z+v.z);
    }
  }
  skin.computeVertexNormals();
  const lip=new T.TorusGeometry(.059,.021,6,16).rotateY(Math.PI/2).rotateZ(.9);
  const fin=new T.SphereGeometry(1,9,6);
  const gill=new T.TorusGeometry(.156,.015,6,18).rotateY(Math.PI/2);
  for(let i=0;i<3;i++){
    const a=i*tau/3+.19,c=Math.cos(a),s=Math.sin(a);
    const at=(r,h,d)=>[X+c*r+s*d,y+h,Z-s*r+c*d];
    mesh('haiqingBronze',skin,X,y,Z,gold,[1,1,1],a);
    mesh('haiqingBronze',lip,...at(.809,.832,0),shine,[1,1,1],a);
    mesh('metal',gill,...at(.587,.615,0),ochre,[1,1,.81],a);
    for(const side of [-1,1]){
      mesh('haiqingBronze',fin,...at(.468,.676,side*.149),gold,[.143,.043,.064],a+side*.44);
      mesh('haiqingBronze',fin,...at(.317,1.249,-.153+side*.094),shine,[.144,.051,.084],a-side*.64);
      bead(...at(.717,.747,side*.104),shine,.044,.046,.029,a);
      bead(...at(.722,.751,side*.127),'#48321b',.023,.023,.012,a);
    }
  }
}

export function haiqingFountain(k,water,plants){
  const {mesh,area,bead,mats,night}=k;
  // A soft reflection from the illuminated jets. Both graphics modes
  // use the same untextured casting, with no extra environment map.
  mats.haiqingBronze=new T.MeshStandardMaterial({vertexColors:true,metalness:.58,
    roughness:.3,emissive:0xffb750,emissiveIntensity:0});
  night.push([mats.haiqingBronze,.115]);
  function turn(m,c,points,n){
    mesh(m,profile(points,n),X,water,Z,c);
  }
  parterre(k,water,plants);
  // The old outer pool and all its contact edges stay in place.
  turn('plain','#e0ceaa',[[4.09,-.06],[4.09,.141],[4.064,.162],[3.777,.162],[3.751,.146],[3.751,-.04]]);
  turn('plain','#ad9072',[[2.38,-.09],[2.49,.035],[2.58,.224],[2.66,.262],[2.66,.343]]);
  turn('plain','#e9d8b8',[[2.66,.315],[2.711,.332],[2.726,.4],[2.68,.43],[2.48,.43],[2.45,.405],[2.45,.26]]);
  area('haiqingWater',Array.from({length:48},(_,i)=>P(2.465,tau*i/48)),water+.339,'#579b9d');
  for(let i=0;i<4;i++){
    const a=(i+.5)*tau/4,[x,z]=P(2.552,a);
    bead(x,water+.417,z,'#e1dbce',.239,.107,.184,-a);
    for(const s of [-1,1]){
      const [u,v]=P(2.566,a+s*.058);
      bead(u,water+.394,v,'#ece0cd',.147,.076,.088,-a);
    }
  }
  turn('plain','#baaa8c',[[.75,.29],[.75,.365],[.681,.421],[.67,.488],[.503,.496]]);
  turn('metal',ochre,[[.58,.435],[.58,.497],[.516,.525],[.292,.535],[.175,.696],[.17,1.22]],24);
  fish(k,water);
  turn('haiqingBronze',gold,[[.18,1.021],[.264,1.167],[.42,1.255],[.528,1.31],[.574,1.395],[.535,1.406],[.446,1.322],[.025,1.248]],32);
  turn('haiqingBronze',shine,[[.555,1.363],[.598,1.386],[.598,1.415],[.52,1.415],[.515,1.375]],32);
  area('haiqingWater',Array.from({length:32},(_,i)=>P(.515,tau*i/32)),water+1.388,'#517977');
}
