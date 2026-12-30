import {creeper} from './academy-lawn.js';
import {highX,highZ,highY} from './secondary-stair.js';

// The school facilities photo faces the silver-framed entrance from
// the circular lawn. Anchor the passage on that same north-south line.
export const upperX=307.65,upperZ=-188.04;
export const upperY=ground=>ground(upperX,-174.15)+.22;

// The survey joins the light well to the facade with a pair of lines
// 20 cm apart. Above the corridor keep the original building. At the
// walking level the lines would slice through the hall and the desks.
export function upperDoorWall(batch,a,b,n,bottom,top,ground,paint,
  coords=[[0,0],[1,0],[1,1],[0,1]],shade){
  const [x,z]=a,[u,v]=b;
  const north=z===highZ&&v===highZ&&Math.min(x,u)<highX&&Math.max(x,u)>highX;
  const seam=x===u&&(x===307||x===307.2)&&Math.max(z,v)===-188;
  if(!north&&!seam&&(Math.min(z,v)< -188.31||Math.min(x,u)>upperX+1.01||
    Math.max(x,u)<upperX-1.01||u===x))return false;
  const quad=([x,z],[u,v],lo,hi)=>{
    if(hi>lo&&(x!==u||z!==v))
      batch.quad([x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z],n,coords,paint,undefined,shade);
  };
  let from=a,to=b;
  if(seam){
    if(z<v)from=[x,-220.12];
    else to=[x,-220.12];
  }else{
    const at=t=>[x+t*(u-x),z+t*(v-z)];
    const centre=((north?highX:upperX)-x)/(u-x),radius=1.01/Math.abs(u-x);
    if(centre>radius)from=at(centre-radius);
    if(centre+radius<1)to=at(centre+radius);
  }
  const floor=north?highY(ground):upperY(ground);
  quad(a,from,bottom,top);
  quad(to,b,bottom,top);
  quad(from,to,bottom,Math.min(top,floor-.012));
  quad(from,to,Math.max(bottom,floor+(north?2.41:seam?3.62:2.53)),top);
  return true;
}

// Pairs of tall framed side lights, four divisions each, with a
// continuous row of short lights over the clear central passage.
export function upperPortal({block}){
  const silver='#acb4b5',glass='#40585c',rim='#647175';
  const frame=(x,y,w,h,z=.294,d=.085,c=silver)=>block(x,y,z,w,h,d,c,'metal');
  for(const s of [-1,1]){
    const x=s*1.427;
    frame(x,-.14,.966,2.744,.103,.162,glass);
    for(let j=0;j<=2;j++)frame(s*(.94+.486*j),.053,.056,2.518);
    for(let j=0;j<=4;j++)frame(x,.088+j*.612,1.01,.056);
    frame(x,.105,.911,.151,.32,.051,rim);
    frame(.927*s,.091,.058,2.472,.064,.572,rim);
    frame(2.677*s,-.142,1.515,3.55,.102,.162,glass);
  }
  frame(0,2.55,3.86,.796,.111,.17,glass);
  frame(0,3.315,6.88,1.057,.103,.17,rim);
  for(let j=-4;j<=4;j++)frame(j*.478,2.52,.052,.812);
  for(const y of [2.535,3.32])frame(0,y,3.867,.076);
  frame(0,2.508,1.875,.081,.046,.568);
  // A shallow stone threshold with a slim contrasting tread strip.
  block(0,-.093,.47,3.786,.184,.721,'#b8ad9a');
  frame(0,.091,3.713,.006,.736,.039,rim);
  frame(0,.091,3.713,.006,.642,.039,rim);
}

// Anniversary reception, Photo 1. Fit the temporary displays to the
// existing silver doorway and leave the entire central passage open.
export function upperReception(W,{point,block,x,z}){
  const uv=[[0,0],[1,0],[1,1],[0,1]],white=W.buf('white',x,z);
  function plate(u,h,v,w,H,c){
    const l=u-w/2,r=u+w/2;
    white.quad(point(l,h,v),point(r,h,v),point(r,h+H,v),point(l,h+H,v),
      [0,0,1],uv,W.lin(c));
  }
  const solid=(u,v,w,d)=>W.solid(x+u,z+v,w,d);
  // Frame the recessed bays under the existing canopy. Side openings
  // in the photograph are bright, the depth of the wells is uncertain.
  for(const v of [2.15,4.59,7.03])block(0,3.852,v,6.92,.508,.146,'#e6e5e2','white');
  for(const s of [-1,1]){
    block(s*1.547,3.852,4.45,.19,.507,6.18,'#e6e5e2','white');
    // Freestanding returns in front of the outer glazing. Both arrays
    // have four rows of three plaques, with illegible lettering omitted.
    block(s*2.734,-.054,1.322,1.658,4.42,.097,'#efeeea');
    solid(s*2.734,1.322,1.658,.097);
    for(let i=0;i<12;i++){
      const u=s*2.734+(i%3-1)*.506,h=1.08+Math.floor(i/3)*.37;
      const brass=(s<0?0x9c0:0x6d2)>>i&1;
      plate(u,h,1.379,.475,.338,brass?'#bc9752':'#afb3b4');
      plate(u,h+.319,1.381,.475,.019,brass?'#fff0b9':'#f8f9f8');
      plate(u,h+.143,1.382,.27,.023,brass?'#745532':'#686468');
    }
    const u=s*3.506;
    block(u,-.067,4.38,.136,4.43,6.14,'#efeeea');
    block(u,-.064,4.38,.185,.119,6.14,'#a89f9a');
    solid(u,4.38,.185,6.14);
    // The west desk is longer. Use a folded strip on the aisle face
    // rather than separate fabric meshes for the long pleats.
    const L=s<0?4.14:2.88,t=s*2.404;
    block(t,-.055,4.95,.719,.814,L,'#7c1538');
    block(t,.759,4.95,.773,.041,L+.04,'#f7f3ed');
    solid(t,4.95,.773,L+.04);
    const folds=Math.round(L/.108);
    for(let i=0;i<folds;i++){
      const v=4.95-L/2+i*L/folds,V=v+L/folds;
      const edge=(a,h,q)=>point(t-s*(q?.391:.362),h,a);
      white.quad(edge(v,-.024,i%2),edge(V,-.024,1-i%2),
        edge(V,.757,1-i%2),edge(v,.757,i%2),[-s,0,0],uv,W.lin(i%2?'#961c44':'#711132'));
    }
    for(let j=-1;j<=1;j++)block(t,.801,4.94+j*.77,.302,.026,.214,'#dfdfd3');
    block(s*3.377,1.136,4.79,.093,1.82,3.82,'#565461','metal');
    W.sign('',...point(s*3.315,2.051,4.79),-s*Math.PI/2,3.745,1.743,{
      pixelsPerMetre:48,glow:.09,draw(g,w,h){
        g.scale(w/380,h/180);
        g.fillStyle=s<0?'#242052':'#e4efdf';g.fillRect(0,0,380,180);
        if(s<0){
          for(let i=0;i<8;i++){
            g.strokeStyle=i%2?'#d94374':'#6f69c6';g.lineWidth=3;
            g.beginPath();g.arc(93,150,41+i*11,Math.PI,2*Math.PI);g.stroke();
          }
          g.fillStyle='#fff3d1';g.textAlign='center';g.font='bold 56px serif';g.fillText('30',93,149);
          g.font='bold 26px sans-serif';g.fillText('三十华诞',271,83);g.fillText('童心归来',271,118);
        }else{
          g.fillStyle='#9d2041';g.font='bold 19px sans-serif';g.textAlign='center';
          g.fillText('我爱我的校园',190,27);
          for(let i=0;i<4;i++){
            g.fillStyle=['#cbabb8','#aaccc9','#aed8df','#bbdabe'][i];g.fillRect(5+i*94,38,88,136);
            g.fillStyle='#57888d';for(let j=0;j<10;j++)g.fillRect(13+i*94,56+10*j,69-j%3*5,3);
          }
        }
      }
    });
  }
  // The clipped shrub sits in front of the left plaque board, beyond
  // the table. Reuse the lawn foliage without the long hanging sprays.
  const pot=(r,h,H,c,R)=>W.cyl('plain',...point(-2.31,h,1.996),r,H,c,8,R);
  pot(.179,-.047,.346,'#91472e',.237);
  pot(.249,.277,.058,'#aa5135',.249);
  const foliage={buf:W.buf},rand=W.rng(136);
  creeper(foliage,...point(-2.31,.295,1.996),.376,.684,.372,rand);
  creeper(foliage,...point(-2.31,.617,1.996),.305,.493,.312,rand);
  solid(-2.31,1.996,.688,.688);
  // A water bottle beside the papers at the consultation desk.
  for(const [h,r,H,c] of [[.8,.044,.156,'#adcad3'],[.956,.023,.031,'#526a99']])
    W.cyl('plain',...point(2.336,h,4.56),r,H,c,6);
  // Stand and paper insert. The photographed QR code is omitted.
  block(2.85,-.03,6.952,.042,1.189,.041,'#908f86','metal');
  block(2.85,.941,6.952,.437,.558,.047,'#878989','metal');
  plate(2.85,.957,6.978,.405,.526,'#eeeff5');
  plate(2.85,1.302,6.98,.264,.018,'#7d87a0');
  for(const u of [2.69,3.01])block(u,-.026,6.952,.038,.937,.042,'#959898','metal',u<2.85?-.163:.163);
  solid(2.85,6.952,.53,.26);
  block(2.42,.8,6.16,.32,.16,.045,'#efbfc8');
  W.sign('咨询处',...point(2.42,.88,6.19),0,.309,.157,{bg:'#efbfc8',fg:'#802348'});
}
