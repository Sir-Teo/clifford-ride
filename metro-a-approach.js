// Exit A. The north footway meets the approach along the second segment
// of path 565 in the road array. Positive v points away from the stairs.
import {noticeStrip} from './metro-finishes.js';
const exitA=p=>p?.ref==='A'&&p.way===989257486;
const south=v=>-14.65-.024*v;
const lift=.126,end=12.6;
export function metroAHeight(x,z,ground,portal){
  if(!exitA(portal))return;
  const [a,b]=portal.front,c=Math.cos(portal.angle),s=Math.sin(portal.angle);
  const u=(x-a)*c-(z-b)*s,v=(x-a)*s+(z-b)*c;
  if(v< -portal.length||v>end||u<south(v)||u>4.76)return;
  if(u< -3.61||v>=2.8)return ground(x,z)+lift;
  if(v<0||u>3.61)return;
  return ground(a,b)+(v<1.69?.46:.355-.105*Math.min(2,Math.floor((v-1.69)/.37)));
}

export function metroAApproach(W,portal){
  if(!exitA(portal))return;
  const {box,solid,ground,mats,lin,buf,sign}=W;
  const {point:P,angle,length:L}=portal;
  const grade=(u,v)=>ground(...P(u,v)),y=grade(0,0);
  const Q=(u,h,v)=>{const [x,z]=P(u,v);return [x,h,z]};
  const block=(u,h,v,w,H,d,c,m='metroGranite')=>box(m,...Q(u,h,v),w,H,d,c,angle);
  const batch=buf('metroBlock',...P(-6,0));
  const up=[0,1,0],stone='#d5cfca',tile='#c1b9b5',guide='#daa847';
  // The longitudinal yellow strip parallels the street. Keep this bend
  // clear all the way out to the north-side footway.
  function strip(left,right,a,b,col){
    const n=Math.ceil((b-a)/1.2);
    const rows=Array.from({length:n+1},(_,i)=>{
      const v=a+(b-a)*i/n;
      return [left??south(v),right].map(u=>({p:Q(u,grade(u,v)+lift,v),uv:[u*.62,v*.62]}));
    });
    // Join only coplanar panels. Preserve every change in the slope
    // of the tiled walk and the edge of every red band.
    const tint=lin(col);
    let start=0;
    for(let i=1;i<=n;i++){
      if(i<n&&left!=null){
        const [l,r]=rows[i],dy=l.p[1]-rows[i-1][0].p[1];
        if(Math.abs(r.p[1]-rows[i-1][1].p[1]-dy)<1e-7&&
          rows[i+1].every(({p},k)=>Math.abs(p[1]-rows[i][k].p[1]-dy)<1e-7))continue;
      }
      const q=[rows[start][0],...rows[i],rows[start][1]];
      batch.quad(...q.map(t=>t.p),up,q.map(t=>t.uv),tint);
      start=i;
    }
  }
  const lines=[-L,-13.5,-12.78,-8.5,-7.78,-3.5,-2.78,1.5,2.22,2.8,6.5,7.22,end];
  for(let j=1;j<lines.length;j++){
    const a=lines[j-1],b=lines[j],c=Math.abs(b-a-.72)<.01?'#be8179':tile;
    strip(null,-12.13,a,b,c);
    strip(-12.13,-11.68,a,b,guide);
    for(let i=0;i<6;i++)strip(-11.68+8.07*i/6,-11.68+8.07*(i+1)/6,a,b,c);
    if(a>=2.8)strip(-3.61,4.76,a,b,stone);
  }
  // Raised granite beds hold the planting off both ends of the landing.
  for(const side of [-1,1]){
    const u=side*4.18;
    block(u,y-.17,-.83,1.12,.99,6.46,stone);
    block(u,y+.82,-.83,1.18,.075,6.52,'#e4dccb');
    block(u,y+.89,-.83,.97,side<0?.42:.17,6.31,'#6a8934','hedge');
    solid(...P(u,-.83),1.14,6.46,angle);
  }
  // Brushed steel post with a yellow collar beside the first tread.
  const [x,z]=P(-3.24,3.34);
  W.cyl('metal',x,y+.1,z,.077,.81,'#a9afb1',10);
  W.cyl('plain',x,y+.74,z,.081,.098,'#efbb25',10);
  solid(x,z,.16,.16,angle);
  for(const u of [-2.16,0,2.16]){
    block(u,y+3.29,-.49,.146,.21,.48,'#737578','metal');
    block(u,y+3.26,-.49,.119,.034,.39,'#fffde6',mats.yardLamp?'yardLamp':'white');
  }
  for(const dir of [-1,1])
    sign('',...Q(3.58+dir*.054,y+2.16,-2.36),angle+dir*Math.PI/2,1.93,.84,
      {draw:noticeStrip,pixelsPerMetre:96});
  // The March 2022 view shows a row of shallow lamps on bent arms.
  // Their diffusers light up in the August 2024 view.
  const u=-5.32,steel='#c4c2b8';
  for(const v of [-1.2,-8.25,-15.3]){
    const h=grade(u,v)+lift;
    block(u,h-.09,v,.103,3.68,.103,steel,'metal');
    solid(...P(u,v),.12,.12,angle);
    // A short vertical return at the lens and a bevel at the post.
    block(u-.506,h+2.986,v,.757,.054,.054,steel,'metal');
    box('metal',...Q(u-.079,h+3.05,v),.212,.054,.054,steel,angle,0,.7854);
    block(u-.86,h+3.01,v,.054,.328,.054,steel,'metal');
    const [X,Z]=P(u-.86,v);
    W.cyl(mats.yardLamp?'yardLamp':'white',X,h+3.314,Z,.11,.118,'#faffed',8,.337);
    W.cyl('metal',X,h+3.432,Z,.354,.136,'#434c57',8,.093);
  }
}
