// Opening-day view by the left side of Exit B. See docs/northern-approaches.md.
// Work perpendicular to the station's short edge. The road and station
// converge slightly, so the outside edge is offset from the local axis.
// Three source bays straddle the 5.5 m service road. Clear their paint
// and their parked cars together where the apron meets the travel lane.
import {metroBFinish,noticeStrip} from './metro-finishes.js';
export function blocksMetroBParking({x,z,k}){
  if(k!==4||x<790||x>830||z< -965||z> -945)return false;
  const u=-(x-796.79)*.35378+(z+973.01)*.93536;
  const v=-(x-796.79)*.93536-(z+973.01)*.35378;
  return u>11.6&&u<13.7&&v> -31.18&&v<1.5;
}

export function metroApproach(W,portal,plants){
  if(portal.ref!=='B'||portal.way!==989257487)return;
  const {box,cyl,V,beam,solid,buf,lin,ground}=W,{point:P,length:L,angle}=portal;
  metroBFinish(W.mats,W.night);
  const trim=W.mats.metroSteel?'metroSteel':'metal';
  const grade=(u,v)=>ground(...P(u,v));
  const y=grade(0,0),steel='#959faa',stone='#d2d1ce',white='#fffdf1';
  const block=(u,h,v,w,H,d,c,m='plain',pitch=0)=>{
    const [x,z]=P(u,v);
    box(m==='metal'?trim:m,x,h,z,w,H,d,c,angle,pitch);
  };
  const post=(u,h,v,r,H,tint,R=r)=>{
    const [x,z]=P(u,v);
    cyl('metal',x,h,z,r,H,tint,10,R);
  };
  const top=(u,v,h)=>{const [x,z]=P(u,v);return [x,h,z]};
  const rail=(u,v,a,U,B,b,w,c)=>beam('metal',V(...top(u,v,a)),V(...top(U,B,b)),w,w,c);

  // Three task lights under the sign, with the small offset stems
  // visible between the shutter housing and the first broad ceiling strip.
  for(const u of [-2.17,0,2.17]){
    post(u,y+3.176,-.465,.021,.428,steel);
    block(u,y+3.1,-.456,.166,.112,.296,'#25313c','metal');
    block(u,y+3.079,-.456,.12,.026,.238,white,W.mats.yardLamp?'yardLamp':'white');
  }
  // One closely ribbed inclined strip beside the three wide granite treads.
  // Its pitch follows the original nosings, which remain exposed on the right.
  const pitch=Math.atan2(.315,1.11),ramp=v=>y+.47-(v-1.69)*.315/1.11;
  block(-2.897,y+.23,2.245,.917,.082,1.155,stone,'metroGranite',pitch);
  for(let j=0;j<26;j++){
    const v=1.699+.043*j;
    block(-2.897,ramp(v),v,.918,.01,.022,'#b7b8b5','metroGranite',pitch);
  }
  for(const i of [0,1,2]){
    const v=2.071+.37*i,h=y+.356-i*.105;
    block(.594,h-.032,v,5.96,.025,.021,'#92938f','metal');
    block(-2.024,h-.081,v,.29,.035,.024,i%2?'#de9127':'#d16129','white');
  }
  // Two cast plates and a slim folded edge behind the yellow indicator.
  // Without an edge the blade vanishes as the rider passes the marker.
  const edgeMesh=buf(trim,...P(-3.953,2.68)),uv=[[0,0],[0,1],[1,1],[1,0]];
  for(const [t,sign] of [[.205,1],[.345,-1]]){
    const projected=t+(.278-t)*(.186+.19152)/(.5768+.19152);
    const a=5.02-projected*4.76,b=5.02-.278*4.76;
    const q=(u,h,f)=>top(-3.953+u,2.68+.118*f,y+h);
    edgeMesh.quad(q(.186,a,1),q(.186,a,-1),q(.5768,b,-1),q(.5768,b,1),
      [.55*Math.cos(angle),.83*sign,-.55*Math.sin(angle)],uv,lin(sign>0?'#f5b33b':'#985a19'));
  }
  // Metal collars, rounded lens guard and a short joint on the CCTV
  // housing. Follow the stem to the new underside of the raised lip.
  const [X,Z]=P(-2.61,1.96);
  for(const [a,r,b,R,c] of [[4.149,.041,4.176,.092,'#212a34'],
    [4.176,.092,4.28,.125,'#202830'],[4.28,.125,4.37,.137,'#333745'],
    [4.366,.176,4.398,.177,'#45444b'],[4.59,.056,4.683,.047,steel],
    [4.739,.068,4.786,.068,steel],[5.744,.077,5.851,.081,steel]])
    cyl(trim,X,y+a,Z,r,b-a,c,12,R);
  // A shallow iron channel on the escalator comb and the narrow yellow
  // teeth visible through the open glass below the sign.
  for(const side of [-1,1]){
    for(let j=0;j<11;j++){
      const x=side*2.17+(j-5)*.112;
      block(x,y+.468,-1.097,.013,.008,1.05,'#45515b','metal');
    }
    block(side*2.17,y+.468,-1.57,1.26,.012,.05,'#bc9438','metal');
    for(const h of [1.22,1.278])block(side*3.577,y+h,-L/2,.587,.018,L,'#aca9a4','metal');
  }
  const paver=buf('metroBlock',...P(-6,0)),up=[0,1,0];
  const edge=v=>-11.64-.027*v;
  function strip(u,U,v,V,h,tone){
    const n=Math.ceil((V-v)/1.48),a=typeof u==='function'?u:()=>u,b=typeof U==='function'?U:()=>U;
    for(let k=0;k<n;k++){
      const l=v+(V-v)*k/n,r=v+(V-v)*(k+1)/n;
      const q=[[a(l),l],[a(r),r],[b(r),r],[b(l),l]];
      paver.quad(...q.map(([x,z])=>top(x,z,grade(x,z)+h)),up,q.map(([x,z])=>[x*.61,z*.61]),lin(tone));
    }
  }
  const start=-L-3.4,finish=31.44;
  strip(edge,-9.42,start,finish,.098,'#b56f66');
  strip(-9.42,-9.06,start,finish,.109,'#dbaa55');
  strip(-9.06,-6.91,start,finish,.098,'#dcd4c1');
  strip(-6.91,-5.67,1.19,finish,.098,'#c9beb1');
  strip(-5.67,6.315,5.273,finish,.098,'#ded6c8');
  strip(4.965,6.315,start,5.26,.092,'#e2d9c7');
  strip(3.637,4.965,-2.83,2.83,.092,'#ddd3c1');
  // Meet the open road at a pale stone edge, leaving both travel lanes free.
  for(let j=0;j<36;j++){
    const v=start+(finish-start)*(j+.5)/36,u=6.291;
    block(u,grade(u,v)-.087,v,.186,.209,(finish-start)/36-.011,stone);
  }
  // Opposite B the road continues along the glazed north wall. Use both
  // bearings so the pavement meets the doors despite the converging kerbs.
  if(W.terminal){
    const local=([x,z])=>{
      const a=x-portal.front[0],b=z-portal.front[1];
      return [a*Math.cos(angle)-b*Math.sin(angle),a*Math.sin(angle)+b*Math.cos(angle)];
    };
    const [U,V]=local(W.terminal.p[4]),[u,v]=local(W.terminal.p[5]);
    const length=Math.hypot(U-u,V-v);
    const right=t=>12.015-.0044*t,wall=t=>u+(U-u)*(t-v)/(V-v);
    strip(right,15.81,-31.18,v,.109,'#a9a39c');
    strip(15.81,16.02,-31.18,v,.115,'#736c66');
    strip(16.02,wall,-31.18,v,.104,'#d2d4d3');
    strip(right,15.81,v,29.1,.109,'#a9a39c');
    const span=(length/2-10)/6;
    for(let j=0;j<5;j++){
      const a=v+(V-v)*(j+.4)*span/length,b=wall(a)-.858,g=grade(b,a);
      block(b,g+.089,a,1.26,.043,2.72,'#484e50','metal');
      for(const k of [-1,1])block(b-.627*k,g+.14,a,.038,.013,2.726,steel,'metal');
      for(let i=0;i<13;i++)block(b,g+.134,a+(i-6)*.186,1.18,.015,.024,'#657071','metal');
    }
    // Keep paths from the footway to the doors between recessed beds.
    const pitch=(29.1+31.18)/40;
    for(let j=0;j<40;j++){
      const a=-31.18+pitch*(j+.5),b=right(a)+.078;
      block(b,grade(b,a)-.062,a,.143,.21,pitch-.017,stone);
    }
    for(const [l,r] of [[-31.18,-29.46],[-18.81,-7.33],[-1.855,1.51]]){
      const n=Math.ceil((r-l)/1.26);
      for(let i=0;i<n;i++){
        const [x,z]=P(13.685+.29*Math.sin(i*2.15),l+(r-l)*(i+.5)/n);
        plants.push({x,z,k:2,s:.62+.07*Math.sin(i*4),azimuth:i*1.71,c:[.82,1.16,.72]});
      }
      strip(12.66,14.28,l,r,.146,'#594e40');
      for(const u of [12.61,14.33])block(u,grade(u,(l+r)/2)-.215,(l+r)/2,
        .136,.443,r-l,stone);
      for(const z of [l,r])block(13.47,grade(13.47,z)+.073,z,1.85,.139,.12,stone);
    }
  }
  // The printed sheets sit on the right glass wall, clear of the
  // safety stripe below. The three sheets share one small plane per face.
  for(const side of [-1,1]){
    const [x,z]=P(3.58+side*.055,-1.53);
    W.sign?.('',x,y+2.391,z,angle+side*Math.PI/2,1.56,.72,
      {draw:noticeStrip,glow:.12,pixelsPerMetre:W.compact?90:164});
  }
  // Paired fasteners on the lower plates of the freestanding frames.
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const v=-L*i/5;
    for(const h of [1.191,1.269]){
      block(side*4.096,y+h,v+.132,.138,.069,.036,'#a34967','metal');
      for(const u of [-.041,.041])block(side*4.096+u,y+h+.018,v+.155,.023,.023,.017,'#c37787','metal');
    }
  }
  // The bin sits against the granite sill. An opening in the outer barrier
  // gives the tactile strip a clear run out across the wider pavement.
  for(const v of [-3.2,-2.75]){
    const u=-4.181,h=grade(u,v)+.097;
    block(u,h,v,.378,.78,.415,steel,'metal');
    block(u,h+.48,v,.436,.167,.37,'#2e3542','metal');
    block(u,h+.77,v,.429,.096,.443,'#b6b8b2','metal');
  }
  solid(...P(-4.181,-2.962),.432,.907,angle);
  for(const [v,V] of [[start,1.77],[6.23,15.67]]){
    const n=Math.ceil((V-v)/2.65);
    for(let i=0;i<=n;i++){
      const a=v+(V-v)*i/n,u=edge(a)+.165,h=grade(u,a)+.083;
      block(u,h,a,.19,.098,.273,'#53595a','metal');
      block(u,h+.098,a,.069,.97,.074,white,'white');
      if(i===n)break;
      const b=v+(V-v)*(i+1)/n,U=edge(b)+.165,H=grade(U,b)+.083;
      for(const r of [.21,.976])rail(u,a,h+r,U,b,H+r,.047,white);
      for(let j=1;j<10;j++){
        const k=a+(b-a)*j/10,t=edge(k)+.165;
        block(t,grade(t,k)+.276,k,.027,.768,.028,white,'white');
      }
    }
    solid(...P(edge((v+V)/2)+.165,(v+V)/2),.11,V-v,angle-.027);
  }
  for(const v of [-16.24,7.51]){
    const u=edge(v)+.867,h=grade(u,v)+.088;
    post(u,h,v,.171,.291,'#424950');
    post(u,h+.281,v,.091,7.42,'#345d80',.064);
    post(u,h+7.7,v,.069,1.41,steel,.06);
    rail(u,v,h+8.84,u-1.86,v,h+9.26,.072,steel);
    block(u-1.98,h+9.17,v,.686,.143,.32,'#ecece7','white');
    solid(...P(u,v),.355,.355,angle);
  }
  const [x,z]=P(4.51,-2.962);
  plants.push({x,z,k:1,s:.763,azimuth:1.9,c:[.83,.97,.68]});
}
