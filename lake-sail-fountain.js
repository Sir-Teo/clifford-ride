// Scalloped lower bowl, smaller upper bowl, brown stepped plinth and shallow circular basin.
// Keep the crossing open on the west and south. See lake-sail-fountain.md.
const x=388.65,z=837.2;
export function sailFountain({ground,buf,solid,mats}){
  const y=ground(x,z),B=buf(mats.lakeStone?'lakeStone':'plain',x,z);
  const stone=[.62,.469,.237],lip=[.88,.78,.546],shade=[.391,.253,.12];
  // Share vertices around each course, keeping sharp profile breaks.
  // The changing height of a scallop tilts its normal along the rim.
  function turn(n,rows,cap){
    const angles=Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;
      return [Math.cos(a),Math.sin(a),Math.cos(i*Math.PI/3),-n/6*Math.sin(i*Math.PI/3)];
    });
    for(let j=1;j<rows.length;j++){
      const [r,h,,w=0]=rows[j-1],[R,H,col,W=0]=rows[j],k=B.nv;
      for(const [c,s,f,g] of angles){
        const radial=H-h+(W-w)*f,up=r-R;
        for(let i=j-1;i<=j;i++){
          const [radius,height,,wave=0]=rows[i];
          const tangent=-up*wave*g/radius,L=Math.hypot(radial,up,tangent);
          const u=radius*c,v=radius*s,b=height+wave*f;
          B.v(x+u,y+b,z+v,(radial*c-tangent*s)/L,up/L,(radial*s+tangent*c)/L,u+b,v-b,...col);
        }
      }
      for(let i=0;i<n;i++){
        const a=k+i*2,b=k+(i+1)%n*2;
        B.tri(a,a+1,b+1,a,b+1,b);
      }
    }
    if(cap){
      const [r,h]=rows.at(-1),k=B.nv;
      for(const [c,s] of angles)B.v(x+r*c,y+h,z+r*s,0,1,0,r*c,r*s,...cap);
      for(let i=2;i<n;i++)B.tri(k,k+i,k+i-1);
    }
  }
  const terra=[.22,.106,.066],rim=[.433,.338,.256];
  turn(28,[[2.54,-.16],[2.54,.28,terra],[2.6,.31,rim],[2.6,.373,terra],
    [2.4,.373,rim],[2.4,.236,terra],[.88,.236,[.058,.129,.117]]]);
  // The pale edges catch the light on both steps. Run the outward bevel
  // into each horizontal ledge without stacking coplanar box contacts.
  const steps=[[1.115,.15],[1.115,.565,terra],[1.155,.631,[.49,.274,.14]],
    [1.025,.631,rim],[1.025,.86,[.169,.068,.042]],[1.06,.905,[.58,.356,.214]]];
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const p=(r,h,s)=>[x+r*(u-s*v),y+h,z+r*(v+s*u)];
    for(let j=1;j<steps.length;j++){
      const [r,h]=steps[j-1],[R,H,col]=steps[j],d=Math.hypot(H-h,r-R);
      B.quad(p(r,h,-1),p(R,H,-1),p(R,H,1),p(r,h,1),
        [u*(H-h)/d,(r-R)/d,v*(H-h)/d],uv,col);
    }
  }
  const [w,h]=steps.at(-1);
  B.quad([x-w,y+h,z-w],[x-w,y+h,z+w],[x+w,y+h,z+w],[x+w,y+h,z-w],[0,1,0],uv,rim);
  // Wide foot, raised belt and narrow neck below the lobed lower bowl.
  turn(12,[[.4,.895],[.4,.97,stone],[.348,1.012,lip],[.302,1.136,stone],
    [.352,1.15,shade],[.352,1.188,lip],[.26,1.23,stone],[.222,1.371,shade],
    [.305,1.461,stone],[.305,1.515,lip]]);
  turn(48,[[.287,1.505],[.55,1.586,shade],[.83,1.845,stone,.069],[.84,1.92,lip,.069],
    [.75,1.934,lip,.069],[.49,1.685,stone],[.103,1.651,shade]]);
  turn(12,[[.23,1.63],[.23,1.826,stone],[.139,2.04,lip],[.2,2.15,stone],[.156,2.234,shade]]);
  // The two road angles resolve a much flatter upper lip.
  turn(16,[[.14,2.22],[.27,2.26,shade],[.407,2.387,stone],[.412,2.423,lip],
    [.368,2.43,lip],[.24,2.308,stone],[.05,2.292,shade]]);
  // The west panorama resolves a short barrel between two projecting
  // collars. Finish its flat top with one fan, sharing the edge vertices.
  turn(10,[[.128,2.28],[.105,2.604,stone],[.167,2.619,lip],
    [.167,2.651,stone],[.122,2.658,shade],[.122,2.812,stone],
    [.143,2.819,lip],[.143,2.869,stone]],lip);
  solid(x,z,3.94,3.94);
  for(const s of [-1,1]){
    solid(x+s*2.22,z,.65,2.48);
    solid(x,z+s*2.22,2.48,.65);
  }
}
