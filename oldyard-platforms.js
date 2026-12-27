// Elevated canopies beside Clifford Square. The dated images and limits
// of the reconstruction are documented in docs/oldyard.md.
import {pierGrid} from './oldyard-surface.js';
import {planterSprays} from './planter-sprays.js';
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';
import {deck,frame,platforms,gallery,galleryWidth,yardTrees} from './oldyard-site.js';

const pearl='#f1eee4',limestone='#d5d0bf',steel='#768287',charcoal='#394748',
  cream='#ede3cb',tile='#bdaf97',brass='#aa8859';
const uv=[[0,0],[0,1],[1,1],[1,0]];
function materials({mats,night}){
  if(mats.yardGlass)return;
  // Thin, ribbed blue-green panels with an opaque backing on the underside.
  mats.yardGlass=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,
    metalness:.27,roughness:.32,envMapIntensity:1.18});
  const lamps=mats.yardLamp=new MeshStandardMaterial({color:0xf3f2ed,
    emissive:0xffe4ad,emissiveIntensity:.05});
  night.push([lamps,1.42,.05]);
}

function span(W,a,b){
  const {L,xy,c,s,yaw}=frame(a,b);
  function block(u,v,y,w,d,h,tint,m='plain'){
    const [x,z]=xy(u,v);
    W.box(m,x,y,z,w,h,d,tint,yaw);
  }
  function solid(u,v,w,d){
    const [x,z]=xy(u,v);
    W.solid(x,z,w,d,yaw);
  }
  function rail(start,end,v){
    if(end-start<.4)return;
    const w=end-start,u=(start+end)/2;
    block(u,v,deck,w,.11,.137,steel,'metal');
    for(const h of [.36,.77,1.05])block(u,v,deck+h,w,.065,.054,charcoal,'metal');
    block(u,v,deck+1.112,w,.115,.056,silver,'metal');
    const n=Math.ceil(w/1.48);
    for(let i=0;i<=n;i++)block(start+w*i/n,v,deck,.067,.07,1.14,charcoal,'metal');
  }
  function pier(u,v,w,d){
    const [x,z]=xy(u,v),g=W.ground(x,z);
    block(u,v,g-.36,w+.17,d+.17,1.02,'#aaa499');
    block(u,v,g+.65,w+.08,d+.08,.08,charcoal,'metal');
    block(u,v,g+.72,w,d,deck-g-1.34,pearl);
    block(u,v,deck-1.07,w+.19,d+.21,.16,limestone);
    block(u,v,deck-.91,w+.36,d+.39,.32,pearl);
    solid(u,v,w+.17,d+.17);
  }
  // Closed seating platform fitted to the terrain, with stone steps on
  // both sides. Leave the full intervals between platforms unobstructed.
  function seats(u,v){
    const [x,z]=xy(u,v),g=W.ground(x,z),w=4.6;
    block(u,v,g-.32,w,1.76,.56,'#b8b2a7');
    block(u,v,g+.24,w+.05,1.79,.08,cream);
    for(let j=-2;j<=2;j++){
      block(u+.75*j,v,g+.68,.69,.52,.095,steel,'metal');
      block(u+.75*j,v+.248,g+.77,.7,.084,.46,steel,'metal');
      for(const side of [-1,1])block(u+.75*j+side*.32,v,g+.75,.039,.46,.145,brass,'metal');
    }
    for(const t of [-1.26,1.26]){
      block(u+t,v,g+.32,.13,.4,.36,charcoal,'metal');
      block(u+t,v,g+.317,.27,.48,.046,steel,'metal');
    }
    block(u,v,g+.629,3.86,.14,.071,charcoal,'metal');
    solid(u,v,w+.06,1.8);
  }
  // Segmented shallow arch. The crown is sampled along the same profile
  // as the underside and every structural rib.
  function cover(start,end,half,centre,rise,spacing,lift=3.34){
    const count=Math.max(1,Math.round((end-start)/spacing)),q=(end-start)/count;
    const p=(u,t,h)=>{
      const [x,z]=xy(u,centre+half*t);
      return [x,deck+lift+rise*(1-t*t)+h,z];
    };
    const panels=W.buf('yardGlass',...xy((start+end)/2,centre));
    const rib=W.buf('white',...xy((start+end)/2,centre));
    for(let i=0;i<8;i++){
      const k=i/4-1,j=k+.25,slope=rise*(k+j)/half,n=Math.hypot(1,slope);
      const up=[-s*slope/n,1/n,c*slope/n],down=up.map(v=>-v);
      // +v cross +u points up.
      for(let m=0;m<count;m++){
        const l=start+q*m,r=l+q;
        panels.quad(p(l,k,0),p(l,j,0),p(r,j,0),p(r,k,0),up,uv,
          W.lin(m%2?'#bad0da':'#c3d6df'));
        rib.quad(p(l,k,-.113),p(r,k,-.113),p(r,j,-.113),p(l,j,-.113),down,uv,W.lin('#dbe1dd'));
      }
      for(let m=0;m<=count;m++){
        const l=start+q*m-.052,r=l+.104;
        rib.quad(p(l,k,.033),p(l,j,.033),p(r,j,.033),p(r,k,.033),up,uv,W.lin(pearl));
        for(const edge of [l,r]){
          const dir=edge===l?-1:1;
          rib.quad(p(edge,k,-.221),p(edge,j,-.221),p(edge,j,.038),p(edge,k,.038),
            [dir*c,0,dir*s],uv,W.lin(cream));
        }
      }
      if(i%2===0){
        const h=deck+lift+rise*(1-k*k);
        block((start+end)/2,centre+half*k,h+.003,end-start,.049,.025,steel,'metal');
      }
    }
    for(const side of [-1,1]){
      const v=centre+side*(half-.24);
      block((start+end)/2,centre+side*half,deck+lift-.19,end-start+.13,.15,.25,pearl,'white');
      block((start+end)/2,v,deck+lift-.21,end-start,.16,.22,steel,'metal');
      for(let i=0;i<=count;i++){
        const u=start+q*i;
        block(u,v,deck,.121,.155,lift-.15,steel,'metal');
        block(u,v,deck,.236,.244,.21,charcoal,'metal');
      }
    }
  }
  return {L,block,rail,pier,cover,seats,xy};
}
const silver='#b2c0c1';

// The apron is draped over the grade. Follow it on both sides of the
// planting bands, even on the 1.2 m fall along the southern platform.
// Shared mitres close the four corners without overlapping the soil.
function bed(W,a,b,w){
  const {L,c,s,xy}=frame(a,b),start=1.05,end=L-5.05,mid=w/2+1.53;
  const faces=W.buf('plain',...a);
  const point=(u,v,h)=>{
    const [x,z]=xy(u,mid+v);
    return [x,W.ground(x,z)+h,z];
  };
  const stone=W.lin('#aba28d'),cap=W.lin('#d7cebd'),up=[0,1,0];
  const soil=[W.lin('#5c4b34'),W.lin('#584830'),W.lin('#604e36')];
  function rim(u,v,U,V,du,dv,DU,DV,n){
    const outer=(h)=>[point(u,v,h),point(U,V,h)];
    const inner=(h)=>[point(DU,DV,h),point(du,dv,h)];
    faces.quad(...outer(-.045),...outer(.218).reverse(),n,uv,stone);
    faces.quad(...outer(.218),...inner(.218),up,uv,cap);
    faces.quad(...inner(.218),...inner(.157).reverse(),n.map(t=>-t),uv,stone);
  }
  const count=Math.ceil((end-start)/1.45);
  for(let i=0;i<count;i++){
    const u=start+(end-start)*i/count,v=start+(end-start)*(i+1)/count;
    const p=u+(i===0?.108:0),q=v-(i===count-1?.108:0);
    for(const k of [-1,1])rim(u,k*.76,v,k*.76,p,k*.652,q,k*.652,[-s*k,0,c*k]);
    faces.quad(point(p,-.652,.157),point(p,.652,.157),point(q,.652,.157),
      point(q,-.652,.157),up,uv,soil[(i*7+Math.floor(i/5))%3]);
  }
  for(const [u,k] of [[start,-1],[end,1]]){
    const p=u-k*.108;
    rim(u,-.76,u,.76,p,-.652,p,.652,[k*c,0,k*s]);
  }
}

function platform(W,row){
  const [a,b,w]=platforms[row],{L,block,rail,pier,cover,seats}=span(W,a,b);
  if(row!==1)bed(W,a,b,w);
  const half=w/2,{n,step}=pierGrid(a,b);
  // Stop short of the transverse roof. Continue the floor into its slab.
  const last=L-3.91,u=L/2;
  block(u,0,deck-.57,L,w,.55,pearl);
  block(u,0,deck-.034,L,w-.17,.034,tile);
  for(const s of [-1,1]){
    block(u,half*s,deck-.59,L,.14,.58,pearl,'white');
    block(u,half*s,deck-.41,L,.157,.071,'#bab8ad');
    block(u,half*s,deck-.054,L,.215,.103,cream,'white');
    block(u,s*(half-.36),deck-.71,L,.31,.15,limestone);
    rail(.074,last, s*(half-.147));
  }
  // A row of offset piers carries the wide northern canopy clear of
  // the one-way lane. Each transfer beam reaches across the full deck.
  for(let i=0;i<=n;i++){
    const j=1.42+i*step;
    if(!row){
      pier(j,2.225,.71,.98);
      block(j,.18,deck-.94,.638,w-.44,.386,pearl);
      block(j,1.664,deck-1.12,.621,2.29,.25,limestone);
    }else{
      for(const s of [-1,1])pier(j,s*(half-.53),.58,.59);
      block(j,0,deck-.873,.57,w-.16,.311,limestone);
    }
    if(i<n){
      const x=j+step/2;
      for(const s of [-1,1]){
        const v=s*(half-1.02);
        block(x,v,deck-.64,1.97,.275,.082,steel,'metal');
        block(x,v,deck-.674,1.89,.226,.05,pearl,'yardLamp');
      }
      if(row&&i%3===1)seats(x,0);
      if(!row||i%3===0){
        const v=row?half-.53:2.225;
        const [X,Z]=frame(a,b).xy(j+.41,v+.19),g=W.ground(X,Z);
        block(j+.41,v+.19,g,.125,.133,deck-g-.598,'#87918a','metal');
        for(let k=0;k<3;k++)
          block(j+.41,v+.19,g+.56+k*1.69,.152,.16,.062,charcoal,'metal');
      }
    }
  }
  for(const side of [-1,1])block(.22,side*(half-.26),deck-.57,.51,.34,1.72,pearl);
  for(const h of [.35,.7,1.09])block(.124,0,deck+h,.069,w-.39,.074,charcoal,'metal');
  for(let i=1;i<5;i++)block(.124,-half+i*w/5,deck,.064,.075,1.11,steel,'metal');
  // Open triangular steel web below the long western eaves. Leave
  // the full underside of the northern access lane at its original height.
  if(row){
    const {yaw,xy}=frame(a,b);
    for(const side of [-1,1]){
      const v=side*(half-.13),length=last-.12,n=Math.ceil(length/.98),run=length/n;
      block(.12+length/2,v,deck-1.131,length,.084,.074,charcoal,'metal');
      for(let i=0;i<n;i++){
        const [x,z]=xy(.12+run*(i+.5),v);
        W.box('metal',x,deck-.88,z,Math.hypot(run,.481),.05,.06,steel,yaw,0,
          (i%2?-1:1)*Math.atan2(.481,run));
      }
    }
  }
  if(!row){
    // The thin white projection at the west tip is above the driveway.
    block(-4.19,-2.6,deck-.51,8.52,1.46,.34,pearl,'white');
    block(-4.19,-2.6,deck-.17,8.52,1.51,.048,steel,'metal');
    // Low planters along the southern lip, behind the railing.
    for(let i=0;i<10;i++){
      const x=4.2+i*7.81;
      block(x,3.23,deck,7.47,.89,.54,limestone);
      block(x,3.23,deck+.54,7.58,.97,.083,pearl);
      for(let j=-4;j<=4;j++)block(x+j*.83,3.23,deck+.62,.816,.61,.19+.055*Math.cos(j+i),
        j%2?'#546e39':'#446836');
      const {xy}=frame(a,b);
      planterSprays(W,xy(x-3.68,3.23),xy(x+3.68,3.23),deck+.63,.84,.38);
    }
  }
  cover(.21,L-[3.39,1.58,3.13][row],half-(row?.12:.91),row?0:-.75,row?.395:.508,5.43);
}

function transverse(W){
  const half=galleryWidth/2;
  // Joined deck, including the two tight changes of heading. A short
  // overlap conceals the angled joint without a seam across the soffit.
  for(let i=1;i<gallery.length;i++){
    const a=gallery[i-1],b=gallery[i],{L,block,rail,cover,pier}=span(W,a,b);
    const r=i===1?.6:1.55,l=i===4?.45:1.56;
    const mid=(L+l-r)/2,length=L+l+r;
    block(mid,0,deck-.714-.018*i,length,galleryWidth,.656,pearl);
    block(mid,0,deck-.143,length,galleryWidth-.14,.143+i*.004,cream);
    for(const s of [-1,1]){
      block(mid,s*half,deck-.622,length,.147,.662,pearl,'white');
      block(mid,s*half,deck-.427,length,.166,.078,steel,'metal');
      block(mid,s*half,deck-.072,length,.188,.106,cream,'white');
    }
    const n=Math.ceil(L/8.1);
    for(let j=0;j<n;j++){
      const u=L*(j+.44)/n;
      // The west side opens towards the three platform landings.
      for(const s of [-1,1])pier(u,s*(half-.82),.642,.616);
      block(u,0,deck-.972,.68,galleryWidth-.24,.291,pearl);
      block(u+.74,0,deck-.836,.364,1.693,.095,pearl,'yardLamp');
    }
    // The east-facing blue banner crosses the opening between two
    // piers with red discs. The lettering here is an original place label.
    if(i===2){
      const {xy,yaw}=frame(a,b),centre=L*1.94/n,width=L/n+.94;
      block(centre,-half+.035,deck+.108,width,.061,.924,'#243d78','white');
      const label=(u,v,h,w,H,o,text='')=>{
        const [x,z]=xy(u,v);
        W.sign?.(text,x,h,z,yaw+Math.PI,w,H,o);
      };
      label(centre,-half-.015,deck+.565,width-.24,.77,
        {fg:'#e6e8e9',fill:.78,glow:.22,pixelsPerMetre:75},'祈 福 广 场    ·    CLIFFORD SQUARE');
      for(const k of [1,2]){
        const u=L*(k+.44)/n,g=W.ground(...xy(u,-half+.82));
        label(u,-half+.498,g+2.46,.617,.617,{glow:.18,draw(g,w,h){
          g.fillStyle='#fcf9eb';g.beginPath();g.arc(w/2,h/2,w*.5,0,2*Math.PI);g.fill();
          g.fillStyle='#b74239';g.beginPath();g.arc(w/2,h/2,w*.45,0,2*Math.PI);g.fill();
          g.fillStyle='#fcf9eb';g.fillRect(.159*w,.443*h,.682*w,.114*h);
        }});
        block(u,-half+.491,g+1.452,.47,.031,.61,'#d3d2c2','white');
        block(u,-half+.468,g+1.94,.47,.014,.12,'#34517b','white');
        for(let j=0;j<5;j++)
          block(u,-half+.468,g+1.51+j*.076,.39,.015,.026,'#6c7775','metal');
      }
    }
    rail(i===4?6.9:0,L,-half+.14);
    if(i===2){rail(.25,6.1,half-.14);rail(14.27,L-7.64,half-.14)}
    cover(-.34,L+.34,half-.124,0,.31,4.88,3.71);
  }
  // Join the eastward arcade at (379, -917.6).
  W.box('plain',373.6,deck-.848,-917.6,10.82,.812,4.2,limestone);
  W.box('white',373.6,deck-.041,-917.6,10.82,.041,4.12,cream);
  const entry=span(W,[368.2,-917.6],[379,-917.6]);
  for(const v of [-1.75,1.75])entry.pier(9.36,v,.54,.53);
  entry.rail(.1,10.8,1.96);
}
export function makeYardPlatforms(W){
  materials(W);
  for(let i=0;i<platforms.length;i++)platform(W,i);
  transverse(W);
  return yardTrees;
}
