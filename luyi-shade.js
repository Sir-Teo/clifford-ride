// The north verge of 绿怡南路 on both sides of the palm at 绿怡东路.
// See docs/luyi-shade.md for the two sight lines into the junction.
import {southRow,shadeLift} from './luyi-east-parking.js';
import {kangyiStreetHedge} from './kangyi-verge.js';
import {shadeMirror} from './luyi-mirror.js';
import {speed20} from './aqu-corner.js';

const black=[.019,.023,.028],ivory=[.9,.89,.86],silver=[.602,.607,.59];
const cars=[
  [141.7,0,black],[150.75,1,ivory],[157.45,1,ivory],[163.36,0,[.66,.6,.465]],
  [174.56,0,ivory],[187.65,0,silver],[198.56,1,black],[214.67,2,[.609,.019,.026]]
];

export function shadeVerge(t){
  if(t.k>2||t.x<120||t.x>217.7||t.z<76||t.z>83.9)return false;
  if(t.k===2)return true;
  if(t.z>80){
    // Keep each trunk on the planted side of the new edge. There is
    // one feather palm in place of the generic tree beside the plate.
    if(t.x===123.2&&t.z===81.7){t.x=121.65;t.z=79.06;t.k=1;t.s=1.1}
    else t.z=76.77+.61*Math.sin(t.x*.81);
  }
  return false;
}

function shoulder({ground,buf,lin}){
  const up=[0,1,0],pale=lin('#c0b8a6'),dark=lin('#a0978a');
  function slab(x,X,z,Z,m,c,y){
    const v=[[x,z],[x,Z],[X,Z],[X,z]];
    buf(m,x,z).quad(...v.map(([a,b])=>[a,ground(a,b)+(y??shadeLift(a,b)),b]),
      up,v.map(([a,b])=>[a*.23,b*.23]),c);
  }
  // Narrow pale concrete seam between the stopping strip and the lane.
  for(let x=121;x<217.8;x+=1.8){
    const X=Math.min(217.8,x+1.8);
    slab(x,X,80.34,82.1,'lane',dark,.143);
    slab(x,X,82.1,83.57,'lane',dark,.143);
    slab(x,X,83.57,84,'lane',pale,.143);
    slab(x,X,84,84.28,'lane',dark,.143);
  }
  // The opening under the trees faces the dropped apron.
  for(let z=76.1;z<80.34;z+=1.06)slab(122.65,124.55,z,Math.min(z+1.06,80.34),'pave',pale);
}

function bed(W,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const nx=-dz/length,nz=dx/length;
  kangyiStreetHedge(W,a,b,nx,nz);
  W.solid((a[0]+b[0])/2+nx*.46,(a[1]+b[1])/2+nz*.46,length,.53,-Math.atan2(dz,dx));
  const x0=a[0]+nx*.82,z0=a[1]+nz*.82;
  const n=Math.ceil(length/1.64);
  for(let j=0;j<n;j++){
    const at=i=>{
      const x=x0+dx*i/n,z=z0+dz*i/n;
      return W.V(x,W.ground(x,z)+.157,z);
    };
    W.beam('plain',at(j),at(j+1),.13,.16,'#b6b0a6');
  }
}

function corner(W){
  const {ground,box,sign,cyl,solid}=W;
  // The returning panorama on 绿怡东路 resolves the silver circle as a
  // mirror. The other green post carries the red-rimmed speed disc.
  shadeMirror(W,120.06,79.42);
  solid(120.23,79.48,.1,.1);
  const x=119.53,z=77.66,y=ground(x,z),turn=-.71;
  cyl('metal',x,y-.11,z,.047,2.36,'#21372c',9);
  solid(x,z,.11,.11);
  sign('',x-.042,y+2.02,z+.052,turn,.67,.67,{draw:speed20,streetPlate:true,pixelsPerMetre:190});
  const back=W.buf('metal',x,z),silver=W.lin('#949b96');
  const normal=[-Math.sin(turn),0,-Math.cos(turn)];
  const c=back.v(x,y+2.02,z,...normal,0,0,...silver);
  for(let j=0;j<=24;j++){
    const a=j*Math.PI/12,t=.335*Math.cos(a);
    const k=back.v(x+t*Math.cos(turn),y+2.02+.335*Math.sin(a),z-t*Math.sin(turn),...normal,0,0,...silver);
    if(j)back.tri(c,k,k-1);
  }
  // White tiled cheeks seen behind the palm. The short returns keep
  // the 1.9 m break open and step down towards the path.
  for(const [a,b] of [[119.84,122.52],[124.68,131.91]]){
    const z=77.96,X=(a+b)/2,h=ground(X,z);
    box('plain',X,h-.26,z,b-a,1.65,.172,'#e8e5d9');
    box('plain',X,h+1.39,z,b-a+.03,.079,.2,'#c1bfb2');
    solid(X,z,b-a,.172);
    const x=a<123?b-.076:a+.076;
    for(let j=0;j<3;j++){
      const Z=z+.29+j*.42,H=1.315-j*.19;
      box('plain',x,h-.16,Z,.16,H+.16,.42,'#e8e5d9');
      box('plain',x,h+H,Z,.194,.077,.427,'#c1bfb2');
    }
    solid(x,z+.715,.16,1.27);
  }
  // Two low enamel boards face the walk. The fine copy is illegible.
  for(const [X,Z,r] of [[121.28,79.74,-.38],[125.29,79.11,-1.076]]){
    const Y=ground(X,Z),s=Math.sin(r),t=Math.cos(r);
    for(const d of [-.57,.57]){
      cyl('metal',X+d*t,Y-.05,Z-d*s,.028,1.89,'#969d99',7);
      solid(X+d*t,Z-d*s,.06,.06);
    }
    box('metal',X,Y+1.23,Z,1.17,.6,.052,'#8e8472',r);
    for(const [h,H,d,col] of [[1.247,.57,.031,'#a7c6d5'],[1.25,.112,.04,'#4784a5'],[1.403,.054,.04,'#407b96']])
      box('plain',X+s*d,Y+h,Z+t*d,1.113,H,.013,col,r);
  }
}

export function shadeGarden(W){
  if(!W.D?.equ||!southRow(W.roads))return [];
  shoulder(W);
  // The gate under the striped cover has short white bay ends and
  // a casting to its west. Keep the middle of the dropped kerb clear.
  const lane=W.roadY(W.roads[4].c);
  function patch(m,x,z,w,d,lift=lane){
    const p=(i,j)=>[x+i,W.ground(x+i,z+j)+lift+.012,z+j];
    W.buf(m,x,z).quad(p(-w,-d),p(-w,d),p(w,d),p(w,-d),
      [0,1,0],[[0,0],[1,0],[1,1],[0,1]],[.83,.83,.8]);
  }
  for(const x of [-6.65,-3.35]){
    patch('white',x,85.12,.044,.951);
    patch('white',x,86.115,.27,.044);
  }
  patch('laneIron',-7.52,86.27,.43,.43);
  // The eastern pair sit on different surfaces beside the sedan.
  patch('laneIron',138.58,82.92,.43,.43,.143);
  patch('laneIron',144.43,86.75,.43,.43);
  for(const [a,b] of [[[119.9,78.48],[120.55,79.37]],[[120.55,79.37],[122.49,79.6]],
    [[124.71,79.6],[216.3,79.6]],[[216.3,79.6],[217.48,79.19]],[[217.48,79.19],[218.24,78.21]]])bed(W,a,b);
  corner(W);
  const row=cars.map(([x,parkModel,c])=>({x,z:82.43,k:4,s:-Math.PI/2,parkModel,c}));
  // Taller, coarser growth between the clipped lip and the tree trunks.
  for(let x=126.1;x<216;x+=1.53)row.push({x,z:78.82+.08*Math.sin(x),k:2,c:[.3,.44,.19],s:1.66+.27*Math.cos(x*.52)});
  return row;
}
