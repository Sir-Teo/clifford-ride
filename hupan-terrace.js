// Raised poolside patios on the west side of 豪景西路. The bowed edge and
// the stair return follow the aerial photographs. Positive U is south.
export function hupanTerrace({block,quad,rng},site){
  const {width,depth,seed,deck}=site;
  const random=rng(seed+956);
  const finish=['#dfc4a6','#c9bdaa','#d8cfc0','#d9b697'][Math.floor(random()*4)];
  const stone='#e6e1d4',cap='#f6f3e9',shadow='#b6ac97';
  const rear=-depth/2,margin=.146,a=width/2-margin,left=-a,right=a-1.258;
  const span=right-left,mid=(left+right)/2,Z=d=>rear-d;
  const low=Math.min(deck,0)-.096;
  const box=(u,y,d,w,h,l,c,m='white')=>block(u,y,Z(d),w,h,l,c,m);
  const cover=(l,r,start,end,y,c)=>box((l+r)/2,y-.046,(start+end)/2,r-l,.046,end-start,c,'pave');

  // A broad central curve with square ends on either side. Measure the
  // tile pattern across all wedges so grout lines meet through the bend.
  const knots=[left,mid-span*.367];
  for(let i=1;i<=12;i++)knots.push(mid+span*.367*(i/6-1));
  knots.push(right);
  const D=u=>4.807+.92*Math.max(0,1-((u-mid)/(span*.367))**2);
  const P=(u,y,d=0)=>[u,y,Z(d)];
  const strip=(m,pts,c)=>quad(m,pts,c,pts.map(([u,,v])=>[u*.39,(rear-v)*.39]));
  // Rail details use two crossing sections in a double-sided batch. The
  // waisted profile sets off the wider corner piers seen from the pool.
  function spindle(u,d){
    for(const [du,dd] of [[1,0],[0,1]]){
      const p=(s,h)=>P(u+s*du,h,d+s*dd);
      for(const [y,h,w,t] of [[.133,.476,.063,.039],[.476,.778,.039,.065]])
        quad('white',[p(-w,y),p(-t,h),p(t,h),p(w,y)],stone);
    }
  }
  function post(u,d){
    box(u,0,d,.268,.822,.268,stone,'plain');
    box(u,.815,d,.319,.083,.319,cap);
  }
  function rail(u,d,U,E,count){
    const w=Math.hypot(U-u,E-d),yaw=Math.atan2(E-d,U-u);
    for(const [h,H,t,c] of [[0,.148,.16,stone],[.762,.086,.184,cap]])
      block((u+U)/2,h,Z((d+E)/2),w+.016,H,t,c,'white',yaw);
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      spindle(u+(U-u)*t,d+(E-d)*t);
    }
  }
  for(let i=1;i<knots.length;i++){
    const l=knots[i-1],r=knots[i],p=D(l),q=D(r);
    strip('pave',[P(l,0),P(r,0),P(r,0,q),P(l,0,p)],finish);
    const face=(h,H,material,c)=>{
      const pts=[P(l,h,p),P(l,H,p),P(r,H,q),P(r,h,q)];
      quad(material,pts,c,[[0,h],[0,H],[.39,H],[.39,h]]);
    };
    face(low,-.081,'plain',stone);
    face(-.081,0,'white',shadow);
    rail(l,p-.09,r,q-.09,i===1||i===knots.length-1?4:2);
  }
  for(const i of [0,1,knots.length-2,knots.length-1]){
    const u=knots[i],s=i===0?.138:i===knots.length-1?-.138:0;
    post(u+s,D(u)-.108);
  }
  box(left+.036,low,D(left)/2,.072,-low-.001,D(left),stone,'plain');

  // Connect to the actual garden deck. A low threshold needs a paved
  // continuation instead of a flight buried in the lower surface.
  const end=5.868,fall=Math.max(0,-deck);
  const count=fall<.29?0:Math.ceil(fall/.164);
  const tread=.304,first=count?end-(count-1)*tread:4.331;
  const stair=(right+a)/2,w=a-right;
  cover(right,a,0,first,0,finish);
  if(first<D(right)-.39){
    rail(right-.098,first,right-.098,D(right)-.117,Math.ceil((D(right)-first)/.263));
    post(right-.125,first);
  }
  box(right-.037,low,D(right)/2,.074,-low-.001,D(right),stone,'plain');
  if(!count){
    box(stair,low,first/2,w,-low-.047,first,stone,'plain');
    strip('pave',[P(right,0,first),P(a,0,first),P(a,deck,end),P(right,deck,end)],finish);
    for(const u of [right,a]){
      const cheek=[P(u,0,first),P(u,deck,end),P(u,low,end),P(u,low,first)];
      quad('plain',u===right?cheek:cheek.reverse(),stone);
    }
  }
  for(let i=0;i<count;i++){
    const h=-fall*i/count,d=first+i*tread,start=i?d-tread:0;
    const support=h-low-.047;
    box(stair,low,(start+d)/2,w,support,d-start,stone,'plain');
    if(i)cover(right,a,start,d,h,finish);
    box(stair,h-.048,d-.017,w,.045,.056,cap);
  }

  // Simple outdoor dining sets stay out of the line of the side steps.
  const style=seed%4;
  if(style===0)return;
  const cx=mid+(random()-.5)*.72,z=2.783;
  const wicker=style===1?'#624e40':'#454745',linen=style===3?'#cdba9c':'#897c6a';
  const furniture=(u,y,d,w,h,l,c=wicker)=>box(cx+u,y,z+d,w,h,l,c,'metal');
  furniture(0,.706,0,1.368,.066,.747,style===2?'#727974':wicker);
  furniture(0,.061,0,.153,.646,.154);
  furniture(0,.006,0,.63,.061,.441);
  for(const s of [-1,1])for(const t of [-1,1]){
    const u=s*.361,d=t*.747;
    furniture(u,.397,d,.583,.097,.511,linen);
    furniture(u,.074,d+.206*t,.588,.831,.085);
    for(const i of [-1,1])furniture(u+.242*i,0,d,.058,.421,.427);
  }
}
