// Unnumbered building behind the 天湖居 entrance. The mapped ground ring
// fits the broad pale roof, dark service court and blue-green southern bow.
// Four levels and the split-level entry are inferences. The square lights
// and tall piers follow the low background façade in Fang's 2011 view.
// No use, address or affiliation with the numbered towers is assumed.
import {horizonCourt,horizonGlass} from './tianhu-entry.js';
import {wallSeed} from './architecture.js';

const warm='#e8decc',chalk='#f7f1e5',stone='#a49884',shade='#736e64',
  brass='#cca569',frame='#4d5b58',aluminium='#a2b2a9',flash='#cbc9b9';
const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const lights=[[.044,.094,.092],[.063,.105,.099],[.051,.085,.092]];
const roof=13.35,bow=9.92;

export function tianhuAtrium(env,s){
  const {buf,ground,lin}=env;
  if(env.walls)horizonCourt(env);
  horizonGlass(env);
  const {x,z,p,base,seed}=s;
  const color=c=>typeof c==='string'?lin(c):c;
  const height=([X,Z])=>ground(X,Z)-base;
  const lo=Math.min(...p.map(height))-.48;
  const Q=(points,c,mat='plain',tex=uv(),id)=>{
    const [a,b,d]=points,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],
      u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2],
      n=[dy*w-dz*v,dz*u-dx*w,dx*v-dy*u],length=Math.hypot(...n);
    buf(mat,x,z).quad(...points.map(([X,Y,Z])=>[X,Y+base,Z]),
      n.map(k=>k/length),tex,color(c),id);
  };
  // Positive u follows the clockwise ring in the game's X/Z convention.
  // Positive d projects towards the street, or into the open roof court.
  const face=([X,Z],[U,V])=>{
    const len=Math.hypot(U-X,V-Z),a=(U-X)/len,b=(V-Z)/len;
    const P=(u,y,d)=>[X+a*u-b*d,y,Z+b*u+a*d];
    const grade=(u,d=0)=>ground(X+a*u-b*d,Z+b*u+a*d)-base;
    const panel=(l,r,y,Y,d,c,m,t,id)=>Q([P(l,y,d),P(r,y,d),P(r,Y,d),P(l,Y,d)],c,m,t,id);
    const shelf=(l,r,y,d,D,c,m)=>Q([P(l,y,d),P(l,y,D),P(r,y,D),P(r,y,d)],c,m);
    const trim=(l,r,y,Y,d,D,c,m)=>{
      panel(l,r,y,Y,D,c,m);
      shelf(l,r,Y,d,D,c,m);
      shelf(l,r,y,D,d,c,m);
      for(const [u,v,w] of [[l,d,D],[r,D,d]])
        Q([P(u,y,v),P(u,y,w),P(u,Y,w),P(u,Y,v)],c,m);
    };
    return {P,len,grade,panel,shelf,trim};
  };

  // Vestibule centred on the approach from the roundabout. Only a short
  // landing projects outside the outline. Rising ground meets its lip.
  function entry({panel,trim,grade},u){
    const y=Math.max(...[-2.2,2.2].map(t=>grade(u+t,1.58)))+.267;
    trim(u-2.3,u+2.3,y-.65,y,0,1.6,stone);
    trim(u-2.4,u+2.4,y-.76,y-.165,1.6,1.97,warm);
    trim(u-2.5,u+2.5,y-.83,y-.26,1.97,2.34,stone);
    panel(u-1.305,u+1.305,y,5.32,.029,frame,'metal');
    for(let j=-2;j<2;j++){
      const l=u+j*.637;
      panel(l+.023,l+.614,y+.08,y+2.39,.056,[.74,.8,.73],'foyer');
      panel(l+.023,l+.614,y+2.45,5.25,.056,[.84,.92,.86],'foyer');
    }
    for(const sign of [-1,1]){
      const q=u+sign*.12;
      trim(q-.024,q+.024,y+.61,y+1.63,.05,.136,brass,'metal');
      for(const [w,Y,h,c] of [[.44,y-.55,.85,stone],[.34,y+.3,4.97-y,chalk],[.51,5.27,.14,warm]]){
        const q=u+sign*1.61;
        trim(q-w/2,q+w/2,Y,Y+h,1.11,1.55,c);
        panel(q+w/2,q-w/2,Y,Y+h,1.11,c);
      }
    }
    // Glass door shoes, lower transom and the back of the tall canopy.
    trim(u-1.29,u+1.29,y+.02,y+.111,.062,.093,frame,'metal');
    trim(u-1.29,u+1.29,y+2.38,y+2.46,.062,.106,brass,'metal');
    for(const side of [-1,1]){
      const k=u+side*1.61;
      trim(k-.242,k+.242,y+.28,y+.38,1.086,1.59,stone);
      trim(k-.226,k+.226,5.14,5.257,1.088,1.584,warm);
      trim(k-.187,k+.187,5.09,5.14,1.091,1.58,brass,'metal');
      trim(u+side*1.31-.06,u+side*1.31+.06,y,5.29,.01,.154,stone);
      for(const h of [.82,.91])
        panel(u+(side<0?-1.265:.031),u+(side<0?-.031:1.265),y+h,y+h+.018,.069,flash,'metal');
    }
    trim(u-2.74,u+2.74,5.41,5.59,0,2.08,warm);
    trim(u-2.79,u+2.79,5.59,5.66,0,2.14,chalk);
    trim(u-2.7,u+2.7,5.34,5.41,0,2.02,shade);
    for(let j=-2;j<=2;j++)trim(u+j-.13,u+j+.13,5.318,5.34,.63,1.06,
      '#f8e8be','shoreLens');
  }

  for(let i=0;i<p.length;i++){
    const f=face(p[i],p[(i+1)%p.length]),{len,grade,panel,trim}=f;
    const glass=i>=1&&i<=8,north=i===12,h=glass?bow:roof;
    const bays=Math.max(1,Math.round(len/(glass?2.45:2.99))),step=len/bays;
    const mid=len/2;
    panel(0,len,lo,h,0,warm,'plain',uv(len/2.56,(h-lo)/2.56));
    panel(0,len,lo,.38,.009,glass?'#fcf7e9':stone,glass?'shoreStone':'pave',uv(len*.54,(.38-lo)*.48));
    if(i!==11)for(let j=0;j<bays;j++){
      const l=step*j,r=l+step,m=(l+r)/2;
      const street=Math.max(grade(l,.17),grade(m,.17),grade(r,.17));
      const frontDoor=north&&Math.abs(m-mid)<step*.5;
      // One full-height colonnade at street level. Downhill, the glass
      // curtain wall descends to the garden and the stone plinth deepens.
      const start=glass ? .54 : Math.max(.55,street+.39);
      const end=glass?9.44:10.98;
      const a=l+(glass ? .074 : .22),b=r-(glass ? .074 : .22);
      const levels=glass?[start,3.56,6.55,end]:[start,5.4,8.15,end];
      for(let k=0;k<3;k++){
        if(!k&&frontDoor)continue;
        const lower=levels[k],upper=levels[k+1]-.15;
        const id=wallSeed(seed,i*100+j,k);
        panel(a,b,lower,upper,.018,frame,'metal');
        if(glass){
          const shift=(id%5)*.023;
          panel(a+.04,b-.04,lower+.04,upper-.04,.034,
            [.58+shift,.78+shift,.75+shift],'solarium',uv(1,1));
          panel(m-.036,m+.036,lower,upper,.058,frame,'metal');
          panel(a,b,lower+.205,lower+.272,.059,aluminium,'metal');
        }else{
          if(north){
            const tint=.67+(id%8)*.038;
            panel(a+.062,b-.062,lower+.062,upper-.062,.034,
              [.81*tint,tint,.94*tint],'horizonGlass',uv(),id);
          }else panel(a+.062,b-.062,lower+.062,upper-.062,.034,lights[id%3],'dquPane',room,id);
          panel(m-.028,m+.028,lower,upper,.057,aluminium,'metal');
          panel(a,b,upper-.45,upper-.405,.06,aluminium,'metal');
        }
        trim(a-.027,b+.027,lower-.086,lower,.01,.111,glass?frame:flash,'metal');
      }
      if(glass){
        panel(l+.018,l+.123,.38,end,.074,aluminium,'metal');
        continue;
      }
      // Square pierced screens are recessed between the white pilasters.
      const span=.565;
      panel(m-span,m+span,11.54,12.67,.017,shade,'metal');
      for(let k=-2;k<=2;k++){
        const t=k*.202;
        panel(m+t-.021,m+t+.021,11.56,12.65,.044,flash);
        panel(m-.55,m+.55,12.086+t,12.124+t,.061,flash);
      }
      if(j>0){
        const bottom=grade(l,.18)-.24;
        trim(l-.162,l+.162,bottom,11.27,.008,north?.306:.18,chalk);
        if(north){
          trim(l-.25,l+.25,bottom,bottom+1.08,.007,.37,'#fbfbf6','shoreStone');
          trim(l-.263,l+.263,bottom+1.08,bottom+1.19,.007,.38,warm);
          trim(l-.229,l+.229,10.88,11.12,.014,.365,flash);
        }
        if(!north)trim(l-.212,l+.212,bottom,bottom+.87,.003,.202,stone);
        trim(l-.214,l+.214,11.1,11.27,0,.196,warm);
      }
      if(frontDoor)entry(f,mid);
    }
    // Short shadows below the fascia. At the traffic-side bevel,
    // even the projecting drip edge stays inside a 22 cm envelope.
    trim(.004,len-.004,h-.28,h-.086,0,.154,flash);
    trim(.004,len-.004,h-.086,h+.032,0,.212,chalk);
    if(!glass)trim(.004,len-.004,11,11.15,0,.204,warm);
  }

  // Roof planes. The main pale rectangle wraps a recessed service well
  // with two pale housings, a divider and a short bank of rooftop vents.
  function deck(poly,y,c){
    const B=buf('plain',x,z);
    const points=poly.map(([X,Z])=>B.v(X,base+y,Z,0,1,0,(X-x)/3,(Z-z)/3,...color(c)));
    for(let j=1;j<points.length-1;j++)B.tri(points[0],points[j],points[j+1]);
  }
  const well=[[1291.35,223.06],[1328.75,223.06],[1328.75,215.5],[1291.35,215.5]];
  const [a,b,c,d]=well;
  deck([a,p[0],p[1],p[9],p[10],b],roof,warm);
  // The southern volume is one storey lower. Close the clerestory behind
  // the barrel vault, including the full-height piers on either side.
  const rear=face(p[1],p[9]);
  rear.panel(0,rear.len,bow,roof,0,warm);
  for(let k=0;k<9;k++){
    const u=(k+.5)*rear.len/9;
    rear.panel(u-1.18,u+1.18,11.71,12.93,.026,[.84,.95,.91],'solarium');
    rear.trim(u-1.28,u+1.28,11.61,11.71,0,.145,flash);
  }
  rear.trim(0,rear.len,roof-.28,roof-.086,0,.154,flash);
  rear.trim(0,rear.len,roof-.086,roof+.032,0,.212,chalk);
  deck([p[10],p[11],c,b],roof,warm);
  deck([p[11],p[12],p[13],d,c],roof,warm);
  deck([p[13],p[0],a,d],roof,warm);
  deck(well,roof-.72,stone);
  for(const [i,q] of well.entries()){
    const {panel,len}=face(well[(i+1)%4],q);
    panel(0,len,roof-.72,roof,0,flash);
  }
  const housing=(X,Z,w,n,h,louvres)=>{
    const poly=[[X,Z+n],[X+w,Z+n],[X+w,Z],[X,Z]],y=roof-.72;
    deck(poly,y+h,warm);
    for(const [i,q] of poly.entries()){
      const {panel,len}=face(q,poly[(i+1)%4]);
      panel(0,len,y,y+h,0,flash);
      if(louvres&&i===0){
        panel(.2,len-.2,y+.14,y+h-.2,.01,frame,'metal');
        for(let t=.24;t<h-.2;t+=.13)panel(.2,len-.2,y+t,y+t+.037,.041,aluminium,'metal');
      }
    }
  };
  housing(1291.7,215.8,9.52,3.41,1.58,true);
  housing(1311.4,215.72,6.96,3.87,1.65,true);
  housing(1304.11,215.51,.27,7.54,.91,false);
  for(let j=0;j<5;j++)housing(1302.23,215.91+j*1.35,1.03,1.02,.82,false);

  // Slight barrel vault set within the bow. The three main longitudinal
  // ribs break up the reflections; lower glazing follows the mapped arc.
  deck(p.slice(1,10),bow,flash);
  const center=p[5][0],span=18.2;
  const canopy=(u,t,lift=0)=>[center+u,bow+.29+1.11*4*t*(1-t)+lift,235.68+8.65*t];
  for(let i=0;i<8;i++){
    const l=-span/2+i*span/8,r=l+span/8;
    for(let j=0;j<6;j++){
      const a=j/6,b=(j+1)/6;
      Q([canopy(l,b),canopy(r,b),canopy(r,a),canopy(l,a)],
        [.8+.055*(i%2),1,.95],'foyer');
      if(i%2===0){
        const d=i===0?0:.056;
        Q([canopy(l-d,b,.039),canopy(l+.061,b,.039),
           canopy(l+.061,a,.039),canopy(l-d,a,.039)],aluminium,'metal');
      }
      if(i===0||i===7){
        const u=i===0?l:r,A=canopy(u,a),B=canopy(u,b);
        const C=[u+center,bow,A[2]],D=[u+center,bow,B[2]];
        Q(i===0?[C,D,B,A]:[D,C,A,B],frame,'metal');
      }
    }
    const C=canopy(l,0),D=canopy(r,0);
    Q([[D[0],bow,D[2]],[C[0],bow,C[2]],C,D],frame,'metal');
    const A=canopy(l,1),B=canopy(r,1);
    Q([[A[0],bow,A[2]],[B[0],bow,B[2]],B,A],aluminium,'metal');
  }
  return {lo:base+lo,top:base+roof-.72+1.65};
}
