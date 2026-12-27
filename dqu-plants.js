// Curved stems on the balcony coping. The atlas stores one branching shoot
// per cell, with its root at the bottom centre and clear gutters around it.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

const TAU=2*Math.PI;
const flowers=[
  ['#972142','#f54273','#ffadc0'],
  ['#bd4d15','#ffa82d','#fff090'],
  ['#9d7595','#ffeede','#fffefd'],
  ['#762170','#ca54c7','#ffbfdc']
];

function shoot(g,r,cell){
  const bloom=flowers[cell],lean=12*(r()-.5),fern=cell===7;
  const path=t=>64+Math.sin(t*5)*5+lean*t;
  g.lineCap='round';
  g.beginPath();
  for(let i=0;i<=24;i++){
    const t=i/24;
    g.lineTo(path(t),256-226*t);
  }
  g.strokeStyle='#799137';
  g.lineWidth=4;
  g.stroke();

  // Each blade has two differently lit faces, a central rib and a turned tip.
  for(let i=0;i<(fern?14:9);i++){
    const t=.1+i*(fern?.065:.104);
    for(const side of [-1,1]){
      const L=(17+Math.sin(t*Math.PI)*26)*(r()*.26+.85);
      const W=L*(fern?.19:.34+r()*.16);
      const hue=(cell===6?80:100)+r()*17;
      const light=19+t*17+r()*11;
      g.save();
      g.translate(path(t),256-226*t);
      g.scale(side,1);
      g.rotate(.31-t*.99-r()*.5);
      for(const half of [-1,1]){
        g.beginPath();
        g.moveTo(0,0);
        g.bezierCurveTo(L*.22,W*half,L*.7,W*half,L,-W*.32);
        g.quadraticCurveTo(L*.56,-W*.26,0,0);
        g.fillStyle='hsl('+hue+' 48% '+(light-half*6)+'%)';
        g.fill();
      }
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.56,-W*.26,L,-W*.32);
      g.strokeStyle=cell===6?'#dbe692':'#a3c065';
      g.lineWidth=fern?1:1.8;g.stroke();
      g.restore();
    }
  }
  if(!bloom)return;
  for(const [x,y,size] of [[30,94,17],[98,78,17],[47,64,21],[80,39,24],[40,26,16]]){
    g.save();g.translate(x,y);g.rotate(r()*TAU);
    for(let petal=0;petal<5;petal++){
      g.rotate(TAU/5);
      const gradient=g.createLinearGradient(0,0,0,-size);
      bloom.forEach((c,j)=>gradient.addColorStop(j/2,c));
      g.fillStyle=gradient;
      g.beginPath();g.ellipse(0,-size*.51,size*.38,size*.55,r()*.35,0,TAU);g.fill();
    }
    g.fillStyle='#ffd738';g.beginPath();g.arc(0,0,size*.22,0,TAU);g.fill();
    g.restore();
  }
}

export function dquPlantMaterial({mats,tex,cv,rng}){
  const [canvas,g]=cv(512),r=rng(49257);
  for(let i=0;i<8;i++){
    g.save();
    g.translate(128*(i%4),256*(i>>2));
    shoot(g,r,i);
    g.restore();
  }
  mats.dquFoliage=new MeshStandardMaterial({
    map:tex(canvas,true,false),roughness:.87,side:DoubleSide,
    vertexColors:true,alphaTest:.24,alphaToCoverage:true
  });
}

const glazes=[[.62,.18,.085],[.32,.076,.032],[.075,.29,.24],[.70,.64,.47],[.11,.165,.23]];
const soil=[.074,.036,.015];
const shade=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];

export function dquPlants({s,y,d,w,point,buf,x,z,dx,dz,rng,seed,trailing=true}){
  const r=rng(seed),pots=buf('white',x,z),leaves=buf('dquFoliage',x,z);
  const pair=w>=1.05&&r()<.82;
  const glaze=glazes[Math.floor(r()*glazes.length)];
  for(const side of pair?[-1,1]:[0]){
    const centre=s+side*w*.21;
    const scale=(pair?.81:.95)*(.85+r()*.22);
    const h=(.183+r()*.049)*scale;
    const radius=.125*scale,base=(.074+r()*.025)*scale;
    const paint=side===1&&r()<.5?glazes[Math.floor(r()*glazes.length)]:glaze;

    // Tapered ceramic body, raised lip and dark inset soil. Share the
    // smooth side normals but keep a hard crease around the rim.
    function ring(rad,height,colour,top=false){
      const start=pots.nv;
      for(let i=0;i<8;i++){
        const a=(i+.5)*TAU/8,u=Math.cos(a),v=Math.sin(a);
        const n=top?[0,1,0]:[dx*u-dz*v,0,dz*u+dx*v];
        pots.v(...point(centre+rad*u,y+height,d+rad*v),...n,0,0,...colour);
      }
      return start;
    }
    function join(lo,hi){
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        pots.tri(lo+i,lo+j,hi+i,hi+i,lo+j,hi+j);
      }
    }
    const foot=ring(base,0,shade(paint,.52));
    const shoulder=ring(radius*.91,h*.83,paint);
    const lip=ring(radius,h,shade(paint,1.28));
    join(foot,shoulder);join(shoulder,lip);
    const rim=ring(radius,h,paint,true),inner=ring(radius*.83,h-.014,soil,true);
    join(rim,inner);
    for(let i=1;i<7;i++)pots.tri(inner,inner+i,inner+i+1);

    // A spiral of upright sprays above the soil and a handful of vines
    // bending over the front edge. Each strip costs only six triangles.
    const bush=r()<.52;
    const colour=r()<.79?Math.floor(r()*4):null;
    const phase=r()*TAU,shoots=pair?8:14,trails=trailing?(pair?2:4):0;
    for(let i=0;i<shoots;i++){
      const trail=i<trails;
      const a=trail?Math.PI/2+((i+.25+r()*.5)/trails-.5)*.99:phase+i*2.4;
      const u=Math.cos(a),v=Math.sin(a);
      const tall=(i-trails)%3===0;
      const reach=(tall&&!bush?.04+r()*.075:.14+r()*.085)*scale;
      const rise=(tall&&!bush?.33+r()*.105:.16+r()*.115)*scale;
      const drop=(.17+r()*.15)*scale;
      const width=Math.min((.071+r()*.045)*scale,w*.49-Math.abs(centre-s)-reach);
      // Rotate the plane of the outer shoots toward the street so they
      // keep their leaf silhouettes when seen from below.
      const twist=trail?a:Math.PI/2+(a%Math.PI-Math.PI/2)*.52;
      const p=Math.cos(twist),q=Math.sin(twist);
      const tile=colour!==null&&(tall||r()<.23)?colour:4+Math.floor(r()*4);
      const tint=(.84+r()*.31)*(trailing?1:.72);
      const knots=trail
        ?[[0,-.014],[radius+.013,.074],[radius+.069,-drop*.41],[radius+.085,-drop]]
        :[[0,-.014],[reach*.32,rise*.53],[reach*.72,rise*.88],[reach,rise]];
      for(let j=0;j<3;j++){
        const [ra,ha]=knots[j],[rb,hb]=knots[j+1];
        const dr=(rb-ra)*(u*p+v*q),dh=hb-ha,L=Math.hypot(dr,dh);
        const normal=[(dx*p-dz*q)*dh/L,-dr/L,(dz*p+dx*q)*dh/L];
        const first=leaves.nv;
        for(const k of [j,j+1]){
          const [rad,H]=knots[k],lit=tint*(.62+k*.15);
          for(const sign of [-1,1]){
            const t=sign*width;
            leaves.v(...point(centre+u*rad-q*t,y+h+H,d+v*rad+p*t),...normal,
              (tile%4+.5+sign*.485)/4,1-((tile>>2)+.99-.98*k/3)/2,lit,lit,lit);
          }
        }
        leaves.tri(first,first+1,first+2,first+2,first+1,first+3);
      }
    }
  }
}
