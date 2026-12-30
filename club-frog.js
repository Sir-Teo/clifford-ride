// Sculpture on the lawn above the escalators. The 2023 Huacheng view
// shows one hind leg tucked forward, one stretching back and a low hand.
// Distances are estimated from the span of the adjoining canopy.
import {Vector3,CatmullRomCurve3,MeshPhysicalMaterial,DoubleSide} from './lib/three.module.min.js';

const tau=2*Math.PI;
const up=new Vector3(0,1,0),east=new Vector3(1,0,0);
const mix=(a,b,t)=>a.map((k,i)=>(1-t)*k+t*b[i]);
// Profile space, in metres back from the nose, above the turf, and east
// of the axis through the body. The long direction of the leap is south.
const point=(s,h,l)=>new Vector3(l,h,-s);

export function clubFrog({buf,lin,mats,compact}){
  if(mats&&!compact)mats.clubFrog??=new MeshPhysicalMaterial({
    vertexColors:true,metalness:.09,roughness:.31,clearcoat:.86,clearcoatRoughness:.14,
    envMapIntensity:1.06,side:DoubleSide
  });
  const mesh=buf(mats&&!compact?'clubFrog':'metal',764,-830);
  const emerald=lin('#078751'),leaf=lin('#149756'),jade=lin('#10a96b'),lime=lin('#9eba4f');
  const belly=lin('#d5d782'),gold=lin('#ffac36'),tangerine=lin('#f3722e'),tips=lin('#ffc156');
  const black=lin('#121e21'),eye=lin('#574818');
  function vertex(p,n,c){
    return mesh.v(764+p.x,42.80+p.y,-826+p.z,n.x,n.y,n.z,0,0,...c);
  }

  // Join indexed, individually shaped sections. Estimate the normal
  // along the skin as well as around it so a tapered shin catches a
  // continuous highlight. The ends close on single vertices.
  function skin(sections,n,begin,end){
    const start=mesh.nv;
    const last=sections.length-1;
    for(let i=0;i<=last;i++)for(let j=0;j<n;j++){
      const row=sections[i],{p,c}=row[j];
      const before=i?sections[i-1][j].p:begin,after=i<last?sections[i+1][j].p:end;
      const around=row[(j+1)%n].p.clone().sub(row[(j+n-1)%n].p);
      const along=after.clone().sub(before);
      vertex(p,along.cross(around).normalize(),c);
      if(i){
        const a=start+i*n+j,b=start+i*n+(j+1)%n;
        mesh.tri(a-n,a,b,b,b-n,a-n);
      }
    }
    for(const first of [true,false]){
      const row=sections[first?0:last],centre=first?begin:end;
      const normal=centre.clone().sub(row[0].p.clone().lerp(row[n/2].p,.5)).normalize();
      const id=vertex(centre,normal,row[0].c),k=start+(first?0:last*n);
      for(let i=0;i<n;i++){
        const a=k+i,b=k+(i+1)%n;
        if(first)mesh.tri(id,a,b);
        else mesh.tri(id,b,a);
      }
    }
  }

  function oval(centre,width,height,depth,colour,n=10,rings=6){
    const sections=[];
    for(let i=1;i<rings;i++){
      const v=i*Math.PI/rings,t=Math.sin(v);
      sections.push(Array.from({length:n},(_,j)=>{
        const a=j*tau/n;
        const p=centre.clone().add(new Vector3(width*t*Math.cos(a),height*t*Math.sin(a),depth*Math.cos(v)));
        return {p,c:colour};
      }));
    }
    skin(sections,n,centre.clone().add(new Vector3(0,0,depth)),centre.clone().add(new Vector3(0,0,-depth)));
  }

  // The cross sections run uninterrupted from the snout to the pelvis.
  // The lower jaw is paler, grading into green below the ribcage.
  const body=[
    [.01,4.19,.181,.119],[.08,4.20,.34,.228],[.21,4.23,.528,.312],
    [.42,4.24,.661,.429],[.62,4.208,.694,.464],[.84,4.142,.637,.44],
    [1.06,4.055,.594,.437],[1.28,3.945,.572,.481],[1.57,3.846,.607,.544],
    [1.91,3.718,.671,.58],[2.24,3.61,.725,.581],[2.52,3.488,.731,.551],
    [2.74,3.353,.654,.504],[2.98,3.202,.569,.433],[3.27,3.045,.48,.364],
    [3.49,2.923,.358,.292],[3.64,2.837,.223,.199],[3.725,2.805,.11,.091]
  ];
  const sides=compact?8:24;
  const profile=compact?[1,4,7,10,12,15].map(i=>body[i]):body;
  const sections=profile.map(([s,h,w,r])=>Array.from({length:sides},(_,j)=>{
    const u=j*tau/sides,v=Math.sin(u),p=point(s,h+r*v,w*Math.cos(u));
    const underside=Math.min(1,Math.max(0,-v*3.5-1.75))*Math.max(0,1-s/3.7);
    const c=mix(mix(emerald,jade,.73+.24*v),belly,underside);
    return {p,c};
  }));
  skin(sections,sides,point(-.03,4.19,0),point(3.755,2.8,0));

  // Parallel transport of the section axes around bent joints prevents
  // a half-turn in the normal field at the elbow and heel.
  function limb(path,n=10,steps=3){
    if(compact){
      n=4;steps=1;
      // Keep the knees and elbows. Drop intermediate samples on straight runs.
      const omit={6:[3],8:[1,5],10:[2,4,7],12:[1,3,6,10]}[path.length];
      if(omit)path=path.filter((_,i)=>!omit.includes(i));
    }
    const centres=path.map(([s,h,l])=>point(s,h,l));
    const line=new CatmullRomCurve3(centres);
    const count=(path.length-1)*steps;
    const sections=[];
    let axis;
    for(let i=0;i<=count;i++){
      const t=i/count,o=line.getPoint(t),dir=line.getTangent(t);
      if(!axis)axis=Math.abs(dir.y)>.85?east.clone():up.clone();
      axis.addScaledVector(dir,-dir.dot(axis)).normalize();
      const side=axis.clone().cross(dir);
      const k=Math.min(path.length-2,Math.floor(i/steps)),a=i/steps-k;
      const r=path[k][3]*(1-a)+path[k+1][3]*a;
      const c=mix(path[k][4],path[k+1][4],a);
      sections.push(Array.from({length:n},(_,j)=>{
        const p=o.clone().addScaledVector(axis,r*Math.cos(j*tau/n)).addScaledVector(side,r*Math.sin(j*tau/n));
        return {p,c};
      }));
    }
    const pole=(t,r)=>line.getPoint(t).addScaledVector(line.getTangent(t),r);
    skin(sections,n,pole(0,-path[0][3]*.48),pole(1,path.at(-1)[3]*.48));
  }

  for(const d of [-1,1]){
    if(compact){
      oval(point(.392,4.438,.48*d),.26,.292,.34,leaf,6,4);
      oval(point(.269,4.48,.706*d),.115,.163,.198,black,6,3);
      continue;
    }
    // Raised eye ridges, bronze iris, dark horizontal pupil and glint.
    oval(point(.392,4.438,.48*d),.245,.282,.327,leaf,12,8);
    oval(point(.307,4.478,.632*d),.143,.196,.235,eye,12,8);
    oval(point(.269,4.48,.706*d),.096,.153,.186,black,12,8);
    oval(point(.192,4.558,.778*d),.026,.029,.032,lin('#fff6d5'),6,4);
    oval(point(.101,4.405,.167*d),.038,.028,.041,emerald,6,4);
    limb([[-.018,4.148,0,.013,emerald],[.086,4.122,.312*d,.017,emerald],
      [.227,4.101,.497*d,.019,emerald],[.485,4.076,.622*d,.009,leaf]],6,2);
  }

  // The folded thigh on the near side points towards the head. Separate
  // thigh and shin blend at the knee instead of bending a single tube
  // back on itself.
  limb([[3.39,2.93,.23,.218,leaf],[3.112,2.936,.53,.315,jade],
    [2.66,2.985,.733,.368,jade],[2.22,3.028,.854,.337,leaf],
    [1.812,3.066,.891,.292,jade],[1.583,3.083,.928,.196,jade]],12);
  limb([[1.581,3.068,.922,.198,jade],[1.842,2.925,1.13,.268,leaf],
    [2.322,2.672,1.258,.266,leaf],[2.94,2.409,1.332,.225,emerald],
    [3.523,2.25,1.358,.147,emerald],[3.952,2.169,1.382,.168,jade],
    [4.164,1.902,1.427,.162,leaf],[4.364,1.401,1.438,.146,lime],
    [4.571,.964,1.444,.208,gold],[4.665,.821,1.45,.204,tangerine]],12);
  // The far leg extends behind the pelvis and turns down onto the turf.
  limb([[3.144,2.99,-.29,.287,leaf],[3.674,2.777,-.493,.325,emerald],
    [4.181,2.512,-.713,.306,jade],[4.724,2.236,-.869,.233,jade],
    [5.267,1.973,-.958,.186,leaf],[5.878,1.853,-1.021,.237,leaf],
    [6.618,1.642,-1.125,.181,emerald],[7.353,1.422,-1.211,.136,emerald],
    [7.943,1.241,-1.254,.19,emerald],[7.984,.927,-1.252,.138,emerald],
    [7.867,.487,-1.242,.142,lime],[7.716,.242,-1.232,.149,gold]],12);
  limb([[.79,3.981,.283,.174,emerald],[1.095,3.677,.533,.212,leaf],
    [1.426,3.177,.769,.206,emerald],[1.798,2.611,.927,.178,emerald],
    [1.865,2.051,1.049,.183,jade],[1.942,1.389,1.141,.146,leaf],
    [2.024,.961,1.176,.132,lime],[2.209,.77,1.238,.133,tangerine]]);
  limb([[1.109,3.858,-.321,.153,emerald],[1.341,3.43,-.735,.215,leaf],
    [.934,3.456,-1.157,.193,jade],[.392,3.619,-1.391,.145,lime],
    [-.121,3.717,-1.442,.143,gold],[-.543,3.75,-1.535,.132,tangerine]]);

  // Four fingers, five toes. Between the tapered rays the membrane
  // scallops back towards the wrist and bows in its own local plane.
  function web(base,ends,r){
    const origin=point(...base),rays=ends.map(p=>point(...p));
    if(compact){
      // A splayed fan retains the toe positions and contacts on the turf.
      for(const p of rays)p.y=Math.max(.01,p.y-r);
      const normal=rays[0].clone().sub(origin).cross(rays.at(-1).clone().sub(origin)).normalize();
      const root=vertex(origin,normal,tangerine);
      let previous=vertex(rays[0],normal,tips);
      for(let i=1;i<rays.length;i++){
        const notch=rays[i-1].clone().lerp(rays[i],.5).lerp(origin,.36);
        const mid=vertex(notch,normal,gold),tip=vertex(rays[i],normal,tips);
        mesh.tri(root,previous,mid,root,mid,tip);
        previous=tip;
      }
      return;
    }
    const ray=(i,t)=>origin.clone().lerp(rays[i],t);
    for(const [i,p] of rays.entries()){
      const mid=ray(i,.53);
      limb([[...base,r*.93,tangerine],[-mid.z,mid.y,mid.x,r*.65,tangerine],
        [...ends[i],r*.494,gold]],6,2);
      oval(p,r*.92,r*.681,r*.92,tips,8,6);
      if(!i)continue;
      const span=rays[i-1].clone().sub(origin).cross(p.clone().sub(origin)).normalize();
      const n=5;
      for(let j=0;j<=3;j++)for(let k=0;k<n;k++){
        const u=k/(n-1),f=4*u*(1-u);
        const t=.055+j/3*(.87-.199*f);
        const q=ray(i-1,t).lerp(ray(i,t),u).addScaledVector(span,r*f*t*.46);
        const id=vertex(q,span,mix(tangerine,gold,.19+.46*f*t));
        if(j&&k)mesh.tri(id-n-1,id,id-n,id-n-1,id-1,id);
      }
    }
  }
  web([4.665,.821,1.45],[[4.551,.195,1.08],[4.981,.058,1.46],[5.622,.058,1.846],
    [6.253,.383,1.897],[5.947,.863,1.679]],.086);
  web([7.716,.242,-1.232],[[7.59,.055,-.684],[7.015,.055,-.813],[6.636,.055,-1.27],
    [6.918,.055,-1.753],[7.538,.055,-1.917]],.082);
  web([2.209,.77,1.238],[[2.535,.157,1.096],[2.78,.113,1.36],[3.009,.299,1.516],
    [2.821,.616,1.562]],.061);
  web([-.543,3.75,-1.535],[[-.968,3.361,-1.635],[-1.314,3.562,-1.464],
    [-1.376,3.918,-1.33],[-1.082,4.185,-1.282]],.064);
}
