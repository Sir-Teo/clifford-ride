// May 2017, 海晴居. Each removable post has a striped square ballast,
// a black cap and a pale cord tied just below the cap. End the strings
// either side of the staggered driveways so a rider can turn across.
export const westCords=[[158,182.2,4],[197.7,226.1,5],[242,266.2,4]];
const black='#292827',amber='#e4a22d';

export function haiqingWestDrive({roads,ground,box,cyl,beam,V,walls},compact){
  const r=roads[457];
  if(r.w!==7.6||r.p[4]?.join()!=='-790.4,157.3')return;
  for(const [start,end,n] of westCords){
    let last;
    for(let j=0;j<=n;j++){
      const z=start+j*(end-start)/n,i=r.p.findIndex(p=>p[1]>=z);
      const [x0,z0]=r.p[i-1],[x1,z1]=r.p[i];
      const x=x0+(z-z0)*(x1-x0)/(z1-z0)+.04,y=ground(x,z)+.15;
      box('plain',x,y-.016,z,.405,.126,.405,black);
      for(const a of [-1,1]){
        box('plain',x+.201*a,y,z,.008,.11,.16,amber);
        box('plain',x,y,z+.201*a,.16,.11,.008,amber);
      }
      for(let k=0;k<4;k++)cyl('plain',x,y+.11+k*.161,z,.049,.162,k%2?black:amber,compact?6:10);
      if(!compact){
        cyl('metal',x,y+.75,z,.053,.024,black,10);
        box('plain',x,y+.691,z,.105,.014,.13,'#b7b2a0');
      }
      if(last){
        const [a,b,c]=last;
        walls.push([a,c,x,z]);
        let p=V(a,b+.7,c);
        for(let k=1;k<=4;k++){
          const t=k/4,q=V(a+(x-a)*t,b+.7+(y-b)*t-.62*t*(1-t),c+(z-c)*t);
          beam('plain',p,q,.016,.016,'#e0d9c5');
          p=q;
        }
      }
      last=[x,y,z];
    }
  }
}
