// Small things outside the primary school, from the school's community
// photographs of 2025 and 2026. See docs/school-front-fittings.md.
const TAU=Math.PI*2,uv=[[0,0],[1,0],[1,1],[0,1]];

// ---- the round tiled seat under the big tree by the 小学 portico
export const seat={x:323.72,z:-128.92,r:1.78,h:.63};
export function treeSeat(W){
  const {x,z,r,h}=seat,y=W.ground(x,z)+.116,n=W.compact?16:28;
  const tile=W.buf(W.mats?.northTile?'northTile':'white',x,z),rim=W.buf('plain',x,z),soil=W.lin('#5a4a38');
  const at=(i,R,H)=>[x+R*Math.cos(i*TAU/n),y+H,z+R*Math.sin(i*TAU/n)];
  const around=TAU*r/.484;
  for(let i=0;i<n;i++){
    const a=(i+.5)*TAU/n,N=[Math.cos(a),0,Math.sin(a)],I=[-N[0],0,-N[2]],j=i+1;
    const u=i/n*Math.round(around),v=j/n*Math.round(around);
    tile.quad(at(j,r,-.16),at(i,r,-.16),at(i,r,h-.07),at(j,r,h-.07),N,
      [[v,0],[u,0],[u,.37],[v,.37]],W.lin('#f3efe4'),undefined,[.6,.6,1,1]);
    // Stone coping, a little proud of the tiles, worn where people sit.
    const c=W.lin(['#b9b5ab','#c4c0b6','#b1aea5'][i*5%3]),R=r+.035,q=r-.3;
    rim.quad(at(j,R,h-.07),at(i,R,h-.07),at(i,R,h),at(j,R,h),N,uv,c);
    rim.quad(at(i,q,h),at(j,q,h),at(j,R,h),at(i,R,h),[0,1,0],uv,c);
    rim.quad(at(i,q,h-.12),at(j,q,h-.12),at(j,q,h),at(i,q,h),I,uv,c,undefined,[.5,.5,.9,.9]);
    if(i%2===0)rim.quad([x,y+h-.1,z],at(i+2,q+.02,h-.1),at(j,q+.02,h-.1),at(i,q+.02,h-.1),[0,1,0],uv,soil);
  }
  for(let k=0;k<4;k++)W.solid(x,z,2*r,r*.8,k*Math.PI/4);
  // Aerial roots hang from the lateral limb. Thin and uneven.
  const root=W.buf('plain',x,z),bark=W.lin('#6b5a45');
  for(let i=0;i<(W.compact?0:16);i++){
    const a=i*2.4,R=.27+.03*i,X=x+R*Math.cos(a),Z=z+R*Math.sin(a),hi=2.9+.5*Math.sin(i*3),lo=i%3?1.25+.5*Math.cos(i*5):h-.1;
    for(const t of [0,Math.PI/2]){
      const c=.008*Math.cos(t),s=.008*Math.sin(t),b=.05*Math.sin(i*7);
      for(const d of [1,-1])root.quad([X-d*c+b,y+lo,Z-d*s],[X+d*c+b,y+lo,Z+d*s],[X+d*c,y+hi,Z+d*s],[X-d*c,y+hi,Z-d*s],[-d*Math.sin(t),0,d*Math.cos(t)],uv,bark);
    }
  }
  return Array.from({length:9},(_,i)=>{
    const a=i*TAU/9+.2,R=r-.72;
    return {x:x+R*Math.cos(a),z:z+R*Math.sin(a),k:2,s:.66+.06*Math.sin(i*4),lift:.116+h-.14,c:[.85,1.25,.5]};
  });
}

// ---- 桃李满天下 over a notice board in the east bay of the portico
export function portalNotice(W,F,u,v){
  F.block(u,3.08,v-.02,2.05,.74,.08,'#24150f');
  F.block(u,1.02,v-.02,3.0,1.72,.1,'#26211d','metal');
  F.block(u,2.72,v+.04,3.02,.035,.05,'#b9bcb8','metal');
  W.sign('',...F.point(u,2.42,v+.082),F.yaw,2.9,2.76,{glow:.12,draw(g,w,h){
    const k=w/2.9,px=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x*k,y*k,a*k,b*k)};
    // Plaque, 3.10 to 3.80 m. Gold brush characters in a red-brown border.
    px(.45,.0,2,.7,'#4c2417');px(.53,.08,1.84,.54,'#0e0c10');
    g.fillStyle='#c9a66b';g.textAlign='center';g.textBaseline='middle';
    g.font=`700 ${.34*k}px KaiTi, STKaiti, "Kaiti SC", "Noto Serif SC", serif`;
    [...'桃李满天下'].forEach((t,i)=>g.fillText(t,(.72+i*.365)*k,.36*k));
    // Notice, 1.06 to 2.70 m. Three columns of lines under leaves.
    px(0,1.1,2.9,1.62,'#a9c9b4');px(0,1.1,2.9,.3,'#4f9257');
    px(.75,1.17,1.4,.13,'#e7f1df');
    for(let c=0;c<3;c++)for(let i=0;i<13;i++)
      px(.14+c*.92,1.5+i*.08,.34+.36*Math.abs(Math.sin(i*2.3+c*4)),.022,i%4?'#55705f':'#2c4a38');
    for(let i=0;i<46;i++){
      const top=i%2,x=(i*.618%1)*2.9,y=top?1.12+.24*(i*.37%1):2.66-.14*(i*.53%1);
      g.fillStyle=['#2f7a3a','#69a84d','#3f8c4a'][i%3];g.beginPath();
      g.ellipse(x*k,y*k,.1*k,.04*k,i*1.3,0,TAU);g.fill();
    }
  }});
}

// ---- waste sorting point on the corner of the lawn walk
export const waste={x:337.78,z:-123.14,bins:[-.96,-.32,.32,.96]};
const names=[['#3c3f41','其他垃圾','Residual Waste'],['#2268b0','可回收物','Recyclable'],
  ['#1f6b4a','厨余垃圾','Food Waste'],['#cf2f30','有害垃圾','Hazardous Waste']];
export function wastePoint(W){
  const {x,z,bins}=waste,y=W.ground(338.2,z)+.057,P=(u,h,v)=>[x+v,y+h,z-u],yaw=Math.PI/2;
  const box=(u,h,v,w,H,d,c,m='plain')=>W.box(m,...P(u,h,v),w,H,d,c,yaw);
  // Plain plaster in place of the lowest window, then a steel frame.
  box(0,-.15,.06,3.5,3.9,.1,'#eceae2');
  const w=2.92,h0=.98,H=1.44;
  box(0,h0,.14,w,H,.07,'#d6dad8','metal');
  for(const s of [-1,1])box(s*(w/2-.03),h0-.04,.18,.09,H+.08,.12,'#c3c8c7','metal');
  for(const t of [h0-.04,h0+H-.05])box(0,t,.18,w+.03,.09,.12,'#c3c8c7','metal');
  const poster=(g,k,X,Y,[c,zh])=>{
    g.fillStyle=c;g.fillRect(X*k,Y*k,.34*k,.11*k);
    g.fillStyle='#fff';g.font=`700 ${.062*k}px sans-serif`;g.textAlign='center';g.textBaseline='middle';
    g.fillText(zh,(X+.17)*k,(Y+.056)*k);
  };
  W.sign('',...P(0,1.52,.18),yaw,w-.12,1.72,{glow:.1,pixelsPerMetre:200,draw(g,cw){
    const k=cw/(w-.12),px=(X,Y,a,b,c)=>{g.fillStyle=c;g.fillRect(X*k,Y*k,a*k,b*k)};
    px(0,0,2.8,1.33,'#8fd5a4');px(0,0,2.8,.3,'#1467b8');
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#f6d9de';g.font=`700 ${.125*k}px sans-serif`;g.fillText('垃圾分类新时尚  创建无废校园添活力',1.4*k,.105*k);
    g.fillStyle='#fff';g.font=`700 ${.068*k}px sans-serif`;g.fillText('Garbage Sorting, Create a Dynamic Zero-Garbage Campus',1.4*k,.235*k);
    // Four guides, in the order on the board, with rows of small pictures.
    px(.03,.34,1.56,.95,'#f6f6f0');
    [1,3,2,0].forEach((n,i)=>{
      const X=.06+i*.385;
      poster(g,k,X,.36,names[n]);
      for(let r=0;r<7;r++)for(let c=0;c<4;c++)
        px(X+.01+c*.083,.49+r*.066,.068,.05,(r*3+c*5+i)%4?'#e4e6df':['#8fb7d8','#e0a3a0','#9fc7a0','#8b8f92'][i]);
      for(let r=0;r<7;r++)px(X+.01,.98+r*.04,.2+.12*Math.abs(Math.sin(r*2+i)),.012,'#8b8d8a');
    });
    // Classroom pictures, reduced to blocks of colour.
    for(const [X,Y,a,b] of [[1.66,.36,.34,.2],[2.03,.36,.34,.2],[2.4,.36,.34,.2],[1.66,.6,.34,.22],[2.03,.6,.34,.22],[2.4,.6,.34,.22],[1.66,.88,.5,.34],[2.2,.88,.54,.34]]){
      px(X,Y,a,b,'#b9b29d');px(X,Y+b*.55,a,b*.45,'#77684f');px(X+a*.3,Y+b*.12,a*.4,b*.3,'#e9edf0');
      for(let i=0;i<9;i++)px(X+a*(.05+i*.104),Y+b*(.58+.16*(i%2)),a*.07,b*.24,i%4?'#e2bd3b':'#2a3550');
    }
    // One small card over each bin. The wall shows between them.
    bins.forEach((u,i)=>{
      const X=1.4+u-.16,[c,zh]=names[i];
      px(X,1.45,.32,.22,c);px(X+.015,1.5,.29,.12,'#f4f4ef');
      g.fillStyle='#fff';g.font=`700 ${.04*k}px sans-serif`;g.fillText(zh,(X+.16)*k,1.475*k);
      for(let j=0;j<5;j++)px(X+.03+j*.053,1.535,.04,.045,c);
    });
  }});
  // Push-lid bins. A tapered body, a wider lip and a hipped lid.
  const b=W.buf('plain',x,z),lin=W.lin;
  const hull=(u,v,rows,c,shade)=>{
    const q=rows.map(([h,a,d])=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([s,t])=>P(u+s*a/2,h,v+t*d/2)));
    for(let j=1;j<q.length;j++)for(let i=0;i<4;i++){
      const k=(i+1)%4,A=q[j-1][i],B=q[j-1][k],C=q[j][k],D=q[j][i];
      const e=B.map((t,m)=>t-A[m]),f=D.map((t,m)=>t-A[m]);
      const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n);
      b.quad(A,B,C,D,n.map(t=>t/l),uv,c,undefined,shade);
    }
    b.quad(...q.at(-1),[0,1,0],uv,c);
  };
  bins.forEach((u,i)=>{
    const c=lin(names[i][0]),lid=c.map(t=>Math.min(1,t*1.25+.01)),v=.52,U=u+.02*Math.sin(i*5);
    hull(U,v,[[0,.33,.26],[.55,.43,.34]],c,[.6,.6,1,1]);
    hull(U,v,[[.53,.48,.38],[.6,.48,.38],[.78,.36,.2]],lid);
    // The black flap hangs in the sloping front of the lid.
    const F=(s,t,d)=>P(U+s*.15,.625+t*.13,v+.19-t*.065+d);
    b.quad(F(-1,0,.012),F(1,0,.012),F(.86,1,.012),F(-.86,1,.012),[.9,.43,0],uv,lin('#1b1c1e'));
    b.quad(F(-.7,.12,.018),F(.7,.12,.018),F(.7,.36,.018),F(-.7,.36,.018),[.9,.43,0],uv,lin('#e8c5c6'));
  });
  W.solid(x+.52,z,.4,2.45);
  W.sign('',...P(0,.33,.715),yaw,2.4,.3,{glow:.1,pixelsPerMetre:170,draw(g,cw){
    const k=cw/2.4;g.textAlign='center';g.textBaseline='middle';
    bins.forEach((u,i)=>{
      const X=1.2+u,[c,zh,en]=names[i];
      if(i!==1){g.fillStyle=i?'#f6f6f2':'#151617';g.fillRect((X-.1)*k,.01*k,.2*k,.09*k);
        g.fillStyle='#f6f6f2';g.fillRect((X-.1)*k,.1*k,.2*k,.17*k)}
      g.fillStyle=i===1||!i?'#fff':c;g.font=`700 ${.045*k}px sans-serif`;g.fillText(zh,X*k,.04*k);
      g.font=`600 ${.022*k}px sans-serif`;g.fillText(en,X*k,.08*k);
      g.strokeStyle=i===1?'#dbe8f6':i?c:'#222';g.lineWidth=.014*k;g.beginPath();
      if(i<2)for(let j=0;j<3;j++){const a=j*TAU/3-Math.PI/2;g[j?'lineTo':'moveTo']((X+.055*Math.cos(a))*k,(.19+.055*Math.sin(a))*k)}
      else{g.moveTo((X-.045)*k,.14*k);g.lineTo((X+.045)*k,.235*k);g.moveTo((X+.045)*k,.14*k);g.lineTo((X-.045)*k,.235*k)}
      if(i<2)g.closePath();
      g.stroke();
    });
  }});
  // A leafy bush in a round white pot at the end of the wall.
  const s={x:338.5,z:-125.95};
  W.cyl('plain',s.x,W.ground(s.x,s.z)+.03,s.z,.25,.42,'#e6e3da',12,.33);
  W.solid(s.x,s.z,.62,.62);
  return [{...s,k:2,s:1.12,lift:.42,c:[.5,.85,.42]},{x:s.x+.03,z:s.z+.02,k:2,s:.84,lift:.98,c:[.55,.9,.45]}];
}

// ---- games painted beside the south courts
export const marks={x:391.25,ladder:-361.5,circles:[[1,-371.2],[2,-368.6],[3,-366.2],[5,-353.4]]};
const digits={1:'bc',2:'abged',3:'abgcd',5:'afgcd'};
export function courtGames({buf,ground,lin}){
  const b=buf('white',marks.x,marks.ladder),chalk=lin('#dcd5c6'),worn=lin('#c9aaa0');
  const flat=(x,z,w,d,c=chalk,a=0)=>{
    const C=Math.cos(a),S=Math.sin(a),q=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([s,t])=>{
      const u=s*w/2,v=t*d/2,X=x+u*C-v*S,Z=z+u*S+v*C;
      return [X,ground(X,Z)+.099,Z];
    });
    b.quad(...q,[0,1,0],uv,c);
  };
  // Twenty rungs and a pair of footprints at each end.
  for(let i=0;i<20;i++)flat(marks.x+.012*Math.sin(i*7),marks.ladder+(i-9.5)*.23,.98,.035,i%6===4?worn:chalk);
  for(const e of [-1,1])for(const s of [-1,1]){
    const x=marks.x+s*.13,z=marks.ladder+e*2.62;
    flat(x,z,.1,.17,chalk,.12*s);flat(x,z-.14,.08,.07,chalk,.12*s);
    for(let j=0;j<4;j++)flat(x+(j-1.5)*.03,z+.13-.012*Math.abs(j-1),.02,.03);
  }
  for(const [n,z] of marks.circles){
    const r=.43,N=20;
    for(let i=0;i<N;i++){
      const a=(i+.5)*TAU/N;
      flat(marks.x+r*Math.cos(a),z+r*Math.sin(a),.032,TAU*r/N+.005,(i+n)%9?chalk:worn,a);
    }
    // Read from the north, facing the classrooms.
    for(const k of digits[n]){
      const [u,v,w,d]={a:[0,2,2,.45],g:[0,0,2,.45],d:[0,-2,2,.45],b:[1,1,.45,2.4],c:[1,-1,.45,2.4],e:[-1,-1,.45,2.4],f:[-1,1,.45,2.4]}[k];
      flat(marks.x-.1*(n===1?0:u),z-.1*v,.1*w,.1*d);
    }
  }
}
