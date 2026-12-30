// 康怡雅园, the two one-way drives off 福怡路. See docs/kangyi-stone.md.
import {noEntry,trafficDisc} from './garden-traffic.js';
import {border,fanPalm} from './huoli-greens.js';
import {markers} from './fuyi-wayfinding.js';

const left=-5661,right=-5020;
const row=([x,z])=>x>=left&&x<=right&&z>=4954&&z<=5202;
const trees=new Map([[5103,[-5018,5332]],[5175,[-5049,5394]],[5020,[-5028,4912]],[5021,[-5074,4906]]]);
export function kornvillePlan(D,graded){
  if(!D.fuyiCourt||!D.kangyi||D.kornvilleEntry||
    D.roads[476]?.[5]?.join()!=='-4758,4983,-5155,4984,-5191,4990,-5331,5055,-5747,5055'||
    D.roads[477]?.[5]?.join()!=='-5746,5165,-5331,5164,-5190,5228,-5155,5233,-4758,5232')return D;
  const old=D.bays.filter(row);
  if(old.length!==19)return D;
  const bay=[-5525,5204,157],car=[bay[0],bay[1],4,bay[2]];
  let n=0,shrubs=0,edge=0,corner=0;
  const items=[];
  for(const t of D.items){
    const [x,z,k,a]=t;
    if(k===4&&row(t)){
      if(x!==old[n]?.[0]||z!==old[n][1])return D;
      if(n++===0)items.push(car);
      continue;
    }
    // Keep the variegated corner and hydrant free of larger azaleas.
    if(k===2&&x>=-5040&&x<=-5000&&z>3590&&z<3650){
      items.push([-5053,3733+corner++*11,k,a]);
      continue;
    }
    // The plain grass and stepping slabs between the black double
    // gate and the public footway are clear in both street views.
    if(k===0&&x===-5006&&z===4243){items.push([-5010,4214,k,a]);continue;}
    if(k===0&&x===-5073&&z===4230){items.push([x,4212,k,a]);continue;}
    if(k===2&&x===-5017&&z>=4227&&z<=4270){
      items.push([-5034,z===4227?4204:z===4246?4174:4289,k,a]);
      continue;
    }
    // This original tree is already culled from the new villa
    // planting, but still participates in the source bay check.
    if(k===0&&x===-5528&&z===5201){items.push([x,5235,k,a]);continue;}
    // Preserve the four roadside trees and low shrubs but open the
    // sight line to the stone on the central lawn.
    if(x> -5080&&x< -4980&&z>=5020&&z<=5189){
      if(k===0&&trees.has(z)){items.push([...trees.get(z),k,a]);continue;}
      if(k===2){
        const u=shrubs++;
        items.push(u<7?[-5002-u*12,4927,k,a]:[-5036-(u-7)*11,5378,k,a]);
        continue;
      }
    }
    // Keep the court clear without changing planted counts or
    // seeded colours further down the avenue.
    if(k===2&&x> -5080&&x<=-5000&&z>5270&&z<5354){
      const i=edge++;
      items.push([-5076+i%4*11,5395+Math.floor(i/4)*17,k,a]);
      continue;
    }
    if(k===0&&x===-5007&&z>=5308&&z<=5436){
      items.push([z===5308?-5018:-5037,z,k,a]);
      continue;
    }
    items.push(t);
  }
  if(n!==old.length)return D;
  const bays=D.bays.filter(t=>!row(t)),paint=new Map(D.qiBays.paint);
  graded.add(bay);bays.push(bay);
  paint.set(car,{parkModel:0,c:[.769,.75,.694],samplePaint:n});
  return {...D,bays,items,qiBays:{...D.qiBays,paint},kornvilleEntry:{car,bay}};
}

// The taller feather palms frame a lower, blue fan on either side.
// The outer files follow the white piers beside the two drives.
export function kornvillePalms(){
  return [[-510.9,506.48],[-510.6,514.84],[-516.3,507.2],[-516.04,514.51],
    [-519.62,510.9],[-503.2,493.5],[-508.3,493.5],[-513.2,493.5],[-518.63,493.93],
    [-503.72,526.92],[-508.27,526.92],[-513.58,526.92],[-518.34,526.92]]
    .map(([x,z],i)=>({x,z,k:1,s:i<5?1.12:.86,stretch:1.08+.126*Math.sin(i*5),azimuth:i*1.34,c:[.91,.955,.797]}));
}

function bronze(g,w,h){
  g.textAlign='center';g.textBaseline='middle';
  for(const [caption,k,y,f,size] of [['康怡雅园',.244,.273,'serif',.415],['KORNVILLE',.109,.772,'Georgia,serif',.248]]){
    g.font='bold '+size*h+'px '+f;
    [...caption].forEach((letter,i)=>{
      const u=w*(.5+k*(i-(caption.length-1)*.5));
      g.fillStyle='rgba(55,39,26,.5)';g.fillText(letter,u+h*.017,h*(y+.032),k*w*.95);
      g.fillStyle='#453624';g.fillText(letter,u,h*y,k*w*.95);
    });
  }
}

function tablet(W){
  const {ground,box,solid,sign}=W;
  const x=-507.1,z=510.91,y=ground(x,z),cream='#e2d9c8',bronzeEdge='#89704e';
  for(let i=-3;i<=3;i++)box('plain',x,y-.252,z+i*.761,.49,.731,.754,'#ae9e88');
  box('white',x,y+.473,z,.472,1.659,5.494,cream);
  for(const h of [.451,2.101]){
    box('white',x,y+h,z,.583,.071,5.601,'#b8ae97');
    box('white',x,y+h+.069,z,.55,.032,5.56,'#eee6d5');
  }
  for(const s of [-1,1])box('white',x+.242,y+.511,z+s*2.714,.053,1.614,.064,'#bdb099');
  sign('',x+.259,y+1.287,z-.546,Math.PI/2,2.611,1.106,{draw:bronze,streetPlate:true,pixelsPerMetre:151,glow:.016});
  const a=z+1.482;
  for(const [u,b,c] of [[.26,.649,bronzeEdge],[.284,.583,'#4a4236']])
    box('metal',x+u,y+1.286-b/2,a,.042,b,b,c,0,Math.PI/4);
  for(const s of [-1,1])box('metal',x+.312,y+1.288,a+s*.106,.018,.035,.246,bronzeEdge,0,-s*.47);
  solid(x,z,.58,5.6);

  border(W,[[-517.5,515.53],[-511.12,515.53],[-507.28,514.78],[-506.07,514.19],[-506.07,507.64],
    [-507.28,507.06],[-511.12,506.31],[-517.5,506.31],[-519.52,508],[-520.16,510.9],
    [-519.52,513.84],[-517.5,515.53]],.641,.358,[1.02,.211,.468]);
  for(const s of [-1,1]){
    const v=z+3.356*s;
    border(W,[[-507.66,v],[-513.9,v],[-516.99,v]],1.34,.491);
    fanPalm(W,-509.14,y,v,3.53,s>0?13:10);
    solid(-509.14,v,.437,.437);
  }
}

// Red tiled hip over the white cabin, with a short level ridge.
// Each rising course projects slightly beyond the one below.
export function cabinRoof({lin,buf,box,beam,V},x,y,z){
  const batch=buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const top=(a,b,h)=>V(x+a,y+h,z+b);
  const copper='#a9563a';
  for(const s of [-1,1]){
    for(const t of [-1,1])beam('white',top(2.4*s,1.99*t,.019),top(.41*s,0,.86),.134,.113,copper);
    for(const end of [true,false]){
      const point=(k,d,u)=>{
        const r=1.99*(1-k)+u;
        return end?[x+s*(.41+r),y+.831*k,z+d*r]:[x+d*(.41+r),y+.831*k,z+s*r];
      };
      const n=end?[s*.385,.923,0]:[0,.923,s*.385];
      const a=end?s:-s;
      for(let j=0;j<8;j++){
        const q=j/8,b=q+.125;
        batch.quad(point(q,-a,.034),point(q,a,.034),point(b,a,0),point(b,-a,0),n,uv,
          lin(j%2?'#ac583e':'#bd6242'));
      }
    }
  }
  box('white',x,y+.79,z,.936,.147,.158,copper);
}

function cabin(W){
  const {box,solid,ground}=W;
  const x=-535.64,z=510.95,y=ground(x,z)+.263;
  const ivory='#eae6db',grey='#afa999',dark='#383b37';
  const part=(u,v,h,w,d,H,c=ivory,m='white')=>box(m,x+u,y+h,z+v,w,H,d,c);
  part(0,0,-.47,4.41,3.603,.47,grey,'plain');
  part(0,0,0,3.946,3.166,1.07);
  part(0,0,1.07,3.94,3.148,1.35,'#344141','metal');
  part(0,0,2.42,3.96,3.17,.644);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      part(1.9*s,1.51*t,.06,.343,.322,2.676);
      part(1.99*s,1.078*t,1.968,.169,.159,.335,dark,'metal');
      part(2.091*s,1.078*t,2.018,.095,.126,.202,'#c8b080');
    }
    for(const a of [-.5,0,.5]){
      part(1.97*s,a*1.3,1.06,.066,.041,1.363,grey);
      part(a*1.55,1.576*s,1.06,.043,.067,1.363,grey);
    }
    part(1.979*s,0,2.19,.067,2.76,.041,grey);
    part(0,1.58*s,2.19,3.53,.073,.041,grey);
    for(const h of [.027,.261,.98,1.022,2.39,2.74,2.806]){
      part(0,1.586*s,h,4.02,.127,.061,h===.98?grey:ivory);
      part(1.987*s,0,h,.126,3.265,.061,h===.98?grey:ivory);
    }
    part(-1.21,1.668*s,0,.874,.072,2.402,'#354444','metal');
    for(const u of [-1.659,-.757])part(u,1.697*s,0,.056,.081,2.44,ivory);
    for(const h of [.04,.886,2.37])part(-1.21,1.699*s,h,.938,.074,.059,grey);
    part(-.876,1.75*s,1.018,.028,.044,.329,grey,'metal');
  }
  part(0,0,2.94,4.245,3.493,.135,grey);
  part(0,0,3.075,4.538,3.761,.087);
  part(0,0,3.162,4.799,3.989,.107,grey);
  cabinRoof(W,x,y+3.269,z);
  solid(x,z,4.41,3.603);
  // Keep the striped arms raised so the garden loop is accessible.
  for(const s of [-1,1]){
    const a=x+2.702,v=z+1.985*s;
    part(2.702,1.985*s,-.26,.42,.343,1.246,'#d29537','metal');
    part(2.702,1.985*s,.837,.436,.361,.146,dark,'metal');
    for(let k=0;k<8;k++)part(2.702,2.193*s,.763+k*.357,.083,.073,.359,k%2?ivory:'#aa3931');
    solid(a,v,.42,.35);
    const b=z+9.47*s;
    const Y=ground(a,b);
    box('white',a,Y-.18,b,.639,2.62,.653,ivory);
    box('white',a,Y+2.427,b,.782,.166,.792,ivory);
    box('white',a,Y+2.589,b,.66,.11,.668,grey);
    solid(a,b,.639,.653);
  }
}

// Both the drive and the short return beside the pool have
// a stepped stone base and two iron lozenges in each panel.
export const northRail=494.64,southRail=526.49;
export function kornvillePier({ground,box},x,v){
  const stone='#d9d8cd',y=ground(x,v);
  box('white',x,y-.16,v,.482,2.31,.446,stone);
  box('white',x,y+2.12,v,.587,.139,.565,'#eae8df');
  box('white',x,y+2.259,v,.505,.081,.481,'#bfbdb3');
}
export function kornvillePanel({ground,box,solid},x,v,dx,dz){
  const iron='#29332f';
  kornvillePier({ground,box},x,v);
  const a=x-dx/2,b=v-dz/2,h=ground(a,b),turn=Math.atan2(-dz,dx);
  const L=Math.hypot(dx,dz),c=Math.cos(turn),r=Math.sin(turn);
  const panel=(k,u,l,w,H,d,col,tilt=0)=>box(k,a+c*u,h+l,b-r*u,w,H,d,col,turn,0,tilt);
  panel('white',0,-.183,L,.601,.271,'#b9b8b0');
  for(const t of [.49,1.029,1.84,1.936])panel('metal',0,t,L,.042,.05,iron);
  for(let i=-9;i<=9;i++)panel('metal',i*L/22,.403,.027,1.583,.033,iron);
  for(const q of [-1.024,1.024])for(const t of [-1,1])for(const side of [-1,1])
    panel('metal',q+t*.16,1.232+side*.174,.478,.036,.031,iron,-side*t*.81);
  solid(a,b,L,.455,turn);
}

function railing(W,z,s){
  // Five straight panels turn into three along the splay.
  for(let j=0;j<8;j++){
    const dx=j<5?4.142:3.7727,dz=j<5?0:(z-510.95-9.47*s)/3;
    const x=-500.91-4.142*Math.min(5,j)-Math.max(0,j-5)*dx;
    const v=z-Math.max(0,j-5)*dz;
    kornvillePanel(W,x,v,dx,dz);
  }
}

export function kornvilleGarden(W){
  const {box,cyl,ground,solid}=W;
  tablet(W);
  cabin(W);
  const post=markers(W,.128);
  for(const s of [-1,1]){
    const x=-500.87,z=s>0?518.88:502.72,y=ground(x,z);
    cyl('metal',x,y-.171,z,.038,2.542,'#345346',10);
    solid(x,z,.12,.12);
    if(s>0)noEntry(W,x+.069,y+2.185,z,Math.PI/2);
    else{
      const at=trafficDisc(W,x+.071,y+2.186,z,Math.PI/2,.394,'#2e5ca5');
      box('white',...at(0,-.271,.021),.095,.467,.01,'#efeddf',Math.PI/2);
      for(const k of [-1,1])box('white',...at(k*.084,.06,.021),.094,.269,.01,'#efeddf',Math.PI/2,0,k*.75);
    }
    railing(W,s>0?southRail:northRail,s);
    for(const a of [-500.64,-505.27,-509.17,-517.2])post(a,s>0?525.49:496.14);
  }
}
