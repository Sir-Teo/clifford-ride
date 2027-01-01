// The half cover wraps the front glass and mirror housings of the
// eastern yellow hatchback. Its origin is the fitted car, including
// the pitch and roll measured under its four tyres.
import {carCover} from './cuiyi-south-details.js';
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial}
  from './lib/three.module.min.js';

export function sunshade(){
  const positions=[],colours=[],indices=[];
  // Across the roof, down the glass, then over the windscreen seal.
  // Sections give the centre line height, half width and loose edge.
  const rows=[[-.16,1.451,.865,.949],[.08,1.449,.88,.91],
    [.28,1.41,.927,.87],[.48,1.318,.996,.883],[.64,1.241,1.004,.901],
    [.81,1.154,.931,.813],[1.00,1.083,.891,.77],[1.14,1.026,.851,.69]];
  const cols=27;
  for(const [i,[z,y,w,hem]] of rows.entries()){
    for(let j=0;j<cols;j++){
      const side=Math.sign(j-13),t=Math.abs(j-13)/13;
      const u=Math.max(0,(t-.69)/.31);
      const gather=Math.sin(2.76*j+.76*i);
      const x=side*w*(t<.69?t*.99:.683+.317*Math.sin(1.571*u));
      const h=y-.056*t*t+(hem-y+.056)*u*u+.015*gather*(.32+t);
      const v=z+.015*gather*u+(i===0?.083*u:0);
      positions.push(x,h,v);
      const shade=(i===0||i===rows.length-1||j===0||j===cols-1?.52:.95)+.072*gather;
      colours.push(.025*shade,.256*shade,.57*shade);
      if(i&&j){
        const b=i*cols+j,a=b-cols;
        indices.push(a-1,b-1,b,a-1,b,a);
      }
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new Float32BufferAttribute(colours,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new Mesh(geo,new MeshStandardMaterial({vertexColors:true,roughness:.94}));
}

// Reuse the measured hatchback sections in the vehicle frame. The
// car's own matrix supplies the parking slope and suspension height.
export function silverCover({Buf,mats},trim){
  const tape=trim==='lime'?[.491,.938,.046]:[.918,.19,.048];
  const b=new Buf();
  carCover({buf:()=>b,ground:()=>-.13},{x:0,z:0,s:0});
  // The canvas gathers around each mirror. Two short reflective tapes
  // help the ends stand out under the tree canopy.
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const side of [-1,1]){
    const at=(u,t)=>[side*(.938+.177*Math.sin(Math.PI*u)+.026*Math.cos(t*Math.PI/2)),
      .994+.128*t,.49+.335*u];
    for(let j=0;j<6;j++){
      const u=j/6,v=(j+1)/6;
      for(const [i,a] of [-1,-.31,-.095,.095,.31].entries()){
        const h=[-.31,-.095,.095,.31,1][i];
        const n=[side*Math.sin(Math.PI*u),a*.5,-Math.cos(Math.PI*u)],l=Math.hypot(...n);
        b.quad(at(u,a),at(v,a),at(v,h),at(u,h),n.map(t=>t/l),uv,
          i%2?tape:[.208,.223,.252]);
      }
    }
  }
  return new Mesh(b.geo(false),mats.white);
}

// Silver sheet across the glass of the black saloon. Samples along
// parked model 0 run from rear glass to bonnet. The last rib reaches
// over the mirrors, leaving the door bottoms and both bumpers exposed.
export function saloonSheet(){
  const profiles=[
    [-1.71,1.057,1.046,1.04,1.026,.965],
    [-1.49,1.165,1.142,1.122,1.102,1.012],
    [-1.27,1.404,1.399,1.374,1.258,1.058],
    [-1.08,1.506,1.481,1.458,1.257,1.059],
    [-.61,1.511,1.479,1.437,1.265,1.065],
    [-.26,1.51,1.481,1.437,1.275,1.092],
    [.12,1.502,1.48,1.433,1.281,1.085],
    [.47,1.343,1.319,1.299,1.264,1.072],
    [.74,1.218,1.188,1.168,1.153,1.059],
    [1.04,1.062,1.033,1.029,1.014,.999],
    [1.22,1.023,1.019,1.008,.998,.988]
  ];
  const positions=[],colours=[],indices=[],cols=37;
  for(let i=0;i<=40;i++){
    const k=Math.min(9,Math.floor(i/4)),t=i/4-k;
    const [z,...heights]=profiles[k].map((a,j)=>a+(profiles[k+1][j]-a)*t);
    const flare=Math.max(0,Math.min(1,1.42-Math.abs(z-.609)*3.77));
    heights[4]=heights[4]*(1-flare)+1.184*flare;
    heights.push(.964+.196*flare,.846+.041*flare);
    const widths=[0,.45,.6,.681,.773+.074*flare,.804+.193*flare,.845+.199*flare];
    for(let j=0;j<cols;j++){
      const v=(j-18)/18,s=Math.abs(v),r=s*6,m=Math.min(5,Math.floor(r));
      const fold=Math.cos(i*1.738+v*12.1)*Math.sin(i*1.61+v*15);
      const read=a=>a[m]+(a[m+1]-a[m])*(r-m);
      positions.push(Math.sign(v)*(read(widths)+s*.008*fold),
        read(heights)+.012*fold,z+.012*Math.sin(5*j+i*.19));
      const h=s===1?.39:.789+.147*fold;
      if(s>.924&&flare>.73)colours.push(.54,.942,.049);
      else colours.push(h*.968,h,h*1.015);
      if(i&&j){
        const b=i*cols+j,a=b-cols;
        indices.push(a-1,b-1,b,a-1,b,a);
      }
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new Float32BufferAttribute(colours,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new Mesh(geo,new MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.23}));
}

// Lay a cloth over the body it was sewn for. The cloth keeps its own
// folds and only rises where the car would show through.
export function drape(cover,body,slack=.014){
  const p=body.attributes.position,index=body.index.array,cell=.03,X=44,Z=90;
  const top=new Float32Array((2*X+1)*(2*Z+1)).fill(-1),row=2*X+1;
  const at=(x,z)=>x+X+row*(z+Z);
  for(let i=0;i<index.length;i+=3){
    const [a,b,c]=[index[i],index[i+1],index[i+2]];
    const ax=p.getX(a)/cell,az=p.getZ(a)/cell,bx=p.getX(b)/cell,bz=p.getZ(b)/cell,cx=p.getX(c)/cell,cz=p.getZ(c)/cell;
    const y=Math.max(p.getY(a),p.getY(b),p.getY(c));
    if(y<.6)continue;
    // Each small face marks the cells under it and one more all round.
    const x0=Math.max(-X,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(X,Math.ceil(Math.max(ax,bx,cx)));
    const z0=Math.max(-Z,Math.floor(Math.min(az,bz,cz))),z1=Math.min(Z,Math.ceil(Math.max(az,bz,cz)));
    const det=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      let h=y;
      if(Math.abs(det)>.5){
        const u=((x-ax)*(cz-az)-(z-az)*(cx-ax))/det,v=((bx-ax)*(z-az)-(bz-az)*(x-ax))/det;
        if(u<-.5||v<-.5||u+v>1.5)continue;
        h=Math.min(y,p.getY(a)+u*(p.getY(b)-p.getY(a))+v*(p.getY(c)-p.getY(a)));
      }
      const k=at(x,z);
      if(h>top[k])top[k]=h;
    }
  }
  const q=cover.geometry.attributes.position,bins=k=>Array.from({length:k},()=>0);
  // First let the loose edge out past the handles and mirrors.
  const wide=bins(2*Z+1),hem=bins(2*Z+1).fill(9),sheet=bins(2*Z+1),near=(z,f)=>{
    const c=Math.round(z/cell)+Z;
    for(let j=Math.max(0,c-3);j<=Math.min(2*Z,c+3);j++)f(j);
  };
  for(let i=0;i<q.count;i++)near(q.getZ(i),j=>{hem[j]=Math.min(hem[j],q.getY(i));sheet[j]=Math.max(sheet[j],Math.abs(q.getX(i)))});
  for(const i of index)near(p.getZ(i),j=>{if(p.getY(i)>hem[j]-.03)wide[j]=Math.max(wide[j],Math.abs(p.getX(i)))});
  for(let i=0;i<q.count;i++){
    const j=Math.round(q.getZ(i)/cell)+Z,x=q.getX(i),grow=(wide[j]+.02)/sheet[j]-1;
    const t=Math.max(0,Math.min(1,Math.abs(x)/sheet[j]*2.5-1.5));
    if(grow>0)q.setX(i,x*(1+grow*t));
  }
  for(let i=0;i<q.count;i++){
    const x=Math.round(q.getX(i)/cell),z=Math.round(q.getZ(i)/cell);
    let h=-1;
    for(let j=-3;j<=3;j++)for(let k=-2;k<=2;k++){
      if(Math.abs(x+k)>X||Math.abs(z+j)>Z)continue;
      h=Math.max(h,top[at(x+k,z+j)]);
    }
    if(q.getY(i)<h+slack)q.setY(i,h+slack);
  }
  cover.geometry.computeVertexNormals();
  return cover;
}

// Each fitted car has a distinct transform and visibility, but only four
// cloth patterns exist. Keep their buffers and materials local to this build.
export function fittedCovers(W,cars){
  const patterns=[];
  return car=>{
    const k=car.sunshade?0:car.parkModel===0?1:car.silverCover==='lime'?2:3;
    const fit=patterns[k];
    if(fit)return new Mesh(fit.geometry,fit.material);
    const cloth=k===0?sunshade():k===1?saloonSheet():silverCover(W,car.silverCover);
    const body=cars?.[k===1?0:2][0];
    return patterns[k]=body?.index?drape(cloth,body):cloth;
  };
}
