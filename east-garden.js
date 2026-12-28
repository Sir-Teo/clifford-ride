// 2021 Zhongcun garden photographs show bamboo discs, the vine arch,
// mushroom stools, low brick beds, a pergola and an open timber shelter.
// The planting and their arrangement on the east terrace are estimates.
const rust='#b64e2f',wood='#af7e49',dark='#343a33';
const uv=[[0,0],[0,1],[1,1],[1,0]];
const archX=848.23;

export function gardenName(g,w,h){
  g.save();g.scale(w/235,h/65);
  g.textAlign='center';g.textBaseline='middle';g.font='bold 31px "PingFang SC","Noto Sans SC",sans-serif';
  for(const [i,t] of [...'智慧种植园'].entries()){
    const x=24+i*46.5,y=23+4.57*(2-i)**2;
    for(const [r,c] of [[22,'#775535'],[20,'#dab580'],[18,'#aa825b'],[17,'#d8b380']]){
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();
    }
    g.strokeStyle='#fff1cb';g.lineWidth=1.72;g.strokeText(t,x,y+1);
    g.fillStyle='#252a46';g.fillText(t,x,y+1);
  }
  g.restore();
}

// Broad leaves around the iron ribs and hanging over the timber
// beams. Give each its own wound surface, with no extra texture.
function vine(buf,x,y,z,r,seed){
  const B=buf('plain',x,z);
  for(let i=0;i<9;i++){
    const theta=i*2.41+seed,u=Math.cos(theta),v=Math.sin(theta);
    const h=Math.sin(i*3.64+seed)*r*.618,s=r*(1+.251*Math.cos(3.24*i+seed));
    const p=(a,w,t)=>[x+s*(u*a+v*w),y+h+t*r,z+s*(v*a-u*w)];
    const colour=[.096+.029*v,.244+.094*u,.033+.02*v];
    const n=[.68*u,.725,.68*v];
    const leaf=[p(.017,0,.212),p(.499,-.535,.361),p(1.194,0,-.486),p(.561,.497,.243)];
    B.quad(...leaf,n,uv,colour);
    B.quad(...leaf.reverse(),n.map(t=>-t),uv,colour);
  }
}
function vineGate({box,solid,sign,buf},base,z,named){
  for(const d of [-.399,.399]){
    const post=(x,y,w,h,a=0)=>box('metal',archX+x,base+y,z+d,w,h,.047,dark,0,0,a);
    for(const t of [-1,1]){
      post(t*1.237,0,.052,1.916);
      solid(archX+t*1.237,z+d,.061,.061);
      for(let i=0;i<4;i++)post(t*1.237,.144+i*.42,.03,.254);
    }
    for(let i=0;i<16;i++){
      const a=(i+.5)*Math.PI/16;
      post(1.236*Math.cos(a),1.78+1.236*Math.sin(a),.267,.059,a-Math.PI/2);
    }
  }
  for(const side of [-1,1])for(let j=0;j<7;j++){
    box('metal',archX+side*1.237,base+.138+j*.267,z,.028,.033,.834,dark);
    box('metal',archX+side*1.237,base+.257+j*.267,z,.023,.026,.844,dark,0,j%2?.329:-.329);
  }
  for(let i=0;i<13;i++){
    const a=i*Math.PI/12,x=archX+1.236*Math.cos(a),h=1.796+1.236*Math.sin(a);
    box('metal',x,base+h,z,.036,.032,.832,dark);
    if(!named)continue;
    box('hedge',x,base+h+.067,z,.327,.157,.749,[.817,1.023,.564],0,0,a-Math.PI/2);
    for(const side of [-1,1])vine(buf,x,base+h+.073,z+.39*side,.219,a*7+side);
  }
  if(!named)return;
  for(const side of [-1,1])for(let i=0;i<10;i++)
    vine(buf,archX+side*1.245,base+.193+i*.18,z-.34,.239,i+side);
  for(let i=-2;i<=2;i++){
    const y=base+2.382-.046*i*i;
    box('plain',archX+i*.438,y,z-.438,.028,.644-.074*i*i,.023,wood);
  }
  sign('',archX,base+2.335,z-.477,Math.PI,2.21,.612,
    {draw:gardenName,pixelsPerMetre:155,streetPlate:true,glow:0});
}

function shelter({box,solid,buf,walls},base){
  const X=852.12,Z=703.34;
  const part=(x,y,z,w,h,d,col)=>box('plain',X+x,base+y,Z+z,w,h,d,col);
  part(0,.016,0,3.372,.148,3.226,'#98704c');
  for(const i of [-1,1])for(const j of [-1,1]){
    part(i*1.451,.122,j*1.451,.158,2.374,.158,wood);
    solid(X+i*1.451,Z+j*1.451,.164,.164);
    if(i<0)for(let k=0;k<5;k++)part(-1.544,1.24+k*.185,j*1.451,.068,.129,.122,rust);
  }
  for(const j of [-1,1]){
    for(const y of [.292,.998,2.267])part(0,y,j*1.451,3.139,.096,.109,wood);
    for(let k=-6;k<=6;k++)part(k*.203,.359,j*1.451,.062,.666,.063,wood);
    part(0,.475,j*1.152,2.687,.079,.491,'#8c5633');
    walls.push([X-1.451,Z+j*1.451,X+1.451,Z+j*1.451]);
  }
  for(const h of [.286,.984,2.264])part(1.451,h,0,.094,.111,3.116,wood);
  walls.push([X+1.451,Z-1.451,X+1.451,Z+1.451]);
  const roof=buf('plain',X,Z),corner=[[1,-1],[-1,-1],[-1,1],[1,1]];
  const p=(j,t)=>[X+corner[j%4][0]*(1.894-t*1.846),base+2.472+t*.967,
    Z+corner[j%4][1]*(1.894-t*1.846)];
  for(let i=0;i<4;i++){
    const [x,z]=corner[i],[a,b]=corner[(i+1)%4];
    part((x+a)*.918,2.355,(z+b)*.918,a===x?.12:3.79,.127,b===z?.12:3.79,'#765634');
    for(let k=0;k<12;k++){
      const t=k/12,T=(k+1)/12;
      roof.quad(p(i,t),p(i+1,t),p(i+1,T),p(i,T),[(x+a)*.227,.89,(z+b)*.227],
        uv,k%2?[.114,.102,.093]:[.175,.159,.141]);
    }
  }
  part(0,3.417,0,.219,.116,.219,'#5f5343');
}

function plots({box,solid,buf,compact},base){
  const plants=buf('plain',848,702);
  // A whorl of overlapping leaves gives the outer cabbage and the
  // tightly folded pale centre different silhouettes viewed from above.
  function rosette(x,z,angle){
    for(const j of [0,1]){
      const n=compact?5:7;
      for(let i=0;i<n;i++){
        const a=angle+i*Math.PI*2/n+j*1.21,u=Math.cos(a),v=Math.sin(a);
        const p=(w,t,h)=>[x+w*u+t*v,base+.175+h,z+w*v-t*u];
        const b=j?.078:.105,r=j?.097:.21,Y=j?.254:.143;
        plants.quad(p(.012,-b*.36,.004),p(r,-b,Y*.85),p(r+.047,.014,Y),p(r,b,Y*.818),
          [-.48*u,.878,-.48*v],uv,j?[.227,.466,.091]:[.084,.238+.038*Math.sin(i),.056]);
      }
    }
  }
  for(const [x,z,X,Z] of [
    [841.36,702.528,843.59,704.781],[844.42,702.528,846.492,704.781],
    [841.36,705.733,843.59,708.03],[844.42,705.733,846.492,708.03],
    [850.036,697.419,853.734,700.021],[850.029,706.011,853.734,708.03]]){
    const a=(x+X)/2,b=(z+Z)/2,w=X-x,d=Z-z;
    box('plain',a,base+.017,b,w,.142,d,'#c7ae86');
    box('plain',a,base+.152,b,w-.227,.026,d-.227,'#503626');
    solid(a,b,w,d);
    for(let u=x+.44;u<X-.26;u+=.571)for(let v=z+.443;v<Z-.27;v+=.61)rosette(u,v,u+v);
    box('plain',x+.16,base+.129,b,.036,.469,.06,'#82644a');
    box('plain',x+.16,base+.423,b,.028,.161,.309,'#f1d57a');
  }
}

function trellis({box,cyl,solid,buf},base){
  for(const [x,z] of [[844.16,696.79],[851.87,694.176]]){
    const seat=(u,v,r,h,c)=>{
      cyl('plain',u,base+.03,v,r*.59,h,c,9,r*.385);
      cyl('plain',u,base+h,v,r,r*.336,c,12,r*.89);
    };
    seat(x,z,.396,.438,'#f6ca0b');solid(x,z,.69,.69);
    for(let i=0;i<4;i++){
      const t=i*Math.PI/2,u=x+.716*Math.cos(t),v=z+.716*Math.sin(t);
      seat(u,v,.162,.235,i%2?'#2289bf':'#63b235');
      solid(u,v,.308,.308);
    }
  }
  for(const [x,z] of [[841.8,692],[841.8,696.8],[846.5,701.6],[849.53,696.6],[849.53,692],[854.23,696.6]]){
    cyl('plain',x,base+.02,z,.297,.292,'#479458',10,.374);
    for(let k=0;k<10;k++)vine(buf,x+.125*Math.sin(2.9*k),base+.421+k*.312,z,.246,k*1.43+x);
    for(let k=-2;k<=2;k++)vine(buf,x,base+3.29,z+k*.328,.346,k*.82+z);
    cyl('plain',x,base+2.501,z+.456,.115,.19,'#9b5136',8,.149);
    box('metal',x,base+2.602,z+.456,.016,.561,.016,dark);
    vine(buf,x,base+2.709,z+.456,.208,x);
  }
}

// The hillside is fenced behind the vegetable beds.
export function teachingGarden(e,base){
  const panel=e.buf('rail',854,698);
  for(let j=0;j<6;j++){
    const z=684.84+j*3.87;
    const p=(s,h)=>[854.309,base+h,s];
    panel.quad(p(z,0),p(z+3.87,0),p(z+3.87,1.358),p(z,1.358),[-1,0,0],uv,e.lin('#58674f'));
    e.box('metal',854.301,base,z,.059,1.48,.062,dark);
  }
  e.walls.push([854.31,684.84,854.31,708.06]);
  // Short hedges flank the entrance. Leave the centre clear between
  // the two arches and grass under each of the sets of tables.
  const turf=e.buf('kerb',848,696);
  for(const [a,b,c,d] of [[840.85,690.55,846.96,702.02],[849.56,690.55,854.29,697.1]]){
    const p=[[a,b],[a,d],[c,d],[c,b]];
    turf.quad(...p.map(([x,z])=>[x,base+.017,z]),[0,1,0],p.map(([x,z])=>[x*.282,z*.282]),[.173,.289,.072]);
    e.box('hedge',(a+c)/2,base,b,c-a,.371,.497,[1.412,1.492,.872]);
    e.solid((a+c)/2,b,c-a,.497);
    for(let x=a+.203;x<c;x+=.451)vine(e.buf,x,base+.379,b,.289,x*5);
  }
  vineGate(e,base,690.35,true);
  vineGate(e,base,700.69,false);
  shelter(e,base);
  plots(e,base);
  trellis(e,base);
}
