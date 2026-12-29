// Two scalloped bowls, brown stepped plinth and shallow circular basin.
// Keep the crossing open on the west and south. See lake-sail-fountain.md.
const x=388.65,z=837.2;
export function sailFountain({ground,buf,box,solid,mats}){
  const y=ground(x,z),B=buf(mats.lakeStone?'lakeStone':'plain',x,z);
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  const stone=[.62,.469,.237],lip=[.88,.78,.546],shade=[.391,.253,.12];
  // Sweep a vertical profile around the stem, lifting the vertices
  // along each scallop. Compute each facet normal from the sloped section.
  function turn(n,rows){
    const ring=([r,h,,wave=0])=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;
      return [x+r*Math.cos(a),y+h+wave*Math.cos(i*Math.PI/3),z+r*Math.sin(a)];
    });
    let p=ring(rows[0]);
    for(const row of rows.slice(1)){
      const q=ring(row);
      for(let i=0;i<n;i++){
        const j=(i+1)%n,a=p[i],b=q[i],c=q[j],d=p[j];
        const v=b.map((t,k)=>t-d[k]),u=c.map((t,k)=>t-a[k]);
        const N=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
        const L=Math.hypot(...N);
        B.quad(a,b,c,d,N.map(t=>t/L),uv,row[2]);
      }
      p=q;
    }
  }
  const terra=[.22,.106,.066],rim=[.433,.338,.256];
  turn(28,[[2.54,-.16],[2.54,.28,terra],[2.6,.31,rim],[2.6,.373,terra],
    [2.4,.373,rim],[2.4,.236,terra],[.88,.236,[.058,.129,.117]]]);
  for(const [h,w,t,c] of [[.15,2.23,.47,'#885039'],[.62,2.31,.066,'#bb8c68'],
    [.686,2.05,.229,'#704132'],[.915,2.12,.045,'#c8a17d']])
    box('plain',x,y+h,z,w,t,w,c);
  turn(16,[[.4,.95],[.4,1.06,stone],[.327,1.1,lip],[.24,1.29,shade],
    [.351,1.41,stone],[.305,1.49,lip],[.305,1.57,stone]]);
  function cup(h,s,n){
    turn(n,[[.3,0],[.55,.081,shade],[.83,.34,stone,.069],[.84,.415,lip,.069],
      [.75,.429,lip,.069],[.49,.18,stone],[.103,.146,shade]]
      .map(([r,b,c,d=0])=>[r*s,h+s*b,c,s*d]));
  }
  cup(1.56,1,48);
  turn(12,[[.23,1.68],[.23,1.84,stone],[.139,2.04,lip],[.2,2.15,stone],[.156,2.234,shade]]);
  cup(2.22,.49,24);
  turn(12,[[.128,2.28],[.118,2.64,stone],[.084,2.666,lip],
    [.114,2.768,stone],[.07,2.844,lip],[0,2.869,stone]]);
  solid(x,z,3.94,3.94);
  for(const s of [-1,1]){
    solid(x+s*2.22,z,.65,2.48);
    solid(x,z+s*2.22,2.48,.65);
  }
}
