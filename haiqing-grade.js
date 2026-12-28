// At the western edge of 海晴居, the 绿怡南路 parking shelf used to
// drop a full storey in one grid cell. Spread that rise into the four
// residential drives. Keep the plateau, school terrace and valley floor.
const signatures=[[470,-1179379390],[471,-233915384],[472,-233399637],
  [474,-959827168],[478,-1610728497]];
export function haiqingGrade(data,{nx,nz,step,H},box){
  if(!data.haiqing||nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900||
    signatures.some(([i,h])=>data.roads[i]?.[5]?.reduce((a,v)=>Math.imul(a,31)+v|0,0)!==h))return;
  for(let z=68;z<=260;z+=step){
    const first=(z-box[2])/step*nx+(-910-box[0])/step;
    // The north corner has to meet the shallower cross street. Keep
    // the landing between 绿怡南路 and the first apartment entrance.
    if(z<=92)H[first]=Math.max(H[first],15.67+(z-68)*.081);
    // Work down from the west. Keep the established heights where the
    // existing terrain is shallower, with a smooth transition at the toe.
    let level=H[first];
    for(let col=1;col<=9;col++){
      const i=first+col;
      const target=level-(z<=92?1.65:1.78);
      if(H[i]>=target+.32){level=H[i];continue}
      const t=Math.max(0,H[i]-target+.32);
      H[i]=target+t*t/1.28;
      level=H[i];
    }
  }
}
