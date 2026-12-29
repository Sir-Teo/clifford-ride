import * as THREE from './lib/three.module.min.js';

// Model a wheel outside-face first, then reflect it across the vehicle.
// Local coordinates are axial distance, height and longitudinal offset.
export function glcWheels(add){
  const batches=new Map(),tau=2*Math.PI,N=52;
  const ring=(a,r,t)=>[a,r*Math.cos(t),r*Math.sin(t)];
  const norm=([x,y,z])=>{const d=Math.hypot(x,y,z);return [x/d,y/d,z/d]};
  const minus=(a,b)=>a.map((v,i)=>v-b[i]);
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  let side,axle;
  function triangle(key,A,B,C,na,nb,nc){
    if(!na)na=nb=nc=norm(cross(minus(B,A),minus(C,A)));
    if(!batches.has(key))batches.set(key,{p:[],n:[]});
    const {p,n}=batches.get(key);
    function vertex([a,y,z],[u,v,w]){
      p.push(side*(.814+a),.372+y,axle+z);
      n.push(side*u,v,w);
    }
    vertex(A,na);
    if(side>0){vertex(B,nb);vertex(C,nc)}
    else{vertex(C,nc);vertex(B,nb)}
  }
  function face(key,A,B,C,D){
    triangle(key,A,B,C);
    triangle(key,A,C,D);
  }
  // Open lathe profile. Normal follows each bevel around the wheel, with
  // optional blending between profile steps for the moulded rubber.
  function revolve(key,path,count=N,blend=false,cy=0,cz=0){
    const normals=path.slice(1).map(([a,r],i)=>norm([path[i][1]-r,a-path[i][0],0]));
    const smooth=normals.map((n,i)=>i?norm(n.map((v,j)=>v+normals[i-1][j])):n);
    const at=([a,r],t)=>[a,cy+r*Math.cos(t),cz+r*Math.sin(t)];
    for(let j=0;j<count;j++){
      const t=tau*j/count,T=tau*(j+1)/count;
      for(let i=0;i<normals.length;i++){
        const A=at(path[i],t),B=at(path[i],T),C=at(path[i+1],T),D=at(path[i+1],t);
        const low=blend?smooth[i]:normals[i],high=blend?smooth[i+1]||normals[i]:normals[i];
        const a=ring(low[0],low[1],t),b=ring(low[0],low[1],T);
        const c=ring(high[0],high[1],T),d=ring(high[0],high[1],t);
        if(path[i][1])triangle(key,A,B,C,a,b,c);
        if(path[i+1][1])triangle(key,A,C,D,a,c,d);
      }
    }
  }
  // Solid loft, vertices in counterclockwise order as seen from
  // the outboard side. Vary the face depth to dish the spokes.
  function solid(key,edge,pts,depth){
    const rear=pts.map(([a,y,z])=>[a-depth,y,z]);
    for(let i=0;i<pts.length/2-1;i++){
      const j=pts.length-1-i;
      face(key,pts[i],pts[i+1],pts[j-1],pts[j]);
      face(edge,rear[j],rear[j-1],rear[i+1],rear[i]);
    }
    pts.forEach((p,i)=>{
      const j=(i+1)%pts.length;
      face(edge,p,rear[i],rear[j],pts[j]);
    });
  }
  function tire(){
    // 250 mm section width with rounded shoulders and a rim protector.
    revolve('rubber',[[-.099,.238],[-.119,.271],[-.125,.319],[-.119,.349],[-.101,.366]],N,true);
    revolve('rubber',[[.101,.366],[.115,.355],[.123,.336],[.125,.305],[.122,.284],
      [.117,.272],[.119,.266],[.117,.258],[.104,.244]],N,true);
    // Three recessed circumferential grooves cut between the contact ribs.
    const crown=[[-.056,.372]];
    for(const a of [-.04,0,.04])
      crown.push([a-.004,.372],[a-.003,.364],[a+.003,.364],[a+.004,.372]);
    crown.push([.056,.372]);
    revolve('rubber',crown);
    // Independent, swept cuts in the two shoulder bands. Interpolate the
    // lip along the exact chords of the adjoining rings to keep seams shut.
    for(let i=0;i<N;i++)for(const shoulder of [-1,1]){
      const t=tau*i/N,T=tau*(i+1)/N;
      const rows=[];
      for(const [a,r,offset] of [[.056,.372,0],[.101,.366,.38]]){
        const A=ring(shoulder*a,r,t),B=ring(shoulder*a,r,T);
        rows.push([[0,0],[.18+offset,0],[.21+offset,.006],[.32+offset,.006],
          [.35+offset,0],[1,0]].map(([s,groove])=>A.map((v,j)=>
            (v+(B[j]-v)*s)*(j?1-groove/r:1))));
      }
      const [L,R]=shoulder>0?rows:rows.reverse();
      for(let j=0;j<5;j++)face('rubber',L[j],L[j+1],R[j+1],R[j]);
      face('rubber',L[4],L[3],L[2],L[1]);
      face('rubber',R[1],R[2],R[3],R[4]);
    }
  }
  function alloy(){
    // Stepped machined lip, shadowed recess and the inner barrel behind it.
    revolve('alloy',[[.103,.261],[.114,.259],[.117,.254],[.117,.245],[.11,.239]]);
    revolve('chrome',[[.117,.254],[.118,.253],[.118,.249],[.117,.248]]);
    revolve('dark',[[.11,.239],[.091,.228],[-.106,.228],[-.106,.246],[-.099,.251]]);
    // Ten paired spokes flare out from the lug circle. A polished facet
    // faces the street and the gunmetal sides form a deep split at the rim.
    for(let i=0;i<10;i++)for(const s of [-1,1]){
      const t=i*tau/10;
      const spoke=(x,y,z)=>[x,y*Math.cos(t)-z*Math.sin(t),y*Math.sin(t)+z*Math.cos(t)];
      const profile=[[.083,.055,.001],[.104,.132,.008],[.11,.242,.032],
        [.109,.242,.051],[.105,.132,.024],[.084,.055,.016]];
      const points=profile.map(([x,y,z])=>spoke(x,y,z*s));
      solid('alloy','dark',s>0?points:points.reverse(),.024);
    }
    revolve('alloy',[[.051,.061],[.071,.072],[.086,.061],[.09,.041],[.093,.032]],40);
    for(let i=0;i<5;i++){
      const t=tau*(i+.25)/5,y=.049*Math.cos(t),z=.049*Math.sin(t);
      revolve('black',[[.086,.011],[.091,.01],[.091,0]],10,false,y,z);
      revolve('chrome',[[.091,.0072],[.097,.0072],[.098,.006],[.098,0]],6,false,y,z);
    }
    revolve('chrome',[[.091,.035],[.096,.033],[.096,.03],[.094,.029]],32);
    revolve('black',[[.094,.029],[.094,0]],32);
    // Small three-point star, two pitched facets per arm.
    for(let i=0;i<3;i++){
      const t=tau*i/3;
      const tip=ring(.096,.031,t),center=[.1,0,0];
      triangle('chrome',center,ring(.095,.005,t-tau/6),tip);
      triangle('chrome',center,tip,ring(.095,.005,t+tau/6));
    }
  }
  function brakes(){
    const front=axle>0,r=front?.179:.16;
    revolve('brake',[[.009,r],[.034,r],[.034,.081],[.043,.074],[.043,0]],40);
    revolve('dark',[[.04,.072],[.057,.072],[.057,0]],24);
    // Twin staggered tracks of small drilled recesses on the front rotors.
    if(front)for(let i=0;i<24;i++)for(const j of [0,1]){
      const a=tau*(i+j*.37)/24,rho=.14+.022*j;
      revolve('dark',[[.0343,.0031],[.0343,0]],7,false,rho*Math.cos(a),rho*Math.sin(a));
    }
    // Caliper bridges the outer edge of the rotor, clear of the spoke backs.
    const t=front?-1.48:1.53;
    const housing=[[.76,-.49],[1.02,-.33],[1.1,-.17],[1.1,.17],[1.02,.33],[.76,.49]]
      .map(([d,a])=>ring(.052,d*r,t+a));
    solid('caliper','clampTrim',housing,.059);
    for(let i=0;i<2;i++){
      const a=t+(i?1:-1)*.147;
      revolve('clampTrim',[[.052,.013],[.056,.011],[.056,0]],8,false,r*.88*Math.cos(a),r*.88*Math.sin(a));
    }
  }
  for(side of [-1,1])for(axle of [-1.4365,1.4365]){
    tire();
    brakes();
    alloy();
  }
  for(const [key,{p,n}] of batches){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
    if(key==='clampTrim')add(geometry,'dark',2);
    else add(geometry,key,key==='caliper'?2:1);
  }
}
