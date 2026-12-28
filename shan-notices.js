// West of the pool in 山泉居. The three street views agree on the front
// and north wall. The rear and building use are unknown. See shan-notices.md.
const chalk='#ebe8dd',tile='#deddd4',rail='#caccc0',granite='#857a6c';
const glass='#314542',metal='#444843',cyan='#659db7',blue='#2584ae';
const angle=1.253,c=Math.cos(angle),s=Math.sin(angle),base=25.37;
const X=-1184.42,Z=183.05;
const pt=(u,v)=>[X+u*c+v*s,Z-u*s+v*c];
export const noticeRing=[[-4.06,0],[4.06,0],[4.06,-5.59],[-4.06,-5.59]].map(q=>pt(...q));
const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];

export function noticeClear({x,z,k,s=1}){
  if(x< -1198||x> -1166||z<168||z>198)return false;
  const [u,v]=local(x,z),margin=k===4?2.8:k<=1?Math.max(1,s*1.45):.63;
  return Math.abs(u)<5.16+margin&&v> -6.7-margin&&v<2.15+margin||
    Math.abs(u+2.69)<.81+margin&&v>0&&v<pathEnd(u)+margin||
    Math.abs(x+1179.51)<1.1+margin&&Math.abs(z-178.12)<3.66+margin;
}
// Trim each side of the walk against the straight chord on road 15.
const pathEnd=u=>16.01-1.074*(u+2.69);
function pathHeight(ground,u,v){
  const t=Math.min(1,Math.max(0,(v-2.11)/(pathEnd(u)-2.11)));
  return (base-.219)*(1-t)+(ground(...pt(u,pathEnd(u)))+.144)*t;
}
export function noticeLift(x,z,ground){
  if(x< -1194||x> -1169||z<175||z>192)return 0;
  const [u,v]=local(x,z);
  if(v>=-6.13&&v<=1.704&&Math.abs(u)<4.69)return base-ground(x,z);
  if(v>1.704&&v<2.11&&Math.abs(u)<4.69)return base-.112-ground(x,z);
  if(v>=2.11&&v<=pathEnd(u)&&Math.abs(u+2.69)<=.722)
    return pathHeight(ground,u,v)-ground(x,z);
  return 0;
}
function apron({ground,box,buf,lin}){
  const step=(v,y,w,d,tone)=>{
    const [x,z]=pt(0,v);
    box('pave',x,22.45,z,w,y-22.45,d,tone,angle);
    box('plain',x,y-.052,z,w+.029,.052,d+.019,rail,angle);
  };
  step(-2.212,base,9.38,7.832,granite);
  step(1.907,base-.112,9.38,.406,'#796d60');
  const B=buf('pave',X,Z);
  const point=(i,j)=>{
    const u=-2.69+i*.722,v=2.11+(pathEnd(u)-2.11)*j/26,[x,z]=pt(u,v);
    return [x,pathHeight(ground,u,v),z];
  };
  for(let j=0;j<26;j++){
    const q=[point(-1,j),point(-1,j+1),point(1,j+1),point(1,j)];
    B.quad(...q,[0,1,0],[[0,0],[0,.45],[1,.45],[1,0]],lin(j%2?'#b4a698':'#b5a799'));
    for(const i of [-1,1]){
      const a=point(i,i<0?j+1:j),b=point(i,i<0?j:j+1);
      const bottom=([x,,z])=>[x,ground(x,z)-.06,z];
      B.quad(a,b,bottom(b),bottom(a),[i*c,0,-i*s],[[0,0],[1,0],[1,1],[0,1]],lin(granite));
    }
  }
}
function building({box,tops,walls}){
  tops.push({p:noticeRing,st:3,floors:1,name:'',lo:base,top:base+3.57,shanNotice:true});
  noticeRing.forEach((p,i)=>walls.push([...p,...noticeRing[(i+1)%4]]));
  const block=(u,v,h,w,H,d,col,m='plain',rx=0)=>{
    const [x,z]=pt(u,v);
    box(m,x,base+h,z,w,H,d,col,angle,rx);
  };
  block(0,-2.795,-.01,8.12,3.383,5.59,tile);
  block(0,-2.795,3.36,8.49,.21,5.98,rail);
  block(0,-2.795,3.566,8.28,.023,5.77,'#9a9486');
  block(0,-2.795,0,8.16,.178,5.63,'#a7a397');
  function windows(u,v,side){
    const put=(l,y,out,w,h,d,col,m='metal')=>side?
      block(u+out,v-l,y,d,h,w,col,m):block(u+l,v+out,y,w,h,d,col,m);
    const width=side?3.99:1.942;
    put(0,.593,.014,width+.178,2.084,.046,'#545752');
    put(0,.652,.041,width,1.974,.021,glass);
    const n=side?5:3;
    for(let i=0;i<=n;i++)put((i/n-.5)*width,.624,.069,.056,2.032,.069,rail);
    for(const h of [.631,.985,2.137,2.616])put(0,h,.078,width+.092,.068,.078,rail);
    put(0,.574,.093,width+.24,.083,.263,chalk,'plain');
  }
  windows(-.16,0,false);
  windows(2.355,0,false);
  windows(4.06,-2.79,true);
  block(-2.69,.028,0,1.343,2.563,.084,metal,'metal');
  block(-2.69,.082,.072,1.202,2.419,.036,'#364943','metal');
  for(const a of [-1,1])block(-2.69+a*.61,.097,0,.075,2.574,.11,rail,'metal');
  for(const h of [.04,2.01,2.515])block(-2.69,.131,h,1.24,.071,.082,rail,'metal');
  block(-2.213,.158,.799,.038,.478,.073,chalk,'metal');
  for(const u of [-3.67,-1.55]){
    block(u,.199,1.979,.185,.265,.155,'#d7caab','white');
    for(const y of [1.93,2.22])block(u,.199,y,.225,.069,.199,metal,'metal');
    block(u,.106,2.142,.052,.292,.236,metal,'metal');
  }
  // Deep green awning, cantilevered around the north corner.
  const rake=-.062;
  block(.683,.914,2.913,10.351,.076,1.954,'#7ca38c','metal',rake);
  for(let j=0;j<=10;j++)block(-4.486+j*1.034,.917,2.886,.062,.134,1.973,metal,'metal',rake);
  block(.683,1.903,2.937,10.454,.157,.12,rail,'metal');
  block(4.96,-2.91,2.906,1.8,.086,5.882,'#84a48f','metal');
  block(5.852,-2.012,2.848,.102,.176,7.773,rail,'metal');
  for(let j=0;j<=6;j++)block(4.96,-.029-j*.967,2.877,1.8,.138,.06,metal,'metal');
  block(-1.28,.51,0,.428,.884,.463,'#a82d36','metal');
  block(-1.28,.51,.87,.501,.101,.534,'#822332','metal');
  block(-1.28,.748,.685,.27,.086,.022,'#46272a','metal');
}
function notices({box,ground,walls,sign}){
  const a=1.323,u=Math.cos(a),v=Math.sin(a);
  for(let i=-1;i<=1;i++){
    const x=-1179.55+i*u*1.943,z=178.14-i*v*1.943,h=ground(x,z);
    const point=(l,d)=>[x+l*u+d*v,z-l*v+d*u];
    const block=(l,d,y,w,H,D,col,tilt=0)=>{
      const [X,Z]=point(l,d);
      box('metal',X,h+y,Z,w,H,D,col,a,0,tilt);
    };
    for(const l of [-.881,.881])block(l,0,-.28,.102,2.743,.115,cyan);
    block(0,0,.615,1.743,1.406,.127,blue);
    block(0,0,.466,1.718,.047,.08,cyan);
    block(0,.076,.691,1.536,1.031,.056,i===-1?'#b29873':'#b0b8b4');
    const [X,Z]=point(0,.085);
    sign('山泉居公告栏',X,h+1.893,Z,a,1.58,.242,
      {streetPlate:true,bg:blue,fg:'#112737',fill:.86,pixelsPerMetre:185,day:.058,glow:.065});
    // Pale sheets stand in for the unreadable individual notices.
    for(let j=0;j<4;j++){
      const color=['#dedacf','#cedfe2','#e4d5d4','#d9dab1'][(j+i+1)%4];
      const y=.827+.15*((i+1+j)%3),l=(j-1.5)*.365;
      block(l,.11,y,.341,.523,.013,color);
      for(let k=0;k<4;k++)block(l,.119,y+.411-.059*k,.246-.029*(k%3),.016,.01,'#8b9799');
    }
    const top=t=>2.266-.099*Math.sin((t-.5)*Math.PI*1.41);
    for(let j=0;j<12;j++){
      const lo=top(j/12),hi=top((j+1)/12);
      block((j-5.5)*.151,0,(lo+hi)/2,.158,.109,.187,chalk,Math.atan2(hi-lo,.151));
    }
    walls.push([...point(-.938,0),...point(.938,0)]);
  }
}

function gardenLight({box,ground,walls}){
  const x=-1179.55,z=182.11,y=ground(x,z),dark='#323737';
  const put=(u,b,r,h,col)=>box('metal',x,y+b,z+u,r,h,r,col);
  put(0,-.29,.218,.715,dark);
  put(0,.395,.087,1.583,dark);
  put(0,1.917,.163,.162,dark);
  box('metal',x,y+1.76,z,.076,.08,.83,dark);
  for(const u of [-.358,.358]){
    put(u,1.805,.166,.063,dark);
    put(u,1.859,.196,.245,'#e5d8b5');
    put(u,2.099,.286,.052,dark);
    put(u,2.148,.178,.065,dark);
    put(u,2.208,.074,.077,dark);
  }
  walls.push([x,z-.104,x,z+.104]);
}

export function makeNotices(e){
  apron(e);
  building(e);
  notices(e);
  gardenLight(e);
  return [{x:-1181.48,z:182.75,k:2,s:.81},{x:-1181.76,z:179.68,k:0,s:.85},{x:-1183.44,z:189.54,k:0,s:.86}];
}
