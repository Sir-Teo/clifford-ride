// Clifford Suites and the north plaza. See docs/wonderland-model.md.
import * as T from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';

export const isSuites=b=>b?.[0]===9&&b[1]===24&&b[3]===''&&
  b[4]?.join(',')==='5450,-9850,5450,-9300,5160,-9300,5160,-9850';

// The nine illuminated flowers stand clear of the approach road and the
// office building. Heights interpolate the published range in metres.
export const flowers=[
  [412,-945,16],[428,-931,18],[421,-970,21],[451,-954,26],
  [439,-987,18],[466,-996,24],[482,-977,20],[488,-938,17],[499,-960,19]
];
const court=[396,-1001,515,-919];
const basin=[535,-1007,32,14];

export function onPlaza({x,z,k}){
  if(k===3)return false;
  const [a,b,c,d]=court;
  return x>a&&x<c&&z>b&&z<d||
    Math.abs(x-basin[0])<basin[2]/2+2&&Math.abs(z-basin[1])<basin[3]/2+2||
    x>513&&x<554&&z>-991&&z< -923;
}

export function suitesFacade(tower,{box,sign,buf,ground,RB}){
  const {p,lo,top}=tower;
  const sill=lo+9.6,bronze='#775d43',steel='#b9af9c',base='#493c3a';
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z);
    const dx=(u-x)/L,dz=(v-z)/L,n=[-dz,0,dx],angle=Math.atan2(-dz,dx);
    const north=n[2]<-.9,east=n[0]>.9;
    const point=(s,y,d)=>[x+dx*s-dz*d,y,z+dz*s+dx*d];
    const block=(s,y,d,w,h,depth,c,m='metal')=>box(m,...point(s,y,d),w,h,depth,c,angle);
    const bayCount=Math.round(L/3.6),w=L/bayCount;
    // Alternate projecting mullions and recessed dark joint lines.
    for(let j=0;j<bayCount;j++){
      const a=j*w,b=a+w,s=a+w/2;
      const [X,,Z]=point(s,0,0),y=ground(X,Z)-.18;
      const d=north&&j<2?.86:.18;
      const h=top+(d>.5?2:0);
      const glass=(bottom,end,rows,offset,tint)=>buf('glass',x,z).quad(
        point(a,bottom,offset),point(b,bottom,offset),point(b,end,offset),point(a,end,offset),
        n,[[0,0],[.25,0],[.25,rows/4],[0,rows/4]],tint,wallSeed(5770,i,j+rows*30));
      glass(y,sill,2,.11,[.76,.74,.69]);
      glass(sill,h,15,d,[.79+.02*(j%4),.99,1.2]);
      block(a,sill,d*.5,.21,h-sill,d+.22,j%3?steel:bronze);
      block(s,h-.13,d*.5,w,.16,d+.12,steel);
      block(a,y,.2,.31,sill-y,.58,base,'plain');
      if(!j||j===bayCount-1)block(s,y,.24,w-.07,sill-y,.55,base,'plain');
    }
    block(L/2,sill-.37,.32,L+.48,.41,.87,steel);
    block(L/2,sill-.6,.31,L+.44,.22,.8,base);
    for(let j=1;j<15;j++)block(L/2,sill+j*(top-sill)/15-.2,.21,L,.39,.08,'#354052');
    if(north){
      block(w*2,sill,.43,.56,top+2-sill,1.15,bronze);
      block(w,sill,.52,2*w,.52,.99,base);
      block(w,top+.1,0,w*2,1.9,1.62,'#546471','plain');
      const cy=top-6;
      for(let j=0;j<RB.length;j++){
        const dy=2.5-j;
        block(w,cy+dy-.43,1.24,2*Math.sqrt(10.24-dy*dy),.86,.65,RB[j],'white');
      }
      sign([...'祈福缤纷世界'],...point(w,cy-20,1.23),angle,5.6,31,
        {fg:'#fff6dc',weight:700,glow:1.05,fill:.94});
      sign(['CLIFFORD','SUITES'],...point(L*.64,top-3.1,.51),angle,12,5.2,
        {fg:'#f9cb72',weight:800,glow:1.3,fill:.93});
    }
    if(east){
      const y=ground(545,-957.5);
      block(L/2,y+4.52,2.32,20,.42,4.65,'#172c46');
      sign('CLIFFORD SUITES',...point(L/2,y+5.52,4.56),angle,15,1.29,{fg:'#f7c166',glow:1.32});
      for(const k of [-1,1])block(L/2+k*2.04,y,.42,3.9,4.49,.1,'#87a7a7','lobbyGlass');
    }
  }
}

function plazaTiles(g,w,h){
  g.fillStyle='#d3c5b4';g.fillRect(0,0,w,h);
  g.strokeStyle='#aa9c91';g.lineWidth=.048;
  for(let x=0;x<w;x+=1.6)for(let z=0;z<h;z+=1.6)g.strokeRect(x,z,1.6,1.6);
  for(let j=0;j<2;j++){
    for(let i=0;i<(j?h:w);i+=16){
      g.fillStyle='#95857d';
      if(j)g.fillRect(0,i,w,.43);
      else g.fillRect(i,0,.43,h);
    }
  }
  for(const [x,z] of flowers){
    for(const [r,c] of [[5,'#8f7568'],[4.65,'#e4d8bf'],[4,'#c0a99b']]){
      g.fillStyle=c;g.beginPath();g.arc(x-court[0],z-court[1],r,0,Math.PI*2);g.fill();
    }
  }
}

function flower(x,z,H,index,{ground,cyl,solid,buf}){
  const y=ground(x,z);
  const base=H*.092,r=H*.35;
  cyl('plain',x,y-.48,z,base+.5,1.1,'#918574',20);
  cyl('hedge',x,y+.6,z,base+.33,.44,'#96ad65',20);
  solid(x,z,base*1.75,base*1.75);
  // Eight splayed ribs open into scalloped petals with an open centre.
  const point=(a,t,s=0)=>{
    const R=base*.66+(.22*t+.78*t**5)*(r-base*.66)+s;
    return [x+Math.sin(a)*R,y+.86+(H-.86)*(1-(1-t)**1.42)-.55*t**6*Math.cos(8*a),z+Math.cos(a)*R];
  };
  const uv=[[0,0],[1,0],[1,1],[0,1]],b=buf('petal'+index%3,x,z),glow=buf('lily'+index%3,x,z);
  for(let k=0;k<32;k++){
    const a=k*Math.PI/16,d=a+Math.PI/16,n=[Math.sin(a),0,Math.cos(a)];
    for(let j=0;j<16;j++){
      const lo=j/16,hi=(j+1)/16;
      if(j<9||k%4!==0)b.quad(point(a,lo),point(d,lo),point(d,hi),point(a,hi),n,uv,
        k%2?[.5,.7,.41]:[.7,.92,.44]);
      if(k%2===0)glow.quad(point(a-.017,lo,.045),point(a+.017,lo,.045),
        point(a+.017,hi,.045),point(a-.017,hi,.045),n,uv,[1,1,1]);
    }
    glow.quad(point(a,.995,.07),point(d,.995,.07),point(d,1,.09),point(a,1,.09),n,uv,[1,1,1]);
  }
}

function sculpture({box,solid,ground,buf}){
  const [x,z,w,d]=basin;
  const y=Math.max(...[-1,1].flatMap(i=>[-1,1].map(j=>ground(x+i*w/2,z+j*d/2))))+.12;
  box('plain',x,y-1.5,z,w,1.53,d,'#615957');
  box('pondMirror',x,y+.04,z,w-.55,.04,d-.55,'#456061');
  solid(x,z,w,d);
  // A twisted stainless steel ribbon, based on the silhouette in the
  // district panorama. A short support connects its low point to the pool.
  const B=buf('chrome',x,z);
  const point=(t,v)=>{
    const a=t*2.7;
    return new T.Vector3(x+10*t+v*Math.sin(a),y+.39+7.2*t*t+v*Math.sin(a)*.75,z+v*Math.cos(a)+2*t);
  };
  for(let i=-23;i<23;i++){
    const t=i/23,q=(i+1)/23,a=point(t,-2),b=point(t,2),c=point(q,2),d=point(q,-2);
    const n=new T.Triangle(a,b,c).getNormal(new T.Vector3());
    B.quad(a.toArray(),b.toArray(),c.toArray(),d.toArray(),n.toArray(),
      [[0,0],[1,0],[1,1],[0,1]],[.95,.95,.95]);
  }
  box('chrome',x,y+.06,z,1,.39,2,'#c0c4c0');
}

export function northPlaza(tower,api){
  const {mats,night,patch,cv,tx,box,ground,plants,solid}=api;
  const [canvas,g]=cv(952,656);
  g.scale(8,8);
  g.fillStyle='#000';g.fillRect(0,0,119,82);
  const colors=[0x35cfff,0xffae16,0x53ee75];
  for(const [i,[u,v]] of flowers.entries()){
    const x=u-court[0],z=v-court[1];
    const glow=g.createRadialGradient(x,z,1,x,z,9);
    glow.addColorStop(0,'#'+colors[i%3].toString(16));
    glow.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=glow;g.fillRect(x-9,z-9,18,18);
  }
  for(const [i,c] of colors.entries()){
    const m=mats['lily'+i]=new T.MeshStandardMaterial({
      color:0xb8c4b9,emissive:c,emissiveIntensity:0,roughness:.4,side:T.DoubleSide});
    const skin=mats['petal'+i]=new T.MeshStandardMaterial({
      map:mats.hedge.map,roughness:.68,vertexColors:true,side:T.DoubleSide,
      emissive:c,emissiveMap:mats.hedge.map,emissiveIntensity:0});
    night.push([m,2.05],[skin,.36]);
  }
  mats.chrome=new T.MeshStandardMaterial({vertexColors:true,roughness:.14,metalness:.88,side:T.DoubleSide});
  mats.pondMirror=new T.MeshStandardMaterial({vertexColors:true,roughness:.09,metalness:.42});
  const paving=patch(...court,15,plazaTiles,.07).material;
  paving.emissive.set(0xffffff);
  paving.emissiveMap=tx(canvas);
  paving.emissiveIntensity=0;
  night.push([paving,.23]);
  // Low seating walls around the edges leave the open court unobstructed.
  for(const [x,z] of [[410,-994],[438,-997],[483,-994],[511,-982],[506,-931],[455,-924],[401,-955],[469,-966]]){
    const y=ground(x,z);
    box('plain',x,y-.32,z,7.8,.93,2.8,'#e7e0d2');
    box('hedge',x,y+.61,z,7.45,.33,2.4,'#9ba044');
    solid(x,z,7.8,2.8);
    for(const k of [-1,1])box('plain',x,y+.52,z+k*1.4,7.95,.16,.57,'#ab7750');
    for(let j=-4;j<=4;j++)plants.push([x+j*.77,y+.88,z,.78,
      j%3?[.85,1.24,.63]:[4,.22,.68]]);
  }
  for(const [i,p] of flowers.entries())flower(...p,i,api);
  sculpture(api);
  suitesFacade(tower,api);
}
