// 钟福广场. Two open car lanes are visible between the rows of columns.
// Only the piers, stairs, shopfronts and parked vehicles block a rider.
import {parkingShade} from './garden-concrete.js';
import {westAisle} from './zhongfu-aisle.js';
import {deckLanes} from './zhongfu-arcade.js';
import {deckCourts} from './zhongfu-tennis.js';

const X=i=>-602.89+7.52*i,Z=i=>-582.44+7.563*i;
const ivory='#e3dccf',dark='#49403c',carmine='#8f382b',cream='#e5d8c4',brass='#d7a334';
const ups=[0,1,0],down=[0,-1,0],tex=[[0,0],[1,0],[1,1],[0,1]];
const cap=12.17;

function materials({cv,tx,mats,rng,night}){
  if(!mats?.white||!cv||!tx||!night||mats.zfTile)return;
  const [sheet,g]=cv(256,256),r=rng(1707);
  g.scale(.5,.5);g.fillStyle='#d5bbae';g.fillRect(0,0,512,512);
  for(let i=0;i<64;i++)for(let j=0;j<32;j++){
    const k=198+Math.floor(r()*36);
    g.fillStyle='rgb('+k+','+(k-68)+','+(k-71)+')';g.fillRect(i*8,j*16,7,15);
  }
  const m=mats.zfTile=mats.white.clone();
  m.map=tx(sheet);
  const light=mats.zfTube=mats.white.clone();
  light.emissive.set('#f2f9ff');light.emissiveIntensity=.83;
  night.push([light,2.22,.83]);
}

// A shallow curved panel spans each pair of ribs. Tighter bays near
// the entrance are brighter than those set well back from daylight.
function undercroft(W){
  const shade=W.buf('kerb',-580,-534),ribs=W.buf('plain',-580,-534);
  const n=4;
  for(let i=0;i<=6;i++)for(let j=0;j<=12;j++){
    const x=X(i),z=Z(j),g=W.ground(x,z),edge=i===0||i===6||j===0||j===12;
    const l=edge?ivory:'#938883';
    W.box('plain',x,g-.296,z,.644,cap-g+.323,.685,l);
    W.solid(x,z,.644,.685);
    W.box('kerb',x,g-.118,z,.694,.591,.735,'#8a7e6e');
    W.box('plain',x,cap-.515,z,.895,.413,.879,l);
    if(i===6||j===12||i===0)for(const s of [-1,1]){
      W.box('metal',x+s*.303,g+.113,z+.361,.072,.951,.061,dark);
      for(let k=0;k<3;k++)W.box('white',x+s*.303,g+.236+.294*k,z+.397,.081,.118,.022,brass,0,0,-.261);
    }
    if(i===6||j===12)continue;
    const A=X(i+1),B=Z(j+1),colour=W.lin(l);
    for(let k=0;k<n;k++){
      const u=x+(A-x)*k/n,v=x+(A-x)*(k+1)/n;
      const y=t=>cap+.309*(1-(2*t/n-1)**2);
      const a=y(k),b=y(k+1),dist=Math.hypot(b-a,v-u);
      const q=[[u,a,z],[v,b,z],[v,b,B],[u,a,B]];
      shade.quad(...q,[(b-a)/dist,-(v-u)/dist,0],q.map(([X,,Z])=>[X*.416,Z*.416]),colour,
        undefined,[.74,.74,.79,.79]);
      for(const side of [-1,1]){
        const h=z+side*.129;
        ribs.quad([u,a-.517,h],[v,b-.517,h],[v,b,h],[u,a,h],[0,0,side],tex,colour);
      }
      ribs.quad([u,a-.517,z-.129],[v,b-.517,z-.129],[v,b-.517,z+.129],[u,a-.517,z+.129],
        down,tex,colour);
    }
    if(i%2===0){
      W.box('metal',x+3.27,cap-.816,(B+z)/2,.087,.089,B-z+.028,carmine);
      W.box('metal',x+3.27,cap-.783,z,.042,.422,.04,carmine);
    }
    if((j+i)%2===0){
      W.box('metal',x+4.83,cap-.711,z+3.58,.169,.124,1.62,dark);
      W.box('zfTube',x+4.83,cap-.759,z+3.58,.113,.053,1.56,'#c5d7d8');
      for(const a of [-.6,.6])W.box('metal',x+4.83,cap-.621,z+3.58+a,.018,1.053,.018,dark);
    }
  }
  for(let i=0;i<=6;i++)W.box('plain',X(i),cap-.534,-537.06,.324,.658,93.23,ivory);
  for(const j of [2,6,11])W.box('metal',-580.31,cap-.891,Z(j)+.95,46,.091,.087,carmine);
  W.box('plain',-580.16,cap-.548,-491.66,46.82,.74,.451,ivory);
  // Carry the soffit out to the pink edge past the last line of columns.
  W.box('plain',-580.13,cap+.31,-537,46.75,.41,93.27,'#97897c');
  for(const [i,j] of [[6,6],[6,7],[5,12],[4,12]]){
    const x=X(i),z=Z(j),y=W.ground(x,z)+.18;
    W.box('plain',x,y,z,.667,11.61-y,.701,carmine);
    W.sign?.([...'钟福教育城'],x+(i===6?.344:0),(y+11.61)/2,z+(i===6?0:.361),
      i===6?Math.PI/2:0,.618,3.79,{fg:'#f6db9e',fill:.72,glow:.421});
  }
}

function stairs(W,x,z){
  const y=W.ground(x,z)+.116,rise=(cap-y)/26;
  W.solid(x,z,3.686,5.309);
  W.box('plain',x,y-.614,z-2.393,3.691,cap-y+.701,.257,'#ba9f8c');
  W.box('plain',x,y+13*rise-.199,z-1.645,3.662,.208,1.357,cream);
  for(let flight=0;flight<2;flight++){
    const s=flight?1:-1;
    for(let j=0;j<13;j++){
      const h=y+(flight*13+j+1)*rise,v=z+.794+s*(j-6)*.29;
      W.box('kerb',x+s*.884,h-.211,v,1.76,.216,.31,cream);
      W.box('metal',x+s*1.689,h+.818,v,.049,.052,Math.hypot(.29,rise)+.009,ivory,0,-s*Math.atan2(rise,.29));
      if(j%3===0)W.box('metal',x+s*1.689,h-.04,v,.039,.893,.036,ivory);
    }
  }
}

function cars(items){
  const paint=[];
  function row(x,z,n,step,dir,skips=[]){
    for(let i=0;i<n;i++){
      const a=x+step*i*Math.cos(dir),b=z-step*i*Math.sin(dir);
      paint.push([a,b,dir,step]);
      if(!skips.includes(i))items.push({x:a+.057*Math.sin(i),z:b+.044*Math.cos(i),k:4,
        s:dir+(i%5===2?Math.PI:0)+.029*Math.sin(i),parkModel:[1,3,4,0,5,2][i%6]});
    }
  }
  for(let j=0;j<12;j++){
    if([0,6,8,10].includes(j))continue;
    const z=Z(j)+5.24;
    row(-568.26,z,2,2.815,Math.PI/2,j%3?[1]:[]);
    row(-599.13,z,2,2.815,Math.PI/2,j%3?[]:[0]);
  }
  row(-553.55,-549.61,4,2.874,Math.PI/2,[2]);
  row(-553.55,-510.11,6,2.884,Math.PI/2,[1,4]);
  row(-604,-460.6,16,2.84,0,[2,6,9,11,14]);
  row(-559.54,-596.16,11,2.83,Math.PI,[2,5,7]);
  for(let j=0;j<6;j++)items.push({x:-563.2+j*.941,z:-489.46+.147*Math.sin(j),k:5,s:Math.PI+.118*Math.cos(7*j)});
  for(let j=0;j<5;j++)items.push({x:-603.018+.087*Math.sin(j),z:-520.58+j*.953,k:5,s:Math.PI/2+.076*j});
  return paint;
}

function floor(W,items){
  const paint=cars(items),shade=parkingShade(items);
  const apron=W.buf('kerb',-580,-524),line=W.buf('white',-580,-524);
  const ground=(x,z,h=.103)=>[x,W.ground(x,z)+h,z];
  const shadow=([x,,z])=>{
    const d=Math.max(0,Math.min(1,(x+603.6)/7,(-556.6-x)/6.6,(z+583.6)/7,(-490.5-z)/8));
    const bridge=Math.max(0,Math.min(1,3.51-Math.abs(z+537.7),x+558,-537-x));
    return (.948-.703*d-.149*bridge)*shade(x,z);
  };
  function axis(...parts){
    const out=[parts[0]];
    for(const [b,step] of parts.slice(1)){
      const a=out.at(-1),n=Math.ceil((b-a)/step);
      for(let i=1;i<=n;i++)out.push(a+(b-a)*i/n);
    }
    return out;
  }
  const X=axis(-621.8,[-605,3],[-551,2.02],[-530.95,2.61]);
  const Z=axis(-605.1,[-586.3,2.88],[-490,1.979],[-467,3.05],[-455.3,1.812],[-443.99,2.93]);
  for(let j=1;j<Z.length;j++)for(let i=1;i<X.length;i++){
    const a=X[i-1],b=X[i],u=Z[j-1],v=Z[j];
    const q=[ground(a,u),ground(a,v),ground(b,v),ground(b,u)];
    const c=(i+j)%5===0?[.566,.542,.5]:[.59,.563,.522];
    apron.quad(...q,ups,q.map(([x,,z])=>[x*.33,z*.33]),c,undefined,q.map(shadow));
  }
  for(const [x,z,a,w] of paint){
    const pt=(u,v)=>ground(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a),.121);
    for(const [l,r,b,t] of [[-w/2,w/2,2.574,2.65],[-w/2,-w/2+.076,-2.65,2.65]]){
      const n=Math.ceil((t-b)/1.51);
      for(let i=0;i<n;i++){
        const h=b+(t-b)*i/n,H=h+(t-b)/n,q=[pt(l,h),pt(l,H),pt(r,H),pt(r,h)];
        line.quad(...q,ups,tex,[.7,.441,.112],undefined,q.map(shadow));
      }
    }
  }
}

export function zhongfuDeck(W){
  if(!W.D.zhongfu)return [];
  const t=W.tops.find(q=>q.p[0]?.[0]===-603.6&&q.p[0][1]===-583.6);
  const shop=W.tops.find(q=>q.p[0]?.[0]===-537&&q.p[0][1]===-560);
  if(!t||!shop)return [];
  const items=[];
  materials(W);
  floor(W,items);
  westAisle(W);
  undercroft(W);
  stairs(W,-586.1,-548.42);
  stairs(W,-575.31,-501.5);
  deckLanes(W,t,shop);
  deckCourts(W,t.top);
  return items;
}
