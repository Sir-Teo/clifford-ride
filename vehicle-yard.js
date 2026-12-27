// The pair of zigzag roofs north of 活力花园. See docs/vehicle-yard.md.
// Local u follows the roof ridge east, v crosses the open drive south.
import {MeshStandardMaterial,ShapeUtils,Vector2,Vector3} from './lib/three.module.min.js';

const S=-.233,C=Math.sqrt(1-S*S),yaw=Math.atan2(-S,C);
const P=(u,v)=>[63+C*u-S*v,-892+S*u+C*v];
const local=([x,z])=>[C*(x-63)+S*(z+892),C*(z+892)-S*(x-63)];
const teeth=(u,v)=>Array.from({length:25},(_,i)=>[u+4*i,v+(i%2?0:3.8)]);
const snap=p=>p.map(q=>P(...q).map(t=>Math.round(t*10)/10)).reverse();
const roofs=[
  snap([[0,0],[10,0],...teeth(14,1.5),[114,1],[122,1],[122,22],
    [115,22],[113,25],...teeth(12,22).reverse(),[9,25],[0,21]]),
  snap([[2,41],[8,43],...teeth(13,43),[113,43],[120,43],[120,54],[111,54],
    [110,55],[99,54],[96,57],[86,54],[85,57],[13,57]])
];
const hash=p=>p?.reduce((h,n)=>Math.imul(h,31)+n|0,0);
export function vehicleYardModel(d){
  if(d.vehicleYard||!d.buildings||hash(d.estate?.[0])!==1780597349||
    hash(d.roads?.[329]?.[5])!==-360452165||hash(d.roads?.[332]?.[5])!==650185029)return d;
  // Stop drawing inferred sheds if the next survey covers this parcel.
  for(const [,,,,p] of d.buildings){
    let x=Infinity,X=-Infinity,z=Infinity,Z=-Infinity;
    for(let i=0;i<p.length;i+=2){
      x=Math.min(x,p[i]);X=Math.max(X,p[i]);z=Math.min(z,p[i+1]);Z=Math.max(Z,p[i+1]);
    }
    if(x<1970&&X>540&&z< -8330&&Z> -9250)return d;
  }
  const plan=roofs.map(p=>[5,1,1,'',p.flat().map(v=>Math.round(v*10)),2]);
  return {...d,vehicleYard:{plan}};
}
const rect=(u,v,U,V)=>[P(u,v),P(u,V),P(U,V),P(U,v)];
const links=[
  [[4,21],[7,23],[1,38],[6,43],[3,44],[-3,40],[-3,36]],
  [[113,21.8],[119,21.8],[119,43.3],[113,43.3]]
];
const plot=[[-9,-10],[-9,41],[12,60],[120,60],[137,52],[137,-10]].map(q=>P(...q));
const entry=[P(137,29.8),P(137,38.2),[221.15,-888.6],[221.03,-894.6]];
// A narrow retaining curb separates the yard from a row of perpendicular
// spaces visible in the imagery. Keep both ends open to the service drive.
const parking=rect(25,-27,128,-10);
const apron=rect(7,22,115,47);
const strips=[[-11,-9,-9.2,38],[18,60,114,62.2],[128,-8,130,23],[127,44,129,53]];
const trees=[];
for(const [u,v,U,V] of strips){
  const n=Math.ceil(Math.max(U-u,V-v)/6.6);
  for(let i=0;i<n;i++){
    const [x,z]=P(U-u>V-v?u+(U-u)*(i+.5)/n:(U+u)/2,
      U-u>V-v?(v+V)/2:v+(V-v)*(i+.5)/n);
    trees.push({x,z,k:i%5?0:1,s:.77+.11*Math.sin(i*7),lift:.22});
  }
}
export const vehicleYardMap={decks:[plot,entry,parking],beds:strips.map(q=>rect(...q)),
  pools:[],courts:[apron],trees};
function inside(p,x,z){
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[c,d]=p[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit;
  }
  return hit;
}
export function vehicleYardBlocked({x,z,k}){
  if(x<42||x>221.2||z< -950||z> -827||k>=3)return false;
  if(x>205&&Math.abs(z+891.6)<6.4)return true;
  const [u,v]=local([x,z]);
  if(u>=24&&u<=129&&v>=-28&&v<=-10)return true;
  return u>=-13&&u<=140&&v>=-12&&v<=65&&v-u<54&&v+u*.5<125;
}
export function vehicleYardLift(x,z,ground){
  if(x<49||x>221.2||z< -949||z> -833)return 0;
  if(inside(parking,x,z))return .078;
  if(inside(entry,x,z))return .12;
  if(inside(plot,x,z))return inside(apron,x,z)?.099:.078;
  return 0;
}

const cream='#ece7d7',silver='#abb1aa',zinc='#818887',
  dark='#364647',black='#243134',ochre='#e6b13e',stone='#c8c2ab',paint='#ede2bf';
const flat=(u,v)=>12.86+.043*u+.032*v;
const point=(u,v,y)=>{
  const [x,z]=P(u,v);
  return new Vector3(x,y,z);
};
const line=(W,a,b,w,h,c,mat='metal')=>W.beam(mat,a,b,w,h,c);
function edges(p,f){p.forEach((a,i)=>f(a,p[(i+1)%p.length],i))}

// Sutherland–Hodgman clipping. Split roofs along the ridge and paved
// polygons along terrain diagonals instead of spanning the whole slope.
function clip(p,f){
  const q=[];
  edges(p,(a,b)=>{
    const i=f(...a),j=f(...b);
    if(i>=0)q.push(a);
    if(i*j<0)q.push([a[0]+(b[0]-a[0])*i/(i-j),a[1]+(b[1]-a[1])*i/(i-j)]);
  });
  return q;
}
function paving(W,p,lift,c,mat='pave'){
  const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),col=W.lin(c);
  for(let x=Math.floor((Math.min(...xs)+2350)/12)*12-2350;x<Math.max(...xs);x+=12){
    const strip=clip(clip(p,u=>u-x),u=>x+12-u);
    for(let z=Math.floor((Math.min(...zs)+1900)/12)*12-1900;z<Math.max(...zs);z+=12){
      const cell=clip(clip(strip,(_,v)=>v-z),(_,v)=>z+12-v);
      for(const sign of [1,-1]){
        const q=clip(cell,(a,b)=>sign*(x+z+12-a-b));
        if(q.length<3)continue;
        const B=W.buf(mat,x,z),ids=q.map(([a,b])=>B.v(a,W.ground(a,b)+lift,b,0,1,0,a*.31,b*.31,...col));
        for(let i=2;i<ids.length;i++)B.tri(ids[0],ids[i-1],ids[i]);
      }
    }
  }
}
function post(W,u,v,y,slim=false){
  const [x,z]=P(u,v),lo=W.ground(x,z),w=slim?.21:.32;
  const box=(width,t,h,col)=>W.box('metal',x,lo+t,z,width,h,width,col,yaw);
  box(w,-.24,y-lo+.24,silver);
  box(w+.17,0,.35,zinc);
  box(w+.026,.35,.85,dark);
  for(let i=0;i<3;i++)box(w+.032,.4+i*.29,.135,ochre);
  box(w+.12,y-lo-.16,.16,cream);
  W.solid(x,z,w+.17,w+.17,yaw);
}
function skin(W,p,height,ridge,south){
  for(const sign of [1,-1]){
    const side=clip(p,(_,v)=>(v-ridge)*sign);
    const h=(u,v)=>height(u,v),du=h(1,ridge)-h(0,ridge),dv=(h(0,ridge+sign)-h(0,ridge))*sign;
    const n=new Vector3(-du*C+dv*S,1,-du*S-dv*C).normalize();
    // Split at changes of sheet colour so a triangle spanning the roof
    // cannot interpolate the oxide band away. Keep the soffit continuous.
    const cuts=south?[-1,123]:[-1,32.5,43.5,54.5,79.5,94.5,105.5,112.5,123];
    const B=W.buf('plain',...P(63,ridge));
    function sheet(poly,flip,colour){
      const tri=ShapeUtils.triangulateShape(poly.map(q=>new Vector2(...q)),[]);
      const ids=poly.map(([u,v])=>{
        const [x,z]=P(u,v);
        return B.v(x,h(u,v)+(flip-1)*.071,z,flip*n.x,flip*n.y,flip*n.z,u*.3,v*.3,...W.lin(colour));
      });
      for(const [a,b,c] of tri)B.tri(ids[a],ids[flip===1?c:b],ids[flip===1?b:c]);
    }
    sheet(side,-1,'#878881');
    for(let i=1;i<cuts.length;i++){
      const p=clip(clip(side,u=>u-cuts[i-1]),u=>cuts[i]-u);
      const north=['#ded2b9','#d4b292','#dccab3','#bf8d73','#ba7e64','#d8ae90','#dccbb5','#ebdcc5'];
      const aisle=['#dfd0b9','#d8bfa8','#b58365','#b4775c','#ac6b56','#b98465','#cfa385','#e3d4bb'];
      sheet(p,1,south?'#dcd6c5':(sign<0?north:aisle)[i-1]);
    }
    // Thin standing seams stop exactly at each zigzag edge.
    for(let u=.58;u<122;u+=.89){
      const hits=[];
      edges(side,([a,b],[c,d])=>{
        if((a<=u)!==(c<=u))hits.push(b+(u-a)*(d-b)/(c-a));
      });
      hits.sort((a,b)=>a-b);
      for(let i=1;i<hits.length;i+=2){
        const a=hits[i-1],b=hits[i];
        if(b-a<.1)continue;
        const shade=!south&&u>42&&u<99;
        line(W,point(u,a,h(u,a)+.01),point(u,b,h(u,b)+.01),.047,.045,
          shade?(Math.sin(4*u)>.2?'#a96f51':'#d8ae8b'):'#c7c2b3');
      }
    }
  }
  edges(p,([u,v],[a,b])=>{
    const split=(v-ridge)*(b-ridge)<0;
    const m=split?u+(a-u)*(ridge-v)/(b-v):0;
    const cap=(u,v,a,b)=>{
      const A=point(u,v,height(u,v)-.12),B=point(a,b,height(a,b)-.12);
      line(W,A,B,.095,.25,cream);
      A.y-=.147;B.y-=.147;
      line(W,A,B,.15,.076,zinc);
    };
    if(split){cap(u,v,m,ridge);cap(m,ridge,a,b)}
    else cap(u,v,a,b);
  });
  const l=south?7.2:.1,r=south?119.9:121.9;
  line(W,point(l,ridge,hR(l)),point(r,ridge,hR(r)),.36,.136,cream);
  function hR(u){return height(u,ridge)+.035}
}
function canopy(W,index){
  const p=roofs[index],south=index===1,ridge=south?50:13;
  const y=(u,v)=>flat(u,v)+(south?6.34:7.02)-Math.abs(v-ridge)*(south?.188:.168);
  skin(W,p.map(local),y,ridge,south);
  const a=south?48:6.6,b=south?52.7:20.6;
  for(const v of [a,ridge,b])line(W,point(10,v,y(10,v)-.27),point(114,v,y(114,v)-.27),.19,.24,metalTone(v));
  function metalTone(v){return v===ridge?dark:zinc}
  for(let j=0;j<=13;j++){
    const u=10+8*j;
    for(const v of [a,b])post(W,u,v,y(u,v)-.3);
    const bottom=Math.min(y(u,a),y(u,b))-.72;
    line(W,point(u,a,bottom),point(u,b,bottom),.18,.16,zinc);
    // Open web trusses leave the aisle and the diagonal stands unobstructed.
    for(const end of [a,b]){
      const n=south?2:4;
      line(W,point(u,end,y(u,end)-.24),point(u,ridge,y(u,ridge)-.24),.16,.165,cream);
      for(let k=0;k<n;k++){
        const v=end+(ridge-end)*k/n,q=end+(ridge-end)*(k+1)/n;
        line(W,point(u,v,k%2?y(u,v)-.26:bottom),point(u,q,k%2?bottom:y(u,q)-.26),.071,.071,cream);
      }
    }
    line(W,point(u,ridge,bottom),point(u,ridge,y(u,ridge)-.18),.094,.094,zinc);
    if(j%2===1){
      // Mount the lamps on the cross beams, clear of the posts.
      for(const v of south?[ridge]:[ridge,b-.99]){
        const [x,z]=P(u,v);
        W.box('metal',x,bottom-.22,z,.26,.16,1.78,metalTone(ridge),yaw);
        W.box('yardFluorescent',x,bottom-.275,z,.2,.054,1.65,cream,yaw);
        W.canopyLamps?.push({x,z,h:bottom-.275-W.ground(x,z)});
      }
    }
  }
  const samples=p.map(local);
  const top=Math.max(...samples.map(q=>y(...q)),y(south?120:122,ridge)+.11);
  W.tops.push({p,st:5,floors:1,name:'',vehicleYard:true,top,lo:Math.min(...p.map(q=>W.ground(...q)))+.078});
}
function returnRoof(W,p){
  const y=(u,v)=>flat(u,v)+4.54;
  const idx=ShapeUtils.triangulateShape(p.map(a=>new Vector2(...a)),[]);
  const B=W.buf('plain',...P(...p[0]));
  for(const flip of [1,-1]){
    const ids=p.map(([u,v])=>{
      const [x,z]=P(u,v);
      return B.v(x,y(u,v)+(flip-1)*.085,z,0,flip,0,u*.31,v*.31,...W.lin(flip>0?cream:silver));
    });
    for(const [a,b,c] of idx)B.tri(ids[a],ids[flip===1?c:b],ids[flip===1?b:c]);
  }
  edges(p,([u,v],[a,b])=>line(W,point(u,v,y(u,v)-.13),point(a,b,y(a,b)-.13),.12,.28,silver));
  for(const [u,v] of p===links[0]?[[4,25],[-.8,38],[3.8,41]]:[[114,24],[118,24],[114,42],[118,42]])post(W,u,v,y(u,v)-.17,true);
  if(p===links[1])for(let v=23;v<43;v++)
    line(W,point(113,v,y(113,v)+.022),point(119,v,y(119,v)+.022),.064,.059,'#ccc6b3');
}
function deckLine(W,a,b,width,color,offset=.126){
  const A=point(...a,W.ground(...P(...a))+offset),B=point(...b,W.ground(...P(...b))+offset);
  line(W,A,B,width,.019,color,'plain');
}
// Vehicles are inferred from changing rectangular green forms in several
// dated views. Keep the body type generic and omit operators and routes.
function vehicle(W,u,v,dir,i){
  const tone=['#679766','#729d54','#5f976c','#799d62'][i%4];
  // Yaw around the canopy axes, with the cab towards the aisle.
  const theta=yaw+(dir>0?-3*Math.PI/4:Math.PI/4),T=Math.cos(theta),R=Math.sin(theta);
  const [x,z]=P(u,v),coord=(t,b)=>[x+t*T+b*R,z-t*R+b*T];
  const y=t=>W.ground(...coord(t,0))+.115;
  const mid=y(0),slope=Math.atan2(y(3)-y(-3),6);
  paving(W,[coord(-3.12,-1.21),coord(-3.12,1.21),coord(3.12,1.21),coord(3.12,-1.21)],
    .112,'#716d61','lane');
  function wheel(t,s){
    const [a,b]=coord(t,1.115*s),cy=W.ground(a,b)+.47;
    const B=W.buf('white',a,b),n=18;
    const ring=(r,d,color,side)=>Array.from({length:n},(_,i)=>{
      const q=2*Math.PI*i/n,dx=Math.cos(q),dy=Math.sin(q);
      const [X,Z]=coord(t+dx*r,(1.115+d)*s);
      const normal=side?[R*s,0,T*s]:[T*dx,dy,-R*dx];
      return B.v(X,cy+r*dy,Z,...normal,0,0,...W.lin(color));
    });
    const out=ring(.375,.128,black,false),back=ring(.375,-.128,black,false);
    // Hard break at the steel rim. Blending its colour across the
    // sidewall makes every tyre look like a featureless grey disc.
    const face=ring(.375,.128,black,true),bead=ring(.216,.137,'#1c2125',true);
    const lip=ring(.216,.138,silver,true),well=ring(.171,.146,zinc,true);
    const inset=ring(.149,.14,dark,true),hub=ring(.072,.159,silver,true);
    for(let i=0;i<n;i++){
      const j=(i+s+n)%n;
      const connect=(a,b)=>B.tri(a[i],a[j],b[i],b[i],a[j],b[j]);
      connect(back,out);connect(face,bead);connect(lip,well);
      connect(well,inset);connect(inset,hub);
      if(i>0&&i<n-1)B.tri(hub[0],hub[s>0?i:i+1],hub[s>0?i+1:i]);
    }
  }
  const part=(t,b,h,l,w,d,c,mat='white')=>{
    const [a,f]=coord(t,b);
    W.box(mat,a,mid+t*Math.tan(slope)+h,f,l,d,w,c,theta,0,slope);
  };
  // Steel chassis, a separate white cab and the inset side of the box.
  // Keep the running boards clear of the tyre faces.
  part(0,0,.32,6.31,1.54,.29,black);
  part(-.95,0,.55,4.51,2.34,.41,tone);
  part(2.3,0,.58,1.75,2.32,.38,cream);
  part(-.95,0,.95,4.51,2.34,1.58,tone);
  part(-.95,0,2.51,4.59,2.4,.078,'#96ad82');
  part(2.3,0,.94,1.75,2.31,1.37,cream);
  // Glazing leans towards the cab. The driver sees a cool skylight
  // reflection above the dark dash and two short wiper blades.
  const wind=(h,b)=>{
    const t=3.197+(2.2-h)*.122,[X,Z]=coord(t,b);
    return [X,mid+t*Math.tan(slope)+h,Z];
  };
  const glass=W.buf('metal',x,z),cornerUV=[[0,0],[1,0],[1,1],[0,1]];
  glass.quad(wind(1.29,1.09),wind(1.29,-1.09),wind(2.2,-1.09),wind(2.2,1.09),
    [T*.993,.12,-R*.993],cornerUV,W.lin('#64808c'),undefined,[.13,.13,.86,.86]);
  part(3.253,0,1.24,.149,2.21,.058,black);
  for(const b of [-.52,.52])part(3.309,b,1.35,.036,.82,.03,black);
  part(3.186,0,.71,.063,1.52,.35,black);
  part(3.22,0,.43,.16,2.38,.2,zinc);
  part(2.26,0,2.29,1.87,2.36,.09,cream);
  part(3.24,0,2.205,.19,2.28,.067,cream);
  part(3.242,0,.566,.048,.49,.157,'#21518a');
  for(let j=0;j<4;j++)part(3.226,0,.765+j*.069,.029,1.42,.023,zinc);
  for(const h of [1.13,2.28])part(-3.23,0,h,.057,2.35,.077,dark);
  part(-3.23,0,1.64,.056,.08,1.73,zinc);
  for(const s of [-1,1]){
    part(2.23,s*1.176,1.31,1.36,.046,.81,'#2d4147','metal');
    part(3.214,s*.935,.79,.062,.35,.2,cream,'metal');
    part(3.24,s*1.036,.985,.052,.16,.088,'#d78128');
    part(2.34,s*1.19,1.3,.048,.062,.85,cream);
    part(2.01,s*1.174,1.122,.25,.051,.066,black);
    part(2.82,s*1.23,1.67,.068,.43,.043,black);
    part(2.82,s*1.401,1.51,.095,.171,.373,'#354043','metal');
    part(-.95,s*1.178,.84,4.45,.052,.106,cream);
    for(let j=0;j<5;j++)part(-2.77+j*.855,s*1.21,.846,.374,.017,.088,'#bf3d2e');
    for(const t of [-2.14,2.24]){
      part(t-.42,s*1.078,.16,.052,.309,.46,black);
      part(t,s*1.186,.772,.84,.122,.073,zinc);
    }
    part(-3.223,s*.972,.63,.06,.3,.25,'#a84336');
    for(let j=0;j<6;j++)part(-3.1+j*.83,1.18*s,1.04,.043,.055,1.41,'#4d7951');
    for(const t of [-2.14,2.24])wheel(t,s);
  }
  W.solid(x,z,6.65,2.53,theta);
}
function bays(W){
  for(let j=0;j<12;j++){
    const u=14+j*8;
    for(const d of [1,-1]){
      const v=d>0?23:46;
      for(const s of [-1,1]){
        const k=s*1.24;
        deckLine(W,[u-d*3+k,v+3*d+k],[u+d*3.4+k,v-d*3.4+k],.086,paint);
      }
      const q=u+d*3.15,b=v-d*3.15,[x,z]=P(q,b);
      W.box('plain',x,W.ground(x,z)+.098,z,2.07,.14,.23,ochre,yaw-Math.PI/4);
    }
  }
  for(const [i,u] of [54,62,70,86,102].entries())vehicle(W,u,23,1,i);
  for(const u of [30,78])vehicle(W,u,46,-1,1);
}
function landscaping(W){
  const plants=trees.map(t=>({...t})),g=W.ground;
  for(const [a,b,c,d] of strips){
    paving(W,rect(a,b,c,d),.208,'#6e8248','plain');
    const L=Math.max(c-a,d-b),n=Math.ceil(L/2);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=c-a>d-b?a+t*(c-a):(a+c)/2,v=c-a>d-b?(b+d)/2:b+t*(d-b);
      const [x,z]=P(u,v);
      plants.push({x,z,k:2,s:.64+.2*Math.sin(i*4),lift:.2});
    }
    for(const q of [0,1]){
      const uv=t=>c-a>d-b?[a+(c-a)*t,q?b:d]:[q?a:c,b+(d-b)*t];
      for(let i=0;i<n;i++){
        const l=uv(i/n),r=uv((i+1)/n);
        line(W,point(...l,g(...P(...l))+.14),point(...r,g(...P(...r))+.14),.15,.26,stone,'plain');
      }
    }
  }
  return plants;
}
function northParking(W,items){
  paving(W,parking,.078,'#a7a59c','lane');
  const paint=['#31373e','#eff0ef','#b7c0c5','#efece9','#303434','#54545a'];
  const first=40.2,step=2.82;
  for(let i=0;i<=26;i++){
    const u=first+step*i;
    deckLine(W,[u,-19.26],[u,-13.61],.071,'#dedbc9',.09);
    if(i===26||[3,7,8,12,14,20,21,24].includes(i))continue;
    const [x,z]=P(u+step*.5,-16.48);
    items.push({x,z,k:4,s:yaw+(i%4?0:Math.PI),parkModel:[0,4,1,2,3][i%5],
      c:W.lin(paint[(i*7+2)%paint.length])});
  }
  for(let i=0;i<28;i++){
    const u=34+i*3;
    const [x,z]=P(u+1.5,-13.18);
    line(W,point(u,-13.18,W.ground(...P(u,-13.18))+.21),
      point(u+3,-13.18,W.ground(...P(u+3,-13.18))+.21),.25,.28,stone,'plain');
    W.solid(x,z,3,.25,yaw);
  }
}
export function makeVehicleYard(W){
  if(!W.D.vehicleYard)return [];
  if(!W.mats.yardFluorescent){
    const bulb=W.mats.yardFluorescent=new MeshStandardMaterial({color:0xdce7e3,
      emissive:0xecfff9,emissiveIntensity:.045});
    W.night.push([bulb,1.7,.045]);
  }
  paving(W,plot,.078,'#bab3a6','lane');
  paving(W,entry,.12,'#bbb3a5','lane');
  paving(W,apron,.099,'#a29e93','lane');
  for(let i=0;i<2;i++){
    canopy(W,i);
    returnRoof(W,links[i]);
  }
  bays(W);
  const items=landscaping(W);
  northParking(W,items);
  return items;
}
