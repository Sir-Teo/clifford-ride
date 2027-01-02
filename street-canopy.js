// Mature roadside crowns. The 2017 street views show the verge trees about
// ten metres tall, meeting over the lanes and brushing the gables. The
// survey gives their places but not their age, so size those which no site
// file has measured. Only the instance matrices change.
const ROAD=8;                       // classes below this carry cars
const REACH=3.3,HIGH=7.1;           // radius and height of the plain model

export const measured=t=>t.crown!==undefined||t.growth!==undefined||t.stretch!==undefined||
  t.crownPose!==undefined||t.azimuth!==undefined||t.deckY!=null;

// Metres from a point to the nearest wall, up to the limit.
export function wallGap(x,z,rings,limit=9){
  let best=limit*limit;
  for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[j],[c,d]=ring[i],u=c-a,v=d-b,l=u*u+v*v||1;
    const k=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/l)),p=a+k*u-x,q=b+k*v-z;
    best=Math.min(best,p*p+q*q);
  }
  return Math.sqrt(best);
}

// Width and height factors for one tree, or null where it stays as it is.
// edge is its distance outside the kerb, wall the gap to the nearest house.
export function crownSize(t,edge,wall){
  if(measured(t)||!(edge>-1.2&&edge<5.5)||t.s>1.6)return null;
  const vary=Math.abs(Math.sin(t.x*12.99+t.z*78.23)*43758.55)%1;
  const radius=Math.min(4.3+vary*1.1,wall+.35),height=9.1+vary*1.9;
  return {wide:Math.max(1,radius/(REACH*t.s)),tall:Math.max(1,height/(HIGH*t.s))};
}

export function growStreetCrowns({a,m},near,houses){
  let n=0;
  for(let i=0;i<a.length;i++){
    const t=a[i];
    if(measured(t))continue;
    let edge=9;
    for(const [p,q,r] of near(t.x,t.z)){
      if(r.c>=ROAD)continue;
      const u=q[0]-p[0],v=q[1]-p[1],l=u*u+v*v||1;
      const k=Math.max(0,Math.min(1,((t.x-p[0])*u+(t.z-p[1])*v)/l));
      edge=Math.min(edge,Math.hypot(p[0]+k*u-t.x,p[1]+k*v-t.z)-r.w/2);
    }
    if(edge>=5.5)continue;
    const size=crownSize(t,edge,wallGap(t.x,t.z,houses(t.x,t.z)));
    if(!size)continue;
    for(const c of [0,1,2,8,9,10])m[i*16+c]*=size.wide;
    for(const c of [4,5,6])m[i*16+c]*=size.tall;
    n++;
  }
  return n;
}
