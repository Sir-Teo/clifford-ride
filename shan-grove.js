import {eighthPanel,eighthShade} from './shan-eighth.js';
import {bank,deckY,strips,turn,eighthTurn} from './shan-grove-plan.js';

const slate='#a7a7a1',sand='#dbc39d',brass='#bb9c74',edge='#baae9b';
const lerp=(a,b,t)=>a+(b-a)*t;
// Each cross-section gets the same pair of dark longitudinal bands.
// Split at every bend and cross joint to keep the stripes continuous.
function path({at,quad,mats},p,grey){
  const length=p.at(-1).d,pitch=length/Math.round(length/5.85);
  const colours=grey?['#a8a398','#d3c9b9','#b3a999']: [edge,slate,sand,slate,sand,slate,sand,slate,edge];
  const sides=grey?[-1,-.87,.87,1]:[-1,-.9,-.84,-.21,-.11,.11,.21,.84,.9,1];
  const cuts=new Set(p.map(q=>q.d));
  for(let d=pitch;d<length-.01;d+=pitch){
    cuts.add(d-.135);cuts.add(d+.135);
  }
  const ds=[...cuts].sort((a,b)=>a-b);
  function row(d){
    const i=p.findIndex(q=>q.d>=d),a=p[Math.max(0,i-1)],b=p[i],t=i?(d-a.d)/(b.d-a.d):0;
    return sides.map(s=>at(lerp(a.x+a.u*s,b.x+b.u*s,t),lerp(a.z+a.v*s,b.z+b.v*s,t)));
  }
  let A=row(0);
  for(let i=1;i<ds.length;i++){
    const l=ds[i-1],r=ds[i],count=Math.ceil((r-l)/1.1);
    for(let j=1;j<=count;j++){
      const d=lerp(l,r,j/count),B=row(Math.min(d,length));
      const mid=d-(r-l)/count/2,band=Math.abs(mid-Math.round(mid/pitch)*pitch)<.136&&mid>1&&mid<length-1;
      for(let k=0;k<colours.length;k++){
        const c=band?(grey?'#b5ac9c':slate):colours[k];
        const face=[A[k],B[k],B[k+1],A[k+1]];
        quad(!band&&mats.shanWeave&&(grey?k===1:c===sand)?'shanWeave':'pave',face.reverse(),c,[0,1,0],.59);
      }
      for(const side of [0,A.length-1]){
        const a=A[side],b=B[side],x=b[0]-a[0],z=b[2]-a[2],n=(side?1:-1)/Math.hypot(x,z);
        quad('white',[a,b,[b[0],b[1]-.39,b[2]],[a[0],a[1]-.39,a[2]]],edge,[-n*z,0,n*x]);
      }
      A=B;
    }
  }
}
function landing({at,quad},[x,z,X,Z]){
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const point=(u,v)=>at(lerp(x,X,(i+u)/5),lerp(z,Z,(j+v)/5));
    quad('pave',[point(0,0),point(0,1),point(1,1),point(1,0)],i===2||j===2?brass:'#d7c5a6');
  }
}

// Three dark risers, pale seat slabs on pairs of short piers and a low
// lawn. The wall around the upper edge leaves the stair side fully open.
function steps({at,box,quad,walls}){
  const [x,z,X,Z]=bank,top=x+1.53,y=deckY,stone='#897a6a',trim='#e2d9c5';
  const riser=(j,v)=>lerp(at(x,v)[1],y,j/3);
  for(let i=0;i<15;i++){
    const a=lerp(z,Z,i/15),b=lerp(z,Z,(i+1)/15);
    for(let j=0;j<3;j++){
      const u=x+.51*j,v=u+.51;
      const rise=(u,k,t)=>[u,riser(k,t),t];
      quad('white',[rise(u,j,a),rise(u,j,b),rise(u,j+1,b),rise(u,j+1,a)],'#645b55',[-1,0,0]);
      const tread=(l,r,c)=>quad('pave',[rise(l,j+1,a),rise(l,j+1,b),rise(r,j+1,b),rise(r,j+1,a)],c);
      tread(u,u+.049,trim);
      tread(u+.049,v,'#bdac97');
    }
  }
  box('pave',(top+X)/2,y-1.32,(z+Z)/2,X-top,1.32,Z-z,'#d1b38c');
  for(const v of [z,Z]){
    for(let j=0;j<3;j++)box('plain',x+.51*j+.255,y-1.19,v,.51,riser(j+1,v)-y+1.19,.085,stone);
    box('pave',(top+X)/2,y-.15,v,X-top,.155,.22,edge);
  }
  const hedge=top+2.48;
  box('plain',(hedge+X)/2,y+.006,(z+Z)/2,X-hedge,.065,Z-z-.38,'#879253');
  quad('hedge',[[hedge,y+.074,z+.2],[hedge,y+.074,Z-.2],[X,y+.074,Z-.2],[X,y+.074,z+.2]],'#f5d990',[0,1,0],.71);
  box('pave',hedge,y,(z+Z)/2,.18,.104,Z-z-.12,trim);
  for(const v of [167.32,169.86,172.4,174.94,177.48]){
    const u=top+1.46;
    for(const sign of [-1,1]){
      box('plain',u,y,v+.76*sign,.36,.355,.235,stone);
      box('plain',u,y+.35,v+.76*sign,.41,.041,.31,'#7f7566');
    }
    box('pave',u,y+.39,v,.52,.121,2.32,trim);
    box('plain',u,y+.48,v,.536,.04,2.34,'#ede5d0');
  }
  for(const u of [top+1.46,X])walls.push([u,z,u,Z]);
  for(const v of [z,Z])walls.push([x+.36,v,X,v]);
}

export function grovePlants(list){
  eighthShade(list);
  for(const [j,[x,z]] of [[-1300.8,168.5],[-1298.63,172],[-1300.74,176.8]].entries())
    list.push({x,z,s:1.06+.1*j,k:1,y:deckY+.008,azimuth:.65*j,stretch:1.05,c:[1,.99,.88]});
  for(let i=0;i<10;i++)list.push({x:-1297.04,z:166.79+i*1.32,k:2,s:.78+.08*Math.sin(i*5),
    y:deckY+.025,azimuth:2*i,c:[1.2,1.19,.84]});
  for(const [i,[x,z,s]] of [
    [-1312.4,181,1.12],[-1300.54,184,.96],[-1318.8,185,1.29],[-1308.62,193.42,1.34],
    [-1317.5,198.6,1.28],[-1328.5,199.33,1.25],[-1327.94,208,1.24],[-1318.32,208.55,.96],
    [-1314.35,219.09,1.19],[-1311,210.56,.94],[-1305.25,220.6,.95],[-1299.3,212.91,1.1],
    [-1292.32,222.43,1.07],[-1329.4,189.3,.95],[-1305.07,188.39,1.15],[-1303.54,196.58,1.08],
    [-1310.8,201.9,.94],[-1303.44,203.37,1.11]
  ].entries())list.push({x,z,k:0,s,azimuth:i*1.9,stretch:1.12,c:[.92,1.06,.86]});
  for(let i=0;i<14;i++)list.push({x:-1313.46-.52*Math.sin(i*.41)-.71*Math.max(0,i-10),z:174+i*.75,k:2,
    s:.79+.15*Math.cos(i*2.1),azimuth:i*.84,c:[1,1.2,.88]});
  for(let i=0;i<21;i++)list.push({x:-1326.34-.15*Math.cos(i*3.4),z:190+i*.93,k:2,
    s:.93+.16*Math.cos(i*2.1),c:[.79,1.03,.76]});
}

export function makeGrove(k){
  strips.forEach((p,i)=>path(k,p,i===2||i===4));
  landing(k,turn);
  landing(k,eighthTurn);
  eighthPanel(k);
  steps(k);
}
