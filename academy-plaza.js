// Clifford School, three separate porticos around the circular lawn.
// Dimensions in metres. See docs/academy-plaza.md for the photo match.
const X=307.65,Z=-152.45,PI=Math.PI;
const white='#edece7',stone='#d6cdb9',shade='#bcbcb4',teal='#568988',alloy='#b3babc';
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function academyPlazaBlocked({x,z,k,s=1}){
  if(k>4||z< -198||z> -124)return false;
  const r=k<2?3.3*s:k===2?.8*s:.6;
  return Math.hypot(x-X,z-Z)<25.7+r||
    (x>=297-r&&x<=318+r&&z>=-190&&z<=-125)||
    (x>=327-r&&x<=342&&z>=-166-r&&z<=-142+r);
}

function courtyard({patch,ground,cyl,rng}){
  const rnd=rng(5777);
  // The approach road (409) sits 13 cm above the terrain. Cover the
  // narrow paths at 9 cm but leave the motor surface and its kerbs clear.
  patch(254,-190,342,-125,21,(g,w,d)=>{
    const x=X-254,z=Z+190,disc=(u,v,r,c)=>{
      g.beginPath();g.arc(u,v,r,0,PI*2);g.fillStyle=c;g.fill();
    };
    g.fillStyle='#888985';g.beginPath();g.ellipse(13,36,13.7,24,0,0,PI*2);g.fill();
    g.fillStyle='#627e41';g.beginPath();g.ellipse(14,35,3.7,12,0,0,PI*2);g.fill();
    g.save();g.translate(x,z);
    g.beginPath();g.arc(0,0,24.6,0,2*PI);g.moveTo(-27,-34);
    g.rect(-27,-34,54,58);g.rect(-30,-4,64,8);g.rect(-8,-37,16,64);g.clip();
    g.fillStyle='#cdbfa8';g.fillRect(-31,-38,w,d+2);
    // Four broad straight walks. Thin dark mortar joints remain visible
    // where the paving changes to concentric courses around the lawn.
    g.lineWidth=.037;g.strokeStyle='#918777';g.beginPath();
    for(let i=-110;i<=110;i++){
      g.moveTo(i*.33,-38);g.lineTo(i*.33,29);
      g.moveTo(-31,i*.33);g.lineTo(35,i*.33);
    }
    g.stroke();
    for(const a of [-1,1])for(const b of [-1,1]){
      g.save();g.scale(a,b);g.beginPath();
      g.moveTo(3.18,6.7);g.lineTo(3.18,20.18);g.arc(0,0,20.43,1.415,.16,true);
      g.lineTo(6.72,3.25);g.arc(0,0,7.46,.451,1.122);g.closePath();
      g.fillStyle='#657e42';g.fill();g.lineWidth=.22;g.strokeStyle='#a59886';g.stroke();g.restore();
    }
    disc(0,0,7.12,'#b99c83');
    for(let i=0;i<12;i++){
      const r=6.97-i*.329,n=Math.round(r*20);
      disc(0,0,r,i===1||i===10?'#bda18c':'#d4c7af');
      g.beginPath();g.arc(0,0,r,0,2*PI);
      for(let j=0;j<n;j++){
        const a=(j+.5*(i%2))*2*PI/n,u=Math.cos(a),v=Math.sin(a);
        g.moveTo(u*r,v*r);g.lineTo(u*(r-.33),v*(r-.33));
      }
      g.stroke();
    }
    for(let i=0;i<8600;i++){
      g.fillStyle=i%2?'#47312712':'#fff9e51a';g.fillRect(rnd()*66-31,rnd()*67-38,.085,.064);
    }
    g.restore();
  },.116);
  const y=ground(X,Z);
  cyl('plain',X,y+.04,Z,3.21,.175,'#b6ab98',80);
  cyl('white',X,y+.215,Z,3.2,.046,stone,80);
  cyl('hedge',X,y+.242,Z,3.045,.038,[.68,.84,.52],80);
}

// Local u increases to the viewer's right. v projects toward the plaza.
// Keep the windows normal to each surveyed wall, including the shallow arc.
function face(W,x,z,nx,nz,y){
  const yaw=Math.atan2(nx,nz),point=(u,h,v)=>[x+u*nz+v*nx,y+h,z-u*nx+v*nz];
  function block(u,h,v,w,H,d,c=white,m='plain',tilt=0){
    W.box(m,...point(u,h,v),w,H,d,c,yaw,0,tilt);
  }
  function pane(u,h,v,w,H,doors=false){
    const l=u-w/2,r=u+w/2;
    W.buf('foyer',x,z).quad(point(l,h,v),point(r,h,v),point(r,h+H,v),point(l,h+H,v),
      [nx,0,nz],uv,doors?[.39,.46,.47]:[.85,.94,.96]);
    const n=doors?6:Math.max(3,Math.round(w/.86));
    for(let i=0;i<=n;i++)block(l+w*i/n,h,v+.038,i===0||i===n?.083:.047,H,.072,alloy,'metal');
    for(const t of [0,.76,1])block(u,h+t*H-.028,v+.045,w,.056,.082,alloy,'metal');
    if(doors){
      block(u,h+.35,v+.05,w,.072,.083,alloy,'metal');
      for(const a of [-1,1])block(u+a*.13,h+.85,v+.116,.042,.53,.07,stone,'metal');
    }else block(u,h-.136,v+.097,w+.22,.14,.31,shade);
  }
  function pier(u,v,w,d,H){
    const [a,,b]=point(u,0,v);
    block(u,-.43,v,w,H+.43,d);
    block(u,.03,v,w+.026,.19,d+.026,shade);
    W.solid(a,b,w,d,yaw);
  }
  function shaft(u,v,h,H,r){
    const [a,t,b]=point(u,h,v);
    W.cyl('plain',a,t,b,r,H,stone,14);
    W.cyl('white',a,t+H-.19,b,r+.046,.19,white,14);
    if(h<.1)W.solid(a,b,2*r,2*r);
  }
  return {x,z,y,nx,nz,yaw,point,block,pane,pier,shaft};
}

function classrooms(W,id,t){
  const p=t.p,floors=t.floors,H=(t.top-t.lo-.85)/floors,upper=id===5776;
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[a,b]=p[(i+1)%p.length],L=Math.hypot(a-x,b-z);
    if(upper?Math.min(z,b)<-196||Math.max(z,b)>-188:Math.min(z,b)<-125.51||Math.max(z,b)>-125.09)continue;
    if(L<.45)continue;
    const nx=(z-b)/L,nz=(a-x)/L;
    if(upper?nz<.5:nz>0)continue;
    const {block,pane}=face(W,(x+a)/2,(z+b)/2,nx,nz,t.lo);
    const n=Math.max(1,Math.round(L/4.65)),pitch=L/n;
    for(let j=0;j<n;j++){
      const u=(j+.5)*pitch-L/2,dist=Math.abs((x+a)/2+u*nz-X);
      if(upper&&dist<4.5)continue;
      for(let f=0;f<floors;f++){
        if(!f&&dist<4.45)continue;
        const h=H*f;
        pane(u,h+.83,.112,pitch-.78,H-1.23);
        if(upper&&f)block(u,h-.42,.067,pitch-.74,1.105,.136,teal,'metal');
      }
      block(u-pitch/2+.14,.13,.11,.24,H*floors,.27);
      if(!upper&&j%3===0)block(u,H*floors-.28,.62,pitch+.16,.25,1.58);
    }
    block(0,H*floors,.32,L+.15,.25,.74);
    block(0,t.top-t.lo-.12,.096,L+.04,.143,.29,shade);
  }
  if(upper){
    // Flat projecting centre stack above the shallow curve. Raised
    // square panels on each spandrel, matching the upper school photo.
    const {block,pane}=face(W,X,-188,0,1,t.lo);
    block(0,.03,-.335,8.98,H*floors+ .54,.86);
    for(let f=1;f<floors;f++){
      const h=f*H;
      pane(0,h+.74,.24,6.56,H-1.05);
      block(0,h-.4,.411,7.4,1.11,.45);
      block(0,h-.19,.667,.81,.81,.136,stone);
    }
    for(const a of [-1,1])block(3.45*a,3.2,.26,.36,H*floors-3.6,.27);
    block(0,H*floors,.41,9.22,.27,.9);
  }else{
    const {block}=face(W,X,-125.3,0,-1,t.lo);
    block(0,H*floors+.03,.83,10.52,.37,2.15,white);
    for(const s of [-1,1])block(3.8*s,H*(floors-1),.79,.34,H+.07,.37);
  }
}

function administration(W,t){
  const {block,pane}=face(W,339,-156.75,-1,0,t.lo);
  const H=(t.top-t.lo-.95)/4;
  for(const s of [-1,1]){
    const extent=s===1?27.75:27.25,w=(extent-9.25)/4;
    for(let j=0;j<4;j++){
      const u=s*(9.25+w*(j+.5));
      for(let f=0;f<4;f++)pane(u,.83+f*H,.14,w-1.06,H-1.38);
      block(u-w/2+.24,.03,.18,.29,H*4,.37);
    }
    for(const h of [H,H*4])block(s*(extent+9.25)/2,h,.46,extent-9.25,.262,1.05);
  }
  const rear=face(W,342,-156.75,-1,0,t.lo);
  for(let j=-1;j<=1;j++)for(let f=1;f<4;f++)rear.pane(j*5.9,.82+f*H,.11,5.12,H-1.24);
  rear.block(0,H*4,.68,18.4,.31,1.62);
}

// Shallow curved pediment at Administration, straight pitched lintels
// at both Elementary entrances. A simplified medallion separates the
// Chinese characters above the English lettering.
function pediment(W,F,admin,h,r){
  const {point,nx,nz,block,yaw}=F,n=admin?24:2,rise=admin?1.57:1.06;
  const q=W.buf('plain',F.x,F.z),p=u=>h+.71+rise*(admin?1-(u/r)**2:1-Math.abs(u/r));
  for(let i=0;i<n;i++){
    const l=-r+i*2*r/n,b=l+2*r/n,A=p(l),B=p(b);
    for(const v of [-.42,.62]){
      q.quad(point(l,h,v),point(b,h,v),point(b,B,v),point(l,A,v),
        [nx*Math.sign(v),0,nz*Math.sign(v)],uv,W.lin(white));
    }
    block((l+b)/2,(A+B)/2-.045,.1,Math.hypot(b-l,B-A)+.018,.12,1.18,shade,'plain',Math.atan2(B-A,b-l));
  }
  for(const s of [-1,1])block(s*r,h,.1,.066,.75,1.047);
  // Central mark is intentionally schematic. No image assets needed.
  W.sign('',...point(0,h+.77,.693),yaw,1,1,{glow:.07,draw:(g,w)=>{
    const c=w/2;
    for(const [scale,col] of [[.95,'#b39852'],[.84,'#304981'],[.61,'#dbbc6c'],[.51,'#416288']]){
      g.fillStyle=col;g.beginPath();g.arc(c,c,c*scale,0,2*PI);g.fill();
    }
    g.fillStyle='#f9db81';g.font='bold '+w*.46+'px Georgia,serif';g.fillText('C',c,c);
  }});
  const opts={serif:true,fg:'#33302e',fill:.8,glow:.12};
  for(const s of [-1,1])W.sign(admin?(s<0?'行 政':'大 楼'):(s<0?'小':'学'),
    ...point((admin?1.36:.96)*s,h+.76,.676),yaw,admin?1.58:.81,.67,opts);
  W.sign(admin?'ADMINISTRATION':'ELEMENTARY',...point(0,h-.09,.692),yaw,admin?6.5:5.76,.675,opts);
}

function portal(W,id,x,z,nx,nz,depth){
  const admin=id===5777,base=W.ground(x,z)+.13;
  const F=face(W,x,z,nx,nz,base),{block,pane,pier,shaft}=F;
  const lintel=admin?8.54:5.18,clear=admin?3.76:4.02;
  // Columns flank an open, walkable approach. At the back, the
  // vestibule glazing ends just in front of the solid school wall.
  block(0,clear,-depth/2,15.8,.29,depth+.68,shade);
  block(0,clear+.29,-depth/2,15.92,.12,depth+.76);
  for(const side of [-1,1]){
    for(const u of [4.44,7.49])pier(u*side,0,u<5?1.25:1.39,1.02,lintel+.16);
    shaft(2.83*side,-1.31,-.22,admin?8.63:4.33,.286);
    if(depth>8)shaft(2.83*side,-depth+.92,-.21,clear+.2,.243);
    // Shaded returns and slender side lights frame the entrance.
    block(3.6*side,-.24,-depth+.45,.53,clear+.24,.98,stone);
    pane(2.59*side,.083,-depth+.28,1.21,3.21);
    if(!admin)block(5.94*side,4.39,.56,.72,.73,.19,stone);
  }
  block(0,-.12,-depth+.104,6.88,clear+.12,.16,'#2a3436','metal');
  pane(0,.064,-depth+.287,3.71,3.25,true);
  if(admin){
    for(const s of [-1,1]){
      // The two projecting side bays contain frosted gridded lights.
      block(5.94*s,4.14,-.31,3.21,4.49,.68);
      pane(5.94*s,5.11,.13,2.57,2.67);
      block(5.94*s,4.35,.19,.91,.66,.22,white);
    }
    block(0,4.11,-1.85,8.56,4.54,.68);
    for(const u of [-2.55,0,2.55])pane(u,5.01,-1.49,2.39,2.87);
    block(0,8.01,-.74,15.9,.43,2.57);
    // Paired tall supports in front of the central glazed bay.
    for(const s of [-1,1])shaft(2.83*s,-.014,-.21,8.24,.314);
  }
  block(0,lintel-.54,.034,16.02,.68,1.12);
  for(const s of [-1,1])block(s*6.31,lintel+.124,.02,3.78,.18,1.27);
  block(0,lintel-.49,.586,9.48,.53,.077);
  pediment(W,F,admin,lintel,admin?6.22:4.91);
}

// Four open galleries. The piers stop on either side of the four
// pedestrian spokes, with the driveway open at the west end.
function galleries(W){
  const rnd=W.rng(408),plants=[];
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const R=sz<0?23.42:20.96,lo=sz<0?.4:.44,hi=1.205;
    const n=6,points=[];
    for(let i=0;i<=n;i++){
      const a=lo+(hi-lo)*i/n;
      points.push([X+sx*23.81*Math.cos(a),Z+sz*R*Math.sin(a)]);
    }
    const top=W.ground(X,Z)+3.63;
    for(let i=0;i<=n;i++){
      const [x,z]=points[i],y=W.ground(x,z);
      W.cyl('plain',x,y-.23,z,.232,top-y+.24,stone,12);
      W.solid(x,z,.46,.46);
      W.cyl('white',x,top-.18,z,.31,.18,white,12);
      if(i===n)continue;
      const [u,v]=points[i+1],yaw=Math.atan2(z-v,u-x),len=Math.hypot(u-x,v-z);
      const beam=(h,d,H,c,m='plain')=>W.box(m,(x+u)/2,top+h,(z+v)/2,len+.28,H,d,c,yaw);
      beam(0,2.44,.24,shade);
      beam(.236,2.57,.132,white);
      // Vines are densest beside Administration.
      if(sx>0||i%3===0){
        beam(.34,2.29,.13+rnd()*.24,[.48,.68,.34],'hedge');
        const h=.36+rnd()*.7;
        W.box('hedge',x+.08,top+.5-h,z,.63,h,.61,[.56,.72,.43],yaw);
      }
    }
    const x=X+sx*18,z=Z+sz*17.65;
    plants.push({x,z,k:0,s:sx>0?.94:.72});
    if(sx>0)plants.push({x:335.35,z:Z+sz*18.39,k:0,s:1.05});
  }
  return plants;
}

export function makeAcademyPlaza(W){
  const tops=[5776,767,5777].map(id=>W.tops.find(t=>t.academy===id));
  if(tops.some(t=>!t))return [];
  courtyard(W);
  classrooms(W,5776,tops[0]);
  classrooms(W,767,tops[1]);
  administration(W,tops[2]);
  portal(W,5776,X,-174.15,0,1,13.85);
  portal(W,767,X,-132.36,0,-1,7.06);
  portal(W,5777,330.14,-153.28,-1,0,11.86);
  return galleries(W);
}
