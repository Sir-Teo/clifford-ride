// The revised plan of 祈福名望天下 shows 下沉广场(无顶盖) above 5座,
// two pairs of diagonal flights on the west and twin escalators on the SE.
// Heights, finishes and lower-level bays are inferred. The narrow southern
// margin of the opening leaves the pedestrian/fire lane on the plaza grade.
import {planterSprays} from './planter-sprays.js';
import {ShapeUtils,Vector2,MeshStandardMaterial,DoubleSide,DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from './lib/three.module.min.js';

const top=32.18,mid=29.78,bottom=27.38;
const ivory='#e9e0cc',stone='#c2b7a1',dark='#394743',steel='#abb6b5',brass='#bc9860';
const plaza=[[654.4,-688],[717,-688],[717,-661.1],[654.4,-661.1]];
const point=(x,z)=>[x,z-675];
export const courtPlan=[
  [657.4,-4.51],[659.6,-6.71],[659.8,-8.45],[660.6,-9.6],
  [712.5,-9.6],[713.55,-9],[716,-5.6],[716.45,-4.08],
  [716.45,4.68],[716.45,8.13],[714.1,9.48],[713,9.6],
  [660.6,9.6],[659.82,9],[659.6,6.71],[657.4,4.51],[659.9,2.01],[659.9,-2.01]
].map(p=>point(...p));
export const landing=[[660.61,-1.3],[662.81,-3.5],[671.01,-3.5],[673.21,-1.3],
  [673.21,1.3],[671.01,3.5],[662.81,3.5],[660.61,1.3]].map(p=>point(...p));

function paving(W,ring,holes,y,color,material='pave'){
  const b=W.buf(material,686,-675),i=b.nv,vec=p=>p.map(q=>new Vector2(...q));
  const tint=W.lin(color);
  for(const [x,z] of [...ring,...holes.flat()])b.v(x,y,z,0,1,0,x/3,z/3,...tint);
  // ShapeUtils returns CCW triangles in XY. XZ needs reversed winding.
  for(const [a,c,d] of ShapeUtils.triangulateShape(vec(ring),holes.map(vec)))b.tri(i+a,i+d,i+c);
}

// A local section for level or inclined rails. Height is measured vertically
// from each endpoint, including on a sloping flight.
function section(W,[x,z],[X,Z],y,Y=y){
  const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L,yaw=Math.atan2(-s,c);
  const at=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
  function block(m,u,v,h,w,d,H,col,tilt=0){
    const [a,b]=at(u,v);
    W.box(m,a,h,b,w,H,d,col,yaw,0,tilt);
  }
  function strip(m,v,h,d,H,col){
    block(m,L/2,v,(y+Y)/2+h,Math.hypot(L,Y-y),d,H,col,Math.atan2(Y-y,L));
  }
  function guard(v,escalator=false){
    const levels=escalator?[.13,.95]:[.09,1.12],h=levels[1];
    strip('metal',v,escalator?.025:0,.13,.13,steel);
    strip('metal',v,h,.096,.067,escalator?'#252d2b':steel);
    const n=Math.ceil(L/1.62);
    for(let i=0;i<n;i++){
      const u=L*i/n,U=L*(i+1)/n-.015;
      const corner=(a,h)=>{const [x,z]=at(a,v);return [x,y+(Y-y)*a/L+h,z]};
      W.buf('courtGlass',...at(u,v)).quad(corner(u,levels[0]),corner(U,levels[0]),
        corner(U,h),corner(u,h),[-s,0,c],[[0,0],[1,0],[1,1],[0,1]],W.lin('#a0d0ca'));
    }
    if(!escalator)for(let i=0;i<=n;i++)
      block('metal',L*i/n,v,y+(Y-y)*i/n,.045,.069,h+.028,steel);
  }
  return {L,block,strip,guard};
}

function surround(W){
  paving(W,plaza,[courtPlan],top,'#b2bbbf');
  paving(W,courtPlan,[],bottom,'#c4c3bc');
  courtPlan.forEach((a,i)=>{
    const b=courtPlan[(i+1)%courtPlan.length];
    // Do not send the rider into a below-grade cutout.
    W.walls.push([...a,...b]);
    const {L,strip,block,guard}=section(W,a,b,top);
    strip('plain',-.078,-4.82,.162,4.82,stone);
    strip('plain',.023,-.44,.18,.424,ivory);
    strip('metal',.018,-.474,.197,.046,brass);
    if(i!==0&&i!==14&&i!==8)guard(-.065);
    if(L<25)return;
    // Recessed B1 frontage with staggered light and dark glazing, backlit
    // transoms and fine stone piers. Omit the portion behind the stairs.
    const west=679,east=711.4,n=8,d=(east-west)/n;
    for(let j=0;j<n;j++){
      const u=Math.abs(west+(j+.5)*d-a[0]);
      block('plain',u,.12,bottom,d-.015,.38,.26,stone);
      block('foyer',u,.068,bottom+.24,d,.11,3.18,j%3?'#a6bebb':'#98aaa8');
      for(const off of [-d/3,0,d/3])block('metal',u+off,.131,bottom+.22,.051,.06,3.24,dark);
      block('metal',u,.157,bottom+2.76,d,.062,.083,dark);
      block('metal',u,.124,bottom+3.41,d,.32,.71,dark);
      block('plain',u,.322,bottom+3.5,d-.06,.087,.58,'#a59073');
      block('courtGlow',u,.314,bottom+3.377,d-.5,.17,.042,ivory);
      for(const side of j?[Math.sign(b[0]-a[0])]:[-1,1])
        block('plain',u+side*d/2,.169,bottom,.29,.42,4.35,ivory);
    }
  });
}

function west(W){
  paving(W,landing,[],mid,'#efdfc7');
  for(const i of [1,3,5,7]){
    const a=landing[i],b=landing[(i+1)%8],s=section(W,a,b,mid);
    s.strip('plain',.07,-2.42,.16,2.42,stone);
    s.strip('courtGlow',-.02,-.224,.05,.052,ivory);
    s.strip('plain',0,-.166,.23,.16,ivory);
    s.guard(.043);
  }
  // Close the short risers where the second pair leaves the landing.
  for(const i of [0,2,4,6]){
    const s=section(W,landing[i],landing[i+1],mid);
    s.strip('plain',.062,-2.42,.124,2.42,stone);
  }
  for(let i=-7;i<=7;i++)W.box('metal',666.91+i*.292,mid+.002,-675,.023,.006,6.55,brass);
  for(const side of [-1,1]){
    for(const first of [true,false]){
      const a=first?point(658.5,side*5.61):point(672.11,side*2.4);
      const b=first?point(661.71,side*2.4):point(675.32,side*5.61);
      const y=first?top:mid,{L,block,guard}=section(W,a,b,y,y-2.4);
      const d=L/15,w=2.2*Math.SQRT2;
      for(let i=0;i<15;i++){
        const h=y-(i+1)*.16;
        if(i===14&&!first)continue; // last tread is already the paved court
        block('plain',(i+.5)*d,0,bottom-.06,d,w,h-bottom+.022,stone);
        block('white',(i+.5)*d,0,h-.042,d,w+.012,.042,ivory);
        block('metal',(i+.87)*d,0,h,.026,w-.21,.006,brass);
      }
      for(const e of [-1,1])guard(e*(w/2-.059));
    }
  }
}

// Use the same finish and comb geometry on the outdoor tower connection.
// Measure u from the bottom to the top of the bank, including landings.
export function courtEscalators(W,A,B,low,high,start,end,n){
  const {L,block}=section(W,A,B,low);
  const t=(L-start-end)/n,at=u=>A.map((v,i)=>v+(B[i]-v)*u/L);
  for(const [a,b,y,Y] of [[0,start,low,low],[start,L-end,low,high],[L-end,L,high,high]]){
    const {strip,guard}=section(W,at(a),at(b),y,Y);
    strip('metal',0,-.62,3.31,.54,steel);
    for(const v of [-1.55,-.075,.075,1.55]){
      strip('metal',v,-.47,.148,.62,dark);
      strip('metal',v,-.06,.149,.146,steel);
      strip('courtGlow',v,.117,.144,.024,ivory);
      guard(v,true);
    }
    if(y===Y)for(const v of [-.8125,.8125]){
      strip('metal',v,-.41,1.31,.42,steel);
      for(let i=-5;i<=5;i++)strip('metal',v+i*.113,.01,.012,.004,dark);
    }
  }
  for(const v of [-.8125,.8125]){
    for(let i=0;i<n;i++){
      const h=low+(i+1)*(high-low)/n;
      block('metal',start+(i+.5)*t,v,h-.55,t-.004,1.31,.55,i%2?'#839395':'#7e8c90');
      block('metal',start+(i+.08)*t,v,h+.001,.042,1.247,.008,'#e7b850');
    }
    for(const u of [start-.07,L-end+.07])block('metal',u,v,(u<start?low:high)+.014,.13,1.27,.012,brass);
  }
}

function east(W){
  const z=-668.595;
  courtEscalators(W,[695.1,z],[716.45,z],bottom,top,4.1,5.73,30);
  for(const u of [711.7,715.55])for(const v of [-1.21,1.21])
    W.box('plain',u,bottom,z+v,.285,top-bottom-.59,.31,stone);
}

function planting(W){
  // Follow the plan's two scalloped bands with small islands. Keep a
  // central promenade unobstructed between the landings.
  for(const [x,z,w] of [[684,-680.85,6],[697,-680.85,9],[708,-680.85,6],
    [686,-669.25,7],[670.4,-682.95,4.7],[670.4,-667.05,4.7]]){
    W.box('plain',x,bottom,z,w,.53,1.6,stone);
    W.box('plain',x,bottom+.53,z,w+.09,.086,1.7,ivory);
    W.box('plain',x,bottom+.608,z,w-.24,.066,1.34,'#463e30');
    const n=Math.floor(w/.68);
    for(let j=0;j<n;j++)
      W.box('hedge',x+(j+.5-n/2)*.66,bottom+.665,z,.646,.241+.047*Math.cos(j+x),.96,
        j%3?'#608c46':'#799f55');
    planterSprays(W,[x-w/2+.12,z],[x+w/2-.12,z],bottom+.674,1.34,.587);
    for(const v of [-.66,.66])W.box('metal',x,bottom+.612,z+v,w-.37,.028,.21,brass);
  }
}

// A dark blue band appears on the 2025 aerial. Reconstruct it as a
// shallow glazed channel, with its ends chamfered to leave a walk around
// the escalators. No inferred water level affects the rider.
export const westChannel=[[678,-675.9],[680,-678],[705,-678],[711,-677.68],[712,-676.47],
    [712,-674.05],[710,-672.76],[685,-672.76],[682,-671.68],[679.68,-671.68],[678,-673.4]];
function channel(W){
  const rim=westChannel;
  paving(W,rim,[],bottom+.175,'#41869a','courtTile');
  for(const [i,a] of rim.entries()){
    const b=rim[(i+1)%rim.length],{strip}=section(W,a,b,bottom);
    strip('plain',0,-.015,.25,.24,stone);
    strip('white',0,.225,.32,.077,ivory);
    strip('metal',.129,.142,.033,.062,'#396b76');
  }
  for(const [x,z] of [[661,-685.06],[712,-685.06],[661,-664.94],[712,-664.94]]){
    W.box('metal',x,top,z,.16,.25,.16,dark);
    W.box('metal',x,top+.22,z,.08,3.17,.08,dark);
    W.box('metal',x+.187,top+3.29,z,.46,.1,.17,dark);
    W.box('courtGlow',x+.258,top+3.245,z,.25,.047,.12,ivory);
  }
}

// There is no verified operating water level. Give the ceramic insets
// their own fine joints, uneven glaze and a soft, view-dependent sky
// reflection. The normal map follows the same joints in both courts.
function channelTile(){
  const size=256,pitch=16;
  const rgb=new Uint8Array(size*size*4),normal=new Uint8Array(rgb.length);
  const tau=Math.PI*2;
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    const a=x%pitch,b=z%pitch,u=x*tau/size,v=z*tau/size,i=4*(z*size+x);
    const cell=Math.floor(x/pitch)*7.13+Math.floor(z/pitch)*21.47;
    const l=195+19*Math.sin(cell)+13*Math.sin(u*2+Math.cos(v))+9*Math.sin(v*3-u);
    const tint=a&&b?l:129;
    rgb.set([tint-8,tint,tint+6,255],i);
    const edge=t=>t===1?-31:t===pitch-1?31:0;
    normal.set([128+edge(a)+5*Math.cos(3*u+v),128+edge(b)+4*Math.sin(v*5-u),251,255],i);
  }
  function texels(data){
    const t=new DataTexture(data,size,size);
    t.wrapS=t.wrapT=RepeatWrapping;
    t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;
    t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
    return t;
  }
  return new MeshStandardMaterial({map:texels(rgb),normalMap:texels(normal),
    vertexColors:true,roughness:.23,envMapIntensity:1.18,side:DoubleSide});
}

export function courtMaterials(W){
  W.mats.courtTile??=channelTile();
  if(!W.mats.courtGlass){
    W.mats.courtGlass=new MeshStandardMaterial({vertexColors:true,transparent:true,
      opacity:.39,depthWrite:false,roughness:.17,side:DoubleSide});
    const lamp=W.mats.courtGlow=new MeshStandardMaterial({color:0xffebcd,
      emissive:0xffcb82,emissiveIntensity:.05});
    W.night.push([lamp,1.4,.05]);
  }
}

export function makeMingwangCourt(W){
  courtMaterials(W);
  surround(W);
  west(W);
  east(W);
  planting(W);
  channel(W);
}
