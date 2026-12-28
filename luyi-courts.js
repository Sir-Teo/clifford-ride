// Paired gardens on 绿怡十街 and shared screen geometry on the other
// residential streets of 绿怡居. See docs/luyi-ten.md.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';
import {courtSigns} from './cuiyi-signs.js';
import {tenthApproaches} from './luyi-tenth-stop.js';
import {tenth,tenthStair,tenthAxis as road,tenthShoulder} from './luyi-streets.js';
import {tenthBay,eastBay} from './luyi-ten-frame.js';
import {eastRooms} from './luyi-ten-east.js';
import {galleryRooms,galleryCanopy} from './luyi-ten-middle.js';
import {westRooms} from './luyi-ten-west.js';
import {tenthDetails,tenthShade} from './luyi-ten.js';

export function tenthCourt(l,ground){
  const x=tenthStair(l);
  if(x===undefined)return;
  const {door:e,cx,span,base}=l,north=e.nz>0;
  const z=road(x)+(north?-3.52:6.44);
  const end=road(x)+(north?-2.21:tenth.edge(x)-.12);
  const left=x-span,right=Math.min(x+span,north?93.7:91.68);
  const c={west:l.westEnd,left,right,north,x,z,y:ground(x,z)+.056,e,base,short:true,
    scale:1.19,partner:cx>x,moved:true,end};
  if(north&&x===-74.8)c.screen='#316442';
  return c;
}

const white='#e9e7dc',top='#c4bfb2',base='#99968a',soot='#35362c';
const frost=['#446660','#6a8381','#546462','#50605a','#80928a'];
function screen(site,c,a,b,order,plants){
  const {box,buf,ground,lin,solid}=site;
  const {north,z}=c;
  const length=b-a;
  if(length<.19)return;
  const mid=(a+b)/2,h=ground(mid,z),side=north?1:-1;
  const skirt=(x,y,d,w,H,D,color,m='plain')=>box(m,x,h+y,z+side*d,w,H,D,color);
  skirt(mid,-.31,0,length,.912,.185,white);
  skirt(mid,.043,.01,length,.095,.202,base);
  skirt(mid,.596,0,length,.055,.208,top);
  skirt(mid,.651,0,length,.058,.255,white);
  solid(mid,z,length,.203);
  if(length<.63)return;
  const glass=buf('courtScreen',mid,z);
  const count=Math.ceil(length/1.36),step=length/count;
  for(let i=0;i<count;i++){
    const u=a+i*step+.005,v=u+step-.01,tall=order%4===1;
    const p=(x,H)=>[x,h+H,z];
    const H=tall?1.77:1.58;
    const pts=[p(u,.7),p(v,.7),p(v,H),p(u,H)];
    if(c.screen)skirt((u+v)/2,.7,-.027,v-u,H-.7,.022,c.screen);
    glass.quad(...(north?pts:pts.reverse()),[0,0,side],[[0,0],[1,0],[1,1],[0,1]],
      lin(frost[order%frost.length]));
    skirt(u,.7,0,.018,H-.68,.029,soot,'metal');
    if(i%2===0&&length>2.3){
      const corner=c.west&&a<c.x&&i===0;
      const X=u+.49*step+(corner?.147:0),s=corner?.75:1.02+.27*((order+i)%3);
      plants.push({x:X,z:z-side*.46,k:2,s,c:[.33,.56,.25]});
    }
  }
  // White masonry piers with projecting capstones and recessed joints.
  for(const x of [a+.14,b-.14]){
    skirt(x,.08,0,.268,1.54,.263,white);
    skirt(x,1.56,0,.31,.06,.31,base);
    skirt(x,1.62,0,.389,.092,.375,white);
  }
  if(north&&length>1.25){
    skirt(mid,-.084,.32,length-.06,.303,.365,[.56,.72,.31],'hedge');
    // Joint of the short return against the side boundaries.
    // The bamboo return of 496 and the west avenue screens supply
    // their own corner piers and returns.
    if(c.south?.id===495&&a>c.x||c.west&&a<c.x)return;
    const q=a<c.x?a+.082:b-.082;
    const depth=Math.min(4.12,c.z-c.e.z-.89);
    box('plain',q,h-.23,z-depth/2-.09,.16,.944,depth,white);
    solid(q,z-depth/2-.09,.16,depth);
  }
}

export function canopy(site,c,a,b,mint,dark=false){
  const {box,buf,lin,ground}=site,W=b-a;
  if(W<1.75)return;
  const mid=(a+b)/2,front=c.z+.015;
  const depth=c.short?c.z-c.e.z-.28:Math.min(4.76,c.z-c.e.z-.95);
  const h=ground(mid,front),y=h+(mint?2.94:2.81);
  const tint=mint?'#cce3d5':dark?'#383a36':'#8b8982';
  const n=Math.ceil(W/(mint?.915:1.12));
  const glass=buf('courtScreen',mid,front);
  for(let i=0;i<=n;i++){
    const x=a+W*i/n;
    if(i===0||i===n||i===Math.floor(n/2)&&W>5){
      box('metal',x,h+.63,front,.063,y-h-.61,.063,tint);
      box('metal',x,h+.067,front-depth+.054,.058,y-h+.07,.058,tint);
    }
    box('metal',x,y,front-depth/2,.052,.076,depth+.105,tint,0,.035);
    if(i===n)continue;
    const p=(u,v)=>[x+u,y+.08+v*.035,front-v];
    glass.quad(p(0,0),p(W/n,0),p(W/n,depth),p(0,depth),[0,.99939,.03498],
      [[0,0],[1,0],[1,1],[0,1]],lin(mint?'#7ac69d':'#bed0c5'));
  }
  for(const d of [0,depth/2,depth])
    box('metal',mid,y-.072+d*.035,front-d,W+.125,.112,.073,tint);
}

export function tenthGardens(site,plans){
  const {ground}=site;
  const homes=[],courts=[];
  for(const t of plans){
    const c=tenthCourt(t,ground);
    if(!c)continue;
    if(!c.partner)courts.push(c);
    const bay=eastBay(t)??tenthBay(t,t.door.edge);
    if(bay)homes.push(bay);
  }
  courts.sort((a,b)=>a.x-b.x);
  if(courts.length!==20||!tenth.fitted(site.roads[593]))return [];
  tenthShoulder(site,courts);
  courtSigns(site,{i:593,axis:road});
  tenthApproaches(site);
  const plants=rowGardens(site,courts,true);
  tenthDetails(site,courts);
  for(const bay of homes){
    if(bay.corner)eastRooms(site,bay);
    else if(bay.gallery)galleryRooms(site,bay);
    else westRooms(site,bay);
  }
  plants.push(...tenthShade());
  return plants;
}

export function rowGardens(site,courts,tenth=false){
  const {box,solid,mats}=site;
  mats.courtScreen??=new MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.15,
    side:DoubleSide,transparent:true,depthWrite:false,opacity:.67});
  const plants=[];
  for(const [i,c] of courts.entries()){
    const {left,right,x,y,z,north,e}=c;
    const k=c.scale||1,a=x-1.092*k,b=x+1.092*k;
    // Leave an opening if a jamb extends across the next plot.
    // South Road and First Street both have north-row gardens. A
    // house on a different street cannot cut this plot in half.
    const row=courts.filter(q=>q.north===north&&!!q.scale===!!c.scale);
    const j=row.indexOf(c);
    const start=Math.max(left+.032,(row[j-1]?.x??-Infinity)+1.115);
    const end=Math.min(right-.032,(row[j+1]?.x??Infinity)-1.115);
    screen(site,c,start,a,i,plants);
    screen(site,c,b,end,i,plants);
    if(tenth)galleryCanopy(site,c);
    if(tenth&&north){
      if(x===-46)canopy(site,c,start+.16,a-.13,false,true);
      if(x===-103.6||x===-46||x===20.8||x===79.4)
        canopy(site,c,b+.13,end-.16,x>79);
      if(x===50.8){
        canopy(site,c,start+.16,a-.13,false,true);
        canopy(site,c,b+.13,end-.16,false,true);
      }
    }
    for(const side of [-1,1]){
      const depth=(c.short?.56:e.run-.05)*k,X=x+side*.91*k,Z=z-e.nz*depth/2;
      solid(X,Z,.37*k,depth);
      const f=z+.29*e.nz;
      box('metal',X,y+1.64*k,z+.12*e.nz,.039,.049*k,.32,soot);
      box('metal',X,y+1.575*k,f,.119,.067*k,.119,soot);
      box('white',X,y+1.393*k,f,.093,.183*k,.093,'#e6d8b7');
      box('metal',X,y+1.355*k,f,.106,.049*k,.106,soot);
    }
  }
  return plants;
}

export {tenthTrees,tenthLane} from './luyi-ten.js';
