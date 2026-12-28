// North of the fountain in 海晴居. Coordinates and limitations are in
// docs/haiqing-north.md. The street numbers are on the lintels rather
// than the gate piers, whose lanterns face out onto the footway.
const ink='#4b4239',alloy='#c3c0b4';
export function address(quad,s,lintel){
  if(s.index!==6&&s.index!==7)return;
  const z=s.depth/2+.676;
  const at=(x,y)=>[x,lintel+.073+y,z];
  const stroke=(x,y,X,Y)=>{
    const r=.009/Math.hypot(Y-y,X-x),a=(Y-y)*r,b=(x-X)*r;
    quad('metal',[at(x+a,y+b),at(X+a,Y+b),at(X-a,Y-b),at(x-a,y-b)],ink);
  };
  const one=x=>{
    stroke(x-.041,.115,x,.147);
    stroke(x,.151,x,0);
    stroke(x-.043,0,x+.043,0);
  };
  // The thin stone lip under the red tiles carries the metal numbers.
  quad('plain',[[-.26,lintel+.019,z-.008],[.26,lintel+.019,z-.008],
    [.26,lintel+.261,z-.008],[-.26,lintel+.261,z-.008]],'#e6e2d7');
  one(-.075);
  if(s.index===7)one(.054);
  else for(const y of [.039,.112]){
    for(let j=0;j<12;j++){
      const arc=i=>[.068+.048*Math.cos(i*.363-1.9),y+.037*Math.sin(i*.363-1.9)];
      stroke(...arc(j),...arc(j+1));
    }
  }
}

// Clear the new patio slabs without moving trees or changing the fleet.
// Only surveyed original shrub centres participate in this correction.
const beds=new Map([
  [-7718,[1390,1407]],[-7699,[1390,1407]],[-7681,[1390,1407]],
  [-7642,[1390,1407]],[-7556,[1389,1407]],[-7519,[1389,1407]],
  [-7496,[1389,1407]],[-6516,[1395,1412]],[-6453,[1396,1413]],
  [-6429,[1396,1413]],[-6407,[1396,1413]],[-6368,[1402,1412]],
  [-5463,[1314,1343,-5427]],[-5191,[1318,1348]]
]);
export function gardenPlants(items){
  return items?.map(t=>{
    if(t[2]!==2)return t;
    // The eastern return of the final garden on 462 used to have
    // two of the side hedge centres in the new raised patio.
    if(t[0]===-5202){
      if(t[1]===3246)return [-5219,3215,...t.slice(2)];
      if(t[1]===3264)return [-5235,3215,...t.slice(2)];
    }
    const bed=beds.get(t[0]);
    if(!bed||t[1]!==bed[0])return t;
    return [bed[2]??t[0],bed[1],...t.slice(2)];
  });
}

// Fan the existing fern atlas out from each compact palm crown.
// The fronds bend outwards over the ironwork but clear the walk.
function palm(block,quad,x,z,y,high,seed){
  block(x,y,z,.106,high,.108,'#706249');
  block(x,y+high-.73,z,.126,.784,.126,'#746e43');
  for(let i=0;i<14;i++){
    const angle=seed+i*2.4,c=Math.cos(angle),s=Math.sin(angle),tilt=i/15;
    const length=1.39-.57*tilt;
    const tip=(t,j)=>{
      const r=t*length,w=j*.408;
      return [x+c*r-s*w,y+high+t*(1.32+.414*tilt)-t*t*(2.03-tilt),z+Math.max(-.058,s*r+c*w)];
    };
    for(let k=0;k<4;k++){
      const l=k/4,r=(k+1)/4,a=.005+l*.49,b=.005+r*.49;
      const tint=.453+.058*k+.087*(i%4);
      quad('dquFoliage',[tip(l,-1),tip(l,1),tip(r,1),tip(r,-1)],
        [tint*.91,tint,tint*.83],[[.754,a],[.996,a],[.996,b],[.754,b]]);
    }
  }
}

function quilt(quad,x,b){
  const point=(i,j)=>{
    const u=(i-5)*.19;
    return [x+u,3.314+j*.121-.041*Math.cos(7*u),b+1.649-.083*u*u+.037*(i%2)];
  };
  for(let i=0;i<10;i++)for(let j=0;j<6;j++)
    quad('plain',[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],
      (i+j)%3?'#b2b990':'#cacda9');
}

export function gardenScreen({block,quad,fits,point,windowBay},s,side,x,w,plan){
  const b=s.depth/2;
  if(s.index===7){
    // At number 11, separate shelves on the narrow strips between
    // the inner balcony and the outer window carry the condensers.
    const u=side*(s.width/2-3.116);
    for(let i=1;i<6;i++){
      const y=i*2.95;
      windowBay(u-side*1.386,y+.73,b,1.291,1.72,2,alloy);
      const n=side>0&&i%2===0?2:1;
      for(let j=0;j<n;j++){
        const h=y+.417+j*.91;
        block(u,h-.086,b+.212,1.011,.086,.443,'#bbb6a7');
        fits.push([3,...point(u,h+.35,b+.01),Math.atan2(s.fx,s.fz),1,1,[.85,.843,.796]]);
      }
    }
    // The garden screens are freestanding diamond trellises under
    // the two garden balconies, with a dark green base.
    const z=b+1.272,l=x-w*.477,r=x+w*.477,y=plan.terrace;
    block(x,y,z,r-l,.525,.057,'#4b6250','metal');
    block(x,2.456,z,r-l,.061,.061,ink,'metal');
    for(const c of [l,r])block(c,y,z,.053,2.46-y,.064,ink,'metal');
    for(let i=0;i<10;i++){
      const L=l+(r-l)*i/10,R=l+(r-l)*(i+1)/10;
      for(const [a,b] of [[L,R],[R,L]])for(let j=0;j<2;j++){
        const v=y+.498+.5*j*(1.96-y);
        quad('metal',[[a-.016,v,z],[a+.016,v,z],
          [b+.016,v+(1.96-y)/2,z],[b-.016,v+(1.96-y)/2,z]],'#806953');
      }
    }
  }
  if(s.index>7)return;
  // Slim louvres in the shared stairwell, above the tiled canopy.
  if(side>0)for(let i=1;i<6;i++){
    const h=i*2.95+(i===1?1.126:.86);
    for(let j=0;j<3;j++){
      block(0,h+j*.455,b-2.796,1.792,.209,.038,'#324245','metal');
      block(0,h+j*.455+.205,b-2.756,1.856,.051,.151,'#d6d3c9','metal');
    }
  }
  if(s.index===6&&side<0)quilt(quad,x,b);
  else{
    palm(block,quad,x+side*.61,b+1.717,plan.terrace,2.89,x);
    palm(block,quad,x+side*1.54,b+1.68,plan.terrace,2.29,x+3);
  }
  // Low foliage between fence and paving. Keep the centre open and
  // break the bed on the western side of No. 13 beside the lamp.
  const g=plan.gate+.497,r=s.width*.5-1.166,l=2.186;
  const n=Math.ceil((r-l)/1.02);
  for(let i=0;i<n;i++){
    const u=side*(l+(r-l)*(i+.5)/n);
    if(s.index===6&&side<0&&Math.abs(u+6.6)<.85)continue;
    const h=plan.floor(u,g),red=s.index===6&&Math.abs(u)<7.97;
    block(u,h-.148,g,(r-l)/n+.108,.566+.094*Math.sin(i*4),.683,
      red?[2.29,.45,1.39]:[.85,1.15,.84],'hedge');
    // Cordyline-like spears at 13 and low glossy sprays at 11.
    for(let j=0;j<6;j++){
      const p=u+.17*(j-2.5),z=g+.119+.091*Math.sin(j+u);
      const height=.59+.218*Math.sin(7*p)**2,lean=.16*Math.cos(u+j);
      const q=(t,r)=>[p+t*lean+r*.263,h+.17+t*height,z+t*.11];
      quad('dquFoliage',[q(0,-1),q(0,1),q(1,1),q(1,-1)],
        red?[4.04,.201,1.998]:[1.25,.934,.87],[[.504,.005],[.746,.005],[.746,.495],[.504,.495]]);
    }
  }
}
