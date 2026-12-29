// Fang shows the lettering and ironwork. The May 2017 panoramas place
// the rectangular tablet at road 14 and the oval at road 22.
// The dimensions below cover both the tablets and their short fence returns.
// a is Three's Y rotation, +local Z faces the approaching rider.
export const breezeMonuments=[
  {x:-1101.75,z:426.56,a:-.89,w:4.32,d:1.78,name:'迎风阁',english:'THE BREEZE'},
  {x:-1129.7,z:389.86,a:2.34,w:4.32,d:1.78,name:'倚云居',english:'RAINBOW COURT',oval:true},
  {x:-1107.35,z:241.94,a:-2.292,w:4.32,d:1.78,name:'迎风阁',english:'THE BREEZE'}
];

// Preserve the sight line from the southbound lane through the
// planted wedge in front of the south booth at road 22.
export function inSignView({x,z,k}){
  return k<=2&&x>-1130&&x<-1120&&z>381&&z<390&&Math.abs(x+.96*(z-386)+1126.1)<1.69;
}
export function blocksBreezeSign(x,z,padding=0){
  if(Math.abs(x+1116)>17+padding||Math.abs(z-408)>22+padding&&Math.abs(z-242)>3+padding)return false;
  return breezeMonuments.some(m=>{
    const dx=x-m.x,dz=z-m.z,c=Math.cos(m.a),s=Math.sin(m.a);
    const u=Math.max(0,Math.abs(c*dx-s*dz)-m.w/2);
    const v=Math.max(0,Math.abs(s*dx+c*dz)-m.d/2);
    return Math.hypot(u,v)<=padding;
  });
}

const gold='#e7c782',light='#ffedb3',bronze='#a17d41',iron='#373535';
const font='"KaiTi","STKaiti","Noto Serif CJK SC","Noto Sans SC","PingFang SC","Microsoft YaHei",serif';
const full=[[0,0],[1,0],[1,1],[0,1]];

// Use the landmark sign helper for the raised lettering alone. The dark
// granite face, rim and blades of grass are solid even from a side view.
function lettering(g,w,h,m){
  const {name,english,oval}=m;
  g.save();
  g.scale(w/800,h/(oval?448:612));
  function row(text,x,y,pitch,size,family,slant){
    g.save();
    g.translate(x,y);
    g.transform(1,0,slant,1,0,0);
    g.font=(size>50?'600 ':'500 ')+size+'px '+family;
    g.textAlign='center';
    g.textBaseline='middle';
    for(const [dx,dy,col] of [[3,5,'#221a16'],[1,3,bronze],[-1,-1,light],[0,1,gold]]){
      g.fillStyle=col;
      [...text].forEach((ch,i)=>g.fillText(ch,(i-(text.length-1)/2)*pitch+dx,dy));
    }
    g.restore();
  }
  if(oval){
    row(name,400,182,161,99,font,0);
    row(english,400,280,35,45,'Arial,sans-serif',0);
  }else{
    row(name,422,210,110,100,font,-.24);
    row(english,280,303,33,36,'Arial,sans-serif',-.24);
  }
  g.restore();
}

function local(env,m){
  const {x,z,a}=m,{box,buf,ground,lin}=env;
  const c=Math.cos(a),s=Math.sin(a),base=ground(x,z);
  const point=(u,h,v)=>[x+c*u+s*v,base+h,z-s*u+c*v];
  const block=(u,h,v,w,height,d,paint,mat='plain')=>
    box(mat,...point(u,h,v),w,height,d,paint,a);
  // Extruded tablets use the same buffer as the granite base. Local
  // normals follow the outward winding on every bevel, including the oval.
  const quad=(mat,p,q,r,t,paint)=>{
    const [X,Y,Z]=p,U=q[0]-X,H=q[1]-Y,V=q[2]-Z;
    const A=r[0]-X,B=r[1]-Y,C=r[2]-Z;
    const nx=H*C-V*B,ny=V*A-U*C,nz=U*B-H*A,l=Math.hypot(nx,ny,nz);
    const n=[(c*nx+s*nz)/l,ny/l,(c*nz-s*nx)/l];
    buf(mat,x,z).quad(...[p,q,r,t].map(p=>point(...p)),n,full,lin(paint));
  };
  // Thin strips of gilt metal on the face and in the black grille.
  const stroke=(p,q,width,v,paint=gold)=>{
    const dx=q[0]-p[0],dy=q[1]-p[1],k=.5*width/Math.hypot(dx,dy);
    const offset=(p,t)=>[p[0]-t*dy*k,p[1]+t*dx*k,v];
    quad('metal',offset(p,-1),offset(q,-1),offset(q,1),offset(p,1),paint);
  };
  return {...env,point,block,quad,stroke};
}

function tablet(e,m){
  const {buf,lin,point,quad,sign}=e;
  const {oval,x,z,a}=m;
  const w=oval?2.55:2.18,h=oval?1.44:1.72,y=oval?1.19:1.105;
  const front=.345;
  const face=oval?'#494448':'#46484a',edge=oval?'#625c58':'#575856';
  const contour=oval?Array.from({length:80},(_,j)=>[Math.cos(j*Math.PI/40),Math.sin(j*Math.PI/40)]):
    [[-1,-1],[1,-1],[1,1],[-1,1]];
  const P=([u,b],v,inset)=>[u*(w/2-inset),y+b*(h/2-inset),v];
  const profile=[[.052,.024,edge],[.078,0,'#373638'],[.319,0,edge],
    [front,.025,face]];
  if(oval)profile.push([front,.056,light],[front+.006,.064,gold],
    [front+.006,.073,bronze],[front,.078,face]);
  for(let i=0;i<contour.length;i++){
    const p=contour[i],q=contour[(i+1)%contour.length];
    for(let j=1;j<profile.length;j++){
      const [V,D,colour]=profile[j-1],[v,d]=profile[j];
      quad(oval&&j>4?'metal':'plain',P(p,V,D),P(q,V,D),P(q,v,d),P(p,v,d),colour);
    }
  }
  for(const dir of [-1,1]){
    const [v,d]=dir>0?profile.at(-1):profile[0];
    const b=buf('plain',x,z),tint=lin(dir>0?face:'#3c3b3c');
    const vertex=p=>b.v(...point(...P(p,v,d)),dir*Math.sin(a),0,dir*Math.cos(a),
      .5+.5*p[0],.5+.5*p[1],...tint);
    const mid=vertex([0,0]),ids=contour.map(vertex);
    for(let i=0;i<ids.length;i++){
      const j=(i+1)%ids.length;
      b.tri(mid,ids[dir>0?i:j],ids[dir>0?j:i]);
    }
  }
  sign('',...point(0,y,front+.009),a,w,h,{day:.055,glow:.18,streetPlate:true,
    draw:(g,w,h)=>lettering(g,w,h,m)});
}

function breezeRelief({stroke,quad}){
  stroke([-.815,1.09],[-.77,1.218],.012,.365);
  stroke([-.774,1.218],[.696,1.218],.014,.365);
  // Folded tapered blades catch different highlights on their two faces.
  const blade=(x,y,reach,rise,bend,width)=>{
    const row=t=>{
      const h=rise*t+4*bend*t*(1-t);
      const slope=rise+4*bend*(1-2*t);
      const k=width*(.08+.92*Math.sin(Math.PI*t))/Math.hypot(reach,slope);
      const u=x+reach*t,v=y+h;
      return [[u+k*slope,v-k*reach,.357],[u,v,.374],[u-k*slope,v+k*reach,.357]];
    };
    let p=row(0);
    for(let j=1;j<=8;j++){
      const q=row(j/8);
      for(let t=0;t<2;t++)quad('metal',p[t],q[t],q[t+1],p[t+1],t?light:gold);
      p=q;
    }
  };
  for(const [x,scale] of [[.122,.69],[.327,.98],[.649,1.46],[.824,.82]]){
    stroke([x,.262],[x+.032*scale,.56*scale+.262*(1-scale)],.01,.36);
    for(const sign of [-1,1])for(let j=0;j<3;j++)
      blade(x+.012*j,.272+scale*j*.084,sign*scale*(.284-.047*j),
        scale*(.077+j*.044),scale*(.101-.009*j),.019);
  }
  blade(.671,.914,.179,.092,.044,.015);
  blade(.848,1.257,.124,.066,.032,.013);
}

// The hedge texture carries the dark interior. Individual new leaves
// project above the trim line, with lower russet growth along the front.
function planting({block,quad},k){
  block(k*1.688,-.16,.159,.883,.528,.801,'#f4eeb8','hedge');
  block(k*1.708,-.14,.615,.744,.363,.239,'#b06e55','hedge');
  for(let i=0;i<66;i++){
    const top=i<44,t=2.4*i+k,r=top?.344:.333;
    const x=k*1.698+r*Math.cos(t),y=(top?.36:.218)+.023*Math.cos(t*2.3);
    const z=top?.165+.379*Math.sin(1.71*t):.61+.081*Math.sin(t);
    const dx=.054*Math.sin(t),dz=.054*Math.cos(t);
    const tint=top?['#7c9e31','#638644','#486328']:['#873931','#783e38','#9c5537'];
    quad('plain',[x,y-.017,z],[x+dx,y+.029,z+dz],
      [x+1.24*dx+1.48*dz,y+.079,z+1.24*dz-1.48*dx],
      [x+dz,y+.018,z-dx],tint[i%3]);
  }
}

function border(e,m){
  const {block,stroke}=e;
  // Two fragments of the diagonal iron border, with gilt insets and
  // stepped stone piers behind the polished freestanding marker.
  block(0,-.23,-.604,4.1,.59,.277,'#b9a78e');
  for(const y of [.426,.57,1.752,1.86])block(0,y,-.59,3.81,.033,.044,iron,'metal');
  for(let i=-7;i<=7;i++)block(.232*i,.342,-.59,.021,1.546,.027,iron,'metal');
  for(const k of [-1,1]){
    const u=1.904*k;
    block(u,-.204,-.602,.328,2.224,.347,'#dbc4aa');
    for(const h of [.327,1.756,2.016])block(u,h,-.602,.382,.061,.395,'#eadbc5');
    block(u,2.076,-.602,.444,.065,.467,'#f3e4cd');
    const x=1.27*k;
    for(const span of [.35,.443])for(const side of [-1,1]){
      const outer=[x+side*span,1.17];
      const material=span<.4?gold:iron;
      for(const j of [-1,1])stroke(outer,[x,1.17+j*span],.02,-.547,material);
    }
    // Paired fan-shaped leaves in the metal diamond.
    for(const side of [-1,1]){
      stroke([x,1.009],[x+side*.206,1.24],.016,-.536);
      stroke([x+side*.206,1.24],[x+side*.088,1.22],.015,-.536);
      stroke([x+side*.088,1.22],[x,1.34],.016,-.536);
    }
  }
  if(m.oval){
    block(0,-.185,.189,1.18,.772,.298,'#3f3c40');
    block(0,-.12,.195,1.38,.304,.411,'#575251');
  }else{
    block(0,-.206,.195,2.23,.419,.445,'#605850');
    block(0,.212,.193,2.301,.037,.468,'#b7aa93');
  }
  for(const side of [-1,1])planting(e,side);
}

export function breezeSigns(env){
  for(const m of breezeMonuments){
    const e=local(env,m);
    const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([du,dv])=>{
      const [x,,z]=e.point(du*m.w/2,0,dv*m.d/2);
      return [x,z];
    });
    p.forEach((start,i)=>env.walls.push([...start,...p[(i+1)%4]]));
    border(e,m);
    tablet(e,m);
    if(!m.oval)breezeRelief(e);
  }
}
