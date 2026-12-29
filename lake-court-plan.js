// North court on the east bank. Only the two 12 m columns above the
// waterline change. Keep the next column supporting 环湖北路 intact.
export const courtY=25.304;
export function shoreCourtGrade(D,{H,nx,step},box){
  if(step!==12||box[0]!==-2350||box[2]!==-1900||!D.lakeside||
     !D.roads[620]?.[5]?.includes(5438))return false;
  for(let z=476;z<=524;z+=step)for(const x of [518,530])
    H[(z-box[2])/step*nx+(x-box[0])/step]=25.155;
  return true;
}

// A narrow walk passes the fence on the lake side. The two east paths
// run through the planted strip to the street. Heights relative to terrain.
export const courtPaving=[
  [518.12,519.7,476.5,506.5],[518.12,534.82,506.5,508.37],
  [518.12,527.25,508.37,509.99],[527.25,534.82,515.93,517.97],
  [532.75,534.82,508.37,515.93],[532.75,534.82,517.97,525.53],
  [534.82,539.18,507.06,508.36],[534.82,538.73,520,521.52]
];
export function shoreCourtLift(x,z,ground){
  if(x<518||x>539.2||z<476.5||z>525.53)return 0;
  if(x>=519.7&&x<=535.7&&z<=506.5)return courtY-ground(x,z);
  if(courtPaving.some(([a,b,l,r])=>x>=a&&x<=b&&z>=l&&z<=r))return .116;
  return 0;
}

export function shoreVerge(items){
  // Reuse trunks and the clipped verge outside the walk and the red keys.
  for(const t of items){
    const {x,z,k}=t;
    if(k>2||z<475||z>526)continue;
    if(x>553&&x<554&&Math.abs(z-485)<2.9){t.x=552.9;continue}
    if(x<517.6||x>539.6)continue;
    if(x<535.6){
      if(z<486){t.x=534.7;t.z=473.45}
      else if(z>510&&x>526){t.x=524;t.z=z<518?513.8:521.2}
      else{t.x=516.7;t.z=z+1.58*(x-525)}
    }else if(k===2&&z<506.5)t.x=536.96;
    else if(z>=506&&z<=509.15)t.z=z<508?504.38:509.46;
    else if(z>=519&&z<=522)t.z=z<520?518.2:522.28;
  }
}
