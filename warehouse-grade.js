// Road 1064 ends in a common loading yard. The coarse height samples
// include the hill behind the doors. Grade the existing terrain itself
// so the parked vehicles, road, foundations and map use the same datum.
const length=Math.hypot(105.3,202.2);
const clamp=v=>Math.max(0,Math.min(1,v));

export function warehouseGrade(data,{nx,nz,H,step},box){
  if(!data.warehouse||nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900||
    data.roads?.[1064]?.[5]?.join()!=='11965,-5781,13018,-7803,13089,-7949')return;
  const index=(x,z)=>(x-box[0])/step+(z-box[2])/step*nx;
  if(data.terrain?.h?.[index(1226,-592)]!==488||data.terrain.h[index(1130,-508)]!==783)return;

  for(let z=-724;z<=-376;z+=step)for(let x=974;x<=1406;x+=step){
    // s increases towards 市广路 and v points into the numbered blocks.
    const s=(105.3*(x-1196.5)-202.2*(z+578.1))/length;
    const v=(202.2*(x-1196.5)+105.3*(z+578.1))/length;
    // The long row of loading doors runs obliquely across the yard.
    // Keep its apron level before resuming the climb under the roof.
    const t=s-.355*v;
    const west=clamp((65-s)/70),width=56+62*west;
    const shoulder=17+18*west;
    const weight=clamp((t+179)/88)*clamp((121-s)/16)*
      clamp((v+width)/shoulder)*clamp((150-v)/39);
    if(!weight)continue;
    const yard=Math.min(17.05,15.67-.024*(s-75)+.004*v);
    const target=yard-.066*Math.max(0,s-99)+.193*Math.max(0,-t-55)+
      .12*west*Math.max(0,-v-39);
    // Keep fill low at the showrooms. Taper the cut at the west edge
    // so the low shed on the hill doesn't acquire a steep side wall.
    const k=index(x,z);
    H[k]+=Math.max(-16.1,-.18*(v+118),Math.min(target-H[k],.45)*weight);
  }
}
