// Mature roadside crowns. The 2017 street views show the verge trees about
// ten metres tall. They lean out over the lane, away from the houses, and
// close above it. The survey gives their places but not their age, so size
// those which no site file has measured. Only the instance matrices, the
// tint and the choice of kind change. See docs/street-canopy.md.
const ROAD=8;                       // classes below this carry cars
const REACH=3.9,HIGH=8.4;          // radius and height of the plain model
const MIDDLE=5.7;                   // height of its widest part
const TILT=.3;                      // the steepest lean in the views, 17 degrees

export const measured=t=>t.crown!==undefined||t.growth!==undefined||t.stretch!==undefined||
  t.crownPose!==undefined||t.azimuth!==undefined||t.deckY!=null;

// The site files squeezed some roadside trees to fit between a kerb and a
// house: thin, and drawn out to their height. Those lean over the lane too.
export const squeezed=t=>t.s<.8&&!t.island&&!t.crownPose&&t.deckY==null&&
  (t.stretch??t.growth??1)>=1.2;
const mature=t=>!measured(t)||squeezed(t);

// Metres from a point to the nearest wall, up to the limit. With a unit
// vector towards the road, give the gap behind the tree and the gap beside it.
export function wallGaps(x,z,rings,[nx,nz]=[0,0],limit=9){
  let near=limit,back=limit,side=limit;
  for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[j],[c,d]=ring[i],u=c-a,v=d-b,l=u*u+v*v||1;
    const k=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/l)),p=a+k*u-x,q=b+k*v-z;
    const gap=Math.hypot(p,q);
    near=Math.min(near,gap);
    const ahead=(p*nx+q*nz)/(gap||1);
    if(ahead<-.55)back=Math.min(back,gap);
    else if(Math.abs(ahead)<.3)side=Math.min(side,gap);
  }
  return {near,back,side};
}
export const wallGap=(x,z,rings,limit=9)=>wallGaps(x,z,rings,undefined,limit).near;

// Spread along the road and across it, height and lean of one tree, or null
// where it stays as it is. high is its present vertical scale. edge is its distance outside the kerb; back and
// side are the gaps to the nearest walls. The leaves may brush a wall.
export function crownShape(t,edge,back,side=9,high=t.s){
  if(!mature(t)||!(edge>-1.2&&edge<5.5)||t.s>1.6)return null;
  const vary=Math.abs(Math.sin(t.x*12.99+t.z*78.23)*43758.55)%1;
  // A surveyed height carries the cover seen from the air. Keep its order,
  // and give the taller trees the wider heads.
  const age=squeezed(t)?Math.max(0,Math.min(1,(high-.7)/.9)):.45+.4*vary;
  const radius=3.3+age*1.75+vary*.4,height=8.6+age*2.4;
  const tall=height/(HIGH*high),middle=MIDDLE*tall*high;
  // Move the crown clear of the wall first. Narrow it only by what is left.
  const shift=Math.min(TILT*middle,Math.max(radius-back-.3,.25+vary*.6));
  const across=Math.max(2.7,Math.min(radius,back+.3+shift));
  const along=Math.max(2.7,Math.min(radius,side+.5));
  return {along:along/(REACH*t.s),across:across/(REACH*t.s),tall,lean:shift/middle};
}

// The C区 lanes and the lake drives have camphors with open, forked heads.
// 福荫路, 福华路 and the villa side of 学院路 have upright mangoes.
function roadKind(t,road){
  const upright=/福荫路|福华路/.test(road.n)||/学院路/.test(road.n)&&t.x<232;
  return (Math.abs(Math.sin(t.x*3.17+t.z*5.91)*9973)%1<.14)!==upright?1:0;
}

// Scale about the road's own axes, whatever way the tree is turned, then
// shear it towards the lane. The foot of the trunk does not move, so the
// contact and the planting hole stay true.
export function poseCrown(m,i,{along,across,tall,lean},[nx,nz]){
  const j=i*16;
  for(const c of [j,j+8]){
    const u=m[c]*nx+m[c+2]*nz,v=m[c]*-nz+m[c+2]*nx;
    m[c]=u*across*nx-v*along*nz;
    m[c+2]=u*across*nz+v*along*nx;
  }
  m[j+5]*=tall;
  m[j+4]=m[j+5]*lean*nx;
  m[j+6]=m[j+5]*lean*nz;
}

export function growStreetCrowns({a,m,c},near,houses){
  let n=0;
  for(let i=0;i<a.length;i++){
    const t=a[i];
    if(!mature(t))continue;
    let edge=9,road,dx=0,dz=0;
    for(const [p,q,r] of near(t.x,t.z)){
      if(r.c>=ROAD)continue;
      const u=q[0]-p[0],v=q[1]-p[1],l=u*u+v*v||1;
      const k=Math.max(0,Math.min(1,((t.x-p[0])*u+(t.z-p[1])*v)/l));
      const x=p[0]+k*u-t.x,z=p[1]+k*v-t.z,d=Math.hypot(x,z);
      if(d-r.w/2<edge&&d>.1){edge=d-r.w/2;road=r;dx=x/d;dz=z/d}
    }
    if(!road||edge>=5.5)continue;
    const {back,side}=wallGaps(t.x,t.z,houses(t.x,t.z),[dx,dz]);
    const shape=crownShape(t,edge,back,side,m[16*i+5]);
    if(!shape)continue;
    poseCrown(m,i,shape,[dx,dz]);
    if(t.crown===undefined)t.kind=roadKind(t,road);
    // Full-grown leaves are darker than the fresh green of young planting.
    if(c&&!t.c)for(const [k,v] of [.70,.73,.66].entries())c[3*i+k]*=v;
    n++;
  }
  return n;
}
