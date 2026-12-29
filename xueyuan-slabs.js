// Concrete on 学院路. Stations start at 鸿福路 and positive offsets run
// towards the villas. The street views and estimates are in docs/xueyuan-road.md.
import {paintRect} from './road-markings.js';
import {roadSample} from './road-brush.js';
import {schoolStreet} from './college-road.js';

const up=[0,1,0],tau=2*Math.PI;
const repair=[.64,.653,.624],asphalt=[.219,.215,.21],score=[.078,.071,.064];
export const squareCover=[854.58,-3.273];

// Between the palm rows a narrow pale strip follows the east wheel
// track. Break for the rubber tables and the stops at each end.
const east=[[699.16,753.32],[755.67,837.29],[839.72,912.29],[914.72,928.31]];
const middle=[[80,183.39],[185.71,190],[200,276],[295.1,343.6],
  [344.91,405],[416,432.31],[434.69,457.95],[471.98,480.35],[482.72,657.27],
  [697.88,753.31],[755.76,837.18],[839.76,886.44]];

export function xueyuanSlabs({buf},r,surface,posts){
  if(!schoolStreet(r))return;
  const point=roadSample(surface);
  // Broad ageing and warmer slabs south of the garage. Keep the road's
  // texture coordinates and its packed curb fade intact.
  const {batch:deck,first,stations,cols}=surface;
  for(let i=0;i<stations.length;i++){
    const d=stations[i],age=.032*Math.sin(d*.81)+.036*Math.cos(d*.475);
    const mix=Math.min(1,Math.max(0,(d-73)/11));
    for(let j=0;j<cols.length;j++){
      const k=4*(first+i*cols.length+j);
      deck.C[k]*=1.046+mix*(.118+age);
      deck.C[k+1]*=1.012+mix*(.071+age);
      deck.C[k+2]*=.957+mix*(.012+age);
    }
  }
  // Retain the grain of the road batch. Leave the profile byte at its
  // default so a small repair doesn't acquire a second grid of saw cuts.
  const batch=(d,m='lane')=>buf(m,240,d-590.3);
  function patch(a,b,l,h,tint,lift=.005){
    const B=batch(a),start=B.nv;
    paintRect(B,surface,a,b,l,h);
    for(let k=start;k<B.nv;k++){
      B.P[3*k+1]+=lift-.009;
      B.U[2*k]=B.P[3*k]*.21;
      B.U[2*k+1]=B.P[3*k+2]*.21;
      for(let i=0;i<3;i++)B.C[4*k+i]=tint[i]*32768;
    }
  }
  function face(points,tint,shade,B){
    B.quad(...points,up,points.map(([x,,z])=>[x*.21,z*.21]),tint,undefined,shade);
  }
  function slash(a,v,b,w,width,c,h=.013){
    const n=Math.ceil(Math.hypot(b-a,w-v)/.36);
    const half=width/(2*Math.hypot(b-a,w-v));
    const p=(j,s)=>point(a+(b-a)*j/n+s*half*(v-w),v+(w-v)*j/n+s*half*(b-a),h);
    for(let j=0;j<n;j++)face([p(j,-1),p(j,1),p(j+1,1),p(j+1,-1)],c,undefined,batch(a));
  }

  // A narrow white edge, an ochre taper and paired strokes at
  // the mosaic planter. Fit inside the outer arrow and beyond the drain.
  const white=[.821,.811,.74],yellow=[1.15,.715,.184];
  const edge=d=>-4.544-.064*(d-21);
  slash(20.94,edge(20.94),33.06,edge(33.06),.105,white);
  slash(20.99,edge(20.99)-.111,32.47,edge(32.47)-.111,.078,yellow);
  slash(21.01,-5.405,32.63,-5.405,.079,yellow);
  for(let k=0;k<6;k++){
    const a=21.33+k*1.712,u=edge(a)-.162,t=(u-5.399)*.5;
    slash(a,u,a+.466,t,.097,yellow);
    slash(a+.466,t,a,-5.399,.097,yellow);
  }

  // Small areas of replacement paste, then the longer pale band
  // alongside the parked row. These positions are estimates.
  for(const [a,b,v,w,t] of [
    [28.52,29.26,-4.79,-1.793,repair],[29.61,34.44,1.42,3.96,asphalt],
    [147.24,147.81,.309,5.127,repair],[266.68,268.04,1.315,3.414,asphalt],
    [464.34,465.26,1.89,2.592,[.433,.423,.412]],[887.63,888.734,1.86,3.403,asphalt]
  ])patch(a,b,v,w,t);
  for(const [a,b] of east){
    for(let d=a;d<b;d+=5.13){
      const k=.82+.107*Math.cos(d*2.2);
      patch(d,Math.min(d+5.13,b),-3.513,-3.017,repair.map(t=>t*k));
    }
  }

  // The crack down the middle cuts through the worn dashes. Keep
  // it thin, stop for the raised tables, then pick it up on the far slab.
  for(const [a,b] of middle){
    for(let d=a;d<b;d+=6.27){
      const v=.023*Math.sin(.68*d),w=.006+.005*Math.abs(Math.sin(.135*d));
      patch(d,Math.min(b,d+6.27),v-w,v+w,score,.015);
    }
  }
  // Short stepped saw cuts along the replaced bays.
  for(const [a,b,v,w] of [[29.61,34.44,1.42,3.96],[266.68,268.04,1.315,3.414],
    [464.34,465.26,1.89,2.592],[887.63,888.734,1.86,3.403]]){
    for(const d of [a,b])slash(d,v,d,w,.019,score);
    for(const x of [v,w])slash(a,x,b,x,.019,score);
  }
  slash(464.82,1.89,464.82,2.592,.017,score);

  // Yellow square ironwork at 翠湖二十三路. The small repeat, lifting
  // slots and rim relief are inferred from the larger yellow outline.
  const [d,o]=squareCover;
  for(const [size,h,c] of [[.352,.009,score],[.339,.011,yellow],[.315,.013,[.453,.27,.041]],
    [.306,.015,[.964,.648,.169]]])patch(d-size,d+size,o-size,o+size,c,h);
  for(const s of [-1,1])patch(d+s*.264-.012,d+s*.264+.012,o-.042,o+.042,score,.017);
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    const t=d+.069*i,v=o+.074*j;
    slash(t-.019,v-.016,t+.019,v+.016,.012,[.548,.334,.064],.017);
  }

  // Marks and grit caught around the fixed posts. A few weeds survive
  // along the centre cut where the wheels don't normally pass.
  for(const row of posts)for(const [d,type] of row){
    if(d<300)continue;
    const B=batch(d),angle=d*2.39996,cone=type==='C'||type==='B';
    const radius=cone?.163:.096;
    for(let i=0;i<9;i++){
      const a=angle+i*tau/9,b=a+tau/9;
      const p=(t,k)=>point(d+Math.cos(t)*k,Math.sin(t)*k,.018);
      const r=t=>radius*(1.241+.2*Math.sin(t*3.13));
      face([p(a,.028),p(b,.028),p(b,r(b)),p(a,r(a))],
        [.298,.269,.219],[.36,.42,.98,.91],B);
    }
    if(type==='P'||type==='W'){
      // Circular anchor plate and four studs.
      for(let j=0;j<4;j++){
        const a=angle+j*Math.PI/2,s=d+.067*Math.cos(a),v=.067*Math.sin(a);
        patch(s-.011,s+.011,v-.011,v+.011,[.656,.657,.624],.028);
      }
    }
    if(Math.sin(d*.3)<-.5)continue;
    const tint=[[.255,.112,.041],[.4,.293,.087],[.16,.169,.06],[.302,.231,.145]];
    for(let k=0;k<14;k++){
      const t=angle+2.399*k,l=radius+.089+.129*Math.cos(d+7.1*k);
      const u=d+Math.cos(t)*l,v=Math.sin(t)*l*.613;
      const ux=.043*Math.cos(t+k),uz=.043*Math.sin(t+k);
      const p=(a,b,h)=>point(u+ux*a-uz*b,v+uz*a+ux*b,.021+h);
      face([p(-1,0,0),p(.23,.421,.005),p(1,0,.011),p(.1,-.47,.002)],
        tint[k%4],[.66,.7,1,.45],B);
    }
    if(Math.cos(d*.8)<.42)continue;
    for(let k=0;k<11;k++){
      const t=k*2.399,side=Math.cos(d)<0?1:-1;
      const u=d+side*(radius+.065),v=Math.sin(t*4)*.064;
      const C=.097*Math.cos(t),S=.097*Math.sin(t),h=.093+.052*Math.cos(t*4.1);
      const p=(a,k,y)=>point(u+C*a-S*k,v+S*a+C*k,y+.017);
      B.quad(p(0,-.082,0),p(.61,-.079,h),p(1,0,h*.77),p(.16,.124,0),
        [Math.cos(t)*.7,.712,Math.sin(t)*.7],[[0,0],[0,.05],[.1,.05],[.1,0]],
        [.252,.372,.066],undefined,[.39,1,.91,.28]);
    }
  }
}
