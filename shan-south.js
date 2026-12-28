// Three hanging street ovals around the south bend in 山泉居.
// See docs/shan-south.md for the views, bearings and hidden sections.
import {southWalks,southPads,southCars} from './shan-south-plan.js';
import {hanger,ovals,wheelie} from './shan-walk-kit.js';
import {endHome} from './shan-west-homes.js';

const styles={
  six:{number:'六',street:'6TH STREET',side:1},
  seven:{number:'七',street:'7TH STREET',side:1}
};

// Interpolate both edges so the worn grey border follows the flares.
// Reverse the winding at the eastern branch and on the opposite apron.
function ribbon({ground,buf,lin,mats},path,pad=false){
  const h=pad?.144:.16;
  function face(mat,p,c){
    const [a,b,,d]=p;
    const [u,v,w]=b.map((x,i)=>x-a[i]),[l,m,n]=d.map((x,i)=>x-a[i]);
    const normal=[v*n-w*m,w*l-u*n,u*m-v*l],len=Math.hypot(...normal);
    if(normal[1]<0)p.reverse();
    buf(mat,a[0],a[2]).quad(...p,normal.map(x=>x*(normal[1]<0?-1:1)/len),
      p.map(([x,,z])=>[x*.49,z*.49]),lin(c));
  }
  for(let i=1;i<path.length;i++){
    const a=path[i-1],d=path[i].map((v,k)=>v-a[k]);
    const length=Math.max(Math.hypot(d[0],d[1]),Math.hypot(d[2],d[3]));
    const sections=Math.max(1,Math.round(length/5.9));
    function row(t){
      const [x,z,X,Z]=a.map((u,k)=>u+d[k]*t),s=.22/Math.hypot(X-x,Z-z);
      return (pad?[0,.5,1]:[0,s,1-s,1]).map(f=>{
        const u=x+f*(X-x),v=z+f*(Z-z);
        return [u,ground(u,v)+h,v];
      });
    }
    let left=row(0);
    const end=(t,cross)=>{
      const right=row(t);
      for(let j=1;j<left.length;j++){
        const border=cross||j!==2,mat=pad?'lane':border||!mats.shanWeave?'plain':'shanWeave';
        face(mat,[left[j-1],left[j],right[j],right[j-1]],
          pad?'#a6a19b':border?'#7e8486':'#dfc9ac');
      }
      const close=(a,b,c)=>{
        const lower=([x,y,z])=>[x,y-.42,z],p=[a,b,lower(b),lower(a)];
        // Face out of the strip even on the opposite side of the road.
        if((b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2]))p.reverse();
        face('plain',p,'#aba393');
      };
      for(const j of [0,left.length-1])close(left[j],right[j],left[1]);
      if(t===1&&(i===path.length-1||pad))
        for(let j=1;j<right.length;j++)close(right[j-1],right[j],left[j]);
      left=right;
    };
    for(let j=0;j<sections;j++){
      const v=pad?0:.23/length,n=Math.ceil(length/sections/1.24);
      if(v)end(j/sections+v,true);
      for(let k=1;k<=n;k++)end((j+k/n)/sections+v*(1-k/n),false);
    }
  }
}

function posts({ground,box,walls},x,z,w,turn,kind){
  const block=kind==='block',slim=kind==='stripe',r=block?.17:.049;
  for(const sign of [-1,1]){
    const X=x+sign*w*Math.cos(turn),Z=z-sign*w*Math.sin(turn),y=ground(X,Z)+.14;
    if(block||slim){
      for(let i=0;i<4;i++)box('metal',X,y+i*(block?.14:.21),Z,2*r,block?.14:.21,2*r,
        i%2?'#f2b51b':'#242528',turn);
      box('metal',X,y-.07,Z,2*r+.11,.1,2*r+.11,'#373533',turn);
    }else{
      box('metal',X,y-.06,Z,2*r,.918,2*r,'#bfc0b9',turn);
      box('metal',X,y+.858,Z,.106,.05,.106,'#91938f',turn);
    }
    walls.push([X-r,Z,X+r,Z]);
  }
}

function branches(e){
  const {box,walls,ground}=e;
  ovals(e,styles,'shanSouth');
  hanger(e,'seven',styles,'shanSouth',-1199.2,222.55);
  hanger(e,'six',styles,'shanSouth',-1188.53,205.58,-.76);
  hanger(e,'seven',styles,'shanSouth',-1174.86,207.53,2.53);
  posts(e,-1195.02,218.42,1.34,Math.PI/2);
  posts(e,-1195.02,218.42,2.04,Math.PI/2);
  posts(e,-1192.89,218.32,2.28,1.25,'block');
  posts(e,-1188.25,203.22,1.43,.688);
  posts(e,-1185.38,206.4,1.79,.752,'stripe');
  posts(e,-1177.16,208.76,1.53,.57);
  const row=(x,z,turn,keys)=>{
    for(const [j,k] of keys.entries())wheelie(e,x+.623*j*Math.sin(turn),z+.623*j*Math.cos(turn),k,1,turn);
  };
  row(-1196.53,221.49,0,['blue','ink','blue','blue']);
  row(-1184.61,202.09,-2.18,['ink','blue','ink','ink']);
  // Only the orange side of the cabinet is legible through the trees.
  const x=-1186.23,z=199.49,y=ground(x,z);
  box('plain',x,y-.11,z,1.31,2.3,.62,'#b44124',.43);
  box('plain',x,y+2.19,z,1.47,.089,.74,'#ca6337',.43);
  for(const t of [-.29,0,.29])box('plain',x+t*.91+.132,y+.05,z+.282-t*.418,.018,2.07,.02,'#883821',.43);
  walls.push([x-.61,z+.29,x+.61,z-.29]);
}

export function makeShanSouth(e,sites,compact=false){
  if(!sites?.length)return [];
  for(const p of southWalks)ribbon(e,p);
  for(const p of southPads)ribbon(e,p,true);
  branches(e);
  endHome(e,sites[23],compact);
  endHome(e,sites[24],compact,true);
  const items=southCars();
  for(const [j,[x,z]] of [[-1190.44,205.9],[-1196.93,214.8],[-1205.05,221.78],
    [-1217.26,214.5],[-1228.81,222.6],[-1243.7,214.26],[-1254.91,222.08],[-1262.2,214.39],
    [-1274.1,221.52],[-1282.34,214.62],[-1186.13,196.59],[-1182.87,198.87],[-1182.94,211.77],[-1172.13,208.32]].entries())
    items.push({x,z,k:0,s:.9+.048*(j%4),stretch:1.12,azimuth:j*2.42,c:[.82,1.02,.78]});
  for(let i=0;i<7;i++){
    items.push({x:-1198.2-i*.89,z:223.42+i*.24,k:2,s:1.12,azimuth:i*1.83,c:[.79,1.16,.65]});
    items.push({x:-1191.98-i*.61,z:205.28-i*.71,k:2,s:.89,azimuth:i*2.19,c:[1.2,1.37,.7]});
  }
  for(let j=0;j<8;j++){
    items.push({x:-1181.1-j*.29,z:211.64+j*.94,k:2,s:.97,azimuth:j*2.22,c:[.83,1.04,.57]});
    items.push({x:-1186.96+j*.83,z:198.12-j*.16,k:2,s:.82,azimuth:j*1.77,c:[.76,1.13,.49]});
  }
  return items;
}
