// Shared seating garden at 11 and 12. All dimensions refer to the
// existing entrance plane of 11. The two sloping walks rise away from
// the road. See docs/horizon-join.md for the limits of the photographs.
const left=13.4,right=24.62,start=-1.16,front=3.56,back=-4.74,end=-9.17,width=1.961;
export const arms=[left+width/2,right-width/2];
const half=width/2;
const foot=(e,u,d)=>[e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx];
const floor=(e,u,d,ground)=>ground(...foot(e,u,d));
const line=(u,d)=>26.53+.047*(u-19)+Math.max(0,Math.min(3.772,back-d))*.145;
export function gardenHeight(e,u,d,ground){
  const rim=floor(e,u,front,ground)+.072;
  if(d>=start)return rim;
  if(d<=back)return line(u,d);
  return rim+(line(u,back)-rim)*(d-start)/(back-start);
}
export function joinedFloor(e,u,d,ground){
  if(u<left||u>right||d<end||d>=start)return 0;
  if(d<back&&u>left+width&&u<right-width)return 0;
  return gardenHeight(e,u,d,ground)-floor(e,u,d,ground);
}
export function joinedClear(u,d){
  return u>11.211&&u<26.804&&d>end-1.24&&d<start;
}

const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const stone='#d7c79f',cap='#bc9776',lip='#aa7053',shadow='#98826a',iron='#243433';
export function joinedCourt({ground,walls,buf,box,cyl,lin},e,items){
  const angle=Math.atan2(-e.dz,e.dx),plan=(u,d)=>foot(e,u,d);
  const point=(u,y,d)=>[e.x+u*e.dx-d*e.dz,y,e.z+u*e.dz+d*e.dx];
  const height=(u,d)=>gardenHeight(e,u,d,ground);
  const vertex=(u,d,v=0)=>point(u,height(u,d)+v,d);
  const block=(u,y,d,w,h,l,c,m='plain')=>box(m,...point(u,y,d),w,h,l,c,angle);
  const wall=(a,d,b,D)=>walls.push([...plan(a,d),...plan(b,D)]);
  const batch=buf('plain',e.x,e.z);
  const facet=(a,b,c,d,n,t)=>batch.quad(a,b,c,d,n,uv,lin(t));
  const normal=(u,d)=>[u*e.dx-d*e.dz,0,u*e.dz+d*e.dx];
  const beneath=([x,,z])=>[x,ground(x,z)-.187,z];
  function lipWall(l,d,r,D,nu,nd){
    const a=vertex(l,d),b=vertex(r,D);
    const side=[beneath(a),beneath(b),b,a];
    facet(...((r-l)*nd<(D-d)*nu?side.reverse():side),normal(nu,nd),shadow);
  }
  function plant(u,d,h,k,size,c=[.245,.411,.182]){
    const [x,z]=plan(u,d);
    items.push({x,z,k,s:size,azimuth:u*1.348,lift:h-ground(x,z),...k===2?{c}:{}});
  }
  function stool(u,d){
    const y=height(u,d);
    cyl('plain',...point(u,y-.11,d),.216,.598,'#b9a389',10);
    for(const v of [.094,.38])cyl('plain',...point(u,y+v,d),.218,.019,'#977c5c',10);
    cyl('plain',...point(u,y+.478,d),.228,.039,'#857f76',10);
    wall(u-.173,d,u+.173,d);
  }
  // Continue the existing entrance tiles up to the two railings.
  // Share every vertex with the existing border at the front seam.
  const us=[left,...Array.from({length:17},(_,i)=>left+.16+(right-left-.32)*i/16),right];
  for(let i=1;i<us.length;i++){
    const a=us[i-1],b=us[i];
    for(let j=0;j<6;j++){
      const d=back+j*(start-back)/6,D=back+(j+1)*(start-back)/6;
      facet(vertex(a,d),vertex(a,D),vertex(b,D),vertex(b,d),up,(i+j)%3?'#c8bca8':'#cec1a9');
    }
  }
  for(const u of [left,right]){
    lipWall(u,back,u,start,Math.sign(u-19),0);
    wall(u,back,u,start);
  }
  for(const u of [17.786,20.36])stool(u,3.337);
  plant(18.741,.805,height(18.741,.805)+.213,1,.342);
  for(const u of [left+.219,right-.219]){
    for(const d of [2.414,1.46,.494])stool(u,d);
    const y=height(u,-.49);
    block(u,y-.118,-1.814,.424,.457,3.68,stone);
    block(u,y+.329,-1.814,.486,.113,3.738,cap);
    wall(u,.026,u,-3.679);
  }
  // Long low brick island with a narrow projecting coping. Segment
  // the soil along the crossfall instead of exposing it at one end.
  for(let i=0;i<9;i++){
    const u=16.675+i*.592,d=.783,y=height(u,d);
    block(u,y-.144,d,.597,.308,1.737,lip);
    block(u,y+.16,d,.601,.075,1.782,cap);
    block(u,y+.235,d,.586,.012,1.49,'#6b5949');
    for(const k of [-1,1])plant(u,d+k*.357,y+.266,2,.722+.097*Math.sin(i*2+k));
  }
  wall(16.39,-.08,21.706,-.08);wall(16.39,1.68,21.706,1.68);
  for(const u of [16.39,21.706])wall(u,-.08,u,1.68);
  // A pale central bed in three tiers. Three small brown vessels stand
  // on square pedestals. The photographs do not establish running water.
  const mid=19.021,Y=height(mid,back);
  block(mid,Y-2.768,-7.311,7.324,3.158,5.203,stone);
  block(mid,Y+.389,-7.311,7.364,.099,5.277,cap);
  block(mid,Y+.474,-7.522,6.761,.034,4.615,'#786450');
  block(mid,Y-.662,-4.817,3.601,1.028,1.293,stone);
  block(mid,Y+.364,-4.817,3.69,.091,1.372,'#998b76');
  block(mid,Y+.458,-4.859,3.392,.025,1.122,'#636b60');
  wall(17.187,-4.14,20.855,-4.14);
  for(const u of [left+width,20.855])wall(u,back,u<17?17.187:right-width,back);
  for(const u of [17.187,20.855])wall(u,back,u,-4.14);
  for(const offset of [-1,0,1]){
    const u=mid+offset*1.177,d=-5.047;
    block(u,Y+.481,d,.446,.561,.441,'#c8c4b9');
    block(u,Y+1.039,d,.547,.063,.523,'#756455');
    for(const [a,h,r,R,c] of [[1.101,.116,.115,.176,'#59452f'],[1.215,.18,.176,.211,'#856441'],
      [1.392,.058,.221,.218,'#54402c'],[1.45,.031,.189,.179,'#443b2d']])
      cyl('plain',...point(u,Y+a,d),r,h,c,12,R);
  }
  for(const k of [-1,1]){
    // Small round lights below the return matching the three urn bases.
    const u=mid+2.95*k,y=height(u,back);
    block(u,y+.05,-4.673,.211,.183,.101,'#685649');
    block(u,y+.057,-4.614,.158,.162,.039,'#edd4a1','shoreLens');
  }
  for(let j=0;j<4;j++)for(let i=0;i<9;i++){
    const palm=j===2&&(i===2||i===7),u=mid+(i-4)*.741;
    plant(u,-5.992-j*.989,Y+.527,palm?1:2,palm?.483:.816+.119*Math.cos(i*2+j));
  }
  // Project the diamond-pattern side guards into the plane of each
  // incline. Line heights follow the same profile used for wheel contact.
  function rail(u){
    const rod=(d,h,D,H,w)=>{
      const a=vertex(u,d,h),b=vertex(u,D,H),len=Math.hypot(D-d,b[1]-a[1]);
      const q=(t,h,s)=>point(u,height(u,t)+h+s*w*(D-d)/len,t-s*w*(b[1]-a[1])/len);
      const v=[q(d,h,-1),q(D,H,-1),q(D,H,1),q(d,h,1)];
      facet(...v,normal(-1,0),iron);
      facet(...v.reverse(),normal(1,0),iron);
    };
    const m=6;
    for(let i=0;i<=m;i++){
      const d=back+(end-back)*i/m;
      block(u,height(u,d)-.038,d,.046,.926,.045,iron,'metal');
      if(i===m)break;
      const D=back+(end-back)*(i+1)/m,M=(d+D)*.5;
      rod(d,.798,D,.798,.031);rod(d,.137,D,.137,.025);
      for(const v of [d,D]){
        rod(v,.474,M,.152,.021);rod(v,.474,M,.795,.021);
      }
    }
  }
  for(const u of arms){
    const a=u-half,b=u+half;
    for(let j=0;j<7;j++){
      const d=j===6?end:back-3.772*(j+1)/6,D=back-3.772*j/6;
      facet(vertex(a,d),vertex(a,D),vertex(b,D),vertex(b,d),up,'#ccc7bc');
    }
    for(const r of [a,b]){
      lipWall(r,back,r,end,Math.sign(r-u),0);
      rail(r);
      wall(r,back,r,end);
    }
    lipWall(a,end,b,end,0,-1);wall(a,end,b,end);
    const k=Math.sign(u-mid),side=u+k*1.461;
    for(let j=0;j<7;j++){
      const d=back-.302-j*.639;
      const y=height(side,d);
      block(side,y-3.57,d,.848,3.744,.653,'#b7ac94');
      plant(side,d,y+.165,2,.819,[.29,.548,.173]);
    }
    block(u,height(u,end)-3.74,end-.406,width,3.612,.846,shadow);
    for(let j=0;j<4;j++)plant(a+.23+j*.494,end-.39,height(u,end)-.109,2,.811);
    // The outer beds beside the arcade screen the drop under each ramp.
    const small=side+k*.78;
    plant(small,-.58,floor(e,small,-.58,ground),1,.443);
    for(let j=0;j<12;j++){
      const d=2.93-j*.639,y=floor(e,side,d,ground);
      if(j<5)plant(side,d,y+.068,2,.821+.097*Math.sin(j));
      if(j>=5){
        const h=height(side,d);
        block(side,h-2.165,d,.849,2.132,.657,'#b6a080');
        plant(side,d,h-.022,2,.871);
      }
    }
  }
  for(let i=0;i<9;i++){
    const u=11.906+i*.575,d=4.347;
    plant(u,d,floor(e,u,d,ground)-.08,2,.617,[.495,.637,.177]);
  }
}
