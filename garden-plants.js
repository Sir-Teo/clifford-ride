import {CatmullRomCurve3,DoubleSide,MeshStandardMaterial,Vector3} from './lib/three.module.min.js';
import {signBase} from './garden-corner.js';

// A single close-up courtyard. Blades have actual folded edges and tips,
// so they can be seen and cast shadows from either side of the gate.
function leafMaterial(cv,tx,rng){
  const [c,g]=cv(128,256),r=rng(309);
  const wash=g.createLinearGradient(0,0,128,0);
  for(const [x,colour] of [[0,'#ebebc4'],[.05,'#dadaba'],[.45,'#fbfbea'],
    [.5,'#ebefab'],[.53,'#d6dccf'],[.96,'#fbfff4'],[1,'#dce1ae']])
    wash.addColorStop(x,colour);
  g.fillStyle=wash;g.fillRect(0,0,128,256);
  g.lineCap='round';
  for(let j=0;j<14;j++)for(const side of [-1,1]){
    const y=248-j*17-r()*8;
    g.beginPath();g.moveTo(64,y);
    g.quadraticCurveTo(64+side*39,y-12,64+side*64,y-37-r()*19);
    g.strokeStyle='rgba(255,255,198,.56)';g.lineWidth=1.2+r();g.stroke();
  }
  g.fillStyle='#ffffbc';g.fillRect(63,0,2,256);
  return new MeshStandardMaterial({map:tx(c),side:DoubleSide,vertexColors:true,roughness:.39});
}

const V=(x,y,z)=>new Vector3(x,y,z),tau=2*Math.PI;
const offset=(origin,angle,reach,rise)=>V(Math.cos(angle)*reach,rise,Math.sin(angle)*reach).add(origin);
const greens=[
  ['#285629','#376d2c','#598f36','#85a940'], // ficus
  ['#1b4a34','#326533','#3c783e','#639748'],
  ['#759a20','#90b32a','#b9cd35','#d1d54a'], // new growth
  ['#396827','#548534','#77983a','#97ae46']
];

function plantFrame({x,z,dx,dz,ground,buf},r){
  const solid=buf('white',x,z);
  const root=(s,d)=>V(s,ground(x+dx*s-dz*d,z+dz*s+dx*d),d);
  function vertex(b,p,n,c,f=1,u=0,v=0){
    return b.v(x+dx*p.x-dz*p.z,p.y,z+dz*p.x+dx*p.z,
      dx*n.x-dz*n.z,n.y,dz*n.x+dx*n.z,u,v,c[0]*f,c[1]*f,c[2]*f);
  }

  // Taper each branch in a frame perpendicular to its own growth direction.
  function branch(a,b,base,tip,c,sides=4,cut){
    const axis=b.clone().sub(a).normalize();
    const i=axis.clone().cross(Math.abs(axis.y)>.96?V(1,0,0):V(0,1,0)).normalize();
    const j=axis.clone().cross(i),start=solid.nv;
    for(let k=0;k<sides;k++){
      const t=k*tau/sides,n=i.clone().multiplyScalar(Math.cos(t)).addScaledVector(j,Math.sin(t));
      const light=.76+r()*.35;
      const p=a.clone().addScaledVector(n,base);
      vertex(solid,p,n,c,light*.83);
      vertex(solid,b.clone().addScaledVector(n,tip),n,c,light);
      if(cut)vertex(solid,p,axis.clone().negate(),cut,light);
    }
    const step=cut?3:2;
    for(let k=0;k<sides;k++){
      const u=start+step*k,v=start+step*((k+1)%sides);
      solid.tri(u,v,u+1,v,v+1,u+1);
      if(cut&&k>0&&k<sides-1)solid.tri(start+2,v+2,u+2);
    }
  }

  return {solid,root,vertex,branch};
}

// From the door the east planter ends before the approach to the
// cupboards. The palms reach over the courtyard above head height.
export const porticoBedEnd=4.7;

// The courtyard evergreen leans out from the planting bed. Its crown
// uses the street shrub instances, so anchor the limbs to those centres.
export function porticoTree(env,crown){
  const r=env.rng(1812),{branch,root,vertex}=plantFrame(env,r),wood=env.lin('#564332');
  const stems=crown.map(([s,d,h,size])=>root(s,d).add(V(0,h+size*.38,0)));
  branch(root(...crown[0].slice(0,2)),stems[0],.085,.068,wood,7);
  const forks=[0,1,2,3,4,5,3,1,3,9,4,5,12,12,3,15];
  for(const [i,parent] of forks.entries()){
    const thick=[.068,.056,.044,.032,.022,.014,.024,.028,.021,.013,.016,.018,.011,.011,.015,.011][i];
    branch(stems[parent],stems[i+1],thick,thick*.79,wood,6);
  }
  // The low eastern fronds hang in front of the service screen. Curve
  // both the central stem and individual pinnae, thinning towards the ends.
  const leaves=env.buf('gardenLeaf',env.x,env.z);
  const olive=['#334832','#243e32','#193726','#536136'].map(env.lin);
  const trunk=root(-3.62,-porticoBedEnd+.34);
  const head=trunk.clone().add(V(.141,2.94,-.164));
  branch(trunk,head,.048,.036,wood,8);
  for(let i=0;i<10;i++){
    const angle=-1.19+i*2.4,reach=.74+r()*.56;
    const rise=.79+r()*1.13;
    let last=head;
    for(let j=1;j<=27;j++){
      const t=j/27,next=offset(head,angle,t*reach,t*(rise-1.66*t));
      branch(last,next,.011-.008*t,.01-.008*t,olive[0],3);
      last=next;
      if(j<5)continue;
      for(const sign of [-1,1]){
        const l=(.153+.252*Math.sin(t*2.94))*(.83+r()*.32);
        const a=angle+sign*(1.28-.61*t),low=-.21-t*.63;
        const colour=olive[Math.floor(4*r())],start=leaves.nv;
        for(let k=0;k<=3;k++){
          const d=k/3,p=offset(next,a,d*l,d*l*(low+.84*(1-d)));
          const normal=V(-Math.cos(a)*(low+.84-1.68*d),1,-Math.sin(a)*(low+.84-1.68*d)).normalize();
          const half=.013*(1-.91*d*d);
          for(const s of [-1,1])vertex(leaves,offset(p,a+Math.PI/2,s*half,0),
            normal,colour,.65+.26*d,s<0?0:1,d);
          if(k){const h=start+2*k;leaves.tri(h-2,h-1,h,h,h-1,h+1)}
        }
      }
    }
  }
  // Glossy, slightly folded terminal shoots break up the evergreen
  // silhouette in the near field. Keep the balcony side of the tree clear.
  const tones=['#3b5a22','#456729','#1e3a14','#8d9e48'].map(env.lin);
  for(const i of [4,5,6,9,11,12,13,14,15,16]){
    const node=stems[i],size=crown[i][3];
    for(let j=0;j<29;j++){
      const a=1.1+j*2.4,reach=size*(.33+.37*r());
      const tip=offset(node,a,reach,(r()-.47)*size*.92);
      // Tuck the upper sprigs to the house side of the balcony pier.
      tip.z=Math.min(crown[i][2]>3?-7.48:-7.14,tip.z);
      if(crown[i][2]>3)tip.x=Math.min(.441,tip.x);
      branch(node,tip,.008,.003,wood,3);
      for(let k=0;k<10;k++){
        const start=node.clone().lerp(tip,.66+.034*k);
        const b=a+2.4*k,L=.096+.069*r(),h=L*(r()-.41);
        const pt=offset(start,b,L,h);
        const mid=start.clone().lerp(pt,.56);
        mid.y+=L*.26;
        // Light catches new tips towards the open court, while the
        // inward-facing shoots under the balcony stay dark.
        const colour=tones[Math.min(3,Math.floor(3*r()+k/11))];
        const light=.93+.58*Math.max(0,Math.sin(a))+.27*Math.cos(j*2.32);
        const idx=leaves.nv,dir=V(-Math.cos(b)*h,L,-Math.sin(b)*h).normalize();
        vertex(leaves,start,dir,colour,.69,.5,0);
        for(const s of [-1,0,1]){
          const p=offset(mid,b+Math.PI/2,s*L*.29,-Math.abs(s)*L*.098);
          const n=offset(dir,b+Math.PI/2,s*.35,0).normalize();
          vertex(leaves,p,n,colour,light*(.91+.34*r()),.5+.493*s,.56);
        }
        vertex(leaves,pt,dir,colour,light*1.34,.5,1);
        leaves.tri(idx,idx+2,idx+1,idx,idx+3,idx+2,idx+1,idx+2,idx+4,idx+2,idx+3,idx+4);
      }
    }
  }
}

export function gardenPlants(env){
  const {x,z,buf,lin,mats,cv,tx,rng,width,depth}=env;
  mats.gardenLeaf??=leafMaterial(cv,tx,rng);
  const r=rng(54717),leaves=buf('gardenLeaf',x,z);
  const palettes=greens.map(row=>row.map(c=>lin(c)));
  const bark=lin('#79634b'),wood=lin('#594533'),stem=lin('#556329');
  const edge=width*.5-.1,inner=Math.max(2.02,edge-2.01),mid=edge-.785;
  const {solid,root:basePoint,vertex,branch}=plantFrame(env,r);
  // Keep the pot group at the gate undisturbed. Return the east bed
  // across the court several metres short of the landing.
  const root=(u,v)=>basePoint(u,u>=0||v>=-2.9?v:
    -2.9+(v+2.9)*(porticoBedEnd-2.9)/(depth-2.9));
  const fits=p=>Math.abs(p.x)>(p.z> -1.78?2.06:inner)&&Math.abs(p.x)<edge&&p.z<-.1&&p.z>.1-depth;

  // Two tapered halves curve around the leaf's midrib. A gentle roll
  // catches highlights even on leaves from the same shoot.
  let bladeIndex=0;
  function blade(p,a,len,rise,bend,w,c,f,short=false){
    const dir=V(Math.cos(a),0,Math.sin(a)),side=V(-dir.z,0,dir.x);
    const roll=(r()-.5)*.76;
    // Sample after the roll to keep the same deterministic branches on both
    // renderers. Broader blades retain the silhouette at phone resolution.
    if(env.compact){
      if(++bladeIndex%3)return;
      w*=1.6;
      short=true;
    }
    const end=offset(p,a,len,rise);
    if(!fits(end)||!fits(p))return;
    // New growth only needs one intermediate rib. Keep the folded
    // profile, UVs and seed sequence without spending eight faces per tip.
    const start=leaves.nv,steps=short||len<.112?2:3;
    for(let k=0;k<=steps;k++){
      const t=k/steps,span=k===0||k===steps?0:w*(k===1?1:.83);
      const q=p.clone().lerp(end,t);
      q.y+=4*bend*t*(1-t);
      const dy=rise+4*bend*(1-2*t);
      for(let j=span?-1:0;j<=(span?1:0);j++){
        const point=q.clone().addScaledVector(side,j*span);
        point.y+=span*(roll*j-.25*Math.abs(j));
        const normal=V(-dir.x*dy,len,-dir.z*dy).normalize().addScaledVector(side,.36*j-roll).normalize();
        vertex(leaves,point,normal,c,f*(.68+.43*t),.5+j*.49,.01+.98*t);
      }
    }
    const k=start;
    if(steps===2){
      leaves.tri(k,k+2,k+1,k,k+3,k+2,k+1,k+2,k+4,k+2,k+3,k+4);
      return;
    }
    leaves.tri(k,k+2,k+1,k,k+3,k+2,
      k+1,k+2,k+4,k+2,k+5,k+4,k+2,k+3,k+5,k+3,k+6,k+5,
      k+4,k+5,k+7,k+5,k+6,k+7);
  }

  function spray(a,b,palette,size,light,count){
    branch(a,b,.006*size,.0025*size,stem,3);
    const angle=Math.atan2(b.z-a.z,b.x-a.x),phase=r()*tau;
    for(let i=0;i<count;i++){
      const t=(i+.6)/count,p=a.clone().lerp(b,t);
      const len=(.115+r()*.083)*size*(1-.24*t);
      const direction=angle+.95*Math.sin(phase+2.4*i)+.48*(r()-.5);
      const shade=Math.min(3,Math.floor(2.35*r()+t*1.25));
      blade(p,direction,len,len*(r()*.94-.55+.48*t),len*.18,
        len*(.23+r()*.11),palette[shade],light*(.76+r()*.38));
    }
  }

  function bush(base,height,palette,small=false,potted=false){
    const trunk=height*(small?.19:potted?.22:.32);
    const fork=offset(base,r()*tau,.06,trunk);
    // The potted standards bend back over the bed, away from the globes.
    // Keep their low trunks visible between the terracotta and the crowns.
    if(potted)fork.add(V(-.08,0,-.21));
    const crown=offset(fork,r()*tau,.06,height*.38);
    if(potted)crown.add(V(-.03,0,-.19));
    const thick=small?.019:potted?.035:.079;
    branch(base,fork,thick*1.27,thick*.83,wood,8);
    branch(fork,crown,thick*.86,thick*.38,bark,7);
    const phase=r()*tau,n=small?8:potted?12:15;
    for(let i=0;i<n;i++){
      const t=i/(n-1),angle=phase+2.4*i;
      const a=fork.clone().lerp(crown,t);
      const reach=(small?.45:potted?.44:.51)*(.73+r()*.43)*(1-.5*t*t);
      const joint=offset(a,angle,reach*.57,height*(.055+.05*r()));
      const b=offset(joint,angle+.7*(r()-.5),reach*.43,height*(.033+.055*r()));
      branch(a,joint,thick*.48,thick*.27,bark,5);
      branch(joint,b,thick*.29,thick*.10,bark,4);
      const shoots=small?5:8;
      for(let j=0;j<shoots;j++){
        const q=joint.clone().lerp(b,j/shoots);
        const turn=angle+2.4*j;
        const tip=offset(q,turn,(.12+.21*r())*(small?.68:1),
          height*(.018+.139*r())+(small?.075:0));
        if(!fits(tip))continue;
        spray(q,tip,palette,small?.90:1.16,.77+t*.36,small?17:22);
      }
    }
  }

  function palm(base,size){
    const heart=offset(base,0,0,.32*size);
    branch(base,heart,.035,.021,wood,7);
    for(let i=0;i<12;i++){
      const a=i*2.4,tall=i/12,extent=(.68-.42*tall)*size;
      let last=heart;
      for(let j=1;j<=12;j++){
        const t=j/12;
        const p=offset(heart,a,extent*t,size*t*(1.12+.53*tall-t*(.95-.55*tall)));
        if(!fits(p))break;
        branch(last,p,.011-.008*t,.010-.008*t,stem,3);
        last=p;
        if(j<3)continue;
        for(const k of [-1,1]){
          const L=size*(.086+.225*Math.sin(t*Math.PI))*(.84+r()*.24);
          blade(p,a+k*(.82+.43*(1-t)),L,L*(tall-.58),L*.18,L*.087,
            palettes[3][Math.floor(r()*3+.75)],.72+.38*t);
        }
      }
    }
  }

  function planter(p,height,half,paint){
    // The freestanding pots sit on the peach tiles.
    // Embed the foot very slightly to follow the slope of the paving.
    p.y+=.05; height-=.05;
    const terracotta=lin(paint),soil=lin('#2d251d');
    const section=[[.79,0,.58],[.81,.045,.73],[.78,.085,.64],[.79,.13,.81],
      [.92,.73,1],[.94,.76,1.08],[.93,.80,.8],[1,.82,.68],[1,.96,1.05],
      [.97,1,1.15],[.84,1,1.04],[.84,.86,.46]];
    const corner=([scale,level],i)=>V(p.x+(i===0||i===3?-1:1)*half*scale,
      p.y+height*level,p.z+(i<2?-1:1)*half*scale);
    for(let i=1;i<section.length;i++)for(let j=0;j<4;j++){
      const lo=section[i-1],hi=section[i],k=(j+1)%4;
      const a=corner(lo,j),b=corner(lo,k),c=corner(hi,k),d=corner(hi,j);
      const n=d.clone().sub(a).cross(b.clone().sub(a)).normalize();
      const start=solid.nv;
      for(const v of [a,b])vertex(solid,v,n,terracotta,lo[2]);
      for(const v of [c,d])vertex(solid,v,n,terracotta,hi[2]);
      solid.tri(start,start+2,start+1,start,start+3,start+2);
    }
    const start=solid.nv;
    for(let j=0;j<4;j++)vertex(solid,corner(section.at(-1),j),V(0,1,0),soil);
    solid.tri(start,start+2,start+1,start,start+3,start+2);
    return p.clone().add(V(0,height*.85,0));
  }

  // Keep the gate axis open. Use a staggered planting rhythm so both beds
  // have gaps for trunks, understory and light between the large crowns.
  // Looking from the house toward (-dz, dx), the camera's right is
  // (-dx, -dz). Use hand=+1 for the potted side in that view.
  for(const hand of [-1,1]){
    const sign=-hand;
    for(const [f,h] of hand<0?[[.23,4.4],[.71,5.35]]:[[.425,4.68],[.66,1.97]])
      bush(root(sign*(mid+.07),-depth*f),h,palettes[hand<0?0:1]);
    for(let i=0;i<7;i++){
      if(hand>0&&i<2)continue;
      const d=-depth*(i+.63)/7.29;
      const p=root(sign*(mid-.18+r()*.26),d);
      bush(p,1.13+r()*.63,palettes[hand<0&&i<2?2:i%3===0?3:0],true);
    }
    for(const f of hand<0?[.36,.84]:[.34,.65])
      palm(root(sign*(mid-.14),-depth*f),.86+r()*.32);
    // Clusters of glossy broad leaves with long petioles under the canopy.
    for(let j=0;j<13;j++){
      if(hand>0&&j<3)continue;
      const base=root(sign*(mid-.16+r()*.29),-depth*(j+.86)/13.9);
      for(let i=0;i<26;i++){
        const a=i*2.4+j,spread=.06+r()*.23;
        const q=offset(base,a,spread,.14+r()*.36);
        const L=.165+r()*.205;
        branch(base,q,.005,.003,stem,3);
        blade(q,a,L,L*(.32-spread*2),L*.27,.35*L,palettes[1][i%4],.86+r()*.42);
      }
    }
    for(let j=0;j<40;j++){
      const base=root(sign*(inner+.17+r()*.34),hand>0?-1.78-r()*(depth-2.04):-.32-r()*(depth-.7));
      for(let i=0;i<12;i++){
        const L=.16+r()*.23;
        blade(base,r()*tau,L,.05+r()*.24,.094,.017,palettes[3][i%3],.72);
      }
    }
  }
  const large=planter(root(-3.19,-.86),.59,.35,'#ad502e');
  const small=planter(root(-3.96,-.83),.50,.30,'#984127');
  bush(root(2.81,-.91),2.21,palettes[2],true);
  bush(large,2.69,palettes[0],false,true);
  bush(small,2.56,palettes[3],false,true);

  // Lime foliage spreads down from the left border. Smaller shoots
  // also cover the potting soil under the two standard trees.
  bush(root(3.08,-.83),1.24,palettes[2],true);
  bush(root(2.80,-1.22),.85,palettes[3],true);
  for(const base of [large,small,root(2.66,-1.18),root(3.08,-1.43)]){
    for(let i=0;i<10;i++){
      const a=i*2.4;
      const tip=offset(base,a,.14+r()*.08,.08+r()*.12);
      spray(base,tip,palettes[3],.77,.96,11);
    }
  }

  // Trailing stems spill over the terracotta rims towards the front wall.
  for(const base of [large,small])for(let i=0;i<12;i++){
    const lateral=(i-5.5)*.043;
    const start=base.clone().add(V(lateral*.7,0,.09));
    const rim=base.clone().add(V(lateral,.16,.34));
    const tip=base.clone().add(V(lateral+.04*Math.sin(i),.02-.13*r(),.46+r()*.1));
    spray(start,rim,palettes[1],.64,.89,9);
    spray(rim,tip,palettes[3],.67,1.12,19);
  }

  // Fill in the gaps between the tall crowns with a staggered second
  // layer, retaining a clear view across the middle of the double gate.
  for(const [s,d,h,palette] of [[-3.32,-2.11,2.84,3],
    [-2.97,-3.08,2.24,1],[3.14,-2.12,2.95,0],[3.03,-3.34,1.52,3],
    [-3.11,-4.39,1.51,0],[3.06,-5.06,1.22,3],[-3.02,-6.4,1.08,3]])
    bush(root(Math.sign(s)*Math.min(Math.abs(s),edge-.33),d),h,palettes[palette],true);
  palm(root(-edge+.41,-1.84),1.18);
  palm(root(-3.09,-2.62),1.06);

  // Dark, slightly uneven planting soil behind the raised borders.
  // Leafy clumps arc outward toward the paving in loose rosettes.
  const earth=lin('#463a28');
  for(const sign of [-1,1]){
    const near=sign<0?1.39:.41;
    for(let j=0;j<=42;j++)for(let i=0;i<=12;i++){
      const a=i/12,t=j/42;
      const q=root(sign*(2.58+(edge-2.58)*a),-near-t*(depth-near-.14));
      q.y+=.115+r()*.018;
      vertex(solid,q,V(0,1,0),earth,.49+r()*.41);
      if(i&&j){
        const k=solid.nv-1;
        if(sign>0)solid.tri(k-14,k-13,k,k-14,k,k-1);
        else solid.tri(k-14,k,k-13,k-14,k-1,k);
      }
    }
    for(let j=0;j<32;j++){
      const d=near+.19+(j+r()*.46)/32*(depth-near-.45);
      const base=root(sign*(inner+.17+r()*.32),-d);
      base.y+=.12;
      const height=.19+r()*.41,phase=r()*tau;
      const palette=palettes[j%5===0?3:1];
      for(let i=0;i<23;i++){
        const t=i/23,L=(.38-.34*t)*(.88+r()*.35);
        blade(base,phase+2.4*i,L,height*(.16+.92*t),.18*(1-t),.024+r()*.033,
          palette[Math.floor((r()+t)*1.98)],.66+.44*t);
      }
    }
  }

  // The tall glossy evergreen at the upper left of the balcony photograph.
  // Broad leaves turn down at the tip. The youngest few are still copper.
  // Save the emerging shoots for a second flush of smaller leaves.
  const trunk=root(Math.min(3.39,edge-.77),-2.78);
  const fork=offset(trunk,.84,.127,3.14);
  const leader=offset(fork,2.36,.266,2.2).add(V(0,0,-1.7));
  branch(trunk,fork,.097,.063,wood,9);
  branch(fork,leader,.063,.018,bark,7);
  const shoots=[];
  const glossy=['#17321e','#294023','#394c27','#626e33','#a94e26'].map(t=>lin(t));
  for(let i=0;i<22;i++){
    const t=i/22,angle=i*2.4+.34;
    const reach=(.85+.42*r())*(1-.6*t*t);
    const start=fork.clone().lerp(leader,t);
    const crotch=offset(start,angle,reach*.55,.16+.21*r());
    const tip=offset(crotch,angle+.16,reach*.45,.15+.16*r());
    if(!fits(tip))continue;
    branch(start,crotch,.031,.017,bark,5);
    branch(crotch,tip,.017,.008,bark);
    for(let j=0;j<6;j++){
      const node=crotch.clone().lerp(tip,j/6);
      const az=angle+2.4*j;
      const bud=offset(node,az,.09+.177*r(),.105+.151*r());
      if(!fits(bud))continue;
      branch(node,bud,.007,.003,stem,3);
      shoots.push({node,bud,az,t});
      for(let k=0;k<13;k++){
        const f=k/13,a=az+k*2.4;
        const len=(.106+r()*.078)*(1-.32*f);
        const col=k===12&&r()>.64?4:Math.floor(2.43*r()+1.28*f);
        blade(node.clone().lerp(bud,f),a,len,len*(.92*f-.49+r()*.38),
          .21*len,len*(.27+.067*r()),glossy[k===11&&(i+3*j)%4===0?4:col],.96+.29*t,true);
      }
    }
  }

  // A fine, spreading fan on the pot nearest the gate. The older shoots
  // bow out over the rim, with smaller olive tips on the sunlit side.
  const olive=['#3c5021','#5c722f','#85923c','#afae53'].map(t=>lin(t));
  const union=large.clone().add(V(-.35,.97,-.51));
  branch(large,union,.035,.021,wood,7);
  for(let i=0;i<12;i++){
    const angle=i*2.4-.3,h=.47+.225*r(),len=.46+.26*r();
    const joint=offset(union,angle,len*.52,h);
    const bud=offset(joint,angle+.28,len*.48,h*(.52+r()*.83));
    if(!fits(bud)||!fits(joint))continue;
    branch(union,joint,.018,.011,wood,5);
    branch(joint,bud,.011,.005,bark,4);
    for(let j=0;j<8;j++){
      const f=(j+1)/8,node=joint.clone().lerp(bud,f);
      const tip=offset(node,angle+Math.sin(j*2.4),.15+.23*r(),.08+.21*r());
      if(fits(tip))spray(node,tip,olive,.74,.96+f*.51,13);
    }
  }

  // A few long, open sprays grow towards the light over the driveway.
  // The tips overlap the bonnet from upstairs, leaving the lamp below
  // and the rear quarter of the car visible between the branches.
  for(const [i,[u,d,h]] of [
    [-2.12,-.39,2.71],[-2.17,-.52,2.63],[-2.26,-.38,2.37],
    [-2.25,-.8,2.79],[-2.37,-.55,2.72],[-2.63,-.73,2.35],
    [-2.87,-.47,2.43],[-3.23,-.82,2.5],[-3.64,-1.15,2.48]
  ].entries()){
    const end=large.clone().add(V(u+3.19,h,d+.86));
    const bend=union.clone().lerp(end,.47).add(V(-.06,.18,.04));
    branch(union,bend,.013,.009,wood,4);
    branch(bend,end,.009,.003,bark,4);
    for(let k=0;k<10;k++){
      const a=bend.clone().lerp(end,.1+.1*k);
      const b=offset(a,1.81*i+2.4*k,.14+.21*r(),.04+.16*r());
      if(b.z>-.13||b.x> -2.08)continue;
      spray(a,b,olive,.53,.99+.71*r(),14);
    }
  }

  // Slender outer branches cross the edge of the denser crown. Their
  // lowest shoots bend down over the rim, keeping the globe in the clear.
  // Distances are relative to the bed, independent of the camera.
  const tips=[];
  for(const [i,[u,d,h]] of [
    [-2.09,-.17,2.19],[-2.13,-.31,2.33],[-2.08,-.24,2.55],
    [-2.43,-.19,2.72],[-2.71,-.34,2.49],[-3.12,-.35,2.41],
    [-3.47,-.39,2.26],[-3.89,-.82,2.53],[-4.07,-1.15,2.4],
    [-3.54,-1.91,2.6],[-3.01,-1.63,2.77]
  ].entries()){
    const end=V(u,large.y+h,d);
    tips.push(end);
    let previous=union;
    const arch=.17+.14*r();
    for(let j=1;j<=4;j++){
      const t=j/4;
      const point=union.clone().lerp(end,t);
      point.y+=arch*4*t*(1-t);
      if(j<4)point.x-=.075*r();
      branch(previous,point,.011-.002*j,.009-.002*j,bark,4);
      if(j>=2)for(const hand of [-1,1]){
        const turn=2.4*i+1.4*j+hand*1.09;
        const side=offset(point,turn,.13+.116*r(),r()*.21-.038);
        if(!fits(side))continue;
        spray(point,side,olive,.49,1.08+.38*r(),9);
        const tip=offset(side,turn+.98*hand,.07+.11*r(),r()*.13-.031);
        if(fits(tip))spray(side,tip,olive,.39,1.12+.58*r(),7);
      }
      previous=point;
    }
  }
  // Short new leaves curl back towards the bed at otherwise bare tips.
  for(const end of tips){
    const angle=Math.atan2(union.z-end.z,union.x-end.x);
    for(let j=0;j<6;j++){
      const len=.042+.034*r();
      blade(end,angle+(j-2.5)*.51,len,len*(r()-.28),len*.13,
        len*.21,olive[j%3+1],1.21+.32*r());
    }
  }

  // The front standard has long, low branches over the planter. A second
  // series of shoots climbs the back of the bed above the denser hedge.
  // Each end is a point in the courtyard, with height measured from soil.
  const twigs=[],high=small.clone().add(V(.02,1.39,-1.06));
  branch(small,high,.027,.016,wood,7);
  const fresh=['#395227','#577932','#859c41','#b6bd5e'].map(t=>lin(t));
  for(const [i,[u,d,h]] of [
    [-2.21,-.39,1.65],[-2.27,-.34,1.45],[-2.24,-.83,1.84],
    [-2.24,-.52,1.97],[-2.21,-.54,2.22],[-2.12,-.51,2.21],
    [-2.54,-.29,2.57],[-2.68,-.93,2.47],[-2.49,-1.41,2.67],
    [-2.87,-.93,2.63],[-3.18,-.67,2.40],[-3.42,-1.22,2.67],
    [-3.27,-1.53,2.71],[-3.86,-1.31,2.55],[-3.78,-1.89,2.74],
    [-4.13,-2.23,2.92],[-4.15,-2.85,3.17],[-4.27,-3.14,3.39],
    [-4.04,-3.49,3.12],[-3.68,-3.77,3.1],[-4.12,-4.21,3.02],
    [-3.69,-4.75,2.98],[-3.17,-3.27,3.08],[-3.38,-3.04,3.2]
  ].entries()){
    const back=d< -1.85;
    const base=back?small.clone().lerp(high,.64+.36*Math.sin(i*1.71)**2):
      large.clone().lerp(union,.63+.37*Math.cos(i*1.88)**2);
    const end=V(u,(back?small:large).y+h,d);
    twigs.push(end);
    const bow=.13+r()*.24;
    const azimuth=Math.atan2(end.z-base.z,end.x-base.x);
    let last=base;
    for(let j=1;j<=6;j++){
      const t=j/6;
      const node=base.clone().lerp(end,t);
      node.y+=4*bow*t*(1-t);
      if(j<6){
        node.x-=r()*.083;
        node.z+=.21*Math.sin(i*2.9)*4*t*(1-t);
      }
      branch(last,node,.013-j*.0015,.0115-j*.0015,bark,4);
      if(j>1)for(const hand of [-1,1]){
        const a=azimuth+hand*(.54+.81*r());
        const tip=offset(node,a,.12+.21*r(),r()*.21-.073);
        if(!fits(tip))continue;
        const light=.91+.4*t+.24*r();
        spray(node,tip,i%3?fresh:olive,.58,light,11);
        const bud=offset(tip,a-hand*(.71+.47*r()),.08+.08*r(),r()*.093);
        if(fits(bud))spray(tip,bud,olive,.48,light+.16,7);
      }
      last=node;
    }
  }
  // Lower laterals trail between the two crowns.
  for(const [i,u,d,rise] of [[10,-3.67,-.94,.12],[12,-3.64,-1.25,-.16],
    [13,-4.24,-1.61,.07],[14,-4.12,-1.97,-.06]]){
    const start=twigs[i],end=V(u,start.y+rise,d);
    branch(start,end,.004,.002,bark,3);
    for(let j=0;j<6;j++){
      const node=start.clone().lerp(end,(j+1)/6);
      const side=offset(node,j*2.4,.09+.1*r(),r()*.074-.028);
      if(fits(side))spray(node,side,fresh,.48,1.32,8);
    }
  }

  // Small side shoots cover the gaps between the leaders. Keep the tips
  // below the crown so they do not form a uniform outer shell.
  for(const {node,bud,az,t} of shoots){
    const a=az+1.13+r()*.91;
    const base=node.clone().lerp(bud,.33);
    const tip=offset(base,a,.16+.14*r(),.14*r()-.073);
    if(!fits(tip))continue;
    branch(base,tip,.005,.002,stem,3);
    for(let k=0;k<12;k++){
      const u=(k+.5)/12,len=.082+.069*r();
      const c=k===11&&r()>.73?4:Math.floor(.55+2.4*r()+t);
      blade(base.clone().lerp(tip,u),a+k*2.4,len,len*(u-.7),
        .19*len,.246*len,glossy[c],.88+.27*u,true);
    }
  }
}

// Each foliage cell holds one branching spray. Elliptical segments meet at the
// midrib so both halves of a pointed leaf catch different amounts of light.
// Narrow terminal leaves for the tree, rounder pairs for the clipped privet.
function sprayMaterial({rng,cv,tx}){
  const [map,g]=cv(512,512),r=rng(20761);
  function ellipse(x,y,w,h,a,c,from=0,to=tau){
    g.fillStyle=c;
    g.beginPath();g.ellipse(x,y,w,h,a,from,to);g.fill();
  }
  for(let cell=0;cell<3;cell++){
    const ox=128+256*(cell%2),oy=256*(cell>>1);
    const slim=cell<2,lean=cell%2?-.13:.11;
    function shoot(x,y,a,L,pairs){
      const dx=Math.sin(a)*L,dy=-Math.cos(a)*L;
      ellipse(x+dx*.5,y+dy*.5,L*.51,1.9,a-Math.PI*.5,'#bab082');
      for(let j=0;j<=pairs;j++)for(const k of [-1,1]){
        const t=.21+.736*(j+.25*r())/pairs;
        const turn=j===pairs?0:k*(.81+.35*r()-.42*t);
        const b=a+turn-Math.PI*.5,u=Math.cos(b),v=Math.sin(b);
        const len=(slim?46:36)*(1.2-.33*t)*(.82+.37*r());
        const w=len*(slim?.102:.191)*(.81+.35*r());
        const X=x+dx*t+u*len*.5,Y=y+dy*t+v*len*.5;
        const light=49+24*r()+17*t;
        for(const side of [-1,1]){
          const angle=side>0?0:Math.PI;
          const colour='hsl('+(64+26*r())+' 27% '+(light+side*7)+'%)';
          ellipse(X+side*v*w,Y-side*u*w,len/Math.sqrt(3),w*2,b,colour,
            angle+Math.PI/6,angle+Math.PI*5/6);
        }
        ellipse(X,Y,len*.49,.59,b,'#dddcb1');
        // A small, off-centre reflection on glossy privet leaves.
        if(!slim)ellipse(X-v*w*.42,Y+u*w*.42,len*.12,w*.21,b,'#fffde380');
        if(j===pairs)break;
      }
    }
    for(let j=0;j<6;j++){
      const t=.14+j*.11;
      shoot(ox+Math.sin(lean)*188*t,oy+250-Math.cos(lean)*188*t,
        (j%2?1:-1)*(slim?.83:.97)+lean*.57+(r()-.5)*.23,75+19*r(),3);
    }
    shoot(ox,oy+250,lean,189,8);
  }
  g.fillStyle='#c5bcaf';g.fillRect(256,256,256,256);
  for(let i=0;i<2700;i++){
    const y=269+230*r(),tone=Math.floor(45+50*r());
    ellipse(261+246*r(),y,.37+r()*1.8,.7+r()*9,(r()-.5)*.37,
      'hsl(39 8% '+tone+'%)');
  }
  const m=new MeshStandardMaterial({map:tx(map),vertexColors:true,alphaTest:.33,
    alphaToCoverage:true,roughness:.81,side:DoubleSide});
  // The atlas is clear black between leaves. Recover their colour when a
  // mip footprint blends a cutout into its background. A fixed coverage
  // ramp keeps edge pixels stable as the rider turns toward the sky.
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec4 shoot=texture2D(map,vMapUv,.43);
        shoot.rgb/=max(.49,shoot.a);
        diffuseColor*=shoot;`)
      .replace('#include <alphatest_fragment>',`
        #ifdef ALPHA_TO_COVERAGE
          diffuseColor.a=smoothstep(.16,.94,diffuseColor.a);
          if(diffuseColor.a==0.)discard;
        #else
          #include <alphatest_fragment>
        #endif`)
      // Let sunlight penetrate the blade on its shaded face. Keep the
      // opaque bark out of the transmission term.
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          if(vMapUv.x<.5 || vMapUv.y>.5){
            float back=max(0.,dot(-normal,directLight.direction));
            reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(.125,.15,.08)*back;
          }
        #endif`);
  };
  m.customProgramCacheKey=()=>'garden-plant-spray';
  return m;
}

// Local metre coordinates, Y measured from the world datum. Share the
// fork geometry and atlas across the different trees beside the lane.
export function gardenShoot(env,r){
  const {x,z,buf,mats}=env;
  const {root,vertex,branch}=plantFrame(env,r);
  mats.gardenSpray??=sprayMaterial(env);
  const foliage=buf('gardenSpray',x,z);
  // Fold each shoot longitudinally. Variation in roll and the two
  // independently lit halves keep edge-on shoots visible along the lane.
  function spray(p,q,w,roll,c,brightness,slim){
    const d=q.clone().sub(p).normalize();
    const side=V(d.z,0,-d.x).normalize().applyAxisAngle(d,roll);
    const n=side.clone().cross(d),tile=slim?Math.floor(2*r()):0;
    const start=foliage.nv;
    for(let j=-1;j<=1;j++){
      const N=n.clone().addScaledVector(side,.42*j).normalize();
      const u=(tile+.5+j*.49)/2,v=slim?.506:.006;
      const delta=side.clone().multiplyScalar(w*j).addScaledVector(n,-w*.28*Math.abs(j));
      vertex(foliage,p.clone().add(delta),N,c,brightness*.62,u,v);
      vertex(foliage,q.clone().add(delta),N,c,brightness*1.19,u,v+.488);
    }
    const k=start;
    foliage.tri(k,k+2,k+1,k+1,k+2,k+3,k+2,k+4,k+3,k+3,k+4,k+5);
  }
  function woodPath(foot,trunkTint,path,knots,segments){
    const curve=new CatmullRomCurve3(path.map(([u,h,v])=>foot.clone().add(V(u,h,v))));
    const axis=V(1,0,0),last=segments*(path.length-1);
    for(let i=0;i<=last;i++){
      const t=i/last,p=curve.getPoint(t),d=curve.getTangent(t);
      const j=Math.min(path.length-2,Math.floor(i/segments)),f=i/segments-j;
      const radius=path[j][3]*(1-f)+path[j+1][3]*f;
      // Keep a continuous frame through the bends. The winding and
      // normals both point outward, including on sideways branches.
      axis.addScaledVector(d,-axis.dot(d)).normalize();
      const cross=d.clone().cross(axis);
      for(let k=0;k<=knots;k++){
        const a=k*tau/knots,ripple=Math.sin(5*a+.31*i)+.49*Math.sin(a*3+.4);
        const len=radius*(1+.071*ripple+.04*Math.sin(i*2.4+a));
        const n=axis.clone().multiplyScalar(Math.cos(a)).addScaledVector(cross,Math.sin(a));
        const node=p.clone().addScaledVector(n,len);
        const tint=.97+.12*ripple+.13*Math.sin(a*3+.37*i);
        const bottom=.01+.48*(1-Math.abs(i%8-4)/4);
        const v=vertex(foliage,node,n,trunkTint,tint,.51+.48*k/knots,bottom);
        if(i&&k)foliage.tri(v-knots-2,v-knots-1,v,v-knots-2,v,v-1);
      }
    }
    return curve;
  }
  return {root,vertex,branch,spray,woodPath};
}

export function streetPlants(env){
  const {x,z,buf,rng,lin}=env;
  const r=rng(180213),{root,vertex,branch,spray,woodPath}=gardenShoot(env,r);
  const pinnae=buf('gardenLeaf',x,z);
  const bark=lin('#635549'),green=lin('#756f37');
  // Three clumping palms on the south end of the bed. Each frond has
  // a rising spine, an arching tip and separate, drooping pinnae.
  const palm=['#244c3a','#365934','#405831','#4f7139'].map(lin);
  function areca(u,v,h,lean,size,fronds=14,steps=26){
    const p=root(u,v),elbow=p.clone().add(V(lean*.33,h*.54,-.18));
    const heart=p.clone().add(V(lean,h,-.15));
    branch(p,elbow,.068,.052,bark,7);
    branch(elbow,heart,.056,.041,green,7);
    for(let i=0;i<fronds;i++){
      const upright=i/fronds,a=i*2.4+lean;
      const radial=size*(1.84-.96*upright)*(.86+.29*r())*(1-.29*Math.max(0,Math.cos(a)));
      const rise=size*(.62+1.42*upright),fall=size*(1.72-.94*upright);
      const spine=t=>offset(heart,a,radial*t,t*(rise+fall*(1-2*t)));
      const tint=palm[Math.floor(r()*4)];
      // Two leaflet pairs per stem segment. Interpolate the attachment
      // along that same chord so the pinnae never float off the stem.
      let start,end,taper,droop,light;
      for(let j=1;j<=steps;j++){
        const t=j/steps;
        if(j%2){
          start=end??heart;
          end=spine((j+1)/steps);
          taper=.91+.18*r();
          droop=.94+.12*r();
          light=.88+.24*r();
        }else branch(start,end,.016-.014*(t-2/steps),.016-.014*t,green,3);
        if(j<5)continue;
        for(const hand of [-1,1]){
          const angle=a+hand*(1.21-.71*t+.12*r());
          const len=size*(.17+.34*Math.sin(Math.PI*t))*(.86+.31*r());
          const base=start.clone().lerp(end,(j%2?.5:1)-r()*.153);
          const width=.025*size*(1.19-.47*t)*taper;
          const k=pinnae.nv,b=(.77+.44*r())*light;
          const spin=Math.sin(angle),cos=Math.cos(angle);
          for(let j=0;j<4;j++){
            const f=j/3,L=len*f;
            const p=offset(base,angle,L*(1.1-.31*f),L*(.46*upright-.19-.27*t-.63*f*droop));
            const slope=1.26*f*droop+.19+.27*t-.46*upright;
            const normal=V(cos*slope,1.1-.62*f,spin*slope).normalize();
            const span=j===0||j===3?0:1;
            for(let s=-span;s<=span;s+=2){
              const node=p.clone().add(V(-spin*width*s,.005*s,cos*width*s));
              const N=normal.clone().add(V(-spin*.26*s,0,cos*.26*s)).normalize();
              vertex(pinnae,node,N,tint,b*(.73+.52*f),.5+.48*s,.01+.98*f);
            }
          }
          // These blades are only 4 cm wide. Preserve their droop and
          // taper but use edge normals for the fold across each pinna.
          pinnae.tri(k,k+2,k+1,k+1,k+2,k+3,k+2,k+4,k+3,k+3,k+4,k+5);
        }
      }
    }
  }
  areca(-4.42,-6.09,6.53,-.62,1.19,12,20);
  areca(-4.46,-6.45,7.44,-.19,1.09,14,22);
  areca(-4.54,-5.62,5.44,.38,.93,10,16);

  // At the kerb the trunk divides just above the lamps. Four low limbs
  // carry the spreading crown. The narrower leader continues between them.
  const greens=['#324630','#3f5935','#536839','#677945','#819059'].map(lin);
  const foot=root(4.41,.56),trunkTint=lin('#867364');
  const limb=(...args)=>woodPath(foot,trunkTint,...args);
  const stem=[[0,0,0,.175],[-.05,.75,-.037,.129],[.12,2.12,.02,.124],
    [.02,2.94,-.03,.107],[-.45,4.31,-.22,.079],[.07,6.3,-.33,.062],
    [-.18,7.79,-.15,.047],[-.37,8.99,.02,.026],[-.24,10.07,.15,.009]];
  const tree=limb(stem,12,4);
  const arms=[
    [[.09,2.1,.02,.077],[.42,2.52,-.13,.061],[1.25,2.92,-.39,.047],[1.76,3.6,-.75,.03],[2.83,4.26,-.73,.01]],
    [[.06,2.61,.02,.067],[-.44,3.03,-.09,.055],[-1.18,3.17,-.41,.036],[-1.84,3.56,-.34,.026],[-2.30,4.29,-.63,.013]],
    [[-.01,3.03,-.03,.072],[.23,3.87,-.53,.051],[.21,4.35,-1.35,.036],[.74,5.1,-1.99,.027],[.68,5.4,-2.85,.009]],
    [[-.18,3.5,-.1,.061],[.03,3.86,.35,.043],[.78,4.11,.95,.032],[1.09,4.75,1.61,.025],[1.94,5.12,2.21,.013]]
  ].map(path=>limb(path,7,3));
  for(let i=0;i<32;i++){
    // Fork again along each arm, with short drooping laterals in the
    // lower canopy and longer, mostly ascending shoots near the top.
    const lateral=i<16,t=lateral?i%4/3:(i-16)/15;
    const p=lateral?arms[i>>2].getPoint(.27+.73*t):tree.getPoint(.49+.51*t);
    const direction=lateral?Math.atan2(p.z-foot.z,p.x-foot.x)+(i%2?1:-1)*(1.91-t):i*2.4;
    const a=direction+.42*Math.sin(i*1.77+.6);
    const length=lateral?.77+.72*r():(2.32+1.2*r())*(1-.85*t*t);
    const lift=lateral?.1+.44*r()+.23*Math.sin(2.37*i):.49+.45*r();
    const elbow=offset(p,a,length*(.45+.09*Math.sin(i*1.27)),lift);
    const end=offset(elbow,a+.97*(r()-.5),length*.45,lift*.46+.43*r());
    const radius=lateral?.03-.017*t:.045-.03*t;
    const knuckle=p.clone().lerp(elbow,.43);
    knuckle.y+=.14*Math.cos(i+.56);
    knuckle.z+=.13*Math.sin(i*3.71);
    branch(p,knuckle,radius,radius*.84,bark,6);
    branch(knuckle,elbow,radius*.88,radius*.52,bark,5);
    if(lateral){
      const split=offset(knuckle,a+(i%2?.9:-.8),.46+.27*Math.sin(i),.17+.31*Math.cos(i));
      branch(knuckle,split,radius*.64,.007,bark,4);
      for(let v=0;v<4;v++){
        const az=a+v*2.4;
        const twig=offset(split,az,.31+.13*Math.cos(v+i),.17+.23*Math.sin(v+i));
        branch(split,twig,.007,.003,bark,3);
        for(let j=0;j<5;j++){
          const tip=offset(twig,az+2.37*j,.37+.13*Math.sin(v+j),.11+.24*Math.cos(j+i));
          spray(twig,tip,.22+.06*Math.sin(i+j),1.43*Math.sin(j+v),
            greens[(v+j)%4],1.08+.37*Math.sin(az+j),true);
        }
      }
    }
    branch(elbow,end,radius*.56,.005,bark);
    for(let j=0;j<9;j++){
      const angle=a+j*2.4;
      const q=elbow.clone().lerp(end,(j+.13)/9);
      const bud=offset(q,angle,(.37+.41*r())*(lateral?.84:1-.41*t),.46*r()+(lateral?-.14:.18));
      branch(q,bud,.009,.004,bark,3);
      for(let k=0;k<9;k++){
        const b=angle+2.4*k;
        const tip=offset(bud,b,.22+.42*r(),.57*r()-.19+(lateral?-.04:.21*t));
        spray(bud,tip,.23+.19*r(),(r()-.5)*2.83,
          greens[Math.floor(3.53*r()+(lateral?.34:1.37*t))],1.05+.67*r()+(lateral?0:.37*t),true);
      }
    }
  }

  // Two very different crowns frame the balcony. The glossy one grows
  // dense and round, the silver-green one is open with a few pink tips.
  const wax=['#263f24','#30532e','#416238','#597632','#7f9147'].map(lin);
  const ash=['#384940','#4c5b50','#626f5e','#85937f','#988278'].map(lin);
  function crown(u,v,height,rx,ry,rz,lacy,count){
    const base=root(u,v);
    const core=base.clone().add(V(0,height,0));
    const low=base.clone().add(V(0,height-ry,.02));
    // The smaller fan forks from the standard in the tall pot.
    const start=lacy&&v> -1.4?root(-3.19,-.86).add(V(-.35,1.56,-.51)):base;
    branch(start,low,.071,.047,bark,7);
    branch(low,core,.05,.034,bark,6);
    // The inward side is clipped back low over the path. Let the upper
    // shoots spread further into the light, clear of the globes below.
    function trim(p){
      if(!lacy){
        // The spreading crown arches towards the balcony at head
        // height. Keep a tunnel below it for the view across the threshold.
        const edge=2.93-.74*Math.max(0,p.y-base.y-3.72)
          -.61*Math.max(0,Math.min(1,p.y-base.y-2.15))*Math.max(0,Math.min(1,p.z+2.79));
        if(p.x<edge)p.x=edge+(p.x-edge)*.15;
      }else{
        const edge=-2.39+.094*Math.max(0,Math.min(1,p.y-base.y-2.29));
        if(p.x>edge)p.x=edge+(p.x-edge)*.10;
      }
      return p;
    }
    for(let i=0;i<count;i++){
      const a=i*2.4,cos=Math.cos(a),sin=Math.sin(a);
      const y=(i+.5)*2/count-1,rho=Math.sqrt(1-y*y);
      const dir=V(cos*rho*rx,ry*y,sin*rho*rz);
      const start=y>0?core:low;
      const joint=trim(core.clone().addScaledVector(dir,.46));
      const node=trim(core.clone().addScaledVector(dir,.79+.17*r()));
      branch(start,joint,.015,.009,bark,4);
      branch(joint,node,.01,.005,bark,3);
      for(let j=0;j<9;j++){
        const b=a+2.4*j;
        const p=joint.clone().lerp(node,.38+.62*r());
        const q=trim(offset(p,b,.15+.17*r(),.05+.23*r()));
        branch(p,q,.005,.002,bark,3);
        for(let k=0;k<5;k++){
          const angle=b+2.4*k;
          const tip=trim(offset(q,angle,.15+.25*r(),r()*.39-.13));
          const light=.96+.55*r()+y*.33;
          const index=Math.floor(3.78*r()+(y+1)*.56);
          spray(q,tip,.127+.087*r(),(r()-.5)*2.96,
            lacy?ash[index]:wax[index],light,lacy);
        }
      }
    }
  }
  crown(3.14,-3.01,3.07,1.91,1.64,2.17,false,42);
  crown(-3.06,-1.14,2.26,.74,.41,.56,true,21);
  crown(-3.71,-4.07,3.01,.73,1.09,.85,true,17);

  // Individual clipped bushes along the two outer verges. Leave the
  // driveway, meter cabinet and blue enamel address plate clear.
  const privet=['#1e3722','#29442b','#406137','#617737','#829337'].map(lin);
  function clipped(u,v,j,count=76){
    const bush=root(u,v);
    const h=(u<0?.766:.684)+.053*r()-.059*(j===0)+.046*Math.cos(j*2);
    for(let k=0;k<count;k++){
      const a=k*2.4;
      // A clipped face below finer shoots turning out along the top.
      const top=k%3===0;
      const t=top?.906+.13*r():.31+.65*r(),radius=.84+.22*r();
      const dx=.248*radius*Math.cos(a),dz=.256*radius*Math.sin(a);
      const tip=bush.clone().add(V(dx,h*t,dz));
      const p=bush.clone().add(V(.51*dx,.63*h*t-.042,.47*dz));
      const tint=privet[Math.floor(1.47*r()+t*(j%4===0?3.30:2.56))];
      spray(p,tip,.134+.039*r(),(r()-.5)*2.79,tint,.65+t*.84,false);
    }
  }
  for(const hand of [-1,1])for(let j=0;j<7;j++)
    clipped((2.58+j*.314)*hand,.547+.019*Math.cos(2.9*j),j);
  // Darker leaves below the trimmed tips give the hedge a continuous
  // rounded shoulder. Fill in the fork above the sitting-room window.
  for(const side of [-1,1])for(let i=0;i<30;i++){
    const p=root((2.45+i*.077)*side,.56);
    for(let j=0;j<6;j++){
      const tip=p.clone().add(V((r()-.5)*.18,.49+.17*r(),.203*Math.sin(j*2.4)));
      spray(p,tip,.171,(r()-.5)*2.3,privet[j%3],.77,false);
    }
  }
  crown(3.04,-2.19,4.15,1.69,1.48,1.61,false,12);
  crown(3.93,-1.21,2.53,1.13,.89,.89,false,6);

  // The pan from the entrance shows a second, smaller cluster silhouetted
  // between the two projecting rooms. It stands behind the round crown.
  areca(4.24,-6.22,7.29,.54,1.17,10,14);
  areca(4.49,-5.92,6.68,-.34,1.05,9,14);
  for(let j=0;j<3;j++)clipped(-4.71-j*.223,.55-.06*j,7+j,51);
  for(let j=0;j<2;j++)clipped(-2.806-.09*j,.83+.23*j,j,50);
  // A short return follows the path beside the meter. Keep the top
  // clipped level and the little trunks exposed below its skirt.
  for(let i=0;i<3;i++){
    const u=-2.695-.115*i,v=.64+i*.297;
    const p=root(u,v),stem=p.clone().add(V(.024,.41,.019));
    // The last root is in the turf on top of the raised island.
    if(i===2)p.y+=.16;
    branch(p,stem,.019,.012,bark,5);
    for(let j=0;j<4;j++){
      const twig=offset(stem,j*2.4,.154,.087);
      branch(stem,twig,.009,.004,bark,3);
    }
    clipped(u,v,i,56);
  }
  // Spread a few lower fans over the roadway from the existing kerb tree.
  // Its outward arm arching over the speed hump is visible on the approach.
  for(let i=0;i<6;i++){
    const base=arms[i%2?0:3].getPoint(.23+.3*(i>>1));
    const a=.78+.16*i;
    const elbow=offset(base,a,.55+.27*r(),.14+.43*r());
    const fork=offset(elbow,a-.54,.42+.38*r(),.25+.29*r());
    branch(base,elbow,.035,.023,bark,5);
    branch(elbow,fork,.022,.011,bark,5);
    for(let j=0;j<8;j++){
      const knot=elbow.clone().lerp(fork,(j+1)/8);
      const bud=offset(knot,j*2.4,.31+.25*r(),r()*.55-.22);
      branch(knot,bud,.011,.004,bark,3);
      for(let k=0;k<10;k++){
        const tip=offset(bud,k*2.4,.34+.24*r(),r()*.44-.16);
        spray(bud,tip,.25+.11*r(),(r()-.5)*2.8,
          greens[Math.floor(r()*3.4)],.89+.43*r(),true);
      }
    }
  }
  // Older growth is darker and opens up around the narrow trunk above
  // the grass. Keep a break below the foliage at the end of each bush.
  for(let j=0;j<4;j++){
    const p=root(-4.46-j*.25,.47),stem=p.clone().add(V(.022,.43,.01));
    branch(p,stem,.025,.009,bark,5);
    for(let i=0;i<28;i++){
      const low=offset(stem,i*2.4,.14+.089*r(),-.19+.21*r());
      spray(low,offset(low,i*2.4,.12,.18*r()),.116+.032*r(),2*r()-1,
        privet[i%3],.59+.38*r(),false);
    }
  }
  // The palms on the east flank overlap in the moving shot. From
  // indoors, the lower fronds stop short of the basketball backboard.
  areca(-4.04,-5.17,5.88,.11,1.07,8,14);
  areca(-4.51,-4.11,5.9,-.42,1.09,9,16);
  cuttings(env,spray);
  // A high lateral over the west pier frames the left edge of the
  // portrait balcony view. Its thin twigs fan out below the leader.
  const lateral=tree.getPoint(.63),joint=foot.clone().add(V(-1.31,7.13,-.48));
  branch(lateral,joint,.045,.027,bark,6);
  for(let i=0;i<11;i++){
    const t=i/10,a=i*2.4;
    const end=foot.clone().add(V(-2.06-.29*Math.sin(a),6.38+3.16*t,-.58+.42*Math.cos(a)));
    const knuckle=joint.clone().lerp(end,.53).add(V(-.1,.19,.07));
    branch(joint,knuckle,.019,.011,bark,4);
    branch(knuckle,end,.011,.004,bark,3);
    for(let j=0;j<6;j++){
      const p=knuckle.clone().lerp(end,.2+.8*r());
      const q=offset(p,a+2.4*j,.28+.36*r(),.21+.43*r());
      branch(p,q,.007,.002,bark,3);
      for(let k=0;k<4;k++){
        const tip=offset(q,a+k*2.4+j,.23+.23*r(),-.13+.59*r());
        spray(q,tip,.13+.1*r(),r()*2.6-1.3,greens[(j+k)%5],1.14+.8*r(),true);
      }
    }
  }
}

export const lanePots=[[200.97,-516.97,.97],[199.84,-516.94,.76],[193.54,-516.91,.88]];

// Pale flared planters line the shaded return just beyond the gate.
// Keep the road clear and draw the pot from both sides of the rim.
export function banyanPots(env){
  const r=env.rng(180825),body=env.buf('white',201,-517);
  const bark=env.lin('#594332'),clay=env.lin('#b4a891'),soil=env.lin('#382c21');
  const shrubs=['#223223','#394e33','#48653d','#647a36'].map(env.lin);
  for(const [x,z,s] of lanePots){
    const {branch,vertex,root,spray}=gardenShoot({...env,x,z,dx:1,dz:0},r);
    const base=root(0,0);
    base.y+=.153;
    const curve=[[.2,-.055],[.21,.037],[.168,.054],[.212,.091],[.28,.35],
      [.283,.413],[.31,.417],[.308,.468],[.269,.468],[.254,.398],[.001,.398]];
    const n=env.compact?10:16;
    for(let j=1;j<curve.length;j++){
      const [a,y]=curve[j-1],[b,h]=curve[j],k=body.nv;
      for(let i=0;i<=n;i++){
        const t=tau*i/n,normal=V((h-y)*Math.cos(t),a-b,(h-y)*Math.sin(t)).normalize();
        const light=.63+.24*Math.min(1,y*5)+.09*Math.sin(5*t);
        for(const [radius,level] of [[a,y],[b,h]])
          vertex(body,offset(base,t,radius*s,level*s),normal,j===curve.length-1?soil:clay,light);
        if(i){
          const v=k+2*i;
          body.tri(v-2,v-1,v,v,v-1,v+1);
        }
      }
    }
    const start=offset(base,0,0,.379*s),bud=offset(start,.2,.031,.372*s);
    branch(start,bud,.034*s,.018*s,bark,6);
    for(let i=0;i<24;i++){
      const a=i*2.4,t=i/24;
      const fork=offset(bud,a,.286*s*Math.sqrt(1-t*t),s*(.68*t-.078));
      branch(bud,fork,.009,.003,bark,3);
      for(let j=0;j<7;j++){
        const tip=offset(fork,a+2.4*j,s*(.138+.1*r()),s*(.26*r()-.072));
        spray(fork,tip,s*.153,2.78*r()-1.38,shrubs[i%4],.62+t*.6,false);
      }
    }
    const d=.263*s;
    for(const a of [-d,d]){
      env.walls.push([x-d,z+a,x+d,z+a],[x+a,z-d,x+a,z+d]);
    }
  }
}

// The pan along 十八街 shows curtains of aerial roots under the first
// broad canopies beyond the gate. The high crowns and main trunks are
// street-tree instances. Attach each lower scaffold at its first fork.
export function banyanRoots(env,sites){
  const {lin,rng}=env;
  const wood=['#514037','#70574b','#82695b','#806149','#ad8b68'].map(lin);
  const bark=lin('#897263');
  const ficus=['#263c27','#384c2e','#485633','#55673a','#697744'].map(lin);
  for(const [index,[x,z]] of sites.entries()){
    const r=rng(18210+index);
    const {root,branch,spray,woodPath}=gardenShoot({...env,x,z,dx:1,dz:0},r);
    const base=root(0,0);
    const fork=base.clone().add(index?V(-.03,2.7,-.15):V(.16,1.93,-.13));
    const point=(u,h,v)=>base.clone().add(V(u,h+.38*index,v));

    function roots(start,len,thick){
      const angle=tau*r(),bend=.06+.13*r();
      for(let i=0;i<(thick?11:7);i++){
        const phase=angle+2.4*i;
        const radius=(i===0?.036:.008+.011*r())*(thick?1.27:.93);
        const spread=.032+.116*r(),reach=len*(i===0?1:.46+.51*r());
        const c=wood[i?Math.floor(r()*4.6):0];
        let a=start;
        for(let j=1;j<=4;j++){
          const t=j/4;
          // Sweep out from a common attachment, then straighten under
          // the weight of the strand. The tips hang almost vertically.
          const splay=spread*Math.sin(t*1.89);
          const b=offset(start,angle+.43*Math.sin(t*2.8),bend*t,-t*reach);
          b.add(V(splay*Math.sin(phase+t*2.1),0,splay*Math.cos(phase+t*2.1)));
          // The low tails curl back towards the wall. Leave headroom
          // along the kerb, even on the outside of the nearest crown.
          b.z=Math.max(b.z,-1.31-Math.max(0,b.y-base.y-2.48));
          const size=radius*(1-.91*t);
          branch(a,b,size+radius*.24,size,c,3);
          a=b;
        }
      }
    }

    for(const [i,[a,b,c]] of [
      [point(.67,2.64,-.73),point(1.46,3.22,-1.21),point(2.11,4.17,-1.39)],
      [point(-.58,2.77,-.41),point(-1.63,3.21,-1.04),point(-2.12,4.29,-1.48)],
      [point(.16,2.89,-.91),point(-.52,3.65,-1.78),point(-.81,4.18,-2.92)]
    ].entries()){
      const path=[fork,a,b,c].map((p,j)=>[p.x,p.y-base.y,p.z,[.146,.104,.072,.029][j]]);
      const limb=woodPath(base,bark,path,7,3);
      roots(a,i===2?.87:1.19+.45*r(),false);
      roots(limb.getPoint(.51),i===2?.71:1.29+.46*r(),i===0);
      roots(limb.getPoint(.72),i===2?1.05:1.38+.47*r(),false);
      for(let j=0;j<3;j++){
        const origin=limb.getPoint(.70+.15*j);
        const az=2.4*j+1.92*i+.64*index;
        const arm=offset(origin,az,.7+.37*r(),.13+.57*r());
        branch(origin,arm,.039,.016,wood[1],4);
        for(let k=0;k<5;k++){
          const tip=offset(arm,az+k*2.4,.36+.32*r(),.63*r()-.24);
          branch(arm,tip,.017,.005,wood[0],3);
          for(let n=0;n<14;n++){
            const leaf=offset(tip,n*2.4,.35+.42*r(),.76*r()-.44);
            const sun=leaf.y-tip.y;
            spray(tip,leaf,.27+.16*r(),2.8*r()-1.4,
              ficus[Math.floor(3.95*r()+sun+.47)],.87+.34*r()+sun,false);
          }
        }
      }
    }
  }
}

// Prunings just inside the blue arrow. Thick pale cuts point towards
// the gate. Fine twigs splay out around the toe of the sign.
function cuttings(env,spray){
  const {lin,rng,x,z,buf}=env,r=rng(18431);
  const {root,branch,vertex}=plantFrame(env,r);
  const soil=(u,v,h=0)=>root(u,v).add(V(0,.175+h,0));
  const bark=['#766958','#928874','#685c51','#8b8072'].map(lin);
  const ends=lin('#d4b985');
  const foliage=['#455435','#424d3e','#5a694c','#6e6741','#89916f'].map(lin);
  for(let i=0;i<12;i++){
    const v=1.455+.176*Math.sin(i*2.4),lift=.01+i*.029;
    const a=soil(-2.95-.51*r(),v+.23*r()-.115,.017+lift*r()*.68);
    const b=soil(-3.57-.39*r(),v+.19*r()-.1,lift+.062*r());
    const c=soil(-4.19-.63*r(),v+.18*r()-.16,.017+lift*.84);
    const bend=a.clone().lerp(b,.33).add(V(.01,.078*r()-.014,.16*r()-.08));
    const size=.009+.027*r(),wood=bark[i%4];
    branch(a,bend,size,size*.91,wood,6,ends);
    branch(bend,b,size*.98,size*.62,wood,5);
    branch(b,c,size*.69,size*.32,wood,4);
    const fork=offset(bend,Math.PI-.81+r()*1.62,.17+.26*r(),.12*r());
    branch(bend,fork,size*.58,.007,wood,4);
    if(i===2){
      const low=soil(-5.11,1.34,.031);
      branch(c,low,.012,.005,wood,4);
      for(let j=0;j<9;j++){
        const node=c.clone().lerp(low,(j+1)/9);
        const bud=offset(node,j*2.4,.093,.041);
        branch(node,bud,.005,.002,wood,3);
        for(let k=0;k<3;k++)
          spray(bud,offset(bud,k*2.4,.128,.077),.079,j+1.9*k,foliage[(j+k)%4],.88,false);
      }
    }
    for(let j=0;j<6;j++){
      const p=j===0?fork:j===3?b.clone().lerp(c,.52):j%2?b:c;
      const q=offset(p,Math.PI+(j<3?-1:1)*(.54+.71*r()),.10+.14*r(),r()*.092);
      branch(p,q,.009,.003,wood,3);
      for(let k=0;k<(j?5:2);k++){
        const tip=offset(q,2.4*k+i,.096+.132*r(),r()*.154-.082);
        spray(q,tip,.097+.036*r(),r()*2.8-1.4,foliage[(i+j+k)%5],.35+.058*i,false);
      }
    }
  }
  // Short blades remain between the curb stones and the swept earth
  // under the hedge. A few detached leaves lie along that bare margin.
  const leaves=buf('gardenLeaf',x,z);
  const grass=['#536431','#7a7838','#948249','#917648','#708341'].map(lin);
  for(let i=0;i<471;i++){
    const u=-2.68-2.43*r(),v=.85+r()*(1.26-.49*(u+4.06)**2);
    if(Math.hypot(u-signBase[0],v-signBase[1])<.099)continue;
    const p=soil(u,v,-.015),a=tau*r(),fallen=i%6===0;
    if(fallen)p.y+=.026;
    for(let j=0;j<(fallen?1:3);j++){
      const b=a+2.4*j,w=fallen?.015:.006;
      const tip=offset(p,b,fallen?.038:.026,fallen?.008:.033+.041*r());
      const k=leaves.nv,n=V(-Math.cos(b),fallen?4:.45,-Math.sin(b)).normalize();
      const tint=grass[(i+j)%5];
      for(const side of [-1,1])
        vertex(leaves,offset(p,b+Math.PI*.5,side*w,0),n,tint,.53,.5+.46*side,.1);
      vertex(leaves,tip,n,tint,1,.5,.91);
      leaves.tri(k,k+1,k+2);
      if(fallen){
        vertex(leaves,offset(p,b,-.027,.004),n,tint,.71,.5,.02);
        leaves.tri(k+1,k,k+3);
      }
    }
  }
}

// In the film, the tree over the white car has a rounded crown with
// pointed leaves on the lit side. The western banyan has flatter
// spreading tiers. Their trunks are in the shared street tree layer.
export function streetCrowns(env){
  const r=env.rng(22745);
  const bark=env.lin('#694d39');
  const leaves=['#3e511e','#52622b','#69772d','#7b812f','#a19f31'].map(env.lin);
  for(const [x,z,h,w,depth,rise,lean] of [
    [205.66,-525.88,6.42,2.28,2.36,2.45,1.14],
    [202.36,-516.02,7.41,3.46,2.43,2.04,-1.31],
    [226.34,-530.8,7.8,3.43,3.3,2.57,-1.56]
  ]){
    const {root,branch,spray}=gardenShoot({...env,x,z,dx:1,dz:0},r);
    const foot=root(0,0);
    const elbow=foot.clone().add(V(.42,h*.45,.32*lean));
    const fork=foot.clone().add(V(1.04,h*.73,.69*lean));
    branch(foot,elbow,.172,.128,bark,8);
    branch(elbow,fork,.135,.082,bark,7);
    // Each sub-branch bears a group of sprays. Denser at the top
    // with gaps on the underside, where the forks are visible.
    const count=env.compact?22:43;
    for(let i=0;i<count;i++){
      const a=i*2.4,t=2*(i+.5)/count-1,span=Math.sqrt(1-t*t)*(.84+.16*r());
      const tip=foot.clone().add(V(1+w*Math.cos(a)*span,h+rise*t,lean+depth*Math.sin(a)*span));
      // In the view from upstairs the crown over the white saloon has
      // a horizontal lower limb sweeping towards the traffic discs.
      // Reuse a fifth of the same sprays on that limb in both profiles.
      if(x===205.66&&i%5===2){
        const f=(t+1)*.5;
        tip.set(foot.x+2.67+2.16*f,foot.y+5.26+1.84*f,
          foot.z+1.02+Math.sin(i*1.81)*1.09);
      }
      const joint=fork.clone().lerp(tip,.57).add(V(.06,.24*r(),-.14));
      branch(fork,joint,.024,.014,bark);
      branch(joint,tip,.014,.005,bark,3);
      for(let j=0;j<6;j++){
        const base=joint.clone().lerp(tip,.65+.35*r());
        const q=offset(base,j*2.40+a,.36+.32*r(),.19+.43*r());
        branch(base,q,.006,.002,bark,3);
        for(let k=0;k<6;k++){
          const end=offset(q,k*2.4+a,.35+.34*r(),.11+.42*r());
          const colour=leaves[Math.floor(3.46*r()+.69*(1+t))];
          // Broad downward fans along the sunlit edge of the tree
          // above the saloon. Preserve the slim leaves on higher twigs.
          const glossy=x===205.66&&k<4;
          if(glossy)end.y-=.37;
          spray(q,end,(glossy?.32:.21)+.13*r(),r()*3-1.5,colour,
            (glossy?2.08:1.28)+.48*t+.41*r(),!glossy);
          if(glossy)r(); // same sample count as the two narrow atlas cells
        }
      }
    }
  }
}
