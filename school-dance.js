// International graduation film, 07:34–08:31. Facing the mirror, the
// windows are on the left, a green door and equipment on the right.
// The room size and entrance from the sports foyer are estimates.
import {sockets,detector} from './school-details.js';
import {Box3,Frustum,Matrix4,MeshBasicMaterial,PerspectiveCamera,Vector3,WebGLRenderTarget} from './lib/three.module.min.js';
import {ink,pearl,steel,trim,pi} from './school-fittings.js';
import {makeFoyer} from './school-entries.js';

// Place the door on the right of the gym foyer. The mirror's plane
// becomes X=2.67, the bars run east and the piano sits to the north.
const X=2.67,Z=-2.53;
export const danceViews=[
  [1.21,1.49,12.96,-3.7,-3.3,38,{turn:4,widen:.12}],
  [-2.73,1.48,3.49,202,-4,56,{turn:6}],
  [-3.84,1.28,12.91,339,-6,61],
  [-1.88,1.46,4.95,-7,-4,51],
  [2.87,1.39,11.72,35,-14,55,{turn:3}],
  [1.82,1.47,5.07,32,-7,52]
].map(([x,y,z,h,...rest])=>[X+z,y,Z-x,h-90,...rest]);
const width=11.6,depth=16.5,height=3.71,half=width/2;
const plaster='#f5ecdb',ash='#c98d56',brass='#b9965b',teal='#147964',graphite='#303032';
const left=-5.64,right=3.26,bottom=.124,top=3.12;

// A virtual eye behind the mirror looks through its physical edges. Using
// the plane itself as the near clip excludes the wall and everything behind
// it. A full off-axis frustum keeps the reflection registered at any FOV.
export function mirrorEye(camera,viewer){
  const x=Z-viewer.z,z=viewer.x-X,y=viewer.y;
  camera.position.set(X-z,y,viewer.z);
  camera.rotation.y=-pi/2;
  camera.near=z;camera.far=z+depth+1;
  camera.projectionMatrix.makePerspective(x-right,x-left,top-y,bottom-y,z,camera.far);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
}

function mirrorWall({scene,compact,mats,panel,box}){
  const target=new WebGLRenderTarget(compact?768:1408,compact?264:480);
  const mirror=mats.danceMirror=new MeshBasicMaterial({map:target.texture,color:0xe5e6df});
  const eye=new PerspectiveCamera(),clip=new Frustum(),proj=new Matrix4();
  const glass=new Box3(new Vector3(X,bottom,Z-right),new Vector3(X,top,Z-left));
  eye.name='Dance mirror';
  // The reflected camera faces +X so screen right corresponds to +Z.
  panel('danceMirror',(left+right)/2,bottom,0,right-left,top-bottom,0,pearl,[[1,0],[0,0],[0,1],[1,1]]);
  const viewer=new Vector3(),inverse=new Matrix4();
  scene.onBeforeRender=(renderer,room,camera)=>scene.userData.reflect(renderer,room,camera);
  scene.userData.reflect=(renderer,room,camera,group,layer)=>{
    if(camera===eye)return;
    viewer.copy(camera.position);
    if(group){
      group.updateMatrixWorld();
      viewer.applyMatrix4(inverse.copy(group.matrixWorld).invert());
    }
    if(viewer.x<X+.05)return;
    proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(group)proj.multiply(group.matrixWorld);
    if(!clip.setFromProjectionMatrix(proj).intersectsBox(glass))return;
    mirrorEye(eye,viewer);
    if(group){
      eye.position.applyMatrix4(group.matrixWorld);
      eye.quaternion.premultiply(group.quaternion);
      eye.layers.set(layer);
      eye.updateMatrixWorld();
    }
    const save=renderer.getRenderTarget();
    mirror.visible=false;
    try{
      renderer.setRenderTarget(target);
      renderer.render(room,eye);
    }finally{
      renderer.setRenderTarget(save);
      mirror.visible=true;
    }
  };
  mirror.addEventListener('dispose',()=>{
    target.dispose();
    delete scene.onBeforeRender;
    delete scene.userData.reflect;
  });
  for(const y of [bottom,top])box('metal',(left+right)/2,y-.021,.022,right-left+.08,.042,.049,'#bea87a');
  for(let i=0;i<=7;i++){
    const x=left+i*(right-left)/7;
    box('metal',x,bottom,.014,i===0||i===7?.042:.009,top-bottom,.034,steel);
    if(i>0&&i<7)for(const y of [.18,2.996])box('metal',x,y,.039,.048,.039,.016,trim);
  }
}

function woodFloor(W){
  const {art,plane,compact}=W;
  let seed=20919;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  art('floor',compact?768:1190,compact?1104:1700,(g,w,h)=>{
    g.fillStyle='#895b36';g.fillRect(0,0,w,h);
    const dx=w/82;
    for(let i=0;i<82;i++){
      const x=i*dx;
      for(let y=-rand()*h*.115;y<h;){
        const d=h*(.092+rand()*.082),q=Math.round(17*rand());
        g.fillStyle='rgb('+(198+q)+','+(139+q)+','+(74+q)+')';
        g.fillRect(x,y,dx-.34,d-.52);
        for(let k=0;k<11;k++){
          const u=x+rand()*dx;
          g.fillStyle=k%2?'#fff1af21':'#72471914';
          g.fillRect(u,y+rand()*.25*d,.32+rand()*.95,d*(.27+.43*rand()));
        }
        y+=d;
      }
    }
    const edge=g.createLinearGradient(0,0,w,0);
    for(const [x,c] of [[0,'#4929108e'],[.043,'#ffde8621'],[.22,'#fff6db17'],[.58,'#fff7db00'],[.92,'#57352215'],[1,'#4226169d']])edge.addColorStop(x,c);
    g.fillStyle=edge;g.fillRect(0,0,w,h);
    // Warm pools under equipment and rubber feet.
    const shade=(x,z,a,b)=>{
      g.save();g.translate((x/width+.5)*w,z/depth*h);g.scale(a*w/width,b*h/depth);
      const t=g.createRadialGradient(0,0,0,0,0,1);
      t.addColorStop(0,'#3e240e91');t.addColorStop(1,'#3e240e00');
      g.fillStyle=t;g.fillRect(-1,-1,2,2);g.restore();
    };
    for(const z of [3.9,6.29,9.76,13.33])shade(5.3,z,1.15,1.57);
    for(const x of [-4.55,-1.28,1.99])shade(x,1.03,.26,.48);
    shade(3.32,.58,.62,.59);shade(4.19,9.75,.48,.47);
    for(const y of [0,1])shade(0,y*depth,14,.53);
  });
  plane('floor',0,.003,depth/2,width,depth);
}

function windows(W){
  const {box,panel,art,compact}=W;
  let seed=2736;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // A soft treeline seen through the narrow gaps under the shades.
  art('daylight',compact?880:1500,compact?192:300,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#daefff');sky.addColorStop(.7,'#fffff4');sky.addColorStop(1,'#ccd69d');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let j=0;j<55;j++){
      const u=rnd()*w,v=h*(.7+.32*rnd());
      for(let k=0;k<36;k++){
        const col=['#a5bc76','#70925f','#9eb173','#668a52','#aacc7c'][k%5];
        g.beginPath();g.fillStyle=col+'61';
        g.arc(u+(rnd()-.5)*.29*h,v+rnd()*.16*h,.025*h+rnd()*.062*h,0,2*pi);g.fill();
      }
    }
    g.fillStyle='#fffceb63';g.fillRect(0,0,w,h);
  },true);
  const frame=(z,y,w,h,d,c,x=-half+.046)=>box('plain',x,y,z,d,h,w,c);
  for(let i=0;i<4;i++){
    const z=2.19+4.03*i;
    const u=i/4,v=(i+1)/4;
    panel('daylight',-half+.021,.84,z,3.52,2.38,pi/2,pearl,[[v,0],[u,0],[u,1],[v,1]]);
    for(const y of [.83,1.647,2.61,3.16])frame(z,y,3.54,.055,.084,trim);
    for(let j=-2;j<=2;j++)frame(z+j*.862,.84,.046,2.37,.089,trim);
    frame(z,.769,3.61,.106,.331,'#ded8c6',-half+.126);
    for(const s of [-1,1]){
      const c=z+s*.87,h=[2.13,1.87,1.03,1.1,1.52,1.33,.87,1.14][2*i+(s+1)/2];
      frame(c,3.192-h,1.695,h,.025,s===1?'#c5b9a5':'#c2b39d',-half+.143);
      frame(c,3.184-h,1.713,.028,.05,steel,-half+.151);
      frame(c,3.155,1.716,.08,.123,trim,-half+.153);
      frame(c+s*.829,1.794,.009,1.38,.013,ash,-half+.188);
    }
  }
  for(let j=0;j<=4;j++)frame(.175+4.03*j,0,.48,height,.39,plaster,-half+.09);
}

function ceiling({box,cyl}){
  const b=(...p)=>box('plain',...p);
  for(const x of [-4.94,4.94]){
    b(x,height-.358,depth/2,1.73,.372,depth,'#e6dbc4');
    for(let i=0;i<10;i++)cyl('glow',x,height-.367,.83+1.62*i,.088,.017,'#fff3c6',12);
  }
  for(let i=0;i<20;i++)b(0,height-.015,.421+i*.828,8.16,.02,.014,'#c9bdaa');
  for(let i=-4;i<=4;i++)b(i*.838,height-.016,depth/2,.014,.021,depth,'#c8bead');
  for(let j=0;j<6;j++){
    const z=1.49+j*2.68;
    for(const x of [-3.24,-1.08,1.08,3.24]){
      b(x,3.598,z,.756,.124,1.264,'#d4ccb9');
      b(x,3.575,z,.683,.034,1.17,'#aaa18f');
      for(const a of [-1,0,1])box('glow',x+.207*a,3.553,z,.137,.035,1.11,'#fffce9');
    }
    if(j%2)for(const x of [-2.16,2.16]){
      b(x,3.535,z-1.24,1.04,.18,1.01,'#e0d9c8');
      b(x,3.51,z-1.24,.947,.033,.936,'#897f6b');
      for(let k=-5;k<=5;k++)b(x+.081*k,3.49,z-1.24,.061,.037,.882,'#cfc7b8');
    }
  }
}

function curtain({box,buf,lin}){
  // Full-depth pleats and the kick gap. Three vertical spans retain the
  // sweep of each fold from the rail to the slightly flared hem.
  const cloth=buf('plain'),uv=[[0,0],[1,0],[1,1],[0,1]];
  box('metal',0,3.279,16.29,11.32,.05,.128,steel);
  let previous;
  for(let i=0;i<6;i++){
    const start=-5.55+1.85*i;
    const point=(k,j)=>{
      const s=k/36,u=j/3,a=k*pi/3+.21*Math.sin(4*u+i);
      return [start+.013+1.823*s+.044*(1-u)*(s-.5),
        .18+3.112*u+.026*Math.cos(s*2*pi+i)*(1-u),16.276+.077*Math.cos(a)+.034*Math.sin(4*s+i)*(1-u)];
    };
    for(let k=0;k<36;k++)for(let j=0;j<3;j++){
      const a=point(k,j),b=point(k+1,j),c=point(k+1,j+1),d=point(k,j+1);
      const u=b[2]-a[2],v=a[0]-b[0],l=Math.hypot(u,v);
      cloth.quad(b,a,d,c,[u/l,0,v/l],uv,lin(k%6<3?'#24242c':'#343338'));
    }
    // At 07:57.5 the short tabs bunch above the barre. Lay them over
    // the recessed seam, following the adjacent folds at each height.
    const edge=(s,y)=>{
      const sample=s>0?point:previous,t=s>0?1:35;
      const j=(y-.18)/3.112*3,k=Math.floor(j);
      const a=sample(t,k),b=sample(t,k+1),f=(y-a[1])/(b[1]-a[1]);
      return [a[0]+(b[0]-a[0])*f,y,a[2]+(b[2]-a[2])*f-.005];
    };
    if(i)for(const y of [1.24,1.54,1.84,2.15,2.66])for(const s of [-1,1])
      cloth.quad([start,y,16.296],edge(s,y-.009*s),edge(s,y+.043-.009*s),
        [start,y+.043,16.296],[-.48*s,0,-.88],uv,lin('#aa9882'));
    previous=point;
  }
}

function rails({box,cyl}){
  for(const [z,col] of [[1.03,'#dcc393'],[15.61,'#d1b990']]){
    const x=z<2?-1.28:0;
    for(const s of [-1,0,1]){
      const a=x+s*3.27;
      box('metal',a,.031,z,.078,.061,.732,steel);
      for(const u of [-1,1])box('plain',a,.005,z+u*.314,.095,.038,.106,graphite);
      cyl('metal',a,.073,z,.028,.94,steel,10);
      cyl('metal',a,.082,z,.043,.094,'#79746a',10);
      cyl('metal',a,.923,z,.046,.069,brass,10);
    }
    box('plain',x,.979,z,7.12,.056,.056,col);
  }
  for(let i=0;i<10;i++){
    const z=.982+i*1.542;
    cyl('metal',-5.277,.005,z,.076,.041,'#77736c',12);
    cyl('metal',-5.277,.042,z,.024,.946,steel,10);
    cyl('metal',-5.277,.89,z,.037,.091,'#857e71',10);
  }
  box('plain',-5.277,.979,7.96,.061,.053,14.81,'#dabc8e');
}

function entrance({box,cyl,art,panel}){
  const b=(...p)=>box('plain',...p);
  // The 08:08–08:10 frames show a narrow side leaf, a wider
  // glazed one and a pink rectangle taped across the glass.
  for(const s of [-1,1])b(4.38+s*.716,.004,-.143,.069,2.613,.444,'#34483e');
  b(4.38,2.532,-.143,1.494,.081,.444,'#34483e');
  b(4.38,-.08,-.186,1.414,.084,.401,'#c29e71');
  box('metal',4.38,.004,-.273,1.422,.005,.035,steel);
  // Fold the narrow leaf into the reveal. This also leaves enough
  // room for the trailing camera when approaching from the court.
  b(3.724,.015,-.118,.075,2.515,.311,teal);
  b(3.724,.015,-.118,.082,.149,.312,'#546f65');
  b(3.724,.015,-.266,.093,2.515,.028,'#124f43');
  const a=pi/2+.16,c=Math.cos(a),s=Math.sin(a);
  function leaf(u,y,v,w,h,d,col,m='plain'){
    box(m,5.041-c*u+s*v,y,.069+s*u+c*v,w,h,d,col,a);
  }
  leaf(.518,.017,0,1.034,2.51,.059,teal);
  leaf(.518,.017,0,1.034,.147,.07,'#546f65');
  leaf(.453,1.129,0,.401,1.237,.064,'#1c574b');
  leaf(.453,1.171,0,.35,1.16,.068,'#86ada6','glow');
  leaf(.453,1.533,0,.341,.24,.071,'#f6c1ae');
  for(const side of [-1,1]){
    leaf(.91,.862,.036*side,.062,.294,.04,steel,'metal');
    leaf(.846,1.031,.106*side,.172,.027,.046,steel,'metal');
    leaf(.91,1.006,.073*side,.037,.054,.076,steel,'metal');
  }
  for(const y of [.31,1.24,2.14])cyl('metal',5.05,y,.07,.021,.104,steel,9);
  b(4.38,2.729,.054,.511,.238,.154,ink);
  art('exit',256,108,(g,w,h)=>{
    g.fillStyle='#005839';g.fillRect(0,0,w,h);
    g.fillStyle='#c3ffa4';g.textAlign='center';g.font='bold 51px sans-serif';g.fillText('安全出口',128,54);
    g.font='bold 33px Arial';g.fillText('←  EXIT',128,94);
  },true);
  panel('exit',4.38,2.746,.136,.479,.199);
  for(const x of [3.49,5.23]){
    b(x,1.147,.06,.137,.201,.097,trim);b(x,1.20,.112,.088,.067,.029,ink);
  }
  // A chair beside the door and a wheeled trolley for drinks.
  for(const x of [3.093,3.544])for(const z of [.43,.872])
    cyl('metal',x,.011,z,.014,.437,steel,8);
  b(3.318,.437,.641,.496,.061,.493,'#253b3c');
  b(3.318,.514,.398,.48,.426,.064,'#344748',0,-.056);
  for(const x of [3.122,3.515])cyl('metal',x,.403,.419,.012,.412,steel,8);
  // A dark cover hangs over the chair, between two shiny armrests.
  for(const x of [3.105,3.535]){
    box('metal',x,.682,.647,.032,.033,.411,steel);
    box('metal',x,.484,.838,.027,.198,.029,steel);
  }
  b(3.318,.619,.436,.373,.345,.116,'#222a32',-.06);
  b(3.316,.521,.536,.316,.197,.093,'#293039',.053,-.38);
  for(const s of [-1,1])b(3.324+s*.139,.557,.56,.029,.289,.024,'#191e25',0,-.23,-s*.16);
  b(3.324,.59,.59,.233,.011,.012,'#515356');
  b(3.246,.571,.596,.008,.029,.007,steel);
  // Small white control plates and a clipped sheet beside the door.
  b(3.48,1.387,.038,.223,.364,.032,pearl);
  b(3.48,1.72,.059,.125,.026,.019,steel);
  for(let j=0;j<5;j++)b(3.473,1.61-.034*j,.055,.156-j%2*.038,.009,.004,'#737575');
  for(const x of [4.93,5.398])for(const z of [1.758,2.437]){
    cyl('plain',x,.011,z,.043,.066,graphite,8);
    cyl('metal',x,.063,z,.019,.782,steel,8);
  }
  for(const y of [.209,.807])b(5.16,y,2.091,.528,.042,.775,pearl);
  b(5.23,.264,2.06,.341,.263,.427,ink);
  b(5.054,.456,2.06,.012,.034,.192,'#c9ab49');
  for(const x of [4.952,5.373])b(x,.677,1.694,.027,.147,.026,steel,0,-.24);
  box('metal',5.16,.811,1.674,.454,.027,.029,steel);
  for(let i=0;i<5;i++){
    const z=1.837+i*.125,x=5.086+.136*(i%2),h=.183+.028*(i%3);
    cyl('metal',x,.851,z,.045,h,[steel,'#597e9e',teal,'#dba25a',trim][i],12);
    cyl('plain',x,.85+h,z,.029,.044,graphite,10);
  }
}

function studioSide({box,cyl}){
  const b=(...a)=>box('plain',...a);
  for(const z of [2.96,7.28,11.43,15.81]){
    b(5.445,.003,z,.711,height,.641,plaster);
    b(5.429,.015,z,.742,.161,.669,'#bba987');
    for(const h of [1.132,2.398])b(5.081,h,z,.02,.012,.644,'#dacfb9');
  }
  // Upright piano, action cover, separate keys and a swivel stool.
  b(5.273,.092,9.76,.512,1.119,1.61,'#372628');
  b(5.25,1.211,9.76,.583,.052,1.644,'#261e1f');
  b(4.962,.029,9.76,.212,.069,1.644,graphite);
  for(const s of [-1,1]){
    b(4.839,.034,9.76+s*.746,.126,.676,.072,'#36282a');
    b(4.869,.668,9.76+s*.731,.36,.148,.093,'#3e2b2c');
  }
  b(4.869,.667,9.76,.365,.061,1.498,'#281e22');
  for(let i=0;i<52;i++){
    const z=9.119+i*.0251;
    b(4.824,.728,z,.215,.026,.024,pearl);
    if(i<51&&![1,4].includes(i%7))b(4.862,.754,z+.012,.134,.025,.012,'#231c1f');
  }
  for(let i=-1;i<=1;i++)box('metal',4.898,.085,9.76+i*.083,.193,.025,.04,brass);
  b(4.984,.791,9.76,.083,.332,.629,graphite,0,0,-.17);
  for(const s of [-1,1])b(4.926,.817,9.76+s*.116,.012,.259,.227,'#efe1c5',0,0,-.17);
  // Two ruled practice sheets follow the tilt of the stand.
  for(const s of [-1,1])for(let j=0;j<8;j++){
    const y=.844+j*.027;
    b(4.918+(y-.9465)*Math.tan(.17),y,9.76+s*.116,.004,.004,j%3===0?.108:.171,j===7?teal:'#84776a');
  }
  cyl('metal',4.19,.015,9.76,.236,.033,steel,18);
  cyl('metal',4.19,.041,9.76,.04,.401,steel,14);
  cyl('plain',4.19,.412,9.76,.206,.072,graphite,24);
  // The cream sofa and a small wooden bench occupy gaps between piers.
  for(const z of [3.69,5.48])for(const x of [4.859,5.299])b(x,.004,z,.064,.437,.067,ash);
  b(5.08,.413,4.581,.566,.083,2.048,ash);
  b(5.188,.114,13.598,1.035,.321,2.792,'#d5bd96');
  b(5.624,.416,13.598,.241,.563,2.803,'#dfcead');
  for(let j=-1;j<=1;j++){
    const z=13.598+j*.808;
    b(5.071,.415,z,.787,.159,.79,'#eee1c6');
    b(5.395,.571,z,.226,.441,.783,'#eadabb',0,0,-.123);
  }
  for(const s of [-1,1])b(5.167,.334,13.598+s*1.307,.968,.422,.182,'#e5d6b4');
}

export function makeStudio(W){
  const b=(...p)=>W.box('plain',...p);
  b(0,-.132,depth/2,width,.132,depth,'#bf985e');
  b(0,height,depth/2,width,.16,depth,plaster);
  for(const [lo,hi] of [[-half,3.638],[5.122,half]]){
    b((lo+hi)/2,0,-.109,hi-lo,height,.184,plaster);
    b((lo+hi)/2,.006,.023,hi-lo,.113,.052,'#b4986f');
  }
  b(4.38,2.59,-.109,1.484,height-2.59,.184,plaster);
  b(0,0,depth+.094,width,height,.168,plaster);
  for(const s of [-1,1]){
    b((half+.081)*s,0,depth/2,.16,height,depth,plaster);
    b((half-.016)*s,.003,depth/2,.049,.155,depth,'#c0aa85');
  }
  for(const z of [5.4,11.6])sockets(W,half,z,-Math.PI/2,1);
  for(const z of [4.1,12.3])detector(W,1.6,height,z);
  woodFloor(W);windows(W);ceiling(W);
  mirrorWall(W);curtain(W);rails(W);entrance(W);studioSide(W);
  W.turn(X,Z,true);
}

export function makeDance(W){
  makeStudio(W);
  makeFoyer(W,'sports');
}
