// Detached homes inside the perimeter lane of 康怡雅园.
import {SphereGeometry} from './lib/three.module.min.js';
import {fitKangyi} from './kangyi-site.js';
import {hupanEnv} from './hupan-kit.js';
import {kangyiHouse} from './kangyi-house.js';
import {kangyiRoof,kangyiHeight} from './kangyi-roof.js';
import {compactKornvilleGlass,porchTiles,terraceShade,gardenBorder} from './kangyi-villas.js';
import {kangyiGate} from './kangyi-gate.js';
import {backGarden,shellGarden} from './kornville-garden.js';
import {kangyiTrees} from './kangyi-trees.js';

// Reuse the indexed shells across all 222 gardens. Keep the larger
// gate globes round in close views and simplify the small lamp inserts.
export function villaLamps(put,at,compact=false){
  const globe=compact?new SphereGeometry(1,7,4):new SphereGeometry(1,12,8);
  const bulb=compact?globe:new SphereGeometry(1,10,6);
  return (mat,x,y,z,r,c)=>put(mat,r<.12?bulb:globe,at(x,y,z,0,0,0,[r,r,r]),c);
}

function court(local,s){
  const {block,quad,point,ground,walls}=local;
  const {width,depth,base,gate,garageY,mirror:m}=s;
  const a=width/2,b=depth/2;
  const at=(u,v)=>{const [x,,z]=point(u,0,v);return [x,z]};
  const grade=(u,v)=>ground(...at(u,v))+.16-base;
  const face=(l,r,y,V,Y,W,c)=>{
    const p=[[l,y,V],[l,Y,W],[r,Y,W],[r,y,V]];
    quad('plain',p,c);
  };
  const entrance=width*.317,half=width*.1525;
  const bands=[[-entrance-half,-entrance+half],[-1.01,1.01]];
  // Each apron grades from its own sill down to the ironwork. Beyond
  // the gate it follows the ground right out to the curved kerb.
  for(const [i,[l,r]] of bands.entries()){
    const left=m===1?l:-r,right=m===1?r:-l;
    const colour=i?'#cab8a3':['#a39f97','#bdb5a6','#c5c5bd'][s.index%3];
    const cuts=[left,left+.092,right-.092,right];
    for(let k=0;k<3;k++){
      const x=cuts[k],X=cuts[k+1];
      const end=u=>Math.min(s.edge(u)+.05,s.reach+2.7);
      const to=Math.max(end(x),end(X));
      const N=Math.ceil((gate-b)/2),M=Math.max(1,Math.ceil((to-gate)/2));
      const node=(u,j)=>{
        const v=j<N?b+(gate-b)*j/N:gate+(end(u)-gate)*(j-N)/M;
        const y=grade(u,v);
        // Follow uphill terrain where a garage faces a higher lane.
        return [u,i||j>=N?y:Math.max(y,garageY-.014+(grade(u,gate)-garageY+.014)*j/N),v];
      };
      for(let j=0;j<N+M;j++){
        const p=node(x,j),q=node(x,j+1),t=node(X,j+1),w=node(X,j);
        const uv=[p,q,t,w].map(([u,,v])=>[u*.62,v*.62]);
        quad('pave',[p,q,t,w],k===1?colour:'#827d73',uv);
        if(!i&&j<N&&k!==1){
          const [u,v]=k?[w,t]:[q,p];
          const foot=([x,y,z])=>[x,grade(x,z)-.22,z];
          quad('plain',[foot(u),foot(v),v,u],'#ac9e87');
        }
      }
    }
  }
  const run=gate-b<2.1?s.reach-b-.1:gate-b-.28;
  let n=0;
  while(n<20&&-grade(0,b+Math.min(run,.33*n))>n*.177)n++;
  const tread=Math.min(.33,run/Math.max(1,n)),drop=-grade(0,b+tread*n);
  if(drop>0)for(let j=0;j<n;j++){
    const y=-drop*j/n,v=b+(j+.5)*tread;
    const h=Math.max(.23,y-grade(0,v)+.32);
    block(0,y-h,v,1.86,h,tread,'#b9ad9a','pave');
    block(0,y-.037,v+tread/2,1.899,.042,.053,'#ded5c3','white');
  }
  // Low stone retaining walls close each side of the approach. Vary
  // their height with the land rather than projecting a single flat slab.
  for(const u of [-a+.085,a-.085]){
    const start=b-.13,end=gate-.12;
    const n=Math.ceil((end-start)/2);
    for(let i=0;i<n;i++){
      const l=start+i*(end-start)/n,r=l+(end-start)/n;
      const y=grade(u,l)+.74,h=grade(u,r)+.74;
      const c=[u-.085,u+.085];
      for(const x of c){
        const p=[[x,y-1.18,l],[x,h-1.18,r],[x,h,r],[x,y,l]];
        quad('plain',x>u?p.reverse():p,'#d3caba');
      }
      face(...c,y,l,h,r,'#f2ebd9');
    }
    if(s.row==='C'&&s.index===77&&u>0){
      // The near garden of the smaller end home has fine, pale bars
      // over its existing side wall. Follow the two sloping sections.
      const v0=b+.058,v1=end-.015;
      for(let j=0;j<=26;j++){
        const v=v0+(v1-v0)*j/26;
        block(u,grade(u,v)+.683,v,.032,.639,.034,'#9cafa4','metal');
      }
      for(const h of [.847,1.24]){
        const y=grade(u,v0)+h,Y=grade(u,v1)+h;
        quad('metal',[[u,y,v0],[u,Y,v1],[u,Y+.039,v1],[u,y+.039,v0]],'#82918b');
      }
    }
    walls.push([...at(u,start),...at(u,end)]);
  }
}

export function makeKangyi(env,records,compact=false){
  const {ground,tops,walls,roads}=env;
  const sites=records.map(s=>fitKangyi(s,ground));
  for(const s of sites){
    const {p,base}=s,local=hupanEnv(env,s);
    tops.push({kangyi:s,p,st:0,name:'',floors:3,lo:base,top:base+kangyiHeight(s)});
    p.forEach((a,i)=>walls.push([...a,...p[(i+1)%p.length]]));
    if(compact)local.windowBay=compactKornvilleGlass(local,s);
    kangyiGate(local,s); // registers the shared glass globe material
    kangyiHouse(local,s,compact);
    porchTiles(local,s,compact);
    terraceShade(local,s);
    gardenBorder(local,s);
    kangyiRoof(local,s);
    court(local,s);
  }
  backGarden(env,sites);
  shellGarden(env,roads);
  return kangyiTrees(sites,roads);
}

// CompactGrounds subtracts these same 222 plan rings from the exported
// generic blocks, while retaining the map roofs for reflection and routing.
export function kangyiFrontages(env,records){
  // Standalone grounds can also be drawn without the compactBlocks pass
  // that installs the dwelling atlas before the combined scene flushes.
  env.mats.compactHome??=env.mats.dquPane;
  return makeKangyi(env,records,true);
}
