// The east end of the 湖景居 pedestrian connection through 湖畔豪庭.
// The existing Hupan path reaches x=222. Its 2.084 m tread sits 146 mm
// above the planting. Keep the same station and fall across the join.
import {northGates,northGateLift,northGateCut,clearNorthGate} from './lakeview-north-gates.js';
import {southVerge,vergeItems,vergeSpan} from './lakeview-verge.js';
const axis=x=>697+(237.8-x)*.9/51.2;
const half=x=>1.042+.412*Math.max(0,Math.min(1,(x-226.5)/6));
const curb=z=>238.3-.7*(z-369.9)/500.2-4.5;
const iron='#333834',ivory='#eee8da',stone='#b3a18c',bronze='#604c3c',up=[0,1,0];

export function lakeviewPassagePlan(data){
  if(data.lakeviewPassage||!data.items||!data.hupan||data.roads?.[720]?.[5]?.join()!=='2378,6970,1866,6979'||
    data.roads[621]?.[5]?.join()!=='2383,3699,2376,8701'||data.roads[621][1]!==9)return data;
  const items=data.items.map(t=>{
    const [x,z,k,a]=t;
    // The photographs show parallel cars on the lake side. Keep the
    // original two cars, leaving the villa side and its signs clear.
    if(x===2343&&k===4&&a===0&&(z===6891||z===6953))return [2411,z===6953?7015:z,k,a];
    if(x===2297&&k===2&&z===6959)return [2279,6948,k,a];
    if(x===2297&&k===2&&z===7000)return [2280,7009,k,a];
    if(x===2308&&k===1&&z===6993)return [2278,7022,k,a];
    if(x===2308&&k===1&&z===6937)return [2267,6925,k,a];
    // These original trees are hidden by the replacement villa lots.
    // Replant them on the public lawn next to the old garden walls.
    if(x===1958&&k===0&&z===6884)return [2248,6889,k,a];
    if(x===1857&&k===0&&z===6898)return [2251,7064,k,a];
    if(x===1921&&k===0&&z===6918)return [2241,6936,k,a];
    if(x===1758&&k===0&&z===6951)return [2239,7007,k,a];
    return z>7400?vergeItems(t):clearNorthGate(t);
  });
  return {...data,items,lakeviewPassage:true};
}

export function passageCut(x,z,id){
  return id===621&&x<237&&(z>681&&z<714||northGateCut(z)||z>vergeSpan[0]&&z<vergeSpan[1]);
}
export function passageLift(x,z){
  if(z<540)return northGateLift(x,z);
  if(z>=vergeSpan[0]&&z<=vergeSpan[1]){
    const d=curb(z)-x;
    return d<0||d>3.3?0:d<.16?.176:.018+.154*(3.3-d)/3.15;
  }
  if(x<222||x>233.4||z<681||z>714||x>curb(z))return 0;
  if(Math.abs(z-axis(x))<=half(x))return .146;
  return x>230.05?.018+.154*(x-curb(z)+3.3)/3.15:0;
}

function pavement({buf,ground,lin}){
  const path=(x,d,h)=>[x,ground(x,axis(x)+d*half(x))+h,axis(x)+d*half(x)];
  const panel=(m,p,c,scale=.43,n=up)=>buf(m,p[0][0],p[0][2]).quad(...p,n,
    p.map(([x,,z])=>[x*scale,z*scale]),c);
  const tile=lin('#c3bcaf'),joint=lin('#847d72');
  // Under the pergola the square cream tiles give way to irregular stone.
  // The taper changes at 226.5 and 232.5, the terrain grade at 230.
  // Run the joints continuously between those breaks, under the cross seams.
  for(const [a,count,ends] of [[222,7,[223.45]],[223.45,0,[226.1]],[226.1,35,[226.5,230,232.5,233.4]]]){
    const b=ends.at(-1);
    const quad=(l,r,s,u,h)=>[path(l,s,h),path(l,u,h),path(r,u,h),path(r,s,h)];
    for(let i=0;i<count;i++){
      const x=a+(b-a)*i/count;
      panel('plain',quad(x,x+.009,-1,1,.149),joint);
    }
    let x=a;
    for(const X of ends){
      if(count){
        panel('plain',quad(x,X,-1,1,.146),tile);
        for(let j=1;j<11;j++){
          const d=2*j/11-1;
          panel('plain',quad(x,X,d,d+.008,.148),joint);
        }
      }else panel('hupanStone',quad(x,X,-1,1,.146),[.69,.67,.64],.68);
      for(const s of [-1,1]){
        const edge=[path(x,s,-.052),path(X,s,-.052),path(X,s,.146),path(x,s,.146)];
        panel('plain',s<0?edge.reverse():edge,joint,.4,[0,0,s]);
      }
      x=X;
    }
  }
  // White end markings between the parked saloons on the lake side.
  // Leave the slot opposite the garden walk unoccupied.
  for(const z of [686,692.2,698.4,704.6]){
    for(let i=0;i<3;i++){
      const x=240.02+.74*i,p=(u,d)=>[u,ground(u,z+d)+.162,z+d];
      panel('paint',[p(x,-.049),p(x,.049),p(x+.74,.049),p(x+.74,-.049)],[.77,.75,.71]);
    }
  }
  // Replace the generic high sidewalk with a grass bank and low kerb.
  for(const [a,b] of [[681,695.62],[698.53,714],vergeSpan]){
    const n=Math.ceil((b-a)/1.2);
    for(let i=0;i<n;i++){
      const z=a+(b-a)*i/n,Z=a+(b-a)*(i+1)/n;
      const p=(u,d,h)=>[curb(u)-d,ground(curb(u)-d,u)+h,u];
      panel('hedge',[p(z,3.3,.018),p(Z,3.3,.018),p(Z,.15,.172),p(z,.15,.172)],[.56,.61,.39],1.15);
      panel('plain',[p(z,.16,.176),p(Z,.16,.176),p(Z,0,.176),p(z,0,.176)],joint);
      panel('plain',[p(z,0,-.01),p(z,0,.176),p(Z,0,.176),p(Z,0,-.01)],joint,.4,[1,0,0]);
    }
  }
}

function lantern({box,cyl},x,y,z){
  box('metal',x,y,z,.097,.36,.18,iron);
  box('metal',x+.09,y+.27,z,.2,.04,.05,iron);
  box('plain',x+.169,y+.03,z,.112,.19,.112,'#e0cfac');
  for(const s of [-1,1])box('metal',x+.215,y+.03,z+.056*s,.022,.19,.02,iron);
  cyl('metal',x+.169,y+.22,z,.128,.083,iron,6,.05);
  cyl('metal',x+.169,y-.04,z,.047,.081,iron,6,.104);
}

// Faceted sprays with a raised centre vein, shared by the clay urns
// and the trailing shoots on the front edge of the canopy.
function leaf(W,x,y,z,a,h,r,w,c,side=1){
  const dx=Math.cos(a),dz=Math.sin(a),p=(t,v,b)=>[x+t*r*dx-v*w*dz,y+t*h+b,z+t*r*dz+v*w*dx];
  // Face the single-sided foliage towards daylight. Alternate the hanging
  // leaves to keep their undersides visible on the walk out.
  const points=[p(0,0,0),p(.46,side,-.012),p(1,0,0),p(.46,-side,-.012)];
  const l=side/Math.hypot(h,r),n=[-dx*h*l,r*l,-dz*h*l];
  W.buf('hedge',x,z).quad(...points,n,[[0,0],[.2,0],[.2,.3],[0,.3]],c,undefined,[.65,.8,1,.74]);
}
function pot(W,x,z,compact){
  const h=W.ground(x,z);
  W.cyl('plain',x,h-.04,z,.226,.132,bronze,12,.246);
  W.cyl('plain',x,h+.092,z,.224,.535,'#a28465',14,.358);
  for(const y of [.49,.544,.604])W.cyl('plain',x,h+y,z,.353+(y-.49)*.2,.033,'#ba9b79',14);
  W.cyl('plain',x,h+.626,z,.33,.015,'#3e3628',14);
  for(let i=0;i<(compact?30:49);i++)
    leaf(W,x,h+.636,z,i*2.399,.13+(i%6)*.075,.56-(i%6)*.068,.089,i%2?[.55,1.1,.4]:[.37,.67,.24]);
  W.solid(x,z,.56,.56);
}

function arch(W,compact,mid=axis(224.8)){
  const {box,ground,solid}=W,y=ground(224.8,mid)+.146;
  for(const s of [-1,1]){
    const z=mid+s*1.67;
    for(const x of [223.72,225.8]){
      const h=ground(x,z);
      box('plain',x,h-.14,z,.438,y+2.54-h,.438,stone);
      box('plain',x,h-.09,z,.548,.61,.548,'#a59181');
      for(const [d,b,H] of [[h+.49,.58,.07],[h+.56,.505,.066],[y+2.15,.505,.079],[y+2.229,.57,.113],[y+2.342,.636,.085]])
        box('plain',x,d,z,b,H,b,ivory);
      solid(x,z,.536,.536);
      if(x===225.8)lantern(W,x+.22,y+1.52,z);
    }
    box('plain',224.76,y+2.427,z,2.76,.206,.208,bronze);
    pot(W,226.68,mid+1.87*s,compact);
  }
  for(let i=0;i<8;i++){
    const x=223.4+.39*i;
    box('plain',x,y+2.627,mid,.153,.166,4.12,'#4b382c');
    box('hedge',x,y+2.745,mid,.424,.214+.055*Math.sin(i*3.5),4.09,'#7f854a');
  }
  const random=W.rng(720);
  for(let i=0;i<35;i++){
    const z=mid-1.975+.116*i;
    const length=.085+.19*random();
    box('hedge',226.25+random()*.055,y+2.765-length,z,.167,length+.058,.163,'#768745');
  }
  // Cross two narrow double-sided strips through each trailing spray.
  const vine=W.buf('plain',226.35,mid),bark=W.lin('#564b29');
  for(let i=0;i<(compact?54:91);i++){
    const z=mid+(random()-.5)*4.1,length=.21+random()*.31+(Math.abs(z-mid)>1.05?.46:0);
    const x=226.31+random()*.072;
    const top=y+2.93,foot=top-length;
    for(const s of [-1,1]){
      const a=[x-.006,foot,z-.006*s],b=[x+.006,foot,z+.006*s];
      vine.quad(a,b,[b[0],top,b[2]],[a[0],top,a[2]],[-s*Math.SQRT1_2,0,Math.SQRT1_2],
        [[0,0],[.006,0],[.006,length/3],[0,length/3]],bark);
    }
    for(let j=0;j<5;j++)leaf(W,x,y+2.93-length*j/4,z,(j%2?1:-1)*.78,-.103,.131,.053,
      j%2?[.8,.99,.4]:[.5,.72,.29],j%2?-1:1);
  }
}

// Short masonry returns join the older Hupan walls to the portal. A
// fieldstone facing and capped piers continue along the public verge.
function gardens(W,compact){
  const {ground,box,solid,buf,cyl}=W,z0=axis(224.8);
  for(const [s,end,start] of [[-1,692.6,679.1],[1,700.7,713.3]]){
    const a=z0+1.67*s,b=(a+end)*.5,y=ground(222,b);
    box('plain',222.8,y-.22,a,1.82,2.74,.24,ivory);
    box('plain',222.8,y+2.52,a,1.87,.085,.29,stone);
    solid(222.8,a,1.82,.24);
    box('plain',222,y-.22,b,.23,2.74,Math.abs(end-a)+.18,ivory);
    solid(222,b,.23,Math.abs(end-a));
    for(let i=0;i<5;i++){
      const z=a+(start-a)*i/5,Z=a+(start-a)*(i+1)/5,h=ground(222,z),H=ground(222,Z);
      const pts=[[222.148,h-.14,z],[222.148,h+1.89,z],[222.148,H+1.89,Z],[222.148,H-.14,Z]];
      if(s<0)pts.reverse();
      buf('hupanStone',222,z).quad(...pts,[1,0,0],pts.map(([,v,u])=>[u*.23,v*.75]),[.88,.82,.71]);
      box('plain',222.19,h-.2,z,.38,2.54,.37,ivory);
      box('plain',222.19,h+2.34,z,.44,.08,.45,stone);
      const pitch=Math.atan((h-H)/(Z-z));
      if(compact)box('plain',222,(h+H)*.5-.19,(z+Z)*.5,.229,2.73,Math.abs(Z-z)+.018,ivory,0,pitch);
      box('plain',222.14,(h+H)*.5+1.88,(z+Z)*.5,.34,.1,Math.hypot(Z-z,H-h),stone,0,pitch);
      const mid=(z+Z)/2;
      box('hedge',222.61,ground(222.61,mid)-.05,mid,.72,1+.14*Math.cos(i),Math.abs(Z-z)+.04,'#9aba68');
    }
    // Black garden lights on both sides of the approach.
    for(const x of [219.8,229.94]){
      const z=axis(x)+s*1.69,h=ground(x,z);
      cyl('metal',x,h-.1,z,.081,.785,iron,9);
      for(let j=0;j<3;j++){
        cyl('plain',x,h+.685+j*.038,z,.078,.019,'#b9b6a1',9);
        cyl('metal',x,h+.704+j*.038,z,.086,.019,iron,9);
      }
      cyl('metal',x,h+.796,z,.084,.071,iron,9,.034);
      solid(x,z,.16,.16);
    }
    // The verge has alternating tufts and rounded banks of shrubs.
    for(let i=0;i<6;i++){
      const x=226.75+1.64*Math.cos(i*1.8),z=z0+s*(4.6+i*1.21);
      const r=.67+(i%3)*.139,h=ground(x,z);
      for(let k=0;k<3;k++){
        const w=r*(1-k*k*.073);
        cyl('hedge',x,h-.06+k*.219,z,w,.22,i%2?'#aaba68':'#709051',9,k===2?.13:w*.97);
      }
    }
    // Colourful ground cover in front of the clipped lawn.
    for(let i=0;i<(compact?14:23);i++){
      const x=225.1+(i%5)*.72,z=z0+s*(3.29+Math.sin(i*2.4)*.6+.177*i);
      const h=ground(x,z);
      for(let j=0;j<12;j++)leaf(W,x,h+.035,z,j*2.39,.186+.07*(j%4),.31+.03*(11-j),.091,
        i%5?[1.22,1.36,.5]:[1.8,.23,.54]);
    }
  }
}

// The backs of both road signs are visible when leaving the garden.
function backing(W,x,y,z,a,outline){
  const s=Math.sin(a),c=Math.cos(a);
  const p=([u,v])=>[x+c*u-.015*s,y+v,z-s*u-.015*c];
  const b=W.buf('metal',x,z),centre=p([0,0]);
  for(let i=0;i<outline.length;i++)
    b.quad(centre,p(outline[i]),p(outline[(i+1)%outline.length]),centre,[-s,0,-c],
      [[0,0],[0,1],[1,1],[0,0]],[.38,.4,.4]);
}

function markers(W){
  const {box,cyl,ground,solid,sign}=W;
  // The middle of the three sockets is lowered for through riding.
  const x=232.55;
  for(const s of [-1,0,1]){
    const z=axis(x)+s*1.414,y=ground(x,z)+.146;
    cyl('metal',x,y-.026,z,.084,.032,iron,12);
    cyl('metal',x,y+.006,z,.063,.017,'#adaca3',12);
    if(!s)continue;
    cyl('metal',x,y+.023,z,.054,.873,'#b8b9b1',12);
    cyl('metal',x,y+.896,z,.058,.018,ivory,12,.047);
    solid(x,z,.119,.119);
  }
  const px=230.88,pz=axis(px)+2.46,py=ground(px,pz);
  for(const offset of [-.46,.46])box('metal',px,py-.097,pz+offset,.047,1.285,.044,iron);
  box('metal',px,py+.66,pz,.056,.55,1,ivory);
  sign(['湖 景 居','LAKE VIEW'],px+.03,py+.935,pz,Math.PI/2,.966,.516,
    {bg:'#13534f',fg:ivory,fill:.684,weight:600,pixelsPerMetre:236,glow:.07});
  solid(px,pz,.099,1);
  const X=228.46,Z=axis(X)-1.86,Y=ground(X,Z);
  cyl('metal',X,Y-.13,Z,.033,1.365,iron,8);
  solid(X,Z,.087,.087);
  backing(W,X+.038,Y+1.094,Z,Math.PI*.5,Array.from({length:20},(_,i)=>
    [.311*Math.sin(i*Math.PI/10),.311*Math.cos(i*Math.PI/10)]));
  sign('',X+.038,Y+1.094,Z,Math.PI*.5,.624,.624,{pixelsPerMetre:182,glow:.04,draw(g,w,h){
    for(const [r,c] of [[.5,'#eee9dc'],[.481,'#bf2c32']]){
      g.fillStyle=c;g.beginPath();g.arc(w/2,h/2,w*r,0,2*Math.PI);g.fill();
    }
    g.fillStyle='#fbf7e8';g.fillRect(.145*w,.427*h,.71*w,.146*h);
  }});
  const u=232.36,v=axis(u)+2.852,h=ground(u,v);
  cyl('metal',u,h-.13,v,.039,2.354,'#355b4b',10);
  solid(u,v,.092,.092);
  backing(W,u+.015,h+1.97,v-.051,2.85,[[0,.336],[.373,-.336],[-.373,-.336]]);
  sign('',u+.015,h+1.97,v-.051,2.85,.766,.69,{pixelsPerMetre:196,glow:.04,draw(g,w,H){
    g.scale(w,H);
    const triangle=(s,c)=>{
      g.fillStyle=c;g.beginPath();g.moveTo(.5,s);g.lineTo(1-s,1-s);g.lineTo(s,1-s);g.fill();
    };
    triangle(.012,'#262826');triangle(.094,'#e3a631');
    g.fillStyle='#222320';
    for(let j=0;j<4;j++){
      const a=.238+.133*j;
      g.beginPath();g.moveTo(a,.762);g.lineTo(a+.066,.762);g.lineTo(a+.107,.851);g.lineTo(a+.04,.851);g.fill();
    }
    g.beginPath();g.arc(.53,.38,.049,0,Math.PI*2);g.fill();
    g.lineWidth=.045;g.strokeStyle='#222320';g.lineCap='round';
    for(const [a,b,c,d] of [[.512,.467,.472,.587],[.387,.523,.512,.467],[.512,.467,.618,.564],[.472,.587,.367,.71],[.472,.587,.605,.712]]){
      g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();
    }
  }});
}

export function lakeviewPassage(W,compact){
  pavement(W);
  gardens(W,compact);
  arch(W,compact);
  markers(W);
  northGates(W,compact,arch);
  southVerge(W,compact,leaf);
}
