export function courtProfile(i,name,line,north,south,owners,width,west=6.47){
  const before=[...line.slice(0,2),...line.slice(-2)].join(),key=line.map(x=>x/10).join();
  const fitted=r=>r?.n===name&&r.w===4.6&&r.p?.join()===key;
  const axis=x=>{
    let j=2;
    while(j<line.length-2&&x*10>line[j])j+=2;
    return (line[j-1]+(line[j+1]-line[j-1])*(x*10-line[j-2])/(line[j]-line[j-2]))/10;
  };
  const left=-116,right=90;
  const edge=x=>Math.min(west-(west-width)*Math.min(1,Math.max(0,(x+14)/10)),
    2.34+Math.min(x-left,right-x)*1.12);
  return {i,name,line,before,fitted,north,south,owners,edge,axis,left,right};
}

// One parking strip outside the 4.6 m travel lane. The north row along
// Fifteenth faces the opposite way from Twelfth, Thirteenth and Sixteenth.
const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
export function courtShoulder({buf,ground,lin,drawDrain},{left,right,axis,edge,south,north,drains}){
  const dir=south?1:-1,gates=south||north;
  const at=(x,u,h)=>{
    const z=axis(x)+dir*u;
    return [x,ground(x,z)+h,z];
  };
  const slab=lin('#c8cacf'),side=lin(south?'#8d897c':'#918b7e'),top=lin(south?'#c8bfae':'#cac4b2');
  const h=south?.218:.216,open=south?1.26:1.29;
  // Half-metre intervals follow the cross fall and the changes in width.
  const P=(x,v,k)=>at(x,2.24+(v-2.24)*k/4,k?.13:.122);
  const face=(a,b,c,d)=>south?[a,b,c,d]:[a,d,c,b];
  for(let x=left;x<right;x+=.5){
    const X=Math.min(x+.5,right),a=edge(x),b=edge(X),z=axis(x)+(south?0:-4);
    const lane=buf('lane',x,z),curb=buf('plain',x,z);
    for(let j=0;j<4;j++){
      const q=face(P(x,a,j),P(x,a,j+1),P(X,b,j+1),P(X,b,j));
      lane.quad(...q,up,q.map(([x,,z])=>[x*.21,z*.21]),slab);
    }
    curb.quad(...face(at(x,a,.13),at(x,a,-.095),at(X,b,-.095),at(X,b,.13)),[0,0,dir],uv,side);
    if(gates.some(g=>Math.abs(x+.25-g)<open))continue;
    curb.quad(...face(at(x,a-.012,h),at(x,a+.122,h),at(X,b+.122,h),at(X,b-.012,h)),up,uv,top);
    for(const u of [-.012,.122]){
      const pts=[at(x,a+u,h),at(X,b+u,h),at(X,b+u,-.06),at(x,a+u,-.06)];
      curb.quad(...(u*dir>0?pts.reverse():pts),[0,0,dir*Math.sign(u)],uv,side);
    }
  }
  for(const x of drains){
    const u=edge(x)-(south?.62:.42);
    drawDrain(buf('kerb',x,axis(x)+dir*u),(a,b)=>at(x+a,u+dir*b,.145));
  }
}
