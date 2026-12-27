// Lake View. A four-storey terrace has a narrow tile apron and a much
// larger open slab. See docs/hujing-evidence.md for the oblique view.
import {DataTexture,DoubleSide,LinearFilter,LinearMipmapLinearFilter,MeshStandardMaterial,
  RepeatWrapping,SRGBColorSpace} from './lib/three.module.min.js';
import {hujingCover} from './hujing-survey.js';

function surface(w,h,pixel){
  const data=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)data.set(pixel(x,y),4*(x+w*y));
  const map=new DataTexture(new Uint8Array(data.buffer),w,h);
  map.colorSpace=SRGBColorSpace;
  map.wrapS=RepeatWrapping;
  map.generateMipmaps=true;
  map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return new MeshStandardMaterial({map,vertexColors:true,roughness:.88,side:DoubleSide});
}

// Weathering at several scales. The last few centimetres below each
// parapet stay dark, even on the side facing into the sun.
function materials({mats,rng}){
  if(mats.hujingSlab)return;
  const r=rng(1197),w=1024,h=512;
  const field=new Float32Array(w*h);
  for(let step=128;step>=2;step/=2){
    const n=w/step,m=h/step,values=Float32Array.from({length:n*m},()=>r()-.5);
    const scale=5+3.6*Math.log2(step);
    for(let y=0;y<h;y++){
      const a=Math.floor(y/step),b=a*n,c=(a+1)%m*n,v=y/step-a;
      for(let x=0;x<w;x++){
        const i=Math.floor(x/step),j=(i+1)%n,u=x/step-i;
        field[y*w+x]+=scale*((values[b+i]*(1-u)+values[b+j]*u)*(1-v)
          +(values[c+i]*(1-u)+values[c+j]*u)*v);
      }
    }
  }
  mats.hujingSlab=surface(w,h,(x,y)=>{
    const f=field[y*w+x],wear=f<-11?Math.min(1,(-f-11)/18):0;
    const edge=Math.min(y,h-1-y),joint=x%256===0||y%256===0;
    const a=144+1.38*f+(r()-.5)*34-15*wear-(joint?24:0)-69*Math.exp(-edge/21);
    return [a+3*wear,a-1,a-5-3*wear,255];
  });
  // Eight folded pans per repeat. Filtering the seams into the paint
  // avoids hundreds of subpixel slivers along each bank of shelters.
  mats.hujingSheet=surface(256,256,(x,y)=>{
    const ridge=x%32,edge=Math.min(y,255-y);
    const a=229+[0,2,-9,-3,3,-5,-7,2][x>>5]+(r()-.5)*12
      -Math.max(0,12-edge)*1.6+(ridge<2?-68:ridge===2?23:ridge>=29?-7:0);
    return [a,a,a,255];
  });
}

const zinc='#b7bfc0',iron='#545a59',chalk='#e2e0d7';
function slab(k,s,r){
  const a=s.width/2,j=a*.62,e=a*.92;
  const start=r(),tone=.245+r()*.265,tint=[tone*1.02,tone,tone*.985];
  function panel(x,X,v,V,t,T){
    const p=[[x,12,v],[x,12,V],[X,12,V],[X,12,v]];
    const uv=p.map(([u,,z])=>[start+u/12,z===v?t:T]);
    k.sheet('hujingSlab',p,tint,uv);
  }
  panel(-j,j,0,5.79,-.026,1.02);
  for(const side of [-1,1]){
    panel(side<0?-e:j,side<0?-j:e,0,6.9,-.022,1.021);
    panel(side<0?-a:e,side<0?-e:a,0,4.05,-.037,1.037);
  }
}

// An access lid above the stair and a pair of capped stacks beside
// the pipe chase. Positions are estimates from the visible clearances.
function fittings({block,front},s,r){
  const x=r()*.95-.475,v=3.71+r()*.96;
  const lid=r()<.75?'#874c3f':'#757975';
  block(x,12,v,1.067,.121,.996,'#aaa79f');
  block(x,12.121,v,1.1,.059,1.041,lid,'metal');
  block(x,12.18,v,.95,.011,.904,'#473f36','metal');
  // Leave a folded rim on the painted metal.
  block(x,12.191,v,.914,.014,.866,lid,'metal');
  for(const side of [-1,1]){
    const u=side*s.width*.24,h=.8+r()*.23;
    block(u,12,.54,.276,.15,.266,'#86837a');
    block(u,12.15,.54,.156,h-.15,.146,chalk);
    block(u,12+h,.54,.128,.086,.124,iron,'metal');
    block(u,12.086+h,.54,.239,.052,.227,zinc,'metal');
    if(r()<.49)continue;
    // Servicing rails follow the slot between the two rows. Avoid
    // a continuous fence by stopping short of the wall at each end.
    const from=.48,to=s.width*.47,top=12.98+r()*.29;
    for(let i=0;i<=3;i++)block(side*(from+(to-from)*i/3),12.735,.07,.052,top-12.72,.048,zinc,'metal');
    block(side*(from+to)/2,top,.07,to-from+.05,.042,.049,zinc,'metal');
    front(side*from,side*to,.07,top-.139,top-.113,zinc,'metal');
  }
}

// Low metal covers and taller shade frames share an inclined top. Only
// use the measured part of each roof, leaving a perimeter for drainage.
function cover(k,b,r){
  const {block,sheet}=k,{kind,u,v,width:w,depth:d}=b;
  const left=u-w/2,right=u+w/2,back=v-d/2,end=v+d/2;
  const dark=kind==='dark',base=dark?13.64:12.86+r()*.44;
  const lift=r()*.16+.12,h=z=>base+lift*(end-z)/d;
  const paint=dark?'#424746':kind==='blue'?'#6493ae':r()<.38?'#dae2e2':'#fffef6';
  const bars=dark?iron:zinc;
  const count=Math.max(1,Math.ceil((w-.29)/3.1));
  for(const z of [back+.116,end-.116]){
    block(u,h(z)-.124,z,w-.17,.084,.083,bars,'metal');
    for(let j=0;j<=count;j++){
      const x=left+.142+(w-.284)*j/count;
      block(x,12,z,.149,.121,.149,'#aaa69e');
      block(x,12.121,z,.062,h(z)-12.244,.067,bars,'metal');
    }
  }
  const p=(x,z,t=0)=>[x,h(z)+t,z];
  // The sloping battens bridge the forty millimetres between the
  // level crossbeams and the underside of the sheet.
  for(let j=0;j<=count;j++){
    const x=left+.142+(w-.284)*j/count;
    for(const u of [x-.027,x+.027])sheet('metal',
      [p(u,back),p(u,end),p(u,end,-.041),p(u,back,-.041)],bars);
    sheet('metal',[p(x-.027,back,-.041),p(x+.027,back,-.041),
      p(x+.027,end,-.041),p(x-.027,end,-.041)],bars);
  }
  const corners=[[left,back],[left,end],[right,end],[right,back]];
  const tex=corners.map(([x,z])=>[(x-left)*Math.round(w/.29)/w/8,(z-back)/d]);
  sheet('hujingSheet',corners.map(([x,z])=>p(x,z)),paint,tex);
  for(let i=0;i<4;i++){
    const [x,z]=corners[i],[X,Z]=corners[(i+1)%4];
    sheet('metal',[p(x,z),p(X,Z),p(X,Z,-.063),p(x,z,-.063)],bars);
  }
  if(dark){
    // Shade cloth stretches between transverse battens.
    for(let j=1;j<count;j++){
      const x=left+w*j/count;
      sheet('metal',[p(x-.03,back,.011),p(x-.03,end,.011),
        p(x+.03,end,.011),p(x+.03,back,.011)],'#90918b');
    }
  }
}

export function hujingTerrace(env,k,s){
  materials(env);
  const r=env.rng(s.seed+2111);
  slab(k,s,r);
  fittings(k,s,r);
  for(const hand of [-1,1]){
    const b=hujingCover(s,hand);
    if(['blue','dark','pale'].includes(b.kind))cover(k,b,r);
  }
}
