// The north and south garden entrances have balconies on the street
// side as well as the recessed loggias overlooking the channels.
import {palmEntry} from './haiqing-palm-plan.js';
import {byBridge} from './haiqing-bridge-plan.js';
import {dquPlants} from './dqu-plants.js';
import {wallSeed} from './architecture.js';
import {northEntry,southeast,laneNorth} from './haiqing-service.js';
import {address,gardenScreen} from './haiqing-north.js';
import {frondBed} from './haiqing-fronds.js';
import {sixth} from './haiqing-slope.js';
import {hanging,thirteenGlass,casement,thirteenWing} from './haiqing-thirteen.js';
import {gardenGate} from './haiqing-south-entry.js';

const paint='#efeee7',trim='#d1cec3',rim='#bbb5a7',alloy='#d6d6cd',iron='#423d36';
const uv=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const tints=[[.042,.099,.106],[.052,.121,.113],[.042,.102,.092],[.075,.122,.113]];

function doorway({block,quad,windowBay},s,{door:v,sill:h}){
  const b=s.depth/2,half=s.half,lintel=Math.max(2.615,h+2.724);
  block(0,h,v+.062,3.35,lintel+.1-h,.139,'#443d36','metal');
  for(const t of [-1,1]){
    block(t*.531,h+.035,v+.137,1.05,2.19,.065,'#383c38','metal');
    block(t*.531,h+.212,v+.181,.92,1.825,.044,'#566e6e','foyer');
    block(t*1.359,h+.147,v+.151,.42,1.936,.041,'#849691','foyer');
    block(t*.118,h+.865,v+.236,.033,.493,.056,'#c5ac7d','metal');
    block(t*(half+.084),-.047,b+.087,.121,17.73,.111,alloy,'metal');
    block(t*(half-.071),h-.21,b-.067,.134,lintel+.31-h,.14,paint);
  }
  block(1.842,h+1.18,v+.102,.211,.394,.182,iron,'metal');
  block(1.842,h+1.325,v+.212,.146,.071,.045,'#68918c','white');
  if(sixth(s)){
    // A transom above the sunken vestibule keeps the door leaves at
    // the normal height on these high foundations.
    for(let i=-1;i<=1;i++)block(i*1.069,h+2.381,v+.141,1.019,lintel-h-2.476,.055,'#576561','foyer');
    block(0,h+2.298,v+.191,3.344,.092,.071,alloy,'metal');
  }
  // A circular ornament within a two-bar iron transom.
  address(quad,s,lintel);
  const at=(x,y)=>[x,lintel-.258+y,b+.281];
  for(let i=0;i<16;i++){
    const p=(j,r)=>at(r*Math.cos(j*Math.PI/8),r*Math.sin(j*Math.PI/8));
    quad('metal',[p(i,.177),p(i,.206),p(i+1,.206),p(i+1,.177)],iron);
  }
  for(const x of [-.27,0,.27])block(x,lintel-.515,b+.26,.033,.534,.038,iron,'metal');
  for(const y of [lintel-.515,lintel-.26])block(0,y,b+.259,2*half,.037,.044,iron,'metal');
  block(0,lintel,b-1.19,2*half+.08,.196,3.59,paint);
  block(0,lintel+.196,b+.13,2*half+.12,.103,1.07,trim);
  block(0,lintel-.056,b-1.47,.762,.071,.351,'#f9f0d8','white');
  // Short red tile roof between adjacent bowed balcony slabs.
  const lid=(t,r)=>[t*half,lintel+.3+r*.674,b+.625-r*1.83];
  quad('tile',[lid(-1,0),lid(1,0),lid(1,1),lid(-1,1)],[1.12,.86,.77],
    [[0,0],[half*.91,0],[half*.91,1.32],[0,1.32]]);
  block(0,lintel+.26,b+.618,2*half,.072,.073,'#b37154');
  block(0,lintel+.29,b-1.22,half*2,.623,.138,paint);
  for(const side of [-1,1]){
    const p=(t,h)=>[side*half,lintel+.281+h,b+.625-1.83*t];
    const q=[p(0,0),p(1,0),p(1,.694),p(0,.026)];
    quad('plain',side>0?q:q.reverse(),trim);
  }
  for(let i=1;i<6;i++){
    const y=i*2.95+.62;
    windowBay(0,Math.max(y,lintel+1.046),v,1.84,y+1.68-Math.max(y,lintel+1.046),2,alloy);
    for(const side of [-1,1])windowBay(side*half,i*2.95+.98,v+1.33,1.13,1.337,2,alloy,-2*side);
  }
}

// A canted corner bay, with one room ID shared across the panes.
function chamfer({quad},s,side,mid,w){
  const b=s.depth/2,l=mid-w/2,r=mid+w/2;
  const outer=mid>s.half+(s.width/2-s.half)*.71;
  const pts=[[l,0],[l+.387,.47],[r-.387,.47],[r,0]];
  for(let j=1;j<pts.length;j++){
    const [x,z]=pts[j-1],[X,Z]=pts[j];
    const p=(u,y,v)=>[side*u,y,b+v];
    const panel=(a,A,h,H,d,c,m='white',id)=>{
      const at=(t,y)=>p(x+(X-x)*t,y,z+(Z-z)*t+d);
      const q=[at(a,h),at(A,h),at(A,H),at(a,H)];
      quad(m,side>0?q:q.reverse(),c,uv,id);
    };
    panel(0,1,-.173,17.595,0,paint);
    const margin=.058/Math.hypot(X-x,Z-z);
    for(let i=0;i<6;i++){
      const y=i*2.95+.445,Y=y+2.061,id=wallSeed(s.seed,181+side,i);
      panel(0,1,y,Y,.023,alloy);
      const tint=tints[id%4];
      const room=s.index===6?thirteenGlass(side,outer,i,tint):tint;
      panel(margin,1-margin,y+.057,Y-.057,.046,room,'dquPane',id);
      if(room!==tint&&j===2)for(const a of [.126,.199,.308,.417,.532,.647,.768,.864])
        panel(a,a+.031,y+.273,Y-.418,.049,'#a5b7ac');
      if(s.index===6&&j===(outer?3:1))casement(quad,side,outer,mid,w,b,i);
      if(j===2)panel(.481,.519,y,Y,.063,alloy);
      for(const h of [y+.21,Y-.41])panel(0,1,h,h+.047,.077,alloy);
      for(const h of [y-.088,Y]){
        panel(0,1,h,h+.089,.116,trim);
        for(const t of [0,.089]){
          const q=[p(x,h+t,z),p(X,h+t,Z),p(X,h+t,Z+.116),p(x,h+t,z+.116)];
          quad('white',t?q.reverse():q,rim);
        }
      }
    }
  }
}

function balcony(local,s,side,x,w,level){
  const {block,quad,point,buf,rng}=local;
  const b=s.depth/2,front=t=>b+1.56-.292*t*t;
  const at=(t,y,d)=>[x+w*t*.5,y,d];
  for(let i=1;i<6;i++){
    const y=i*2.95;
    // The outward bow is shallower than the one on the back wall.
    for(let j=0;j<6;j++){
      const l=j/3-1,r=(j+1)/3-1,L=front(l),R=front(r);
      const band=(h,H,d,c,m='white',tex)=>quad(m,[at(l,h,L+d),at(r,h,R+d),
        at(r,H,R+d),at(l,H,L+d)],c,tex);
      band(y-.191,y,.017,paint);
      band(y-.034,y+.025,.042,trim);
      if(s.index===6)band(y-.155,y-.117,.029,'#a5a094');
      if(southeast(s)||laneNorth(s)||byBridge(s)||palmEntry(s)){
        // Two narrow projecting mouldings and the shadow groove seen
        // against the sky from the lower end of the drive.
        band(y-.178,y-.128,.046,paint);
        band(y-.127,y-.098,.023,'#918c82');
        band(y-.097,y-.066,.041,trim);
        const h=y-.178;
        quad('white',[at(l,h,L+.017),at(r,h,R+.017),at(r,h,R+.046),at(l,h,L+.046)],trim);
      }
      for(const h of [y-.191,y]){
        const q=[at(l,h,b),at(r,h,b),at(r,h,R+.017),at(l,h,L+.017)];
        quad('white',h===y?q.reverse():q,h===y?rim:trim);
      }
      const flare=s.index===6?.077:0;
      quad('walkupIron',[at(l,y+.026,L-.079),at(r,y+.026,R-.079),
        at(r,y+1.007,R-.079+flare),at(l,y+1.007,L-.079+flare)],iron,
        [[j*w/6,0],[(j+1)*w/6,0],[(j+1)*w/6,1],[j*w/6,1]]);
      for(const h of [.092,.86,.995])band(y+h,y+h+.038,-.044+flare*h,iron,'metal');
    }
    for(const t of [-1,1]){
      const panel=(h,H,c,m='white')=>{
        const p=[at(t,h,b),at(t,h,front(t)),at(t,H,front(t)),at(t,H,b)];
        quad(m,t<0?p:p.reverse(),c);
      };
      panel(y-.191,y,trim);
      panel(y,y+1.004,iron,'walkupIron');
      panel(y+.994,y+1.046,iron,'metal');
      block(x+t*w/2,y,front(t)-.058,.061,1.053,.071,iron,'metal');
    }
    if(southeast(s)||laneNorth(s)||byBridge(s)||palmEntry(s))block(x,y-.229,b+.704,.327,.039,.195,'#ede4c7','white');
    if(i===1){
      const d=front(0)-.31;
      dquPlants({s:0,y:y+.01,d,w:w*.64,point:(u,h,v)=>point(x+u,h,v),
        buf,rng,x:s.x,z:s.z,dx:s.fz,dz:-s.fx,seed:s.seed+side*761});
    }
    // A few short washing rails on the street-facing side.
    if(s.index===70){
      // Seen from the bend in 绿怡南路. A vivid pair of pink tops
      // above the darker washing, with a single piece across the stair.
      const h=y+2.37,d=b+1.042;
      if(side<0&&i===4)hanging(local,x-.17,h,d,2.23,[0,0,0,2],0,
        ['#dd5299','#ee86be','#8484bb','#c8c4b9']);
      if(side<0&&i===3)hanging(local,x+.246,h,d,2.16,[1,0,1,0],3);
      if(side>0&&i===4)hanging(local,x+.28,h,d,1.89,[1],4);
    }else if(s.index!==6&&i>1&&(s.index+i+side)%5===1){
      block(x,y+2.325,b+.919,w*.764,.027,.025,alloy,'metal');
      for(const t of [-1,1])block(x+t*w*.352,y+2.317,b+.919,.028,.449,.027,alloy,'metal');
      for(let k=0;k<3;k++){
        const u=x+(k-1)*.612,z=b+.92+.021*k;
        quad('white',[[u-.236,y+1.36,z],[u+.217,y+1.389,z],[u+.214,y+2.324,z],
          [u-.211,y+2.324,z]],['#9bb4c1','#e9e5d6','#ba756c'][k]);
      }
    }
  }
  block(x,level-.026,b+.093,w-.114,2.693-level,.208,paint);
}

export function gardenFront(local,s){
  const plan=gardenGate(local,s);
  doorway(local,s,plan);
  const {block,windowBay}=local;
  const a=s.width/2,b=s.depth/2,span=a-s.half,north=northEntry(s);
  const twins=sixth(s)||laneNorth(s)||(southeast(s)||byBridge(s)||palmEntry(s))&&s.type!=='S';
  const paired=twins||north&&(s.index===6||s.index===8),w=span*(paired ? .428 : .487);
  if(southeast(s))eastBeds(local,s,plan.gate);
  for(const t of [-1,1]){
    const x=t*(s.half+w*.5+.214);
    const lower=plan.terrace+.105;
    balcony(local,s,t,x,w,lower);
    if(paired){
      if(s.index===6){
        for(const f of [.559,.858])chamfer(local,s,t,s.half+span*f,span*.18);
        thirteenWing(local,s,t,x,w,plan.terrace);
      }else if(twins)for(const f of [.578,.893])chamfer(local,s,t,s.half+span*f,span*.185);
      else for(const f of [.602,.851])chamfer(local,s,t,s.half+span*f,span*.2);
    }else if(north&&s.index===7){
      chamfer(local,s,t,a-1.386,2.385);
    }else chamfer(local,s,t,s.half+w*1.358+.224,w*.611);
    if(twins){
      // Condensers fill the narrow wall between the two canted stacks.
      const u=t*(s.half+span*.7355);
      for(let j=1;j<6;j++){
        const h=j*2.95+1.781;
        block(u,h-.081,b+.218,.976,.081,.448,rim);
        if((s.index+j+t)%7)local.fits.push([3,...local.point(u,h+.35,b+.01),
          Math.atan2(s.fx,s.fz),1,1,[.873,.867,.805]]);
      }
    }
    if(north)gardenScreen(local,s,t,x,w,plan);
    for(let i=0;i<6;i++){
      const y=i*2.95;
      if(i)windowBay(x,y+.054,b,w-.19,2.366,4,alloy);
      else{
        const y=Math.max(-.42,lower);
        windowBay(x,y+.061,b+.209,w-.19,2.466-y,4,alloy);
        if(y-lower>.1)windowBay(x,lower,b+.209,w-.19,y-lower-.012,4,alloy);
      }
      if(!paired&&s.index!==7)windowBay(t*(a-.536),y+.872,b,.737,1.398,2,alloy);
    }
    // The pale awning beside the third gate has a scalloped hem.
    if(s.index===66&&t===1){
      const l=x-w*.455,r=x+w*.455,v=b+2.43,h=2.098;
      block(x,h-.037,v,r-l,.066,.061,alloy,'metal');
      const p=[[l,h,v],[r,h,v],[r,2.51,b+.17],[l,2.51,b+.17]];
      local.quad('plain',p,'#d0c5ad');
      local.quad('plain',[...p].reverse(),'#b6a686');
      const at=(i,bottom)=>[l+(r-l)*i/48,h-(bottom ? .174+.049*Math.abs(Math.sin(i*Math.PI/4)):0),v+.037];
      for(let i=0;i<48;i++)
        local.quad('plain',[at(i,true),at(i+1,true),at(i+1,false),at(i,false)],'#d6ccb2');
    }
    // Fixed timber cover visible in the eastern garden of section 67.
    if((s.index===67||s.index===69)&&t===-1){
      const z=b+2.746,h=2.444,wood=s.index===67?'#744b36':'#b1aaa1';
      for(const side of [-1,1])block(x+side*w*.467,plan.porch,z,.098,h-plan.porch,.094,wood);
      for(let j=0;j<7;j++)block(x+w*(j/6-.5),h,b+1.386,.067,.091,2.837,wood);
      block(x,h-.145,z,w+.205,.164,.098,wood);
    }
  }
}

// Low planting at the outside of the iron fence. Leave a gap for
// the gate lanterns and the grey crossing strip between the piers.
function eastBeds({buf,ground,rng,point},s,gate){
  const r=rng(s.seed+346),plant=frondBed(buf('dquFoliage',s.x,s.z),ground,r);
  for(const side of [-1,1]){
    const n=Math.floor((s.width/2-3)/1.13);
    for(let j=0;j<n;j++){
      const [x,,z]=point(side*(2.83+j*1.13),0,gate+1.02+.28*r());
      plant(x,z,.48+.33*r(),.695);
    }
  }
}
