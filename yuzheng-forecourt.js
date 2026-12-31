import {gardenReceiver,bakeGardenLight} from './garden-lighting.js';
import {careLamps} from './yuzheng-residence.js';
import {reflectingPool,nozzles,spacing} from './yuzheng-water.js';
// Care-home forecourt, looking southwest from the entrance lane. The
// photograph shows slim palms, a dark rectangular basin, a low cap of
// clipped shrubs and red standpipes. Spacing and heights are estimates.
const tau=2*Math.PI,up=[0,1,0];
const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const times=(c,m)=>c.map(t=>t*m);
const normal=(x,y,z)=>times([x,y,z],1/Math.hypot(x,y,z));
const sum=(p,q)=>p.map((x,i)=>x+q[i]);
const radial=(angle,r,y)=>[r*Math.cos(angle),y,r*Math.sin(angle)];
const soil=[.069,.048,.032],pale=[.53,.507,.471],charcoal=[.018,.021,.026];
const shadeStone=[.317,.311,.291];
const chrome=[.64,.71,.72],black=[.035,.038,.039];

export function makeYuzhengForecourt({buf,mats,rng,walls,night},{B,base}){
  const [[west,north],[,south],[east]]=B,y=base-.02;
  const batch=m=>buf(m,east,north);
  const r=rng(167039);
  const P=(x,h,z)=>[x,y+h,z];

  // Keep the paved surfaces flush with the path to the north road.
  const top=(m,x,z,X,Z,h,c)=>{
    const p=[P(x,h,z),P(x,h,Z),P(X,h,Z),P(X,h,z)];
    batch(m).quad(...p,up,p.map(([u,,v])=>[u*.658,v*.658]),c);
  };
  const sides=(m,x,z,X,Z,h,H,c)=>{
    const rim=[[x,z],[x,Z],[X,Z],[X,z]];
    for(const [i,[u,v]] of rim.entries()){
      const [a,b]=rim[(i+1)%4],dx=a-u,dz=b-v;
      batch(m).quad(P(u,h,v),P(a,h,b),P(a,H,b),P(u,H,v),normal(-dz,0,dx),
        uv(Math.hypot(dx,dz)*.6,(H-h)*.6),c,undefined,[.59,.63,1,1]);
    }
  };
  const block=(m,x,z,X,Z,h,H,c,solid=false)=>{
    sides(m,x,z,X,Z,h,H,c);
    top(m,x,z,X,Z,H,c);
    if(solid)walls.push([x,z,x,Z],[x,Z,X,Z],[X,Z,X,z],[X,z,x,z]);
  };
  // Lathed sections with a per-ring offset, used for palms, the sprinkler
  // heads and the rounded garden bed. Small fronds have actual leaflets.
  const ring=(m,n,rows,colour)=>{
    const store=batch(m);
    let prev;
    for(let j=0;j<rows.length;j++){
      const [p,R,T]=rows[j],c=colour[j]||colour[0],k=store.nv;
      if(!R){
        const tip=store.v(...p,0,1,0,.5,1,...c);
        for(let i=0;i<n;i++)store.tri(prev+i,tip,prev+(i+1)%n);
        break;
      }
      for(let i=0;i<n;i++){
        const a=i*tau/n,dx=Math.cos(a),dz=Math.sin(a),N=normal(dx,T,dz);
        store.v(...sum(p,[R*dx,0,R*dz]),...N,i/n,j/rows.length,...c);
      }
      if(j)for(let i=0;i<n;i++){
        const t=(i+1)%n;
        store.tri(prev+i,k+i,k+t,k+t,prev+t,prev+i);
      }
      prev=k;
    }
  };
  const terracotta=[.89,.477,.381],limestone=[.917,.831,.72];
  const extent=-1352;
  sides('plain',west,-60,extent,north-.014,10-y,0,shadeStone);
  sides('plain',east+.013,north,extent,south,10-y,0,shadeStone);
  // Subdivide the strip directly below the sconces. Each of the
  // eight pools of light follows a fixture on the entrance façade.
  const strip=(x,X,z,Z,col)=>{
    const n=Math.ceil((X-x)/1.5),k=Math.ceil((Z-z)/1.5);
    const a=i=>x+(X-x)*i/n,b=j=>z+(Z-z)*j/k;
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      top(mats?.yzLanding?'yzLanding':'pave',a(i),b(j),a(i+1),b(j+1),0,col);
    }
  };
  if(mats?.pave&&night){
    const m=mats.yzLanding=mats.pave.clone();
    m.onBeforeCompile=mats.pave.onBeforeCompile;
    m.customProgramCacheKey=mats.pave.customProgramCacheKey;
    gardenReceiver(m,night,1.82);
  }
  top('pave',west,-60,east,north,0,terracotta);
  strip(east,-1361.15,north,south,terracotta);
  strip(-1361.15,-1360.96,north,south,shadeStone);
  // Flush return of the rose paving around the corner of the palm bed.
  const rose=[.799,.403,.357],edge=-1355.838,end=-50.63;
  top('pave',east,-60,edge,north,0,rose);
  top('pave',edge,-60,extent,north,0,limestone);
  strip(-1360.96,edge,north,end,rose);
  top('pave',edge,north,extent,end,0,limestone);
  strip(-1360.96,edge,end,south,limestone);
  top('pave',edge,end,extent,south,0,limestone);
  if(mats?.yzLanding)
    bakeGardenLight(batch('yzLanding'),careLamps.map(u=>[east+.67,base+2.58,south-u]));

  function palm(x,z,h,leanX,leanZ,seed){
    const rand=rng(seed),H=.514;
    const at=t=>P(x+leanX*t*t,H+t*h,z+leanZ*t*(1.2-.2*t));
    const rows=[],paint=[];
    for(let j=0;j<=18;j++){
      const t=j/18,R=j===0?.182:.099+.031*Math.cos(t*4.49);
      const c=times(j<15?[.227,.214,.18]:[.22,.252,.109],.74+rand()*.51);
      rows.push([at(t),R,.055]);paint.push(c);
      if(j>0&&j<14){
        rows.push([at(t+.007),R+.008,.25]);paint.push(times(c,.65));
      }
    }
    ring('white',7,rows,paint);
    const p=at(1),b=batch('white');
    const green=[[.166,.226,.061],[.106,.19,.05],[.229,.328,.091],[.145,.235,.054]];
    for(let j=0;j<15;j++){
      const t=j/15,a=j*2.399+seed*.43+(rand()-.5)*.38;
      const reach=(1.817-t*.639)*(.87+.26*rand());
      const rise=.442+t*1.19+.18*rand(),fall=(1.814-t*1.21)*(.86+.29*rand());
      const spine=u=>sum(p,radial(a,reach*u*(1.17-.17*u),u*(rise+fall*(1-1.8*u))));
      const col=times(green[j%4],.8+rand()*.41);
      let last=p;
      for(let k=1;k<19;k++){
        const u=(k<18?k+(rand()-.5)*.61:k)/18,v=spine(u);
        if(k%3===0){
          const offset=radial(a+Math.PI/2,.017-u*.009,0);
          b.quad(sum(last,offset),sum(last,times(offset,-1)),sum(v,times(offset,-.8)),sum(v,times(offset,.8)),
            normal(Math.cos(a)*(u-.5),1,Math.sin(a)*(u-.5)),uv(),times(col,1.36));
          last=v;
        }
        if(k<5)continue;
        for(const s of [-1,1]){
          // The pinnae sweep forward along the rachis and twist as they
          // droop. Add a second bend to those visible above the fountain.
          const angle=a+s*(1.53-.66*u+(rand()-.5)*.38);
          const len=(.116+.405*Math.sin(u*3.1))*(.69+.58*rand());
          const start=s===1?v:spine(u-.022),width=(.017+rand()*.016)*(1.21-.47*u);
          const hang=.52+.44*rand()+.24*u-.39*t,twist=(rand()-.5)*1.13;
          const N=normal(Math.cos(angle)*hang,1,Math.sin(angle)*hang);
          const fold=radial(angle+Math.PI/2,width,width*twist),index=b.nv;
          const put=(p,f)=>b.v(...p,...N,.36,.52,...times(col,f));
          const curve=q=>sum(start,radial(angle,len*q*(1.04-.21*q),len*q*(.24-hang*q)));
          const q=curve(.31);
          put(start,.54);put(sum(q,fold),.94);put(sum(q,times(fold,-1)),.81);
          b.tri(index,index+1,index+2);
          if(x> -1363){
            const v=curve(.666);
            put(sum(v,times(fold,.73)),1.11);put(sum(v,times(fold,-.73)),.87);
            b.tri(index+1,index+2,index+3,index+3,index+2,index+4);
          }
          const tip=b.nv;
          put(curve(1),.68);
          b.tri(tip-1,tip-2,tip);
        }
      }
    }
  }

  function shrub(x,z,h,height,radius,tone){
    const foliage=batch('dquFoliage');
    const radiusY=(a,t)=>height*(.44+.54*Math.cos(t))+.018*Math.sin(a*3.7);
    const G=times(tone,.83+r()*.31);
    const slopes=[2.665,1.992,1.362,.871,.451,.035];
    const vertices=[],segments=radius>.35?10:7;
    for(let j=0;j<slopes.length;j++){
      const t=slopes[j],offset=vertices.length;
      for(let i=0;i<segments;i++){
        const a=tau*i/segments;
        const point=sum(P(x,h,z),radial(a,radius*Math.sin(t)*(.941+.11*r()),radiusY(a,t)));
        const N=normal(Math.cos(a)*Math.sin(t),Math.cos(t),Math.sin(a)*Math.sin(t));
        vertices.push({point,N});
      }
      for(let i=0;j&&i<segments;i++){
        const k=(i+1)%segments,joint=[i,k].map(idx=>offset+idx);
        const [start,end]=joint;
        const surface=[start-segments,end-segments,end,start];
        const core=batch('hedge'),first=core.nv;
        for(const idx of surface){
          const {point,N}=vertices[idx],n=idx%segments;
          // Share the normal and texture across panels on the same latitude.
          const v=Math.floor(idx/segments);
          const value=times(G,.42+.69*Math.sin(.31*v));
          core.v(...point,...N,(n===0&&i===segments-1?1:n/segments)*2,v*.22,...value);
        }
        core.tri(first,first+1,first+2,first+2,first+3,first);
      }
    }
    const scale=Math.min(1,radius/.45);
    for(let i=0;i<(scale<.5?9:26);i++){
      const a=i*2.4+z,t=.22+r()*1.85;
      const l=Math.floor(r()*4)*.25+.004;
      const start=sum(P(x,h-.09*scale,z),radial(a,radius*.833*Math.sin(t),radiusY(a,t)));
      const q=sum(start,radial(a,.151*scale*Math.sin(t),scale*(.122+.098*Math.cos(t))));
      const w=radial(a+1.57,.106*scale,0),opposite=times(w,-1);
      foliage.quad(sum(start,w),sum(start,opposite),sum(q,opposite),sum(q,w),
        normal(Math.cos(a),.56,Math.sin(a)),[[l,.004],[l+.241,.004],[l+.241,.494],[l,.494]],
        [.76,.574,.43],undefined,[.33,.49,1,.87]);
    }
  }

  // A clipped border against the wall below the smaller brass inscription,
  // continuing around the north corner into a slightly taller palm bed.
  const garden=[.66,.594,.51];
  block('plain',-1362.44,-52.1,-1361.33,-44.78,0,.177,pale,true);
  top('plain',-1362.36,-51.99,-1361.41,-44.88,.187,soil);
  for(let i=0;i<4;i++){
    const z=-51.487+i*1.504;
    ring('white',6,[[P(-1361.873,.184,z),.074,0],[P(-1361.873,.571,z),.037,0]],[soil]);
    shrub(-1361.873,z,.381,i%3===2?.672:.761,.44,garden);
  }
  // Multi-stem topiary at the end of the hedge, beside the entrance.
  for(let i=0;i<6;i++){
    const u=Math.cos(2.4*i),v=Math.sin(2.4*i),x=-1361.891,z=-45.591;
    ring('white',5,[[P(x+u*.083,.187,z+v*.083),.051,0],
      [P(x+u*.187,.919,z+v*.187),.035,.013],
      [P(x+u*.539,1.476,z+v*.539),.028,.063]],[soil]);
    shrub(x+u*.49,z+v*.485,1.196+(i%3)*.068,.709,.525,[.548,.651,.571]);
  }
  shrub(-1361.891,-45.591,1.56,.748,.641,[.772,.812,.619]);
  for(let i=0;i<20;i++)
    shrub(-1361.52,-51.796+i*.351,.191,.136,.179,[.74,.822,.619]);
  for(const z of [-47.94,-47.571,-47.202]){
    const pos=h=>P(-1361.087,h,z),red=[.427,.015,.012],bright=[.73,.035,.022];
    ring('white',10,[[pos(0),.126,0],[pos(.117),.105,.12],[pos(.693),.081,.02],
      [pos(.78),.132,-.16],[pos(.903),.119,.08],[pos(.978),0,1]],[red,red,bright,red,bright,red]);
    block('metal',-1361.167,z-.153,-1361.011,z+.161,.59,.729,red);
  }
  block('plain',-1379.64,-58.69,-1364.88,-56.52,-.012,.56,shadeStone,true);
  top('plain',-1379.55,-58.61,-1364.97,-56.6,.577,soil);
  for(let i=0;i<14;i++)shrub(-1378.97+i*1.029,-58,.571,.63+.11*(i%3),.58,[.714,.573,.533]);
  palm(-1372.47,-57.62,4.23,.18,-.51,119);
  palm(-1369.13,-57.72,3.516,-.42,-.14,16);
  palm(-1365.71,-57.43,4.65,.47,-.34,92);
  block('plain',-1361.411,-56.44,-1359.61,-52.124,-.015,.611,shadeStone,true);
  top('plain',-1361.33,-56.36,-1359.698,-52.21,.624,soil);
  for(let i=0;i<5;i++)shrub(-1360.051,-55.97+i*.83,.587,.471,.427,garden);
  palm(-1360.918,-55.471,4.342,.486,-.34,814);
  palm(-1360.837,-54.559,3.831,.022,.022,22);

  // Terrace planting behind the glass balustrade at the sign corner.
  block('plain',-1366,-55.49,-1363.633,-54.49,8.845,9.28,shadeStone);
  for(let i=0;i<3;i++)shrub(-1364.12-.712*i,-55,9.187,.613+.218*i,.491,garden);

  // Dark stone cap with an inset reflective surface.
  const a=-1359.516,b=-1356.974,l=-56.894,t=-51.62;
  block('metal',a,l,b,t,-.014,.203,black,true);
  reflectingPool({buf,mats,rng},a+.128,l+.136,b-.128,t-.136,y+.267,b-.485,l+.545);
  for(const [x,z,X,Z] of [[a,l,a+.128,t],[b-.128,l,b,t],[a+.128,l,b-.128,l+.136],[a+.128,t-.136,b-.128,t]])
    block('metal',x,z,X,Z,.204,.298,charcoal);
  for(let i=0;i<nozzles;i++){
    const pos=h=>P(b-.485,h,l+.545+i*spacing);
    ring('metal',12,[[pos(.258),.038,0],[pos(.284),.029,.2],[pos(.313),.019,.32]],[chrome]);
  }
}
