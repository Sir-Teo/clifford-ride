// Street-facing entrances only. The opposite two doors of each broad roof
// face 八街 and retain that street's original short suspended canopies.
export const onNinth=g=>g.row===17&&g.front===1||g.row===18&&g.front===-1;
const uv=[[0,0],[1,0],[1,1],[0,1]];
const iron='#25292a',white='#f3f0e8';

// Two small glazed lanterns on the outer faces of the entrance columns.
// Join tapered panes to the black hood without a new glass texture.
function lantern({buf,lin},x,y,z,f){
  const b=buf('metal',x,z),P=(u,h,v)=>[x+u,y+h,z+f*v];
  const dark=lin(iron),frost=lin('#e2dbc7');
  // Reuse the lane's dusk fade for just the four panes. The globe
  // material is single sided, so wind the rear and left faces outward.
  const pane=buf('gateGlobe',x,z);
  function quad(p,c=dark,n=[0,0,f]){
    if(c===frost){
      if(n[2]<0||n[0]*f>0)p.reverse();
      pane.quad(...p,n,uv,c);
    }else b.quad(...p,n,uv,c);
  }
  quad([P(0,-.048,-.015),P(0,-.048,.164),P(0,-.007,.164),P(0,.063,-.015)],dark,[1,0,0]);
  for(const s of [-1,1]){
    const side=[s,0,0];
    for(const [a,h,v,H,w,c] of [[.047,0,.073,.176,.073,frost],[.09,.176,.082,.248,.014,dark]]){
      const r=a+.009;
      quad([P(-a,h,.151+s*v),P(a,h,.151+s*v),P(w,H,.151+s*w),P(-w,H,.151+s*w)],c,[0,0,s*f]);
      quad([P(a*s,h,.151-v),P(a*s,h,.151+v),P(w*s,H,.151+w),P(w*s,H,.151-w)],c,side);
      if(c===frost)quad([P((a-.009)*s,h,.153+v),P(r*s,h,.153+v),P((w+.007)*s,H,.153+w),P((w-.009)*s,H,.153+w)]);
    }
  }
  quad([P(-.051,0,.23),P(.051,0,.23),P(.051,-.031,.21),P(-.051,-.031,.21)]);
}

function arch({buf,lin},x,y,z,f,w,top){
  const b=buf('white',x,z);
  const P=(t,d,h=2.196+.34*(1-t*t))=>[x+t*w,y+h,z+d*f];
  const trim=lin(white),shade=lin('#c9bdac');
  for(let j=0;j<10;j++){
    const l=.2*j-1,r=l+.2,slope=.34*(l+r)/w,L=Math.hypot(1,slope);
    b.quad(P(l,0),P(r,0),P(r,0,top),P(l,0,top),[0,0,f],uv,trim);
    b.quad(P(l,-.228),P(r,-.228),P(r,0),P(l,0),[-slope/L,-1/L,0],uv,shade);
  }
}

// Shallow three-sided hip, with lapped clay rolls along the front edge.
// The back abuts the house below the sill, rather than piercing the window.
function hood({buf,lin},x,y,z,f){
  const b=buf('white',x,z),P=(u,d,h)=>[x+u,y+h,z+d*f];
  const tile=lin('#b66249'),shadow=lin('#824233'),sun=lin('#d78062');
  const w=1.33,d=1.343,h=.455;
  const A=P(-w,d,0),B=P(w,d,0),C=P(.39,0,h),D=P(-.39,0,h);
  b.quad(A,B,C,D,[0,.956,.292*f],uv,tile);
  for(const s of [-1,1]){
    const n=[s*.435,.9,0];
    b.quad(P(s*w,0,0),P(s*w,d,0),P(s*.86,d/2,h/2),P(s*.39,0,h),n,uv,tile);
  }
  for(let j=0;j<16;j++){
    const u=(j-7.5)*.166,L=Math.min(1,(w-Math.abs(u)-.047)/.94);
    const p=(q,t)=>P(u+q*.042,d*(1-t),h*t+(q?.002:.038));
    for(const q of [-1,1])b.quad(p(q,0),p(0,0),p(0,L),p(q,L),
      [q*.638,.737,.225*f],uv,q>0?sun:tile);
    b.quad(p(-1,0),p(0,0),p(1,0),P(u,d,-.018),[0,0,f],uv,shadow);
  }
}

export function ninthPorch(env,g,base,compact=false){
  if(!onNinth(g))return;
  const {x,z,front:f,partition:s,rowPlan,seed}=g;
  const {box,buf,lin,ground}=env;
  const door=x+f*rowPlan.mirror*(rowPlan.jamb-1.18)/2;
  const depth=(s?6.38:4.18)+(compact?.153:0);
  const Z=d=>z+f*(depth+d);
  const block=(u,h,d,w,H,D,c=white,k='white')=>box(k,door+u,base+h,Z(d),w,H,D,c);
  const panel=(u,h,d,w,H,c)=>block(u,h,d,w,H,.036,c,'metal');
  const arched=s?seed%8===0||seed%8===5:rowPlan.arch;
  const post=s?.957:(1.13+rowPlan.jamb-.138)/2,mid=s?0:.044;
  const end=s?1.193:1.766,top=s?2.675:2.94;
  if(compact){
    if(!s)compactReturn(env,g,base);
    if(s?seed%8<5:rowPlan.upperIron){
      const X=x+(s??1)*2.517,V=g.edge-f*.442;
      box('hedge',X,ground(X,V)-.15,V,1.33,1.11,.641,[.65,.66,.397]);
      ninthSpray(env,g,s??1);
    }
    // Mask the generic atlas door and run casements to either jamb.
    const wall=buf('compactHome',x,z);
    const P=(u,h)=>[x+u,base+h,Z(0)];
    const strip=(l,r,t)=>wall.quad(P(l,-.016),P(r,-.016),P(r,3.094),P(l,3.094),
      [0,0,f],[[t,.002],[t+.244,.002],[t+.244,.185],[t,.185]],lin(white),seed+(l<0?5:0));
    const offset=door-x;
    if(s)strip(-4.149,offset-.94,.503);
    strip(offset+.955,s?4.149:4.79,.003);
    block(0,-.08,.004,1.936,3.168,.039,'#e2ded2');
    block(0,-.16,.476,1.686,.16,.967,'#d6cdbf');
    const L=Math.abs(g.edge-Z(.953))-1.92;
    const count=Math.max(2,Math.ceil((base-ground(door,g.edge)-.08)/.15));
    for(let j=0;j<count;j++){
      const d=.947+L*(j+.5)/count,Y=ground(door,Z(d));
      const top=base-(base-Y-.074)*(j+1)/count;
      block(0,Y-base-.16,d,1.694,top-Y+.16,L/count+.01,'#c1b39f');
    }
    panel(0,.006,.046,1.516,2.569,iron);
    panel(0,2.232,.086,1.315,.254,'#54716b');
    for(const i of [-1,1]){
      panel(.342*i,.066,.079,.661,2.091,seed%3?'#583d31':'#403632');
      panel(.087*i,.911,.128,.048,.315,'#ceab70');
    }
  }
  if(s||compact){
    const trim=s?2.82:3.113;
    block(mid,top,end*.52,s?2.624:1.982,trim-top,end*1.1);
    block(mid,trim-.041,end*.522,s?2.71:2.001,.064,end*1.123,'#fffbf1');
    if(s&&!arched)hood(env,door,base+trim+.026,Z(0),f);
    if(arched)arch(env,door+mid,base,Z(end),f,post-.121,top);
    for(const i of [-1,1]){
      const u=mid+i*post;
      block(u,-.87,end-.137,.245,top+.87,.274,'#e5e0d5');
      block(u,top-.172,end-.134,.31,.172,.333);
      block(u,-.151,end-.137,.304,.319,.332,'#b9b3a7');
      if(arched)block(u,2.133,end-.137,.313,.066,.328);
    }
    if(s)panel(-s*.957,1.02,end+.023,.1,.205,iron);
  }
  if(!rowPlan.service)for(const i of [-1,1])
    lantern(env,door+mid+i*post,base+1.897,Z(end),f);
}

// Compact shells have the correct L outline but no projecting terrace.
// Trace the eastern recess, including the open ends of the ironwork.
function compactReturn({box,buf,lin},g,base){
  const {x,z,rowPlan:p}=g;
  const bars=buf('metal',x,z),black=lin(iron);
  const P=(u,h,d)=>[x+u,base+h,z+d];
  for(const j of [1,2]){
    const y=j*3.16,edge=6.097,open=j===1?p.lowerIron:p.upperIron;
    box('white',...P(2.91,y-.154,5.19),3.67,.176,1.912,white);
    if(j===1)box('white',...P(4.57,-.54,5.964),.236,3.554,.246,white);
    for(const u of [1.17,4.624]){
      box('white',...P(u,y,edge-.072),.19,1.07,.19,white);
      box('white',...P(u,y+1.07,edge-.072),.248,.069,.252,white);
    }
    if(!open){
      box('white',...P(2.889,y,edge-.077),3.524,.714,.15,'#dddcd0');
      box('metal',...P(2.889,y+.738,edge-.077),3.522,.041,.047,iron);
      for(const u of [1.17,4.624])box('white',...P(u,y,5.116),.134,.714,1.77,white);
      continue;
    }
    for(const end of [-1,0,1]){
      const count=end?1:2,span=end?1.71:3.404;
      const at=(t,h)=>end?P(end<0?1.17:4.624,y+h,4.315+t):P(1.187+t,y+h,edge-.069);
      function rail(a,h,b,H){
        const L=Math.hypot(b-a,H-h),dx=.019*(H-h)/L,dy=.019*(a-b)/L;
        bars.quad(at(a-dx,h-dy),at(a+dx,h+dy),at(b+dx,H+dy),at(b-dx,H-dy),[end,0,end?0:1],uv,black);
      }
      rail(0,.119,span,.119);rail(0,.99,span,.99);
      for(let i=0;i<count;i++){
        const a=i*span/count,b=a+span/count;
        rail(a,.117,b,.99);rail(a,.99,b,.117);rail(a,.03,a,1.01);
      }
    }
  }
}

// Angled flowering shoots grow from the existing hedge. The three fan
// angles avoid turning edge-on simultaneously as the bike goes by.
export function ninthSpray({ground,buf},g,side){
  const {x,z,front:f,edge,seed}=g;
  const u=x+side*2.286,d=edge-f*.454,y=ground(u,d);
  const b=buf('dquFoliage',x,z);
  for(let i=0;i<18;i++){
    const t=i/17-.5,q=Math.cos(i*8.42+seed),k=i%3-1;
    const h=.68+.129*q-.61*t*t,w=.155+.027*q;
    const P=(s,r)=>[u+t*.82+r*(t*.79+q*.18)+s*w,y+.867+h*r,d+s*.123*k+r*f*.21];
    const a=i%4===0?.021:.004,v=i%4===0?.006:.506;
    b.quad(P(-1,0),P(1,0),P(1,1),P(-1,1),[-k*.537,.385,f*.754],
      [[a,v],[a+.222,v],[a+.222,v+.488],[a,v+.488]],[.81+.154*q,.46+.05*q,.55]);
  }
}
