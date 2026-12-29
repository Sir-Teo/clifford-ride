// Lower Elementary, looking north in the supplied first photograph.
// The roof follows the 74 m strip on the western aerial. The basketball
// equipment is kept just outside the later pair of small pitch markings.
import {lowerWestY as y} from './academy-site.js';
import {vergeSprays,vergeFan} from './xueyuan-planting.js';

export const walkX=274.17,firstBay=-124.215,bays=20,pitch=74.02/bays;
export const lampY=y+3.169;
const x=walkX,side=1.56,cream='#eee5d7',up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const bottom=y+3.61,top=bottom+.238;
// A warm bounce from the terracotta paving softens the green sky fill
// under the slab. Only downward faces pick up this tint.
const bounce=[1.91,1.13,1.38],beamFace='#d9ae92';
function soffit(W,X,Y,Z,w,d){
  const p=(u,v)=>[X+w*u/2,Y-.006,Z+d*v/2];
  W.buf('white',X,Z).quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,-1,0],uv,bounce);
}
function slab(W,X,Z,w,d){
  W.box('white',X,bottom,Z,w,top-bottom,d,cream);
  soffit(W,X,bottom,Z,w,d);
}

// A material wraps exactly once around each column. The paving repeats
// between structural bays, with a pair of rose courses crossing the floor.
function finishes(W){
  if(!W.cv||!W.mats?.white||W.mats.walkTiles)return;
  const r=W.rng(76807);
  for(const shaft of [true,false]){
    const w=shaft?384:768,h=768;
    const [c,g]=W.cv(w,h);
    g.fillStyle=shaft?'#f2ddc8':'#5c453c';g.fillRect(0,0,w,h);
    const rows=shaft?19:35,cols=shaft?20:41;
    const a=w/cols,b=h/rows,gap=shaft?1.1:1.78;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const rose=j===2||j===rows-3;
      const l=Math.round(12*r());
      g.fillStyle=shaft?'rgb('+(214+l)+','+(172+l)+','+(144+l)+')':
        rose?'rgb('+(200+l)+','+(145+l)+','+(123+l)+')':
          'rgb('+(210+l)+','+(184+l)+','+(159+l)+')';
      g.fillRect(i*a+gap/2,j*b+gap/2,a-gap,b-gap);
      g.fillStyle='rgba(255,255,255,.3)';g.fillRect(i*a+gap/2,j*b+gap/2,a-gap,1.1);
    }
    W.speck(g,w,h,shaft?25000:42000,.096);
    if(!shaft){
      // The wall side is sheltered. A low-contrast diagonal across the
      // sunward half repeats with the piers, including over the UV seam.
      const edge=g.createLinearGradient(0,0,w,0);
      edge.addColorStop(0,'#43241545');edge.addColorStop(.16,'#522c1600');
      edge.addColorStop(.53,'#522c1600');edge.addColorStop(.565,'#2c223440');
      edge.addColorStop(.87,'#31252f50');edge.addColorStop(1,'#23192170');
      g.fillStyle=edge;g.fillRect(0,0,w,h);
      const u=w*(.5-side/3.9);
      for(const t of [0,h])for(const d of [53,59,65]){
        g.beginPath();
        g.moveTo(u,t-d);g.lineTo(.56*w,t-d+.68*h);
        g.lineTo(.56*w,t+d+.68*h);g.lineTo(u,t+d);
        g.closePath();g.fillStyle='rgba(42,31,34,.13)';g.fill();
      }
      for(const s of [-1,1])for(const z of [0,h]){
        const u=w*(.5+s*side/3.9),a=g.createRadialGradient(u,z,30,u,z,143);
        a.addColorStop(0,'#402715a1');a.addColorStop(.24,'#40271559');a.addColorStop(1,'#40271500');
        g.fillStyle=a;g.fillRect(0,0,w,h);
      }
    }else{
      const a=g.createLinearGradient(0,0,0,h);
      a.addColorStop(0,'#36260f88');a.addColorStop(.17,'#36260f00');
      a.addColorStop(.92,'#33230d00');a.addColorStop(1,'#33230da8');
      g.fillStyle=a;g.fillRect(0,0,w,h);
    }
    const m=W.mats[shaft?'pierTiles':'walkTiles']=W.mats.white.clone();
    m.map=W.tx(c);m.roughness=.91;
  }
}

// A real open ring, including the reveal and the little projecting rim.
// Stretch the outer loop to the corners of a square. There is no slab
// across the opening, including in the compact renderer.
function skylight(W,z){
  const B=W.buf('white',x,z),n=W.compact?24:32;
  const tint=W.lin('#dec3ab'),rim=[1.29,1,.81],roof=W.lin('#b8b4a8');
  const lip=bottom-.103,hole=.445;
  const point=(i,y,r)=>{
    const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);
    const d=r??.72/Math.max(Math.abs(c),Math.abs(s));
    return [x+c*d,y,z+s*d];
  };
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);
    const ring=(h,k,r,R,normal,col,reverse=false)=>{
      const p=point(i,h,r),q=point(i+1,h,r),u=point(i+1,k,R),v=point(i,k,R);
      if(reverse)B.quad(q,p,v,u,normal,uv,col);
      else B.quad(p,q,u,v,normal,uv,col);
    };
    ring(top,top,hole,null,up,roof);
    ring(bottom-.006,bottom-.006,.557,null,[0,-1,0],bounce,true);
    ring(lip,lip,hole,.557,[0,-1,0],bounce,true);
    ring(lip,top,hole,hole,[-c,0,-s],rim);
    ring(lip,bottom,.557,.557,[c,0,s],tint,true);
  }
  for(const s of [-1,1]){
    slab(W,x+s*1.29,z,1.14,1.44);
    slab(W,x,z+s*(pitch+1.44)/4,3.72,(pitch-1.44)/2);
  }
}

function border(W,s,a,b){
  const X=x+s*2.49,w=.96,z=(a+b)/2,h=s<0?.86:.73;
  W.box('plain',X,y,z,w+.09,.097,b-a,'#827666');
  W.box('hedge',X,y+.052,z,w,h-.062,b-a-.05,[.203,.373,.078]);
  W.solid(X,z,w,b-a);
  const site={...W,ground:()=>y};
  vergeSprays(site,X,a,b,w,h,-s,s<0?[.24,.407,.091]:[.14,.267,.068]);
  if(s>0)for(let v=a+1.25;v<b-1;v+=2.39){
    vergeFan(site,277.38,v);
    vergeFan({...site,ground:()=>y+.54},277.56,v+.54);
  }
}

// The court-side fascia in Photo 1 has a thin loose end, then a twisted
// drop behind it. Two crossing strips keep the lead visible from the side.
function drops(W){
  const X=x-1.919;
  for(const [bay,d,h] of [[17,-1.49,2.22],[16,.35,.84],[15,.54,2.22]]){
    const z=firstBay+pitch*bay+d,b=W.buf('white',X,z);
    const paired=bay===16,n=paired?18:1;
    const width=paired?.009:.005;
    for(const s of paired?[-1,1]:[1]){
      const c=W.lin(s<0?'#796452':'#413635');
      const p=(j,e,f)=>{
        const t=j/n,a=j*1.86,r=paired&&j?.017*s:0;
        return [X+e*width+r*Math.cos(a),y+3.29+(h-3.29)*t,
          z+f*width+r*Math.sin(a)+.043*t];
      };
      for(let i=0;i<n;i++){
        b.quad(p(i,-1,0),p(i+1,-1,0),p(i+1,1,0),p(i,1,0),[0,0,1],uv,c);
        b.quad(p(i,0,1),p(i+1,0,1),p(i+1,0,-1),p(i,0,-1),[1,0,0],uv,c);
      }
    }
  }
}

function goal(W,z){
  const blue='#28619c',red='#c65b35';
  W.box('metal',271.32,y,z,.195,1.52,.19,blue);
  W.box('metal',270.82,y+1.37,z,.17,1.92,.163,blue,0,0,.632);
  W.box('metal',270.35,y+2.99,z,.43,.113,.13,blue);
  W.box('white',270.1,y+2.61,z,.087,1.074,1.62,'#e8e5da');
  for(const d of [-.307,.307])W.box('metal',270.16,y+2.89,z+d,.079,.496,.045,blue);
  for(const d of [-.31,.31])W.box('white',270.05,y+2.846,z+d,.02,.461,.033,red);
  for(const h of [2.85,3.29])W.box('white',270.05,y+h,z,.02,.031,.646,red);
  W.box('metal',269.97,y+2.838,z,.184,.045,.126,red);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    W.box('metal',269.66+.226*Math.cos(a),y+2.843,z+.226*Math.sin(a),.029,.026,.095,red,-a);
  }
  W.solid(271.32,z,.21,.21);
}

export function westArcade(W){
  finishes(W);
  const {box,cyl,solid,ground}=W;
  drops(W);
  for(const s of [-1,1]){
    box('white',x+s*1.696,y+3.252,-87.205,.478,.564,74.79,beamFace);
    soffit(W,x+s*1.696,y+3.252,-87.205,.478,74.79);
    box('white',x+s*1.926,top-.116,-87.205,.135,.214,74.86,'#faf4ea');
    box('plain',x+s*1.922,top-.178,-87.205,.081,.062,74.8,'#88867a');
  }
  // Short return to the entrance portico.
  box('white',277.74,y+3.435,-122.854,3.28,.422,3.49,cream);
  for(const d of [firstBay-.1925,firstBay+bays*pitch+.1925])
    box('white',x,bottom,d,3.72,top-bottom,.385,cream);
  for(let i=0;i<=bays;i++){
    const z=firstBay+pitch*i;
    for(const s of [-1,1]){
      const X=x+side*s,g=ground(X,z);
      if(g<y-.02)cyl('plain',X,g-.08,z,.216,y-g+.076,'#b4a99c',12);
      cyl('pierTiles',X,y-.004,z,.218,3.292,'#ffffff',20);
      solid(X,z,.436,.436);
    }
    box('white',x,y+3.261,z,3.531,.382,.535,beamFace);
    soffit(W,x,y+3.261,z,2.92,.535);
    cyl('plain',x,lampY+.015,z,.113,.079,'#efdbbf',10,.079);
    cyl('metal',x,lampY+.002,z,.106,.014,'#564739',8);
    cyl('white',x,lampY-.041,z,.084,.043,'#c4a586',10,.099);
    cyl('white',x,lampY-.074,z,.031,.033,'#b9997f',8,.084);
    if(i===bays)continue;
    const centre=z+pitch/2;
    if(i%3===1)skylight(W,centre);
    else slab(W,x,centre,3.72,pitch);
    const lo=Math.max(-120,z),hi=Math.min(-53,z+pitch);
    if(hi>lo){
      const a=(lo-z)/pitch,b=(hi-z)/pitch;
      const p=(s,v)=>[x+s*1.95,y+.013,v];
      W.buf('walkTiles',x,centre).quad(p(-1,lo),p(-1,hi),p(1,hi),p(1,lo),up,
        [[0,a],[0,b],[1,b],[1,a]],[1,1,1]);
    }
  }
  // Leave breaks for both playing fields and the three classroom doors.
  for(const [a,b] of [[-118.7,-90.1],[-85.2,-55.3]])border(W,-1,a,b);
  for(const [a,b] of [[-118.7,-84.6],[-79.6,-53.3]])border(W,1,a,b);
  for(const z of [-110.2,-96.7,-78.45,-67.8])goal(W,z);
}
