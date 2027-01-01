// 环湖南路, opposite the end of 623. Only the approach visible in the
// May 2017 panoramas is paved. The canopy hides its far end.
import {clippedHedge} from './street-hedge.js';
import {shoreLamp} from './lake-access.js';
import {bakeGardenLight} from './garden-lighting.js';

// Split the narrow end at the terrain grid line to keep feet on the bricks.
const rows=[[846,500,504.2],[848,500,504.2],[852,500,504.2],[856.4,499.8,504.4],
  [857.6,498.6,505.6],[858.3,492.2,510.1],[859.3,491.3,511.1],
  [863.6,491.3,511.1],[865.1,492.8,509.6]];
export function southFan(x,z,pad=.001){
  if(x<491.3-pad||x>511.1+pad||z<846-pad||z>865.1+pad)return false;
  let i=1;
  while(i<rows.length-1&&z>rows[i][0])i++;
  const [a,l,r]=rows[i-1],[b,L,R]=rows[i],t=Math.max(0,Math.min(1,(z-a)/(b-a)));
  return x>=l+(L-l)*t-pad&&x<=r+(R-r)*t+pad;
}
// Ease the last row of brick down to the lawn.
export const fanLift=z=>z<852?.012+.017*(z-846):.114+.164*Math.max(0,Math.min(1,(z-859.3)/3.85));

export function fanPlants(items){
  for(const t of items){
    if(t.k>2||!southFan(t.x,t.z,.82))continue;
    // Keep the old trees in the beds on each side, including the
    // two tall palms at the outer corners. Reuse the verge shrubs.
    if(t.k===2){
      t.z=857.19;
      if(t.x>498&&t.x<505)t.x=513.5;
    }else if(t.k===1){
      if(t.z<860)t.x=497.2;
      else if(t.x<502){t.x-=1.95;t.z=t.x<491?862.9:851.6}
      else {t.x+=2.19;t.z=t.x>511?862.55:853.98}
    }else if(t.z>857)t.z=855.65;
    else t.x=499.07;
  }
}

// 2 May 2017, two cameras on 环湖南路. A diamond sits above the
// bilingual panel at the parking end of the bed. Its small print is lost.
function washroomMarker({ground,box,solid,sign}){
  const x=518.47,z=861.53,y=ground(x,z),blue='#253c68';
  box('metal',x,y-.12,z,.084,2.71,.084,blue);
  box('metal',x,y+1.55,z,.84,.72,.077,blue);
  solid(x,z,.122,.122);
  sign?.('',x,y+2.105,z+.052,0,.84,1.11,{glow:0,pixelsPerMetre:175,draw(g,w,h){
    g.save();g.scale(w/84,h/111);
    g.fillStyle=blue;
    g.beginPath();g.moveTo(42,0);g.lineTo(63,21);g.lineTo(42,42);g.lineTo(21,21);g.fill();
    g.fillRect(0,39,84,72);
    g.fillStyle='#267b85';
    g.fillRect(2,48,80,48);
    g.save();g.translate(42,21);g.rotate(Math.PI/4);g.fillRect(-12,-12,24,24);g.restore();
    g.fillStyle='#e7efe7';g.textAlign='left';g.textBaseline='middle';
    g.font='bold 13px sans-serif';g.fillText('洗手间',7,61);
    g.font='8px sans-serif';g.fillText('Restrooms',7,74);
    g.fillRect(34,20,16,2);g.fillRect(39,25,6,2);
    for(const u of [59,70]){
      g.beginPath();g.arc(u,57,2.6,0,Math.PI*2);g.fill();
      g.fillRect(u-3,61,6,9);g.fillRect(u-3,70,2.3,7);g.fillRect(u+.7,70,2.3,7);
      if(u===70){g.beginPath();g.moveTo(u,60);g.lineTo(u-5,72);g.lineTo(u+5,72);g.fill()}
    }
    g.fillStyle=blue;g.beginPath();g.arc(42,95,11,0,Math.PI*2);g.fill();
    g.strokeStyle='#e7efe7';g.lineWidth=2;
    g.beginPath();g.moveTo(42,102);g.lineTo(42,89);g.moveTo(36,95);g.lineTo(42,89);g.lineTo(48,95);g.stroke();
    g.restore();
  }});
}

export function lakeForecourt(site){
  washroomMarker(site);
  const {ground,buf,lin,mats,box,solid,items}=site;
  const lights=[],lamp=shoreLamp(site,lights);
  lamp(493,857.1);
  lamp(505.3,853.9);
  lamp(510.37,857.1);
  const live=mats.lakePave&&mats.lakeDownlight;
  const mesh=buf(live?'lakePave':'pave',501,858),start=mesh.nv;
  const brick=lin('#d8b7ab'),edge=lin('#b9978d'),side=lin('#aa9486');
  const point=(x,z)=>[x,ground(x,z)+fanLift(z)+.01,z];
  const low=([x,y,z])=>[x,y-fanLift(z)-.07,z];
  // Face the kerb outwards, including the angled returns. The street
  // edge shares every station with the sloping brick surface above it.
  function kerb(a,b){
    const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
    mesh.quad(a,b,low(b),low(a),[dz/length,0,-dx/length],
      [[0,0],[length,0],[length,.3],[0,.3]],side);
  }
  // Share the six central panels and their baked light samples.
  // Separate the two edge strips to retain the darker border.
  let prev,L,R;
  for(const [z,l,r] of rows){
    const A=point(l,z),B=point(r,z),row=mesh.nv;
    const vertex=([x,y,z],tint)=>mesh.v(x,y,z,0,1,0,(x+z)*.53,(z-x)*.53,...tint);
    const strip=Array.from({length:7},(_,j)=>point(l+.16+(r-l-.32)*j/6,z));
    vertex(A,edge);
    vertex(strip[0],edge);
    for(const p of strip)vertex(p,brick);
    vertex(strip[6],edge);
    vertex(B,edge);
    if(prev!=null){
      for(let j=0;j<10;j++){
        if(j===1||j===8)continue;
        const a=prev+j,b=row+j;
        mesh.tri(a,b,b+1,a,b+1,a+1);
      }
      kerb(A,L);
      kerb(R,B);
      if(z===rows.at(-1)[0]){
        const front=[A,...strip,B];
        for(let j=front.length-1;j>0;j--)kerb(front[j],front[j-1]);
      }
    }
    prev=row;L=A;R=B;
  }
  if(live)bakeGardenLight(mesh,lights,start);

  // Low hedge along the turn, tall ironwork above the cream wall.
  clippedHedge(site,x=>857.39-.9*Math.exp(-(x-504.81)),504.81,511.09,
    .83,.53,[1.28,1.29,.77],-.09,true);
  clippedHedge(site,()=>504.82,846.68,856.56,.79,.56,[.82,.94,.59]);
  solid(504.82,851.63,.77,9.85);
  solid(507.95,857.36,5.96,.72);
  const iron='#353934',bars=buf('metal',494,850),dark=lin(iron);
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  for(let j=0;j<3;j++){
    const x=490.5+j*3.48,z=850.18,y=ground(x,z);
    box('plain',x,y-.36,z,3.48,1.63,.29,'#e6c993');
    box('plain',x,y+1.27,z,3.48,.13,.39,'#a57d55');
    // The uprights end inside the coping and upper rail.
    // The last bar on either side was centred on the pier edge.
    // Only the west end has no pier.
    for(let n=j?1:0;n<10;n++){
      const X=x+(n-5)*.306;
      for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
        const pt=(s,h)=>[X+.022*(u-s*v),y+h,z+.022*(v+s*u)];
        bars.quad(pt(-1,1.395),pt(-1,2.84),pt(1,2.84),pt(1,1.395),[u,0,v],uv,dark);
      }
    }
    for(const h of [1.54,2.81])box('metal',x,y+h,z,3.48,.056,.06,iron);
    const u=x+1.74;
    box('plain',u,y-.48,z,.42,3.56,.46,'#d3af7d');
    box('plain',u,y+3.08,z,.57,.12,.55,'#bc9f7e');
    box('plain',u,y+2.18,z,.451,.22,.484,'#ecdfc7');
  }
  solid(494,850.18,10.92,.5);
  // The blue plate is backed by the last pier in the west view.
  // Only the P is legible. Keep the inset clear below it.
  const X=499.53,Z=852.02,Y=ground(X,Z);
  box('metal',X,Y-.06,Z,.065,2.68,.065,iron);
  box('metal',X,Y+1.81,Z,.55,.66,.054,'#1f3567');
  solid(X,Z,.11,.11);
  const white=lin('#efece0'),pt=(u,h)=>[X+u,Y+h,Z+.041];
  for(const [l,r,b,t] of [[-.234,.234,1.85,1.87],[-.234,.234,2.41,2.43],
    [-.234,-.214,1.87,2.41],[.214,.234,1.87,2.41],[-.124,-.054,1.98,2.36],
    [-.054,.121,2.305,2.36],[-.054,.121,2.139,2.194],[.062,.121,2.194,2.305]])
    bars.quad(pt(l,b),pt(r,b),pt(r,t),pt(l,t),[0,0,1],uv,white);
  // Dark tapered street fixture with a grey domed cap at the east turn.
  const x=510.68,z=860.29,y=point(x,z)[1];
  // Both views show a projecting dark lip beneath the rounded grey cap.
  // Reuse the dome rings, splitting only for hard edges or a colour change.
  const shell=buf('metal',x,z),body=lin('#232a32'),cap=lin('#858e96');
  function ring(r,h,ny,tint,from){
    const start=shell.nv,n=Math.sqrt(1-ny*ny);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
      shell.v(x+r*c,y+h,z+r*s,c*n,ny,s*n,0,0,...tint);
      if(from!==undefined){
        const j=(i+1)%8;
        shell.tri(from+i,start+i,start+j,from+i,start+j,from+j);
      }
    }
    return start;
  }
  ring(.181,.535,.08,body,ring(.224,-.05,.08,body));
  ring(.251,.535,-1,body,ring(.181,.535,-1,body));
  ring(.251,.57,0,body,ring(.251,.535,0,body));
  const dome=ring(.251,.57,.3,cap);
  const crown=ring(.103,.735,.92,cap,ring(.19,.676,.65,cap,dome));
  const tip=shell.v(x,y+.756,z,0,1,0,0,0,...cap);
  for(let i=0;i<8;i++)shell.tri(crown+i,tip,crown+(i+1)%8);
  solid(x,z,.44,.44);
  // The row of two-wheelers stops short of the pedestrian opening.
  for(const [x,s] of [[495.6,.17],[496.8,.12],[497.97,.32]])
    items?.push({x,z:859.52,k:5,s,c:[.12,.14,.16]});
}
