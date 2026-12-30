// Road 648 carries vehicles around the whole island. Walkers use four
// disconnected outer corners, measured in metres from each entry. Each
// gets a 20 m interval in road order. No crossing of the circulating lane.
const corners=[],ends=[];
function corner(a,b,points){
  let length=0;
  const base=corners.length*20;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i];
    length+=Math.hypot(X-x,Z-z);
    points[i][2]=length;
  }
  corners.push({a,b,points,length});
  for(const end of [a,b]){
    const [i,d,dir,side]=end;
    (ends[i]??=[])[side+1]={d,dir,start:end===a?base:base+length,sign:end===a?1:-1};
  }
}
// Road, station, direction away from the ring, pavement side.
corner([20,6,1,-1],[646,7,1,1],[
  [-501.941,854.75],[-500.4,855.1],[-499.2,857.8],[-497,861.2],[-496.83,866.916]]);
corner([645,31,-1,1],[647,581,-1,-1],[
  [-468.832,866.684],[-468.85,861.4],[-466.9,859.1],[-465.15,857.42],[-464.8,855.7],[-463.7,855.333]]);
corner([647,581,-1,1],[224,6,1,1],[
  [-463.7,844.25],[-465.8,844.1],[-467.1,840.3],[-469.1,837.8],[-469.167,833.584]]);
corner([649,1706,-1,1],[20,6,1,1],[
  [-497.044,832.976],[-497.2,838.7],[-499.7,841.6],[-500.8,844.5],[-501.859,844.751]]);

export function fireLane(d,dir){
  const k=Math.floor(d/20),p=corners[k].points,t=d-k*20;
  let j=1;
  while(j<p.length-1&&p[j][2]<t)j++;
  const [x,z,s=0]=p[j-1],[X,Z,e]=p[j],u=(X-x)/(e-s),v=(Z-z)/(e-s);
  return [x+(t-s)*u,z+(t-s)*v,u*dir,v*dir];
}

export function onFireWalk(i,d){
  if(i===648)return false;
  if(i===645)return d>=6&&d<=31;
  if(i===646)return d>=7&&d<=32;
  return i===20?d>=6:i!==647||d<=581;
}

export function fireTurn(o,next,roads){
  const i=o.r.i;
  if(i===648){
    const k=Math.floor(o.d/20),{a,b,length}=corners[k],d=next-k*20;
    if(d>=0&&d<=length)o.d=next;
    else{
      const [id,t,dir,side]=d<0?a:b;
      o.r=roads[id];o.dir=dir;o.side=side;o.d=t+dir*(d<0?-d:d-length);
    }
    return true;
  }
  const end=ends[i]?.[o.side+1];
  if(end&&o.dir===-end.dir&&(next-end.d)*o.dir>=0){
    o.r=roads[648];o.d=end.start+end.sign*Math.abs(next-end.d);o.dir=end.sign;o.side=1;
    return true;
  }
  if(i===645||i===646){
    if(onFireWalk(i,next))o.d=next;
    else o.dir=-o.dir;
    return true;
  }
  return false;
}
