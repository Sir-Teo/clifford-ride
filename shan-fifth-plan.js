// The arm west of the fork is the block-paved 五街 in the 2017 panorama.
// Follow the visible bands in the Wayback image, retaining both junction
// nodes and easing the hidden return into the northern end of the court.
export const fifthLine=[[-1188.9,106.7],[-1199,106.62],[-1223,109.18],
  [-1231,109.36],[-1256,105.8],[-1278,104.15],[-1284,104.31],
  [-1302,106.28],[-1308.5,104.87],[-1312.9,104.8]];

export function fifthZ(x,offset=0){
  let i=1;
  while(i<fifthLine.length-1&&fifthLine[i][0]>x)i++;
  const [a,b]=fifthLine[i-1],[u,v]=fifthLine[i],m=(v-b)/(u-a);
  return b+(x-a)*m+offset*Math.hypot(1,m);
}

// The map export put fifteen oblique parking templates on this walk.
// Keep the diagonal arm of the fork separate from this correction.
export function fifthClear({x,z,k,s=1}){
  if(x< -1316||x> -1191||z<96||z>118)return false;
  if(k===4)return x< -1196&&Math.abs(z-109.5-(x+1199.4)*.0154)<.25;
  const gap=z-fifthZ(x),r=k===2?s+.14:.58;
  return Math.abs(gap)<3.16+r||
    (x> -1201&&gap>2.16-r&&gap<5.58+r)||
    (gap< -2.83&&gap> -6.29-r&&x> -1305&&x< -1202);
}
