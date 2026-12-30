// The paved footway and the short return facing 耀福街. Keep the
// south side open where the 2021 gate and the later hedge line diverge.
const a=[1144.3,-836.52],b=[1167.7,-827.48],c=[1164.3,-821];
const edges=[[a,b,8,4.26],[b,c,2,3.04]];
export function onWorksCorner(x,z){
  if(x<1142||x>1173||z< -842||z> -819)return false;
  if(x>=1167.7&&x<1173&&z> -834&&z< -827.48)return true;
  return edges.some(([[X,Z],[u,v],,width])=>{
    const dx=u-X,dz=v-Z,l=Math.hypot(dx,dz);
    const t=((x-X)*dx+(z-Z)*dz)/l,r=((x-X)*dz-(z-Z)*dx)/l;
    return t> -1&&t<l+2&&r> -1&&r<width+1;
  });
}

export function worksCorner({box,buf,ground,walls,solid}){
  const red='#944535';
  let left;
  for(const [[x,z],[u,v],n,width] of edges){
    const dx=(u-x)/n,dz=(v-z)/n,w=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx);
    const p=(i,r=0)=>[x+i*dx+r*dz/w,z+i*dz-r*dx/w];
    const at=(i,r)=>{
      const [X,Z]=p(i,r);
      return [X,ground(X,Z)+.069,Z];
    };
    const apron=buf('pave',x,z);
    // Only the street faces need the seam, sill and three wider clamps
    // seen at each upright. The boards and posts retain solid backs.
    const normal=[dz/w,0,-dx/w];
    function strip(i,l,r,h,H,depth,tint){
      const corner=(s,y)=>{
        const [X,Z]=p(i+s/w,depth);
        return [X,y,Z];
      };
      apron.quad(corner(l,H),corner(r,H),corner(r,h),corner(l,h),
        normal,[[.1,.1],[.2,.1],[.2,.12],[.1,.12]],tint);
    }
    const pave=q=>apron.quad(...q,[0,1,0],q.map(([X,,Z])=>[X/3,Z/3]),[.77,.75,.72]);
    // Mitre the two aprons into the inside corner of the public paths.
    if(left){
      const X=1172.54,Z=-831.02;
      pave([at(0,0),at(0,width),[X,ground(X,Z)+.069,Z],left]);
    }
    left=at(n,width);
    walls.push([x,z,u,v]);
    for(let j=0;j<n;j++){
      const [X,Z]=p(j+.5),y=ground(X,Z),[U,V]=p(j);
      box('white',X,y-.23,Z,w,2.34,.13,j%3?'#d8d3c4':'#d3cfc5',yaw);
      const floor=ground(U,V);
      box('metal',U,floor-.22,V,.125,2.39,.2,red,yaw);
      strip(j,0,w,y+1.03,y+1.048,.073,[.38,.34,.28]);
      strip(j,0,w,y+.076,y+.13,.073,[.21,.137,.091]);
      for(const h of [.16,1.04,2.01])
        strip(j,-.111,.111,floor+h-.055,floor+h+.055,.108,[.221,.039,.023]);
      pave([at(j,0),at(j+1,0),at(j+1,width),at(j,width)]);
    }
  }
  // The two pairs of reflective posts straddle the walk, leaving a
  // clear passage along 561. Keep loose barriers off the carriageway.
  for(const [x,z] of [[1168,-833.97],[1168.57,-833.75],[1167,-830.66],[1167.57,-830.44]]){
    const y=ground(x,z)+.04;
    box('metal',x,y,z,.09,1.07,.09,'#c42e24',-.369);
    for(const h of [.18,.62])box('white',x,y+h,z,.097,.221,.097,'#f8f5e9',-.369);
    solid(x,z,.09,.09,-.369);
  }
}
