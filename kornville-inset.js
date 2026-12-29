// Row B's western end beside 1104. A blue-grey patch with a pale
// diagonal edge is visible in three aerials. Its use is unconfirmed.
const N=404.1,S=414.7,h=.071;
const west=z=>-808.8+Math.max(0,z-406.2)*.52;
const east=z=>-801.6-(z-N)*.049;
export function insetLift(x,z){
  return z<N||z>S||x<west(z)||x>east(z)?0:h;
}

// Preserve seeded order and all other gardens. Leave the verge along
// the west edge free to walk between the trees.
export function insetTrees(plants){
  for(const t of plants){
    if(t.k!==0||t.x< -809||t.x> -801||!insetLift(t.x,t.z))continue;
    const [x,z,s]=t.z>409?[-803.19,417.02,.39]:t.x< -805?[-811.1,404.98,.54]:[-799.92,406.38,.54];
    Object.assign(t,{x,z,s});
  }
}

export function gardenInset({buf,ground}){
  const B=buf('plain',-805,409);
  const rim=[.33,.32,.266],fill=[.094,.154,.159],side=[.19,.2,.18];
  const row=z=>{
    const x=west(z),u=east(z);
    return [x,x+.29,(x+u)/2,u].map(X=>[X,ground(X,z)+h,z]);
  };
  const face=(p,n,col)=>B.quad(...p,n,p.map(([x,,z])=>[x,z]),col);
  const toe=([x,y,z])=>[x,y-.23,z];
  const skirt=(a,b,n)=>face([toe(a),a,b,toe(b)],n,side);
  let a=row(N);
  for(const z of [406.2,408.4,410.6,412.7,S]){
    const b=row(z);
    for(let i=0;i<3;i++){
      face([a[i],b[i],b[i+1],a[i+1]],[.098,1,-.074],i?fill:rim);
      if(z===406.2)skirt(a[i],a[i+1],[0,0,-1]);
      if(z===S)skirt(b[i+1],b[i],[0,0,1]);
    }
    skirt(b[0],a[0],[-1,0,z===406.2?0:.52]);
    skirt(a[3],b[3],[1,0,.049]);
    a=b;
  }
}
