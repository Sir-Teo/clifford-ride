// 毓秀小学, 晋景路. Metres in the ride's east/south axes.
// The teaching block and the detached south hall retain the two mapped rings.
import {preserveWest} from './terrain-edge.js';
const hash=a=>a?.reduce((h,v)=>Math.imul(h,31)+v|0,0);
export function yuxiuModel(data,terrain,box){
  const school=data.buildings?.[5772],hall=data.buildings?.[5767];
  if(data.yuxiu||school?.[0]!==7||school[1]!==5||hall?.[0]!==7||hall[1]!==2||
    hash(school[4])!==-1736997752||hash(hall[4])!==1557755292||
    hash(data.roads?.[14]?.[5])!==-1041765977||hash(data.roads?.[20]?.[5])!==-424115899||
    hash(data.roads?.[474]?.[5])!==-959827168||
    !data.sport?.some(s=>s.join(',')==='track,-1097,164,-1013,212')||
    !data.sport?.some(s=>s.join(',')==='courts,-1095,132,-1022,160'))return data;
  // The field terrace in the coarse elevation grid used to extend halfway
  // across the drive. Keep the road and sidewalk west of x = −1111 unchanged.
  if(terrain?.step===12&&box?.[0]===-2350&&box[2]===-1900){
    const {H,nx}=terrain;
    preserveWest(terrain,(-1114-box[0])/12,(80-box[2])/12,4,.25);
    for(const [i,h] of [28.4,29.92,31.38,32.61,33.05,33.05,33.05].entries()){
      const x=-1102+i*12;
      for(const z of [92,104,116]){
        if(z===92&&x> -1066)continue;
        H[(z-box[2])/12*nx+(x-box[0])/12]=h+(z-104)*(x< -1066?.016:0);
      }
    }
  }
  return {...data,yuxiu:{school,hall}};
}
const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const drive=[[-1114,98],[-1114,108],[-1016,126],[-1005,126],[-1005,116]];
const walks=[rect(-1016,120,-1000,183),rect(-1016,178,-944,186),
  rect(-970,161,-966,178),rect(-985,140,-951,164),rect(-976,185,-970,222)];
const beds=[rect(-1009,145,-1004,167),rect(-1002,189,-978,201),
  rect(-984.3,141,-977,143.3),rect(-959,141,-951.7,143.3)];
function canopy(){
  const plants=[{x:-1019,z:123,k:0,s:1.46},{x:-1001,z:122,k:0,s:1.52}];
  for(let x=-1095;x<=-985;x+=8.9)plants.push({x,z:217,k:0,s:.75+.12*Math.sin(x)});
  for(let z=133;z<215;z+=8.6)plants.push({x:-1104,z,k:0,s:.77+.12*Math.cos(z)});
  for(let x=-1098;x<-1021;x+=8.8)plants.push({x,z:106+(x+1114)*.177-10,k:0,s:.83});
  for(let z=132;z<=173;z+=8)plants.push({x:-1003,z,k:0,s:.74});
  return plants;
}
export const yuxiuMap={decks:[drive,...walks],beds,courts:[],trees:canopy()};
export function atYuxiu({x,z}){
  return x>=-1114&&x<=-934&&z>=96&&z<=222&&
    (z>=125||x< -992&&z>96+.177*(x+1110)&&z<111+.19*(x+1110));
}

const first=38.03,pitch=3.56,roof=first+4*pitch,stage=33.79,gym=33.06;
const ivory='#eadac0',stone='#bba98d',white='#fff9eb',shadow='#635e54',slate='#465456',ochre='#b17343';
const roomUV=[[.004,.004],[.246,.004],[.246,.246],[.004,.246]];
const uv=[[0,0],[1,0],[1,1],[0,1]];
const panes=['#8eaca7','#aeb9aa','#6f9194','#bfd0c6','#88a2a1'];
function front({box,buf,lin},x,z,X,Z){
  const L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L,yaw=Math.atan2(-v,u);
  const point=(a,y,d)=>[x+u*a-v*d,y,z+v*a+u*d];
  const block=(a,y,d,w,h,b,c,m='plain')=>box(m,...point(a,y,d),w,h,b,c,yaw);
  function pane(a,b,y,Y,d,c,id){
    buf(id==null?'plain':'dquPane',x,z).quad(point(a,y,d),point(b,y,d),point(b,Y,d),point(a,Y,d),
      [-v,0,u],id==null?uv:roomUV,lin(c),id);
  }
  return {L,block,pane,point,yaw};
}

// Outer brise-soleil, classroom transoms and tall stair lights at the ends.
function classes(env,edge,index,base,floors,h,wide){
  const {L,block,pane}=front(env,...edge);
  const n=Math.max(1,Math.round(L/(wide?5:4))),w=L/n;
  block(L/2,base,.04,L,.35,.26,stone);
  for(let j=0;j<floors;j++){
    const y=base+j*h;
    block(L/2,y+h-.26,.24,L+.5,.18,.76,white);
    block(L/2,y+h-.36,.07,L,.095,.32,shadow);
    for(let i=0;i<n;i++){
      const id=(j*97+index*17+i*37)%227,stairs=!wide&&n>6&&(i===1||i===n-2);
      const a=w*i+.35,b=w*(i+1)-.35,sill=y+(stairs?.26:wide?1.37:.82),top=y+h-.62;
      const c=panes[id%5],mid=(a+b)/2;
      pane(a-.1,b+.1,sill-.06,top+.09,.03,shadow);
      pane(a,b,sill,top,.048,c,id);
      block(mid,sill-.107,.078,b-a+.26,.1,.35,white);
      block(mid,top+.04,.13,b-a+.26,.12,.51,stone);
      pane(a,b,top-.53,top-.46,.081,slate);
      for(const t of [.25,.5,.75]){
        const X=a+(b-a)*t;
        pane(X-.032,X+.032,sill,top,.079,t===.5?white:slate);
      }
      if(stairs)block(a-.23,y,.18,.21,h,.46,ochre);
      if((i%2===0||wide)&&i)block(a-.35,y,.14,.24,h-.23,.42,white);
    }
  }
  const top=base+h*floors;
  block(L/2,top,-.076,L,.76,.22,ivory);
  block(L/2,top+.76,-.08,L+.18,.095,.38,white);
  for(const i of [1.2,L-1.2])block(i,base,.126,.106,top-base,.12,'#9b9689','metal');
}

function gallery(env,edge,i){
  const {L,block,pane,point}=front(env,...edge);
  const n=Math.round(L/4),w=L/n;
  // The circulation deck projects into the light well by 1.65 m. Only
  // slim supporting piers meet the ground, leaving the shaded arcade open.
  for(let j=0;j<4;j++){
    const y=first+j*pitch;
    block(L/2,y,.73,L,.24,1.84,white);
    block(L/2,y+.24,1.53,L,.58,.13,stone);
    block(L/2,y+.8,1.53,L,.075,.19,white);
    for(const h of [.98,1.25])block(L/2,y+h,1.53,L,.05,.05,slate,'metal');
    for(let k=0;k<n;k++){
      const a=w*k+.32,b=w*(k+1)-.32,door=k%2===0,id=i*36+j*17+k;
      const sill=y+(door?.25:1.22);
      pane(a,b,sill,y+3.02,.041,slate);
      if(door){
        pane(a+.095,a+1.21,y+.31,y+2.63,.065,'#5d857d');
        pane(a+.27,a+1.03,y+1.48,y+2.46,.074,'#9bbdb5',id);
      }
      const l=door?a+1.3:a+.09;
      pane(l,b-.09,y+1.31,y+2.91,.07,panes[id%5],id);
      pane((l+b)/2-.08,(l+b)/2,y+1.29,y+2.94,.088,white);
      block(a+w*.4,y+.84,1.53,.04,.44,.04,slate,'metal');
    }
  }
  for(let k=0;k<=n;k++){
    const x=k===n?L-.16:k===0?.16:w*k;
    const [X,,Z]=point(x,stage,1.43),base=env.ground(X,Z)-.19;
    block(x,base,1.43,.27,roof-base,.27,white);
    env.solid(X,Z,.27,.27);
  }
  block(L/2,roof-.24,.84,L+.18,.33,2,white);
  block(L/2,roof+.09,1.46,L,.54,.25,ivory);
  block(L/2,roof+.63,1.46,L+.1,.08,.34,white);
}
const outer=[[-1000,178,-970,178],[-966,178,-936,178],[-936,178,-936,126],
  [-936,126,-1000,126],[-1000,126,-1000,178]];
const inner=[[-985,140,-951,140],[-951,140,-951,164],[-951,164,-985,164],[-985,164,-985,140]];
function teaching(env){
  const {box,solid,cyl,ground,sign}=env;
  const wings=[[-1000,126,-936,140],[-1000,140,-985,164],[-951,140,-936,164],[-1000,164,-970,178],[-966,164,-936,178]];
  for(const [x,z,X,Z] of wings){
    const w=X-x,d=Z-z,a=(x+X)/2,b=(z+Z)/2;
    box('plain',a,first,b,w,roof-first,d,ivory);
    box('plain',a,roof,b,w-.02,.04,d-.02,'#847e70');
    // Ground floor is recessed behind the columns. Leave both sides
    // of the four-metre portal accessible, including the daylight court.
    box('plain',a,27,b,w-4,first-27,d-4,stone);
    solid(a,b,w-4,d-4);
    box('plain',a,first-.37,b,w+.025,.37,d+.025,white);
  }
  for(const edge of [...outer,...inner.slice(0,2),[-951,164,-966,164],[-970,164,-985,164],
    inner[3],[-970,178,-970,164],[-966,164,-966,178]]){
    const {block,L,point}=front(env,...edge);
    const n=Math.round(L/4.2);
    for(let i=0;i<n;i++){
      const u=(i+.5)*L/n,[x,,z]=point(u,0,-.39),base=ground(x,z)-.34;
      block(u,base,-.39,.55,first-.36-base,.55,white);
      block(u,base,-.39,.62,stage+.27-base,.62,stone);
      block(u,first-.56,-.39,.83,.2,.86,ivory);
      solid(x,z,.59,.59);
      block(u,33.88,-1.96,L/n-.82,3.05,.14,'#3f5555','lobbyGlass');
      block(u,33.86,-1.865,.074,3.1,.07,'#b5c3bf','metal');
      block(u,36.37,-1.87,L/n-.82,.09,.07,'#b5c3bf','metal');
    }
  }
  for(const [i,edge] of outer.entries())classes(env,edge,i,first,4,pitch,false);
  for(const [i,edge] of inner.entries())gallery(env,edge,i);
  // Roof link above the open slot on the southern side.
  box('plain',-968,first-.39,171,4.02,roof-first+.39,14,'#b59166');
  for(let j=0;j<4;j++){
    box('plain',-968,first+j*pitch+.55,178.09,3.62,2.43,.22,'#476467','lobbyGlass');
    for(let k=-1;k<2;k++)box('metal',-968+k,first+j*pitch+.55,178.23,.07,2.43,.08,white);
  }
  box('plain',-968,roof,171,4,.048,14,'#817969');
  box('plain',-968,roof,177.88,4,.85,.26,ivory);
  box('plain',-968,first-.64,178.49,9.7,.32,2,white);
  box('plain',-968,first-.36,178.65,9.5,.91,.19,slate);
  sign('毓秀小学',-968,first+.09,178.77,0,5.2,.82,{fg:'#fff4ce',fill:.86});
  for(const x of [-993,-943]){
    box('plain',x,roof,134,6.8,2.56,5,ivory);
    box('plain',x,roof+2.56,134,7.4,.2,5.54,white);
    for(const t of [-1,1]){
      box('metal',x+1.41*t,roof+.79,136.55,2.04,1.07,.14,slate);
      for(let j=0;j<5;j++)box('metal',x+1.41*t,roof+.88+j*.19,136.67,2.16,.06,.13,'#aba896');
    }
    for(const z of [152,155,158])cyl('metal',x,roof,z,.67,1.22,'#aaa696',12);
  }
  for(let i=0;i<6;i++){
    const x=-984+i*6.4;
    box('plain',x,roof,131,5,.41,3,'#5b6162');
    box('metal',x,roof+.41,131,5.2,.13,3.15,'#a4b3b4');
  }
}

function hall(env){
  const {box,solid}=env;
  const h=4.65,base=gym+4.02;
  box('plain',-952.5,27,197,35,gym-27,22,'#98836e');
  box('plain',-952.5,gym,197,35,base+h-gym,22,ivory);
  solid(-952.5,197,35,22);
  const walls=[[-970,208,-935,208],[-935,208,-935,186],[-935,186,-970,186],[-970,186,-970,208]];
  for(const [i,edge] of walls.entries()){
    const {block,L}=front(env,...edge);
    classes(env,edge,i,base,1,h,true);
    const n=i%2?5:7;
    for(let j=0;j<n;j++){
      const x=(j+.5)*L/n,entrance=i===3&&j===2;
      block(x,gym+(entrance?0:1),.06,L/n-.86,entrance?3.37:2.37,.21,'#5b7675','lobbyGlass');
      block(x,gym,.19,.087,3.37,.09,white);
      block(x,gym+2.76,.19,L/n-.81,.088,.09,white);
      block(j*L/n+.17,30,.07,.35,base+h-30,.43,white);
    }
  }
  box('plain',-971.15,gym+3.68,197,3.2,.28,8.1,white);
  for(const z of [193.73,200.27]){
    box('metal',-972.25,31,z,.19,gym+3.68-31,.19,slate);
    solid(-972.25,z,.19,.19);
  }
  for(let i=0;i<22;i++)box('metal',-952.5,base+h,186.5+i,34.58,.095,.94,'#fbefda');
}

function field({patch,speck,schoolGoal,ground,cyl,solid,ball,box}){
  patch(-1097,164,-1013,212,18,(g,w,d)=>{
    const r=d/2,a=r,b=w-r,m=d/2;
    function oval(R,color){
      g.beginPath();g.arc(b,m,R,-Math.PI/2,Math.PI/2);g.arc(a,m,R,Math.PI/2,Math.PI*1.5);g.closePath();
      g.fillStyle=color;g.fill();
    }
    g.fillStyle='#ac5141';g.fillRect(0,0,w,d);
    oval(23.55,'#b75d50');
    g.strokeStyle='#eddccd';g.lineWidth=.082;
    for(let i=0;i<=5;i++){oval(23.55-1.11*i,'#b75d50');g.stroke()}
    for(let i=0;i<5;i++){
      const x=58-i*2.9;
      g.fillStyle='#f7e9d5';g.fillRect(x,42.02+i*1.11,.12,1.01);
      g.font='bold 0.78px sans-serif';g.fillText(String(i+1),x+.38,42.84+i*1.11);
    }
    oval(17.93,'#6f8748');
    g.save();g.clip();
    for(let i=0;i<8;i++){g.fillStyle='#778d50';g.fillRect(6+i*9,5,4.5,38)}
    g.strokeStyle='#f4f2d8';g.lineWidth=.097;
    g.strokeRect(13,10,58,28);
    for(const x of [13,63])g.strokeRect(x,17,8,14);
    g.beginPath();g.arc(42,24,4.6,0,Math.PI*2);g.stroke();
    g.fillStyle='#f4f2d8';g.fillRect(41.95,10,.1,28);
    for(const x of [19,42,65]){g.beginPath();g.arc(x,24,.16,0,Math.PI*2);g.fill()}
    g.restore();speck(g,w,d,18000,.05);
  },.088,.91,false);
  for(const s of [-1,1]){
    const x=-1055+s*29;
    schoolGoal(x,ground(x,188)+.1,188,s,0,4.8,2);
  }
  const x=-1018,z=146,y=ground(x,z);
  box('plain',x,y-.1,z,2.51,.34,4.2,stone);solid(x,z,2.51,4.2);
  box('plain',x,y+.24,z,2.1,.33,3.79,ivory);
  cyl('metal',x,y+.57,z,.095,11.21,'#e2e0d8',12,.049);
  ball('metal',x,y+11.8,z,.131,'#e3b053');
  for(const z of [130,159,214])for(const x of [-1098,-1018]){
    const y=ground(x,z);
    cyl('metal',x,y-.2,z,.16,9.7,slate,10,.088);solid(x,z,.29,.29);
    box('metal',x,y+9.19,z,.13,.14,2.3,slate);
    const r=x===-1098?1:-1;
    for(let i=-1;i<=1;i++){
      box('metal',x,y+9.25,z+i*.76,.36,.63,.68,slate,0,0,-r*.32);
      box('white',x+r*.185,y+9.29,z+i*.76,.046,.51,.57,white,0,0,-r*.32);
    }
  }
}

// Ride heights use the same quadrilaterals as the paving, with no flat deck
// across the drop towards the western road.
function within(poly,x,z){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
  }
  return inside;
}
export function yuxiuLift(x,z){
  if(x< -1114||x> -934||z<97||z>223)return 0;
  if(x>=-1097&&x<=-1013&&z>=164&&z<=212)return .088;
  if(x>=-1095&&x<=-1022&&z>=132&&z<=160)return .06;
  if(within(drive,x,z))return .105;
  return walks.some(p=>within(p,x,z))?.086:0;
}

// Railing follows the hill between masonry posts. The two street
// openings line up with the uphill drive and the walk to the arcade.
function boundary({ground,buf,lin,box,walls},x,z,X,Z){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/3.4),dx=(X-x)/n,dz=(Z-z)/n;
  const yaw=Math.atan2(-dz,dx),normal=[Math.sin(yaw),0,Math.cos(yaw)];
  walls.push([x,z,X,Z]);
  for(let i=0;i<=n;i++){
    const a=x+i*dx,b=z+i*dz,y=ground(a,b);
    box('plain',a,y-.42,b,.33,2.15,.33,ivory,yaw);
    box('plain',a,y+1.73,b,.43,.105,.43,white,yaw);
    if(i===n)break;
    const h=ground(a+dx,b+dz);
    const rail=(k,l,m,c)=>buf(m,a,b).quad([a,y+k,b],[a+dx,h+k,b+dz],
      [a+dx,h+l,b+dz],[a,y+l,b],normal,[[0,0],[2,0],[2,1],[0,1]],lin(c));
    rail(.32,1.56,'rail','#394b45');
    const span=Math.hypot(dx,dz);
    box('plain',a+dx/2,(y+h)/2-.37,b+dz/2,Math.hypot(span,h-y)+.1,.72,.26,
      stone,yaw,0,Math.atan2(h-y,span));
  }
}

function sculpture({buf,lin},x,y,z){
  const metal=buf('metal',x,z);
  for(let k=0;k<3;k++){
    const angle=2*Math.PI*k/3;
    function pt(t,side,face){
      const a=angle+t*1.57,r=.38+1.26*t*t+side*(.11+.28*Math.sin(Math.PI*t));
      return [x+Math.cos(a)*r-Math.sin(a)*face*.092,y+1+t*3.75,z-Math.sin(a)*r-Math.cos(a)*face*.092];
    }
    const tint=lin(['#af4225','#d18c38','#598785'][k]);
    for(let i=0;i<28;i++){
      const ring=t=>[pt(t,1,-1),pt(t,1,1),pt(t,-1,1),pt(t,-1,-1)];
      const low=ring(i/28),high=ring((i+1)/28);
      function surface(a,b,c,d){
        const [u,v,w]=b.map((x,i)=>x-a[i]),[U,V,W]=d.map((x,i)=>x-a[i]);
        const n=[v*W-w*V,w*U-u*W,u*V-v*U],length=Math.hypot(...n);
        metal.quad(a,b,c,d,n.map(j=>j/length),uv,tint);
      }
      for(let j=0;j<4;j++)surface(low[j],low[(j+1)%4],high[(j+1)%4],high[j]);
      if(i===27)surface(...high);
    }
  }
}

function groundworks(env){
  const {patch,speck,cyl,ground,box,ball,solid,sign}=env;
  function paving(x,z,X,Z,polys,lift){
    patch(x,z,X,Z,9,(g,w,d)=>{
      for(const p of polys){
        g.beginPath();
        for(const [u,v]of p)g.lineTo(u-x,v-z);
        g.closePath();g.fillStyle='#ccbea6';g.fill();
        g.save();g.clip();
        g.strokeStyle='#a99b86';g.lineWidth=.07;g.beginPath();
        for(let u=0;u<=w;u+=1.42){g.moveTo(u,0);g.lineTo(u,d)}
        for(let v=0;v<=d;v+=1.42){g.moveTo(0,v);g.lineTo(w,v)}
        g.stroke();g.lineWidth=.72;g.strokeStyle='#a9896f';g.beginPath();
        for(const [u,v]of p)g.lineTo(u-x,v-z);
        g.closePath();g.stroke();
        speck(g,w,d,4800,.049);g.restore();
      }
    },lift,.89,false);
  }
  paving(-1114,98,-1005,126,[drive],.105);
  paving(-1016,120,-944,222,walks,.086);
  // Three rising leaves in the open light well.
  const x=-968,z=151,y=ground(x,z)+.12;
  cyl('plain',x,y-.28,z,2.64,.5,stone,24);solid(x,z,4.26,4.26);
  cyl('plain',x,y+.22,z,2.26,.22,ivory,24);
  cyl('plain',x,y+.44,z,1.32,.69,slate,12,.93);
  sculpture(env,x,y,z);
  ball('metal',x,y+4.06,z,.54,'#e6ba61');
  // Entrance line across the north walk, with two mature trees at the jambs.
  for(const x of [-1016.3,-1003.7]){
    const y=ground(x,122);
    box('plain',x,y-.48,122,1.3,4.46,1.36,stone);solid(x,122,1.3,1.36);
    box('plain',x,y+3.98,122,1.58,.26,1.58,white);
    box('metal',x,y+.65,121.26,.37,2.51,.17,slate);
  }
  box('plain',-1010,37.12,122,15,.91,2.8,ivory);
  box('metal',-1010,38.03,122,15.5,.16,3.3,slate);
  sign('番禺区毓秀小学',-1010,37.56,120.56,Math.PI,8.4,.91,{fg:'#824629',fill:.83});
  // Western street marker outside the uphill path.
  const h=ground(-1106,113);
  box('plain',-1106,h-1.94,113,1.26,4.37,6.19,stone);
  solid(-1106,113,1.26,6.19);
  box('plain',-1106,h+2.43,113,1.48,.15,6.41,white);
  box('plain',-1106.68,h+.85,113,.13,1.53,5.7,slate);
  sign('毓秀小学',-1106.79,h+1.65,113,-Math.PI/2,5.13,1.16,{fg:'#fff0cb',fill:.83});
  for(const edge of [[-1107,116,-1107,219],[-1107,219,-979,219],[-966,219,-937,219],
    [-1105,95,-1024,109.1]])boundary(env,...edge);
  const plants=[...yuxiuMap.trees];
  for(const p of beds){
    const [[x,z],,[X,Z]]=p;
    const w=X-x,d=Z-z,a=(x+X)/2,b=(z+Z)/2,h=ground(a,b);
    box('plain',a,h-.39,b,w,.68,d,stone);
    box('plain',a,h+.29,b,w-.34,.056,d-.34,'#564533');solid(a,b,w,d);
    for(let i=0;i<Math.floor(w);i++)for(let j=0;j<Math.floor(d);j++){
      const u=x+.6+i,v=z+.65+j;
      plants.push({x:u,z:v,k:2,s:.91,y:h+.25});
    }
    if(w>=20)for(const X of [-997,-985])plants.push({x:X,z:b,k:0,s:.91,y:h+.29});
  }
  return plants;
}
export function makeYuxiu(env,{school,hall:annex}){
  teaching(env);hall(env);field(env);
  for(const [b,lo,top]of [[school,stage,roof+2.76],[annex,gym,gym+9.52]]){
    const p=[];
    for(let i=0;i<b[4].length;i+=2)p.push([b[4][i]/10,b[4][i+1]/10]);
    env.tops.push({p,lo,top,st:7,floors:b[1],name:b===school?'毓秀小学':'',yuxiu:true});
  }
  return groundworks(env);
}
