// The views from 绿怡东路 show broad green curtains, split condensers and
// glazed garden panels. On 十一街 the nearest balcony has a yellow garment.
import {courtServices} from './cuiyi-south-details.js';

const pale='#ecebe2',stone='#b9b7aa',iron='#303c39';
function eastRoom(W,g,eleven){
  const {ground,box,solid,fits,cyl}=W;
  const z=eleven?-241.5:-175.2,right=g.right,edge=right-3.65;
  const ledge=(x,y,w,h,d,ink)=>box('plain',x,y,z-d/2,w,h,d,ink);
  const pole=(x,y,t,h,d,w)=>box('metal',x,y,t,w,h,d,iron);
  for(let floor=1;floor<=3;floor++){
    const y=g.base+floor*3.1,m=right-1.81;
    // Folds show through a single pane. Alternate the gather in each room.
    ledge(m,y+.21,3.52,2.53,.134,pale);
    ledge(m,y+.28,3.29,2.37,.16,'#254744');
    if(eleven){
      const n=floor===2?6:7;
      for(const side of [-1,1])for(let i=0;i<n;i++){
        const x=m+side*(1.508-i*.179);
        box('white',x,y+.324,z-.185,.198,2.267,.028,i%2?'#6d998e':'#58897f',side*(i%2?.29:-.29));
      }
      box('courtScreen',m,y+.295,z-.245,3.273,2.337,.022,'#668c8a');
    }else{
      // Single faces behind the frame leave the pleats visible through
      // one layer of glass. Ninth's top sash has pale curtains.
      const top=floor===3;
      const pane=(material,x,w,t,c)=>W.buf(material,m,z).quad(
        [x-w,y+.31,t],[x-w,y+2.61,t],[x+w,y+2.61,t],[x+w,y+.31,t],
        [0,0,-1],[[0,0],[0,1],[1,1],[1,0]],W.lin(c));
      for(const side of [-1,1])for(let i=0;i<8;i++)
        pane('white',m+side*(.168+i*.104),.052,z-.193,
          top?(i%2?'#e8e5df':'#b4afaf'):i%2?'#8ac1a5':'#466f62');
      pane('courtScreen',m,1.635,z-.243,'#669088');
      ledge(m,y+.27,.234,2.438,.302,pale);
      box('metal',m,y+(top?2.52:1.014),z-.265,3.21,.061,.032,top?pale:iron);
    }
    for(const d of [-1.62,-.91,.91,1.62])pole(m+d,y+.289,z-.27,2.348,.04,.042);
    for(const a of [.292,2.596])box('metal',m,y+a,z-.27,3.29,.041,.04,iron);
    ledge(m,y+.135,3.54,.132,.323,stone);
    for(const a of eleven?[edge]:[edge,right-.41]){
      ledge(a,y+1.91,.973,.111,.582,stone);
      if(!eleven)ledge(a,y+2.693,.973,.096,.582,stone);
      fits.push([3,a,y+2.293,z-.178,Math.PI,1,1,[.82,.81,.76]]);
    }
    if(!eleven)continue;
    // Open side of the corner, set back from the straight glass rail.
    const x=edge-1.779;
    ledge(x,y+.04,2.419,2.87,.14,'#253634');
    ledge(x,y-.142,2.837,.238,1.038,pale);
    ledge(x,y+.092,2.837,.302,1.038,stone);
    box('courtScreen',x,y+.394,z-1.012,2.802,.624,.029,'#345853');
    box('metal',x,y+1.01,z-1.014,2.84,.051,.048,iron);
    for(const d of [-1.38,1.38]){
      pole(x+d,y+.39,z-1.01,.633,.044,.043);
      box('metal',x+d,y+1.01,z-.506,.041,.046,1.018,iron);
      box('courtScreen',x+d,y+.394,z-.52,.029,.612,.986,'#345853');
    }
    if(floor===1){
      box('metal',x,y+2.74,z-.72,2.4,.022,.028,'#a9a59f');
      box('white',x+.085,y+2.39,z-.719,.442,.352,.04,'#e1be70');
      for(const d of [-1,1])for(let i=0;i<4;i++){
        const X=x+.085+d*(.108+.016*i);
        box('white',X,y+1.471+.23*i,z-.724,.194,.237,.041,i%2?'#e5c375':'#e2bc66',.035*d,.04*d);
      }
    }
  }
  // Wrap the end pier and hedge around the corner. Leave the green
  // street sign just beyond the line of the coping.
  const mid=right-1.08,f=g.z-.053,h=ground(mid,f);
  box('plain',mid,h-.18,f,2.175,1.88,.289,pale);
  box('plain',right-.144,h-.18,f+.661,.284,1.88,1.36,pale);
  for(const [a,H,D,c] of [[1.7,.065,.341,stone],[1.765,.085,.408,pale]]){
    box('plain',mid,h+a,f,2.283,H,D,c);
    box('plain',right-.144,h+a,f+.791,D,H,1.184,c);
  }
  solid(right-.144,f+.661,.284,1.36);
  box('hedge',mid-.46,h-.073,f-.399,3.253,.66,.468,[.39,.57,.24]);
  box('hedge',right+.202,h-.06,f+.47,.416,.583,1.93,[.46,.64,.29]);
  if(!eleven)return;
  for(let j=0;j<3;j++){
    const x=mid-.731+j*.596,t=f+.044,y=h+1.85;
    cyl('plain',x,y,t,.134,.221,j===1?'#664327':'#393936',8);
    cyl('plain',x,y+.19,t,.157,.064,'#675541',8);
    for(let k=0;k<5;k++){
      const r=(k-2)*.114;
      box('hedge',x+r*.56,y+.243,t,.095,.356+.178*Math.cos(3*j+k),.094,
        [.46,.62,.348],k*1.37,r*1.34);
    }
  }
}

export function nineDetails(W,s,arches){
  const eleven=s.i===594,corner=arches.find(g=>!g.north&&g.right>93);
  if(corner)eastRoom(W,corner,eleven);
  const bins=eleven?[-118.7,-118.01,62.55]:[-118.4,62.55];
  courtServices(W,s,eleven?[[91.38,-1.35],[-120.03,.354]]:[[91.44,-1.54],[-119.42,.47]],bins);
}

export function apronLinks(W,s,arches,north=false){
  // A short, flush connection follows the parking apron through each
  // opening. Its outer edge follows the local taper at the last house.
  const color=W.lin('#bcb3a0');
  for(const g of arches){
    if(g.north!==north)continue;
    const sign=north?-1:1;
    const p=(side,d,h)=>{
      const x=g.x+.764*side*sign,z=s.axis(x)+sign*(s.edge(x)+d);
      return [x,W.ground(x,z)+h,z];
    };
    const slab=W.buf('kerb',g.x,g.z);
    slab.quad(p(-1,-.055,.135),p(-1,.471,.056),p(1,.471,.056),p(1,-.055,.135),[0,.989,.148*sign],
      [[0,0],[0,1],[1,1],[1,0]],color);
  }
}
