// South of 绿怡南路. The two southern gates were open in 2017.
// Leave the other two sets of leaves folded back for the ride as well.
// See docs/cuihu-gates.md for reference locations and placement estimates.
import {CylinderGeometry} from './lib/three.module.min.js';
import {collegeRoad} from './college-road.js';
import {clippedHedge} from './street-hedge.js';
import {vergeSprays} from './xueyuan-planting.js';
import {noEntry} from './garden-traffic.js';
import {discs} from './college-gates.js';

const junctions=[[676,134],[680,175.8],[679,217.5],[675,259.3]];
export const cuihuFit=roads=>collegeRoad(roads[192])&&junctions.every(([i,z],j)=>{
  const r=roads[i];
  return r?.w===5.5&&!r.one&&r.p[1]?.[1]===z&&r.p[1].join()===roads[192].p[j+6]?.join();
});
const iron='#252826',stone='#ceb8a5',base='#817461',pole='#438674',gold='#e2ae39';
const dark=[.026,.028,.033],white=[.93,.91,.88],grey=[.549,.574,.58],red=[.403,.021,.033];
const east=[[111.56,1,dark],[117.77,0,grey],[144.22,0,grey],[150.42,0,white],[156.62,1,white],
  [184.52,4,red],[191.02,0,grey],[197.19,1,dark],[228.61,0,white],[234.8,0,dark],[241.03,4,red],
  [269.6,0,white],[275.85,0,grey]];
const west=[[145.62,0,white],[151.82,1,white],[158.02,0,red],[187.53,0,dark],
  [230.87,0,dark],[268.33,1,dark]];

// Both cars and buses use the same tangents, including over the four
// junctions. Leave a 3.38 m gap between opposing lane centres.
export function cuihuTraffic(z,usual){
  if(z<=91||z>=301)return usual;
  const t=Math.min(1,(z-91)/11,(301-z)/13);
  return usual+(1.69-usual)*t*t*(3-2*t);
}
export function cuihuVerge(t){
  if(t.z<100||t.z>282||t.x<230||t.x>246)return false;
  return t.k===2||t.k===1&&t.x===231.2&&t.z===221.2;
}

function pier(W,x,z,lamp){
  const y=W.ground(x,z);
  for(const [h,w,H,c] of [[-.11,.737,.572,base],[.462,.614,1.951,stone],
    [2.413,.711,.098,base],[2.511,.791,.117,stone],[2.628,.846,.042,base]])
    W.box('plain',x,y+h,z,w,H,w,c);
  // Small black lantern and its wall bracket.
  W.box('metal',x-.34,y+1.746,z,.094,.235,.079,iron);
  for(const [g,h,c] of lamp)W.put('metal',g,W.at(x-.444,y+h,z),c,true);
  W.solid(x,z,.75,.75);
}

function ironwork(W,x,z,X,Z,leaf){
  const n=Math.hypot(X-x,Z-z),a=W.ground(x,z),b=W.ground(X,Z),lo=leaf?.282:.49;
  const w=(x+X)/2,v=(z+Z)/2,r=-Math.atan2(Z-z,X-x);
  const bar=(y,h,d,c=iron,m='metal')=>W.box(m,w,(a+b)/2+y,v,n,h,d,c,r,0,Math.atan2(b-a,n));
  W.buf('rail',w,v).quad([x,a+lo,z],[X,b+lo,Z],[X,b+2.05,Z],[x,a+2.05,z],
    [(z-Z)/n,0,(X-x)/n],[[0,0],[n,0],[n,1],[0,1]],W.lin(iron));
  if(!leaf)bar(-.09,.60,.186,'#d7d4c9','plain');
  for(const h of [lo,.714,1.926,2.05])bar(h,.041,.052);
  for(const t of [.5,1])W.box('metal',x+(X-x)*t,a+(b-a)*t+lo,z+(Z-z)*t,.054,2.078-lo,.054,iron);
  if(leaf)W.cyl('metal',X-.08,b+.142,Z,.083,.141,iron,8);
  W.solid(w,v,n,.17,r);
}

// The portable weights on 21 have bare faces. On 22 and 23 a
// fading yellow band wraps the weight. Keep the band ends uncapped
// inside the post and close only the exposed top.
function bollard(W,x,z,i){
  const y=W.ground(x,z)+.13,paint=i===1?'#787367':'#45413a';
  W.box('metal',x,y-.018,z,.327,.127,.327,paint);
  if(i!==1)W.box('metal',x,y-.016,z,.329,.127,.104,'#b89341');
  const h=i===3?.193:.164;
  for(let j=0;j<(i===3?3:4);j++){
    const rod=new CylinderGeometry(.045,.045,h,8,1,true);
    W.put('metal',rod,W.at(x,y+.109+(j+.5)*h,z),j%2?iron:gold,true);
  }
  W.cyl('metal',x,y+.109+(i===3?3:4)*h,z,.049,.028,i===3?'#a49465':iron,8);
  W.solid(x,z,.33,.33);
}

function gates(W,z,i,lamp){
  // The masonry stands just beyond the paths connecting the entrances
  // at the west ends of the apartment blocks.
  const x=248.56;
  for(const s of [-1,1]){
    const u=z+s*3.238;
    pier(W,x,u,lamp);
    ironwork(W,x,u,x+2.905,u-s*.124,true);
    ironwork(W,x,u,x,z+s*7.98,false);
    if(i)bollard(W,245.76,z+s*2.727,i);
    if(i===2)post(W,246.035,z+s*4.185,-1,false);
    if(i===3&&s<0)post(W,246.039,z-4.134,-1,true);
    post(W,230.819,z+s*3.722,1,i%2===0);
  }
}

function post(W,x,z,side,enter){
  if(enter){discs(W,x,z,side);return}
  W.cyl('metal',x,W.ground(x,z)-.1,z,.043,2.505,pole,8);
  noEntry(W,x+side*.055,W.ground(x,z)+2.129,z,side*Math.PI/2);
  W.solid(x,z,.118,.118);
}

// Dark and blue wheeled bins at the villa and apartment entries. The
// source resolves a pale circular disposal mark on the road-facing side.
export function kerbBin(W,x,z,blue){
  const h=W.ground(x,z)+.096,c=blue?'#205ca9':'#393f48',side=x<240?1:-1;
  const lip=blue?'#467ec6':'#545965',base=blue?'#103d7e':'#262b33';
  const panel=(u,y,v,w,H,d,col)=>W.box('plain',x+side*u,h+y,z+v,w,H,d,col);
  panel(0,.02,0,.457,.792,.478,c);
  panel(0,.79,0,.49,.045,.509,base);
  panel(0,.835,0,.53,.042,.54,lip);
  panel(0,.877,0,.49,.032,.506,c);
  panel(.214,.85,0,.115,.043,.22,lip);
  panel(-.264,.802,0,.043,.035,.508,iron);
  for(const s of [-1,1]){
    panel(-.251,.783,.181*s,.069,.082,.073,base);
    panel(-.018,.903,.168*s,.41,.02,.024,lip);
    panel(.169,-.072,.184*s,.062,.099,.053,base);
    W.put('metal',new CylinderGeometry(.09,.09,.057,10),W.at(x-.153*side,h-.003,z+.232*s,0,Math.PI/2),iron);
  }
  const B=W.buf('white',x,z),n=[side,0,0],uv=[[0,0],[1,0],[1,1],[0,1]];
  const P=(u,v)=>[x+side*.232,h+.518+v,z-side*u];
  const rim=(i,r)=>P(r*Math.cos(i*Math.PI/10),r*Math.sin(i*Math.PI/10));
  for(let i=0;i<20;i++)B.quad(rim(i,.092),rim(i+1,.092),rim(i+1,.099),rim(i,.099),n,uv,white);
  const stroke=(a,b,w,d)=>B.quad(P(a,b),P(a+w,b),P(a+w,b+d),P(a,b+d),n,uv,white);
  stroke(-.047,.045,.025,.023);stroke(-.05,-.018,.031,.055);
  stroke(-.05,-.053,.01,.036);stroke(-.03,-.053,.01,.036);
  stroke(-.021,.019,.044,.012);stroke(.02,.003,.011,.012);
  B.quad(P(.017,-.05),P(.049,-.05),P(.056,-.009),P(.009,-.009),n,uv,white);
  W.solid(x,z,.574,.58);
}

function verges(W,items){
  const runs=[[99.86,128.6],[139.29,170.62],[181.3,212.15],[223.65,254.23],[264.76,281.53]];
  for(const [i,[a,b]] of runs.entries()){
    for(const s of [-1,1]){
      const x=s<0?230.774:i===4?245.646:246.018;
      const width=s<0?.73:i===4?.35:.475;
      clippedHedge(W,()=>x,a,b,width,.596,[.628,.897,.446]);
      vergeSprays(W,x,a,b,width,.596,-s);
      W.solid(x,(a+b)/2,width,b-a);
      for(let z=a+2;z<b-1;z+=6.135)
        items.push({x:x+(s<0?-1.161:.016),z,k:1,s:.89+.096*Math.cos(z),azimuth:z*.23});
    }
    // The white villa end walls are screened by closely pruned trees.
    if(i<4){
      const x=i===0?224.22:i===1?228.31:i===2?225.23:228.47;
      W.box('plain',x,W.ground(x,(a+b)/2)-.61,(a+b)/2,.197,2.51,b-a,'#deddd5');
      clippedHedge(W,()=>x+.452,a,b,.692,2.216,[.654,.853,.41],1.27);
      W.solid(x+.298,(a+b)/2,.977,b-a);
    }
  }
  for(const z of [171.1,255.29]){
    const x=230.053,y=W.ground(x,z);
    W.cyl('metal',x,y-.053,z,.111,.896,'#c22c22',8);
    W.cyl('metal',x,y+.843,z,.161,.13,'#ce3829',8,.056);
    W.box('metal',x,y+.614,z,.421,.159,.154,'#bb2425');
    W.solid(x,z,.357,.241);
  }
  // The northwest corner of the 22nd street approach carries a small
  // white camera projecting from a separate pole.
  const x=231.196,z=212.985,y=W.ground(x,z);
  W.cyl('metal',x,y-.12,z,.072,4.656,'#dfddcf',9,.05);
  W.box('metal',x+.573,y+4.465,z,1.181,.069,.074,'#e6e3da');
  W.box('metal',x+1.103,y+4.543,z,.147,.146,.469,'#dcdbcd',0,.21);
  W.box('metal',x+1.103,y+4.495,z+.217,.116,.125,.052,iron,0,.21);
  W.solid(x,z,.15,.15);
  for(const [u,v,n] of [[230.89,129.05,2],[230.83,180.2,1],[230.82,221.95,3],[230.76,263.67,2],
    [246.068,171.305,1],[247.61,212.955,2]])
    for(let i=0;i<n;i++)kerbBin(W,u,v+(v===129.05?.682:.665)*i,i>0||v===213.59);
}

// Box van beside 22. Follow each of the four actual wheel contact
// points on the sloping concrete. The cargo panel faces the driver.
function delivery(W){
  const x=243.08,z=204.98,y=W.ground(x,z)+.15;
  const panel=(u,h,v,w,H,d,c,m='plain')=>W.box(m,x+u,y+h,z+v,w,H,d,c);
  const navy='#21232a',steel='#84898b',glass='#46525a';
  panel(0,.411,0,1.734,.318,5.919,iron);
  panel(0,.72,.89,2.025,2.184,4.243,navy);
  for(const s of [-1,1]){
    panel(s*1.024,.592,.884,.054,.074,4.2,steel,'metal');
    for(let j=0;j<10;j++)panel(s*1.056,.613,j*.421-1.01,.017,.047,.374,j%2?'#d7d1bb':'#ba3730');
    for(const a of [-1.865,1.977]){
      const u=x+s*.867,v=z+a,h=W.ground(u,v)+.15+.371;
      for(const [r,d,c,n] of [[.371,.243,'#252428',.001],[.196,.065,steel,.112],[.118,.041,iron,.157]])
        W.put('metal',new CylinderGeometry(r,r,d,14),W.at(u+s*n,h,v,0,0,Math.PI/2),c);
    }
  }
  panel(0,.799,-2.13,1.981,1.493,1.711,navy);
  panel(0,2.292,-1.839,1.932,.248,1.164,navy);
  panel(0,1.416,-2.999,1.864,.776,.069,glass,'metal');
  panel(0,.632,-3.058,2,.155,.108,iron);
  panel(0,.895,-3.005,1.079,.238,.089,'#28292c');
  for(const k of [-1,1]){
    panel(k*.996,1.469,-2.456,.037,.652,.859,glass,'metal');
    panel(k*.994,1.176,-1.796,.044,.042,.176,steel);
    panel(k*.784,.829,-3.027,.303,.196,.038,'#dadac9');
    panel(k*.805,.784,3.033,.332,.139,.039,'#932a21');
    panel(k*.437,.892,3.016,.043,1.85,.041,steel,'metal');
  }
  // Recreate the two orange trapezoids, without the small contact copy.
  const B=W.buf('plain',x,z);
  const stripe=(v,V,h,H,c)=>{
    const p=(b,a)=>[x-1.019,y+a,z+b];
    B.quad(p(v,h),p(V,h),p(V+.975,H),p(v+.975,H),[-1,0,0],
      [[0,0],[1,0],[1,1],[0,1]],W.lin(c));
  };
  stripe(.298,1.353,.727,1.751,'#a64b23');
  stripe(1.004,2.016,1.813,2.89,'#d26a28');
  W.sign('天地华宇',x-1.022,y+1.942,z-.316,-Math.PI/2,1.204,.364,{fg:'#e1dfdb',glow:.045});
  W.solid(x,z,2.049,6.132);
}

export function cuihuGates(W){
  if(!W.D?.equ||!cuihuFit(W.roads))return [];
  const items=[];
  // Views on 21 and 23 show a dark foot, pale pane and pointed cap.
  // Share four moulds across all eight piers. The foot and roof close the glass.
  const lamp=[[.105,.055,.064,1.782],[.119,.105,.132,1.88],
    [0,.146,.096,1.994],[0,.026,.079,2.063]].map(([top,r,h,y],i)=>
    [new CylinderGeometry(top,r,h,4,1,i===1,Math.PI/4),y,i===1?'#827962':iron]);
  for(const [i,[,z]] of junctions.entries())gates(W,z,i,lamp);
  verges(W,items);delivery(W);
  for(const side of [-1,1])for(const [z,parkModel,c] of side<0?west:east){
    const x=238.9-(z-89.1)*.00238+side*4.424;
    items.push({x,z,k:4,parkModel,c,s:(side>0?Math.PI:0)-.00238});
  }
  for(const [x,z,s] of [[229.786,138.47,1.071],[250.645,180.298,-.176],[229.824,253.396,.031],
    [250.697,254.237,-.026]])
    items.push({x,z,k:5,s,c:x<232?[.17,.16,.332]:dark});
  return items;
}
