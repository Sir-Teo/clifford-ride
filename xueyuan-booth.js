// Small printed surfaces and shaded reflections on the 学院路 island.
// One atlas for both profiles. The changing advert and conditions of
// parking aren't legible enough to reproduce, so use place names only.
import {gate} from './gate-island.js';
import {MeshStandardMaterial} from './lib/three.module.min.js';

function artwork({mats,tx,cv}){
  if(mats.xueyuanBooth)return;
  const [c,g]=cv(1024,256);
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const words=(x,y,s,t,col='#fff5d9')=>{
    g.fillStyle=col;g.font='bold '+s+'px "Noto Sans CJK SC",sans-serif';
    g.textBaseline='middle';g.textAlign='center';g.fillText(t,x,y);
  };
  rect(0,0,1024,256,'#95252b');
  for(let i=0;i<32;i++){
    rect(32*i,0,32,113,'rgba(255,180,100,'+(.06+.05*Math.sin(i*.4))+')');
    rect(i*32+8,4,1,103,'#af3732');
  }
  rect(9,8,1006,2,'#efa97a');rect(9,103,1006,2,'#efa97a');
  words(253,54,73,'祈 福 新 邨');words(684,54,58,'学 院 路');
  for(const x of [486,883])for(const y of [34,49,64,79])rect(x,y,5,5,'#ffcf87');
  words(945,55,57,'福','#ffcf87');
  // P board, yellow information sheet and small good-luck square.
  rect(0,120,101,136,'#144481');words(28,153,53,'P','white');
  words(70,162,12,'停车场');
  // Paired pale labels beside two square marks. Their contents are blurred.
  for(const y of [182,212]){
    rect(68,y,24,24,'#b6bbc7');
    rect(73,y+5,14,14,'#637289');
    rect(8,y+7,51,3,'#c1d0dc');rect(8,y+14,37,2,'#90a8c7');
  }
  rect(7,244,86,3,'#bac7c3');
  rect(103,120,219,136,'#fcd542');words(211,141,20,'停车须知','#442a17');
  for(let i=0;i<8;i++)for(let k=0;k<23-i%3;k++)
    rect(114+k*8.5,163+i*10,7,4,'#a58029');
  // The gold character stays upright on a red diamond against dark glass.
  for(let j=0;j<112;j++){
    const w=Math.abs(56-j)*.95;
    rect(328,128+j,w+1,1,'#364448');rect(436-w,128+j,w+1,1,'#364448');
  }
  words(382,183,61,'福','#ffd463');
  // Paint the soft reflected skyline, trees and opposite pale wall behind
  // the actual sliding frames. Avoid a second camera or a cubemap.
  rect(447,120,577,136,'#758383');
  rect(447,171,577,66,'#99968a');
  for(let i=0;i<144;i++){
    const h=158+Math.sin(i*.16)*13+Math.sin(i*1.63)*3;
    rect(447+i*4,140,4,h-136,i%3?'#485c42':'#526447');
    rect(447+i*4,h+3,4,7,'#718266');
  }
  for(let i=0;i<10;i++)rect(448+60*i,132,4,80,'#4c4842');
  for(const x of [452,481,566,643,658,786,952,973]){
    rect(x,120,27,136,'rgba(14,22,24,.62)');rect(x+16,120,3,136,'#617070');
  }
  rect(447,120,577,136,'rgba(12,20,26,.32)');
  rect(447,120,577,22,'rgba(10,17,21,.43)');rect(447,220,577,36,'#2c3030');
  mats.xueyuanBooth=new MeshStandardMaterial({map:tx(c),roughness:.51});
}

export function boothPrint(env,centre,z0,north,soffit){
  artwork(env);
  const k=gate.wide/.607,l=gate.long;
  const b=env.buf('xueyuanBooth',centre,z0),Y=env.ground(centre,z0)+.22;
  function sheet(a,d,h,n,l,t,r,v){
    const uv=[[l,v],[r,v],[r,t],[l,t]].map(([u,v])=>[u/1024,1-v/256]);
    b.quad(a,d,[d[0],d[1]+h,d[2]],[a[0],a[1]+h,a[2]],n,uv,[1,1,1]);
  }
  const z=north-.218,y=soffit+.258;
  sheet([gate.banner[0],y,z],[gate.banner[1],y,z],1.10,[0,0,-1],2,2,1022,110);
  for(const s of [-1,1]){
    const x=centre-.551*k*s,Z=z0-1.395*l*s;
    sheet([x,Y+1.225,z0-1.29*l*s],[x,Y+1.225,z0+1.29*l*s],1.23,[-s,0,0],450,124,1021,253);
    sheet([centre+.493*k*s,Y+1.225,Z],[centre-.493*k*s,Y+1.225,Z],1.23,[0,0,-s],641,124,793,253);
  }
  const west=(u,v,h,w,H,...crop)=>{
    const x=centre-u*k;
    sheet([x,Y+h,z0+v*l-w/2],[x,Y+h,z0+v*l+w/2],H,[-1,0,0],...crop);
  };
  west(.613,-.305,1.233,.39,.55,2,122,98,254);
  west(.605,.792,.503,.81,.59,105,123,319,254);
  west(.567,.297,1.629,.316,.316,329,128,435,240);
}

// The two red discs above the railing face the school exit approach.
// This small sign is represented as a conventional crossed-out P.
export function exitRailSigns({buf,box,ground,lin}){
  for(const z of [-544.245,-543.12]){
    const x=240.4-.4*(z+590.3)/194.5+5.95;
    const h=ground(x,z)+2.158;
    box('metal',x,h-.964,z,.045,.98,.045,'#969999');
    const disc=buf('metal',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
    const p=(x,r,i)=>[x,h+r*Math.cos(i*Math.PI/10),z+r*Math.sin(i*Math.PI/10)];
    const red=lin('#bd272d'),white=lin('#f3eee2'),grey=lin('#959994');
    for(let i=0;i<20;i++){
      const a=(i+.5)*Math.PI/10;
      disc.quad(p(x-.032,.293,i),p(x-.032,.293,i+1),p(x+.019,.293,i+1),
        p(x+.019,.293,i),[0,Math.cos(a),Math.sin(a)],uv,grey);
      disc.quad(p(x-.032,.293,i+1),p(x-.032,.293,i),p(x-.032,.236,i),
        p(x-.032,.236,i+1),[-1,0,0],uv,red);
    }
    for(let i=1;i<19;i+=2){
      disc.quad(...[0,i,i+1,i+2].map(j=>p(x-.032,.236,j)),[-1,0,0],uv,white);
      disc.quad(...[0,i+2,i+1,i].map(j=>p(x+.019,.293,j)),[1,0,0],uv,grey);
    }
    // Flat ink on the west face, just ahead of the white centre.
    const ink=(v,y,w,H,a,c)=>{
      const point=(u,t)=>[x-(a?.04:.036),h+y+t*Math.cos(a)-u*Math.sin(a),z+v+u*Math.cos(a)+t*Math.sin(a)];
      disc.quad(point(-w,0),point(w,0),point(w,H),point(-w,H),[-1,0,0],uv,lin(c));
    };
    for(const [v,y,w,H] of [[-.069,-.145,.038,.29],[.005,.107,.14,.038],
      [.005,-.026,.14,.038],[.065,-.007,.041,.13]])
      ink(v,y,w/2,H,0,'#243748');
    ink(-.016,-.016,.256,.044,.79,'#be2829');
  }
}

// Keep the conifer inside the northern kerb and beside the eastern
// reader. Layer narrow, ragged tiers around a stem and a low planted bed.
export function boothTree({buf},X,Y,Z){
  const hedge=buf('hedge',X,Z);
  function tier(k,y,height,r,R){
    const n=11,turn=k*.85;
    const p=(i,top)=>{
      const f=(i%n)*2*Math.PI/n,a=f+turn;
      const radius=(top?R:r)*(.86+.12*Math.sin(k*23+f*5));
      const lift=top?height:height*.23*Math.cos(k+f*3);
      return [X+radius*Math.cos(a),Y+y+lift,Z+radius*Math.sin(a)];
    };
    for(let i=0;i<n;i++){
      const a=(i+.5)*2*Math.PI/n+turn,c=.53+.12*Math.cos(5*i+turn)+.025*k;
      const u=i*.238;
      hedge.quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),
        [.91*Math.cos(a),.415,.91*Math.sin(a)],
        [[u,0],[u+.06,height],[u+.2,height],[u+.238,0]],[c*.79,c,c*.94]);
    }
  }
  tier(0,.19,.42,.446,.32);
  for(let i=0;i<11;i++)tier(i+1,.49+i*.313,.658,.481-.028*i,i===10?.008:.254-.021*i);
  // Irregular upright sprays soften the silhouette. Keep them tucked
  // in at the kerb and reader, with more growth on the west side.
  for(let i=0;i<132;i++){
    const t=i/132,a=i*2.4,dx=Math.cos(a),dz=Math.sin(a);
    const h=Y+.31+t*3.57,r=.43-.33*t;
    const reach=r*(1.09+.16*Math.sin(i*17))*(dx<0?1.21:1);
    const span=.07-.029*t,lift=.24+.088*Math.cos(i*31);
    const tip=(d,v,l)=>[X+Math.min(.45,d*dx-v*dz),h+l,Z+Math.max(-.46,Math.min(.46,d*dz+v*dx))];
    const root=tip(.46*r,0,-.05),left=tip(reach*.86,-span,lift*.48);
    const end=tip(reach+.022,.004,lift),right=tip(reach*.94,span,lift*.53);
    const uv=[[0,0],[0,.14],[.1,.27],[.2,.13]],b=.65+.18*Math.cos(a*3)+.17*t;
    hedge.quad(root,left,end,right,[dx*.94,.34,dz*.94],uv,[b*.94,b,b*.82]);
    hedge.quad(root,right,end,left,[-dx*.94,.34,-dz*.94],uv,[b*.76,b*.82,b*.73]);
  }
}
