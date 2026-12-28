// Clifford School, three separate porticos around the circular lawn.
// Dimensions in metres. See docs/academy-plaza.md for the photo match.
import {classroomGlass,clippedLawns,creeper,jointLines,vineSprig} from './academy-lawn.js';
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

function courtyard({patch,ground,cyl,rng,compact,roads}){
  const rnd=rng(5777);
  // The approach road (409) sits 13 cm above the terrain. Cover the
  // narrow paths at 9 cm but leave the motor surface and its kerbs clear.
  const mesh=patch(254,-190,342,-125,compact?6:21,(g,w,d)=>{
    const x=X-254,z=Z+190,disc=(u,v,r,c)=>{
      g.beginPath();g.arc(u,v,r,0,PI*2);g.fillStyle=c;g.fill();
    };
    g.save();g.beginPath();g.ellipse(13,36,13.7,24,0,0,PI*2);g.clip();
    g.fillStyle='#9a9991';g.fillRect(0,11,27,50);
    g.fillStyle='#635c5147';
    for(let x=1;x<=27;x+=3.2)g.fillRect(x,11,.058,50);
    for(let z=12;z<=60;z+=3.6)g.fillRect(0,z,27,.058);
    g.restore();
    g.fillStyle='#627e41';g.beginPath();g.ellipse(14,35,3.7,12,0,0,PI*2);g.fill();
    g.save();g.translate(x,z);
    g.beginPath();g.arc(0,0,24.6,0,2*PI);g.moveTo(-27,-34);
    g.rect(-27,-34,54,58);g.rect(-30,-4,64,8);g.rect(-8,-37,16,64);g.clip();
    g.fillStyle='#c7bead';g.fillRect(-31,-38,w,d+2);
    // Four broad straight walks. Thin dark mortar joints remain visible
    // where the paving changes to concentric courses around the lawn.
    for(let i=-7;i<=7;i++){
      g.fillStyle='#aa645755';
      g.fillRect(i*5.28,-38,.44,68);
      g.fillRect(-31,i*5.28,66,.44);
    }
    g.lineWidth=.029;g.strokeStyle='#71685f';g.beginPath();
    for(let i=-178;i<=178;i++){
      g.moveTo(i*.22,-38);g.lineTo(i*.22,29);
      g.moveTo(-31,i*.22);g.lineTo(35,i*.22);
    }
    g.stroke();
    for(const a of [-1,1])for(const b of [-1,1]){
      g.save();g.scale(a,b);g.beginPath();
      g.moveTo(3.18,6.7);g.lineTo(3.18,20.18);g.arc(0,0,20.43,1.415,.16,true);
      g.lineTo(6.72,3.25);g.arc(0,0,7.46,.451,1.122);g.closePath();
      g.fillStyle='#657e42';g.fill();g.lineWidth=.22;g.strokeStyle='#a59886';g.stroke();g.restore();
    }
    disc(0,0,7.12,'#b99c83');
    for(let i=0;i<18;i++){
      const r=7.09-i*.217,n=Math.round(r*29);
      disc(0,0,r,i===2||i===3||i===14?'#b99783':'#d2c9b5');
      g.beginPath();g.arc(0,0,r,0,2*PI);
      for(let j=0;j<n;j++){
        const a=(j+.5*(i%2))*2*PI/n,u=Math.cos(a),v=Math.sin(a);
        g.moveTo(u*r,v*r);g.lineTo(u*(r-.217),v*(r-.217));
      }
      g.stroke();
    }
    for(let i=0;i<8600;i++){
      g.fillStyle=i%2?'#47312712':'#fff9e51a';g.fillRect(rnd()*66-31,rnd()*67-38,.085,.064);
    }
    g.restore();
    // The courtyard and lane use different triangle spacings. At the
    // bends the court can otherwise break through the sloping drive.
    const lane=roads[409];
    g.save();g.globalCompositeOperation='destination-out';g.strokeStyle='#000';
    g.lineWidth=lane.w;g.lineJoin='round';g.beginPath();
    lane.p.forEach(([x,z],i)=>i?g.lineTo(x-254,z+190):g.moveTo(x-254,z+190));
    g.stroke();g.restore();
  },.116);
  jointLines(mesh);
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
    const curtain=!doors&&H<3;
    const light=.87+.115*Math.cos((x+z+u)*1.1+h*3.7);
    const glass=light>.927?'academyPane':'academyQuiet';
    W.buf(curtain&&W.mats?.[glass]?glass:'foyer',x,z).quad(point(l,h,v),point(r,h,v),point(r,h+H,v),point(l,h+H,v),
      [nx,0,nz],uv,doors?[.39,.46,.47]:[light,light,light],undefined,[.85,.85,.71,.71]);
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
    // The compact export retains its shell. Cover the generic apartment
    // windows between the classroom bays, flush against that facade.
    if(W.compact)block(0,-.9,.024,L+.01,t.top-t.lo+.89,.076,white);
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
    const front=face(W,X,-188,0,1,t.lo),{block,pane}=front;
    block(0,.03,-.335,8.98,H*floors+ .54,.86);
    for(let f=1;f<floors;f++){
      const h=f*H;
      pane(0,h+.74,.24,6.56,H-1.05);
      block(0,h-.4,.411,7.4,1.11,.45);
      block(0,h-.19,.667,.81,.81,.136,stone);
    }
    for(const a of [-1,1])block(3.45*a,3.2,.26,.36,H*floors-3.6,.27);
    // The central bay ends in a blue crest above the top window.
    block(0,H*floors-.12,.35,9.22,1.01,.88);
    block(0,H*floors-.17,.41,9.33,.13,.96,shade);
    block(0,H*floors+.79,.41,9.33,.12,.96,shade);
    emblem(W,front,H*floors+.356,.81,.81,true);
  }else{
    const {block}=face(W,X,-125.3,0,-1,t.lo);
    block(0,H*floors+.03,.83,10.52,.37,2.15,white);
    for(const s of [-1,1])block(3.8*s,H*(floors-1),.79,.34,H+.07,.37);
  }
}

function administration(W,t){
  const {block,pane}=face(W,339,-156.75,-1,0,t.lo);
  const {floors}=t,H=(t.top-t.lo-.95)/floors;
  for(const s of [-1,1]){
    const extent=s===1?27.75:27.25,w=(extent-9.25)/4;
    if(W.compact)block(s*(extent+9.25)/2,-.85,.022,extent-9.25,t.top-t.lo+.84,.078,white);
    for(let j=0;j<4;j++){
      const u=s*(9.25+w*(j+.5));
      for(let f=0;f<floors;f++)pane(u,.83+f*H,.14,w-1.06,H-1.38);
      block(u-w/2+.24,.03,.18,.29,H*floors,.37);
    }
    for(const h of [H,H*floors])block(s*(extent+9.25)/2,h,.46,extent-9.25,.262,1.05);
  }
  const rear=face(W,342,-156.75,-1,0,t.lo);
  if(W.compact)rear.block(0,-.85,.025,18.5,t.top-t.lo+.84,.075,white);
  for(let j=-1;j<=1;j++)for(let f=1;f<floors;f++)rear.pane(j*5.9,.82+f*H,.11,5.12,H-1.24);
  rear.block(0,H*floors,.68,18.4,.31,1.62);
}

function emblem(W,front,h,depth,size,blue=false){
  // Central mark is intentionally schematic. No image assets needed.
  W.sign('',...front.point(0,h,depth),front.yaw,size,size,{glow:.07,draw:(g,w)=>{
    const c=w/2;
    for(const [scale,col] of [[.95,'#b39852'],[.84,'#304981'],[.61,'#dbbc6c'],[.51,'#416288']]){
      g.fillStyle=blue?(scale===.95||scale===.61?'#bdc8ce':'#33638a'):col;g.beginPath();g.arc(c,c,c*scale,0,2*PI);g.fill();
    }
    g.fillStyle=blue?'#e9edeb':'#f9db81';g.font='bold '+w*.46+'px Georgia,serif';g.fillText('C',c,c);
  }});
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
  emblem(W,F,h+.77,.693,1);
  const opts={serif:true,fg:'#33302e',fill:.8,glow:.12};
  for(const s of [-1,1])W.sign(admin?(s<0?'行 政':'大 楼'):(s<0?'小':'学'),
    ...point((admin?1.36:.96)*s,h+.76,.676),yaw,admin?1.58:.81,.67,opts);
  W.sign(admin?'ADMINISTRATION':'ELEMENTARY',...point(0,h-.09,.692),yaw,admin?6.5:5.76,.675,opts);
}

function portal(W,id,x,z,nx,nz,depth){
  const admin=id===5777,base=W.ground(x,z)+.13;
  const F=face(W,x,z,nx,nz,base),{block,pane,pier,shaft}=F;
  const lintel=admin?8.54:5.18,clear=admin?3.76:4.02;
  // Each approach stops at the existing school wall. The administration
  // and lower entrances frame steps. The upper one has glazed doors.
  block(0,clear,-depth/2,15.8,.29,depth+.68,shade);
  block(0,clear+.29,-depth/2,15.92,.12,depth+.76);
  for(const side of [-1,1]){
    for(const u of [4.44,7.49])pier(u*side,0,u<5?1.25:1.39,1.02,lintel+.16);
    if(!admin)shaft(2.83*side,-1.31,-.22,4.33,.286);
    if(depth>8)shaft(2.83*side,-depth+.92,-.21,clear+.2,.243);
    // Shaded returns and slender side lights frame the entrance.
    block(3.6*side,-.24,-depth+.45,.53,clear+.24,.98,stone);
    pane(2.59*side,.083,-depth+.28,1.21,3.21);
    if(!admin){
      block(5.94*side,4.01,.04,4.12,1.29,1.08,white);
      block(5.94*side,4.39,.56,.72,.73,.19,white);
    }
  }
  block(0,-.12,-depth+.104,6.88,clear+.12,.16,'#2a3436','metal');
  if(id===5776)pane(0,.064,-depth+.287,3.71,3.25,true);
  else {
    // Model the view down the passage in the last metres of the
    // approach. The visible risers stop against the mapped rear wall.
    const stairs=admin?11:2;
    for(const s of [-1,1]){
      block(s*1.94,-.1,-depth+1.45,.25,clear+.1,2.81,'#77766c');
      block(s*2.3,.05,-depth+3.27,.3,clear,.52,white);
      block(s*2.3,.03,-depth+3.27,.37,.21,.6,shade);
    }
    block(0,3.19,-depth+2.92,4.86,.62,.36,white);
    block(0,0,-depth+.21,3.83,3.31,.035,admin?'#e5e4dd':'#867d73','white');
    if(admin)for(const side of [-1,1]){
      block(side*1.48,-.08,-depth+1.41,.63,2.33,2.48,'#8b8981');
      block(side*1.48,2.22,-depth+1.41,.65,.07,2.49,white);
    }
    for(let j=0;j<stairs;j++){
      const v=-depth+.435+(stairs-1-j)*.228;
      block(0,-.09,v,admin?2.32:3.72,.26+j*.163,.24,admin?'#887d70':stone);
      block(0,j*.163+.145,v+.105,admin?2.32:3.72,.024,.063,white,'white');
    }
    if(!admin){
      for(let i=-2;i<=2;i++)block(i*.89,.36,-depth+.27,.044,2.89,.065,'#4e5353','metal');
      block(0,2.64,-depth+.31,3.74,.059,.063,'#4e5353','metal');
    }
    const [sx,,sz]=F.point(0,0,-depth+.32+stairs*.228);
    W.solid(sx,sz,admin?2.32:3.72,.16,F.yaw);
  }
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
    for(const s of [-1,1])shaft(2.39*s,-.014,-.21,8.24,.246);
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

        const count=sx>0?6:2;
        for(let k=0;k<count;k++){
          const p=(k+.5)/count,r=.23+rnd()*.71;
          creeper(W,x+(u-x)*p-sx*.91,top+.46-r,z+(v-z)*p-sz*.58,.65,r+.21,.69,rnd);
        }
      }
    }
    const x=X+sx*18,z=Z+sz*17.65;
    plants.push({x,z,k:0,s:sx>0?.94:.72});
    if(sx>0)plants.push({x:335.35,z:Z+sz*18.39,k:0,s:1.05});
  }
  for(const s of [-1,1]){
    // The tendrils obscure the join between the gallery and the portico.
    const h=W.ground(X,Z)+3.74;
    for(let i=0;i<(s<0?13:4);i++)creeper(W,329.41+.19*Math.sin(i),h-.39+i*.36,
      -153.28+s*(7.91+.16*Math.cos(i)),.42,.82,.71,rnd);
    for(let j=0;j<4;j++)creeper(W,330.77+j*1.05,h-.3,-153.28+s*8.73,.93,.75,.79,rnd);
  }
  return plants;
}

export function makeAcademyPlaza(W){
  const tops=[5776,767,5777].map(id=>W.tops.find(t=>t.academy===id));
  if(tops.some(t=>!t))return [];
  classroomGlass(W);
  vineSprig(W);
  courtyard(W);
  clippedLawns(W);
  classrooms(W,5776,tops[0]);
  classrooms(W,767,tops[1]);
  administration(W,tops[2]);
  portal(W,5776,X,-174.15,0,1,13.85);
  portal(W,767,X,-132.36,0,-1,7.06);
  portal(W,5777,330.14,-153.28,-1,0,11.86);
  return galleries(W);
}
