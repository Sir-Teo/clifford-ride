// Invoked by the guarded ridgePlan on the 12 m survey grid. The western
// pond falls within four columns of vertices well clear of 福华路.
export function gardenGrade({H,nx,step},box){
  for(let z=200;z<=236;z+=step)for(let x=650;x<=686;x+=step)
    H[(z-box[2])/step*nx+(x-box[0])/step]=36.9;
}
