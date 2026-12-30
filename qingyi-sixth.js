// 青怡六街. A small split entrance west of the avenue parking lane.
// See docs/qingyi-sixth.md for the two camera directions and estimates.
import {sixthCamera} from './qingyi-sixth-corner.js';

const centre=-248.36,back=-184.17,nose=-171.03;
const cream='#ebe8de',light='#faf8ef',stone='#cdc4b4',dark='#343534',gold='#d9a141';
const top=[0,1,0];

function forecourt({D,buf,ground,drawDrain}){
  const lane=buf('lane',-177,-251),kerb=buf('kerb',-177,-251);
  const point=(x,z,lift=.108)=>[x,ground(x,z)+lift,z];
  // Ease in from the through lane. The final edge meets the apron at
  // x = -168. Match the level and tint of the avenue crossing.
  const row=(x,z)=>Array.from({length:7},(_,i)=>point(x,z+(-245.88-z)*i/6));
  let last;
  for(const [x,z] of [[-193.5,-246.13],[-192.1,-247.02],[-190.8,-248.61],
    [-189.6,-251.3],[-188,-253.85],[-186,-255],[-184,-255],[-182,-255],
    [-180,-255],[-178,-255],[-176,-255],[-174,-255],[-172,-255],[-170,-255],[-168,-255]]){
    if(D.eastArm&&x< -186)continue; // new flared shoulder reaches this edge
    const next=row(x,z);
    if(last){
      for(let j=1;j<next.length;j++){
        const pts=[last[j-1],last[j],next[j],next[j-1]];
        lane.quad(...pts,top,pts.map(([X,,Z])=>[X*.21,Z*.21]),[.91,.904,.882]);
      }
      // Close the short riser where the merge curves past the lawn.
      const a=last[0],b=next[0],dx=x-a[0],dz=z-a[2],len=Math.hypot(dx,dz);
      if(x<=-176)kerb.quad(a,b,point(x,z,-.081),point(a[0],a[2],-.081),
        [dz/len,0,-dx/len],[[0,.1],[len*.4,.1],[len*.4,0],[0,0]],[.48,.45,.39]);
    }
    last=next;
  }
  // Join the two forecourt bays at the fence without paving the lawn.
  for(const [x,w] of [[-176.57,.36],[-172.79,.18],[-169.19,.18]]){
    const pts=[[x,-260.8],[x,-255],[x+w,-255],[x+w,-260.8]].map(([a,b])=>point(a,b,.08));
    lane.quad(...pts,top,pts.map(([a,,b])=>[a*.21,b*.21]),[.68,.67,.63]);
  }
  // Narrow rectangular drains across the falls beside the island.
  for(const [x,z] of [[-169.4,-249.94],[-177.25,-254.48],[-185.9,-251.22]])
    drawDrain(kerb,(u,v)=>point(x+u,z+v-.315,.121));
}

function bed({buf,ground,lin,walls}){
  const edge=buf('plain',-178,centre),leaf=buf('hedge',-178,centre);
  // A round-ended white kerb, earth and clipped perimeter hedge.
  const ring=r=>{
    const p=[];
    for(const [a,offset,b] of [[back,Math.PI/2,nose],[nose,-Math.PI/2,back]]){
      for(let i=0;i<=10;i++){
        const h=offset+i*Math.PI/10;
        p.push([a+r*Math.cos(h),centre+r*Math.sin(h)]);
      }
      for(let j=1;j<8;j++)p.push([a+(b-a)*j/8,centre-r*Math.sin(offset)]);
    }
    return p;
  };
  const base=ring(1.44),inside=ring(1.29),cap=ring(1.23);
  function strip(b,A,h,B,H,c,tint=false){
    const vertex=([x,z],h)=>[x,ground(x,z)+h,z];
    for(let i=0;i<A.length;i++){
      const j=(i+1)%A.length,a=A[i],d=A[j],dx=d[0]-a[0],dz=d[1]-a[1],len=Math.hypot(dx,dz);
      const pts=[vertex(a,h),vertex(d,h),vertex(B[j],H),vertex(B[i],H)];
      const n=h===H?top:[dz/len,0,-dx/len];
      const uv=h===H?pts.map(([x,,z])=>[x*.64,z*.64]):[[0,0],[len*.66,0],[len*.66,.36],[0,.36]];
      b.quad(...pts.reverse(),n,uv.reverse(),c,undefined,tint?[1,1,.44,.44]:undefined);
      if(A===base&&h===.03)walls.push([...a,...d]);
    }
  }
  strip(edge,base,.03,base,.248,lin('#beae93'));
  strip(edge,base,.248,inside,.248,lin('#ede4d3'));
  strip(leaf,inside,.222,inside,.624,[.92,1.17,.64],true);
  strip(leaf,inside,.624,cap,.707,[1.13,1.29,.73]);
  // A second, darker cut inside the bright edge. Share the vertices
  // across the middle so the foliage follows the grade of the island.
  const inner=ring(.85);
  strip(leaf,cap,.707,inner,.707,[1.12,1.28,.74]);
  const vertex=(x,z)=>leaf.v(x,ground(x,z)+.707,z,0,1,0,x*.64,z*.64,.79,.98,.68);
  const r=inner.map(q=>vertex(...q));
  for(const i of [0,18]){
    const mid=vertex(i?nose:back,centre);
    for(let j=i;j<i+10;j++)leaf.tri(mid,r[j+1],r[j]);
  }
  for(let j=10;j<18;j++){
    const a=r[j],b=r[j+1],c=r[(45-j)%36],d=r[(46-j)%36];
    leaf.tri(a,d,c,a,c,b);
  }
}

function booth({box,ground,ball,canopyLamps,cyl,mats}){
  const X=-182.58,Z=centre,y=ground(X,Z)+.38;
  const put=(m,x,h,z,w,H,d,c)=>box(m,X+x,y+h,Z+z,w,H,d,c);
  // A level stone plinth reaches through the sloped island. Keep the
  // central white panels behind the four projecting corner piers.
  put('plain',0,-.31,0,3.19,.33,2.97,stone);
  put('white',0,0,0,2.97,.86,2.66,cream);
  put('foyer',0,.84,0,2.81,1.38,2.56,'#42595a');
  put('metal',0,.82,0,2.95,.052,2.665,dark);
  put('white',0,2.22,0,3.02,.47,2.69,cream);
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      put('plain',i*1.369,0,j*1.197,.266,2.64,.319,cream);
      put('white',i*1.369,2.342,j*1.197,.328,.083,.366,light);
      put('white',i*1.369,.121,j*1.197,.303,.103,.351,stone);
    }
    // Sliding screens set behind the broad white sill and drip.
    // The avenue face has a single near-square opening between broad
    // white jambs. Sliding divisions remain on the garden side.
    if(i>0){
      for(const j of [-1,1])put('white',1.441,.824,j*.878,.128,1.403,.42,cream);
      put('white',1.48,.733,0,.173,.093,1.417,light);
    }else for(const p of [-.975,0,.975])put('metal',i*1.412,.853,p,.063,1.37,.046,dark);
    for(const p of [-1.18,-.4,.4,1.18])put('metal',p,.853,i*1.295,.042,1.37,.057,dark);
    if(i<0)put('metal',i*1.426,1.992,0,.071,.045,2.07,dark);
    put('metal',0,1.992,i*1.299,2.62,.045,.063,dark);
    if(i<0)put('white',i*1.436,.776,0,.193,.066,2.345,light);
    put('white',0,.776,i*1.329,2.861,.066,.191,light);
    put('white',i*1.495,2.141,0,.127,.112,2.67,light);
    put('metal',1.557,1.91,i*1.201,.157,.095,.107,dark);
    ball(mats?.kyGlobe?'kyGlobe':'white',X+1.628,y+2.058,Z+i*1.201,.121,'#fff3c6');
    canopyLamps.push({x:X+1.628,z:Z+i*1.201,h:2.38});
  }
  put('plain',0,2.656,0,3.224,.101,2.994,stone);
  put('white',0,2.756,0,3.523,.151,3.217,light);
  put('metal',0,2.907,0,3.544,.054,3.245,'#6e7472');
  put('plain',0,2.96,0,3.3,.067,3.086,'#b1aca2');
  // The small bronze plaque is visible, its lettering cannot be read.
  put('metal',1.524,2.386,0,.036,.167,.797,'#946137');
  for(const i of [-1,1])for(const j of [-1,1])
    put('metal',1.545,2.462+i*.052,j*.36,.011,.013,.013,'#ddd9bd');
  // Sliding side door opening towards the lane, behind the arm motor.
  put('metal',.751,.016,1.386,.867,2.136,.083,'#585b55');
  put('white',.751,.076,1.431,.764,.72,.025,cream);
  put('foyer',.751,.851,1.431,.764,1.222,.025,'#465853');
  put('metal',.395,.893,1.476,.027,.29,.071,'#c4b590');
  for(let i=0;i<7;i++)put('metal',.751,.18+i*.039,1.446,.514,.014,.018,'#93928b');
  // Two fully raised striped booms. Place the pedestals at the edges
  // of the booth so the rider can pass on either side.
  for(const i of [-1,1]){
    const x=X-.183,z=Z+i*1.776,g=ground(x,z)+.09;
    box('plain',x,g-.02,z,.55,.096,.56,stone);
    box('metal',x,g+.071,z,.43,.945,.397,gold);
    box('white',x,g+.96,z,.462,.105,.436,light);
    box('metal',x+.226,g+.733,z,.033,.158,.203,dark);
    cyl('metal',x,g+1.054,z,.091,.123,dark,12);
    for(let j=0;j<9;j++){
      const b=j*.357;
      box('white',x,g+1.109+b,z+i*b*.058,.094,.365,.127,j%3===2?'#a74f3a':cream,0,i*.058);
    }
  }
}

function fencing({box,ground,solid}){
  for(const [x,X,z,n] of [[-189.6,-176.53,-255.62,4],[-189.6,-168.26,-239.49,7]]){
    const step=(X-x)/n;
    for(let i=0;i<=n;i++){
      const a=x+i*step,y=ground(a,z);
      box('plain',a,y-.12,z,.339,2.15,.355,cream);
      box('plain',a,y+1.87,z,.4,.154,.407,stone);
      box('white',a,y+2.011,z,.461,.093,.453,light);
      if(!i)continue;
      const m=a-step/2,g=ground(m,z);
      box('plain',m,g-.082,z,step,.497,.291,cream);
      box('white',m,g+.412,z,step,.057,.323,stone);
      for(const h of [.51,1.71])box('metal',m,g+h,z,step,.053,.042,dark);
      for(let k=1;k<16;k++)box('metal',a-step*k/16,g+.464,z,.021,1.414,.031,dark);
    }
    solid((X+x)/2,z,X-x,.298);
  }
}

export function qingyiSixth(site){
  if(!site.D?.qingyiBays)return;
  forecourt(site);
  bed(site);
  booth(site);
  fencing(site);
  // The second post projects north from the southern fence towards the booth.
  sixthCamera(site,-172.15,-239.89,-1);
  const {ground,box,sign}=site;
  const x=-171.57,z=centre,y=ground(x,z)+.26;
  box('plain',x,y,z,.436,1.276,1.918,'#f1ebe0');
  box('plain',x,y+1.269,z,.493,.081,2.014,'#d6d0c4');
  box('plain',x+.207,y+.384,z,.036,.806,1.795,'#f8f4eb');
  sign('青 怡 居',x+.229,y+.839,z,Math.PI/2,1.63,.506,
    {serif:true,weight:800,fill:.84,fg:'#30261f',glow:0,pixelsPerMetre:166});
}
