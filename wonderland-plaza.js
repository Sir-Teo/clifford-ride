// Clifford Suites and the north plaza. See docs/wonderland-model.md.
import * as T from './lib/three.module.min.js';
import {basin,sculpture} from './wonderland-basin.js';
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

export function onPlaza({x,z,k}){
  if(k===3)return false;
  const [a,b,c,d]=court;
  return x>a&&x<c&&z>b&&z<d||
    Math.abs(x-basin[0])<basin[2]/2+2&&Math.abs(z-basin[1])<basin[3]/2+2||
    x>513&&x<554&&z>-991&&z< -923;
}

export function suitesFacade(tower,{box,sign,buf,ground,RB,mats}){
  const {p,lo,top}=tower;
  // The compact renderer has a solid glass material without the tower
  // atlas. Supply blue glazing and the missing intermediate stiles.
  const simple=mats?.glass&&!mats.glass.map;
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
      glass(y,sill,2,.11,simple?[.02,.045,.068]:[.76,.74,.69]);
      glass(sill,h,15,d,simple?[.029,.108+.012*(j%3),.185]:[.79+.02*(j%4),.99,1.2]);
      if(simple){
        block(s,sill,d+.04,.062,h-sill,.084,'#254156');
        block(s,y,.17,.089,sill-y,.09,'#31343b');
        block(s,(y+sill)/2,.17,w,.19,.11,'#574c41');
      }
      block(a,sill,d*.5,.21,h-sill,d+.22,j%3?steel:bronze);
      block(s,h-.13,d*.5,w,.16,d+.12,steel);
      block(a,y,.2,.31,sill-y,.58,base,'plain');
      if(!j||j===bayCount-1)block(s,y,.24,w-.07,sill-y,.55,base,'plain');
    }
    block(L/2,sill-.37,.32,L+.48,.41,.87,steel);
    block(L/2,sill-.6,.31,L+.44,.22,.8,base);
    for(let j=1;j<15;j++)block(L/2,sill+j*(top-sill)/15-.2,.21,L,.39,.08,'#354052');
    if(north){
      // Two recessed rose panels and a six-light turquoise strip are
      // distinct from the windows above the hotel lobby.
      const y=ground(x,z),H=sill-y;
      block(2*w,y-.3,.57,4*w+.26,H+.18,.61,'#342927','plain');
      for(const c of [w,3*w]){
        const h=H-2.16;
        block(c,y+.83,.89,2*w-1.14,h,.16,'#b77b6a','plain');
        block(c,y+.83+h*.44,.99,2*w-1.14,.038,.043,'#f3ce9f');
        for(let j=-2;j<=2;j++)block(c+j*1.05,y+.83,.99,.035,h,.04,'#714a42');
      }
      for(const s of [.23,2*w,4*w-.23]){
        block(s,y-.28,.93,.47,H+.05,.56,'#49302b');
        block(s,y+1.61,1.25,.285,1.14,.21,'#bb8c59');
        block(s,y+1.68,1.37,.18,1,.052,'#ffe6ad','poolLamp');
      }
      block(2*w,sill-.32,.84,4*w+.38,.13,1.02,'#edd6b4');
      block(5.8*w,sill-3.09,.37,3.25*w,2.14,.54,'#352825','plain');
      for(let j=0;j<6;j++){
        const s=5.8*w+(j-2.5)*.88;
        block(s,sill-2.7,.68,.79,1.02,.135,'#54b5c3','white');
        block(s,sill-2.73,.76,.83,.048,.074,'#d9c6ad');
      }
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
    for(let j=-4;j<=4;j++)plants.push([x+j*.77,z,y+.88,.78,
      j%3?[.85,1.24,.63]:[4,.22,.68]]);
  }
  for(const [i,p] of flowers.entries())flower(...p,i,api);
  sculpture(api);
  suitesApron(api);
  suitesFacade(tower,api);
}

// Dotted paving and diamond inlays on the forecourt, with a blue-grey
// strip returning along the east arrival side.
function suitesApron({ground,patch,box,solid,plants}){
  patch(515,-999.6,556,-984.9,24,(g,w,d)=>{
    g.fillStyle='#dcc5aa';g.fillRect(0,0,w,d);
    g.fillStyle='#8f989e';g.fillRect(30,0,11,d);
    for(let i=0;i<w;i++)for(let j=0;j<d;j++){
      g.strokeStyle='rgba(89,71,58,.38)';g.lineWidth=.032;
      g.strokeRect(i,j,1,1);
      g.fillStyle=i<30?'#935f4c':'#646e78';
      g.fillRect(i-.12,j-.12,.24,.24);
    }
    g.lineWidth=.16;g.strokeStyle='#9b624c';
    for(const u of [6,15,24]){
      g.save();g.translate(u,5);g.rotate(Math.PI/4);
      g.strokeRect(-1.55,-1.55,3.1,3.1);
      g.restore();
    }
  },.076);
  for(const [x,z,w,d] of [[524,-987.4,8.4,2.6],[539,-987.6,9.6,1.93],[550.6,-987.1,3.7,3.7]]){
    const y=ground(x,z);
    box('plain',x,y-.4,z,w,1.02,d,'#cfbb97');
    box('plain',x,y+.62,z,w+.06,.11,d+.06,'#f4e5c7');
    box('hedge',x,y+.73,z,w-.33,.42,d-.33,'#819443');
    solid(x,z,w,d);
    for(let j=0;j<w-1;j++)
      plants.push([x-w/2+.74+j,z+.44*Math.sin(j),y+1.11,.78,j%3?[.7,1,.46]:[3,.3,.19]]);
  }
}
