// 鸿福路, opposite the school field. The X positions are a fit against
// the towers in the photograph, not the boundaries of individual leases.
import {foodApron} from './wonderland-food-apron.js';
import {foodStreet,courtPlants,foodShops} from './wonderland-food.js';
import {gateSix,stopShelter,parkingReader} from './wonderland-stop.js';
import {dropoff,wonderPark} from './wonderland-dropoff.js';
import {eastRestaurants,deliveryBays} from './wonderland-delivery.js';
import {diningRow} from './wonderland-dining.js';
import {terraced,terraceRoof} from './wonderland-terrace.js';
import {retailMaterials} from './wonderland-window.js';
import {cornerKerb} from './hongfu-plan.js';
import {streetEdge} from './street-edge.js';

const brick='#a95441',red='#9b4838',cream='#e2c79e',ink='#252b2d',steel='#49565a',
  bronze='#aa8051',ivory='#f3e9d3',copper='#864938';
const edge=x=>-622-(x-268.3)*2.9/295.5;
const bevel=x=>x<268.3?-628.7+Math.max(0,x-261.4)*6.7/6.9:edge(x);
const slope=Math.atan2(2.9,295.5);
const uv=[[0,0],[1,0],[1,1],[0,1]];
const awnings=[320.6,445.9,458.8];

// Visible openings between the crowns in the photograph. Keep the avenue
// median and both traffic lanes intact, including the existing lamps.
export function blocksWonderlandSouth({x,z,k}){
  if(x<255.5||x>563.8||k>2)return false;
  const back=bevel(x);
  const limit=x<275?-604.09:x<299.2?-605-(x-275)*3.5/24.2:
    x<335.6?-608.5-(x-299.2)*6.6/36.4:-615.1-(x-335.6)*1.9/262.8;
  return z>=back-.06&&z<=limit&&(x<499||z< -617.31);
}

// Work in a local frame on each of the two wall planes. Ground sheets
// share a single storey height, stepped to the street at every jamb.
export function facade(env,x,z,angle,origin){
  const {box,buf,lin,ground,sign,SHOPS}=env;
  const dx=Math.cos(angle),dz=-Math.sin(angle),normal=[-dz,0,dx];
  const at=(s,y,d)=>[x+(s-origin)*dx-dz*d,y,z+(s-origin)*dz+dx*d];
  const base=s=>{const [X,,Z]=at(s,0,.16);return ground(X,Z)};
  function block(a,b,y,h,d,t,c,m='plain'){
    box(m,...at((a+b)/2,y,d),b-a,h,t,c,angle);
  }
  function panel(a,b,y,h,d,col,mat='storeUpper',tex=uv){
    const [X,,Z]=at(a,y,d);
    buf(mat,X,Z).quad(at(a,y,d),at(b,y,d),at(b,y+h,d),at(a,y+h,d),normal,tex,lin(col));
  }
  // The jamb ends are bedded into the head and sill, and the back
  // sits against the glass. Three exposed faces also cover the transoms.
  function rail(a,b,y,h,d,t,c){
    const [X,,Z]=at(a,y,d),B=buf('metal',X,Z),rgb=lin(c);
    const l=d-t/2,r=d+t/2;
    panel(a,b,y,h,r,c,'metal');
    for(const k of [-1,1]){
      if(h>b-a){
        const u=k<0?a:b;
        B.quad(at(u,y,l),at(u,y,r),at(u,y+h,r),at(u,y+h,l),[k*dx,0,k*dz],uv,rgb);
      }else{
        const v=k<0?y:y+h;
        B.quad(at(a,v,l),at(b,v,l),at(b,v,r),at(a,v,r),[0,k,0],uv,rgb);
      }
    }
  }
  function word(text,s,y,d,w,h,opt){
    const [X,,Z]=at(s,y,d);
    if(opt.tenant)SHOPS.push([text,X,Z,normal[0],normal[2]]);
    sign(text,X,y,Z,angle,w,h,opt);
  }
  function door(a,b,variant,tone,cols=4){
    const c=(a+b)/2,g=Math.max(base(a),base(c),base(b))+.092;
    const h=3.88,leaf=Math.min(.93,(b-a)*.21);
    block(a,b,g-.59,.63,.46,.97,'#86827b');
    block(a,b,g-.014,.08,.58,1.15,'#c6b9a7');
    // Slightly inset from the casework to retain the strip of shadow.
    const l=variant+.003,r=variant+.997;
    panel(a,b,g+.046,h,.15,tone,'streetWindow',[[l,0],[r,0],[r,1],[l,1]]);
    for(let i=0;i<=cols;i++){
      const s=a+(b-a)*i/cols;
      rail(s-.035,s+.035,g,h,.22,.128,steel);
    }
    for(const off of [.07,2.84,3.82])rail(a,b,g+off,.082,.225,.13,ink);
    block(c-leaf,c+leaf,g+2.67,.15,.25,.19,steel,'metal');
    for(const side of [-1,1]){
      const q=c+leaf*side,u=c+.105*side;
      rail(q-.028,q+.028,g+.08,2.66,.269,.077,steel);
      block(u-.021,u+.021,g+.88,.84,.41,.044,ivory,'metal');
      // Meet the glass at .15 and the pull at .41. Both end caps are buried.
      for(const h of [.99,1.6]){
        const y=g+h,[X,,Z]=at(u,y,.28),B=buf('metal',X,Z),rgb=lin('#c8c3b9');
        for(const k of [-1,1]){
          const s=u+.018*k,v=y+.02*k;
          B.quad(at(s,y-.02,.15),at(s,y-.02,.41),at(s,y+.02,.41),at(s,y+.02,.15),[k*dx,0,k*dz],uv,rgb);
          B.quad(at(u-.018,v,.15),at(u+.018,v,.15),at(u+.018,v,.41),at(u-.018,v,.41),[0,k,0],uv,rgb);
        }
      }
    }
    // Narrow double safety stripe across both leaves.
    for(const y of [1.14,1.205])panel(c-leaf,c+leaf,g+y,.022,.31,'#e6e2cd','white');
    return g;
  }
  return {at,base,block,panel,word,door,normal,rail};
}

export function shade(env,F,s,w,high,low,d,colour,n){
  const {at,normal,block}=F;
  const [x,,z]=at(s,0,d),sheet=env.buf('white',x,z);
  const reach=1.36,v=high-low,l=Math.hypot(reach,v);
  const up=[normal[0]*v/l,reach/l,normal[2]*v/l];
  for(let i=0;i<n;i++){
    const a=s-w/2+w*i/n,b=s-w/2+w*(i+1)/n;
    const c=env.lin(i%2?ivory:colour);
    const left=at(a,low,d+reach),right=at(b,low,d+reach);
    sheet.quad(left,right,at(b,high,d),at(a,high,d),up,uv,c);
    sheet.quad(at(a,low-.33,d+reach),at(b,low-.33,d+reach),right,left,normal,uv,c);
  }
  block(s-w/2-.04,s+w/2+.04,high-.09,.14,d,.16,ink,'metal');
  for(const dir of [-1,1]){
    const q=s+dir*(w/2-.077);
    block(q-.028,q+.028,low-.094,.084,d+reach/2,reach+.04,steel,'metal');
  }
}

// At the end of the bevel the black fascia, slim red ribs and curtain
// wall all turn onto the south elevation before the first brick pier.
const fascia='#1d241c';
function corner(F,a,b,top,front){
  const {block,panel,door,word}=F;
  const c=(a+b)/2,g=door(a+.2,b-.2,front?0:1,'#3b4038');
  const y=g+5.88,H=top-y-.62;
  block(a,b,g+3.92,1.96,.54,1.15,fascia);
  block(a,b,g+3.9,.09,1.156,.075,'#e9ece8','white');
  block(a,b,g+5.86,.14,.76,.92,steel,'metal');
  panel(a,b,y,H,.32,'#9ab0b4');
  for(let i=0;i<=5;i++){
    const u=a+(b-a)*i/5;
    const end=i%5===0,t=end?.08:front?.06:.03;
    block(u-t,u+t,y,.01+H,.5,end?.7:.5,end||front?'#84493d':'#4b4745');
  }
  for(let i=1;i<4;i++)block(a,b,y+H*i/4,.087,.395,.15,'#24363a','metal');
  block(a,b,top-.68,.5,.67,1.4,red,'redCourse');
  block(a,b,top-.18,.18,.68,1.46,cream);
  // Cream blocks at the foot of the glass beside the corners.
  if(!front)for(const [u,v] of [[a+.1,a+1.9],[b-1.9,b-.1]])block(u,v,y+.05,1.25,.75,.8,'#c7a27a');
  if(front){
    // The two outer corner faces meet on a mitre beyond the map ring.
    block(a-.47,a,g+3.92,1.96,.54,1.15,fascia);
    block(a-.47,a,g+3.9,.09,1.156,.075,'#e9ece8','white');
    block(a-.46,a,top-.68,.5,.67,1.4,red,'redCourse');
    block(a-.47,a,top-.18,.18,.68,1.46,cream);
    block(a-.28,a+.25,g-.27,4.19,.22,.76,ink,'metal');
    block(a-.3,a-.12,y,H,.51,.75,'#84493d');
    // McCafé to the left of the red panel, both on the dark green board.
    word('McCafé',a+.95,g+4.86,1.17,1.55,.62,{fg:ivory,glow:.8,serif:true});
    const m=c+.75;
    block(m-.81,m+.81,g+3.84,1.5,1.237,.25,'#8f1f22','metal');
    // Order window with its yellow and red counter, and two posters.
    block(b-2.1,b-.72,g+.02,3.3,.3,.34,'#2c2a20');
    F.panel(b-2,b-.82,g+1.15,1.7,.49,'#6b5526','white');
    F.panel(b-2.1,b-.72,g+.1,.86,.5,'#9c3519','white');F.panel(b-2.1,b-.72,g+.96,.16,.5,'#c98b2a','white');
    F.panel(b-1.55,b-1.25,g+1.2,.72,.5,'#e6e0cf','white');
    for(const h of [.35,1.55]){block(b-.62,b-.02,g+h,1.1,.3,.5,'#a82a22');F.panel(b-.52,b-.12,g+h+.2,.5,.56,'#e0a08a','white')}
    word('麦当劳 McDonald’s',m,g+4.59,1.373,1.47,1.47,{tenant:true,fg:'#fffdeb',glow:1.18,draw(ctx,w,h){
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle='#a41d1b';ctx.fillRect((w-h)/2,0,h,h);
      ctx.save();ctx.translate(w/2,h*.48);ctx.scale(h,h);
      ctx.strokeStyle='#ffd245';ctx.lineWidth=.087;
      ctx.beginPath();ctx.moveTo(-.393,.35);
      ctx.bezierCurveTo(-.393,-.603,0,-.59,0,.264);
      ctx.bezierCurveTo(0,-.59,.393,-.603,.393,.35);
      ctx.stroke();ctx.restore();
    }});
  }else{
    block(b,b+.46,g+3.92,1.95,.54,1.15,fascia);
    block(b,b+.47,g+3.9,.09,1.156,.075,'#e9ece8','white');
    block(b,b+.59,top-.68,.5,.67,1.4,red,'redCourse');
    block(b,b+.59,top-.18,.18,.68,1.46,cream);
    word('麦当劳',c,g+4.92,1.15,3.3,.86,{fg:ivory,glow:.9});
  }
}

function diningSign(g,w,h){
  // The January 2021 street panorama resolves the lettering above gate 5.
  // Hand-drawn ramen, egg and chopsticks against the blue fins.
  g.clearRect(0,0,w,h);g.save();g.scale(w/800,h/610);g.lineJoin='round';
  const outline=(draw,col,weight=9,edge='#fff0cd')=>{
    g.beginPath();draw();g.closePath();g.lineWidth=weight;g.strokeStyle=edge;g.stroke();g.fillStyle=col;g.fill();
  };
  const oval=(x,y,a,b,c,t=0)=>outline(()=>g.ellipse(x,y,a,b,t,0,Math.PI*2),c,6);
  oval(400,468,101,121,'#533530');
  for(const dir of [-1,1]){
    g.save();g.translate(400,333);g.scale(dir,1);
    for(let j=0;j<3;j++)oval(279+j*24,-5-j*28,75-j*6,24,'#528353',-.12-j*.51);
    oval(216,-172,44,99,'#fff3c8',.48);
    g.restore();
  }
  oval(400,181,180,117,'#643328');
  oval(400,142,174,83,'#ca732f',-.12);
  for(let j=0;j<5;j++)oval(307+j*20,114+j*12,52,17,'#ffe2c2',-.62);
  oval(468,170,28,8,'#53944e',-.18);oval(496,158,19,8,'#8aac63',-.9);
  oval(455,121,44,34,'#fff5d4',-.36);oval(460,121,22,21,'#f9be35');
  for(const y of [74,100]){
    g.beginPath();g.moveTo(373,56);g.lineTo(633,y+37);
    g.strokeStyle='#442014';g.lineWidth=14;g.stroke();
    g.strokeStyle='#c68432';g.lineWidth=7;g.stroke();
  }
  outline(()=>{g.moveTo(103,370);g.lineTo(697,370);g.lineTo(720,483);g.lineTo(85,483)},'#96522d');
  g.font='900 119px sans-serif';g.strokeStyle='#482923';g.lineWidth=26;g.strokeText('祈福食街',400,319);
  g.lineWidth=16;g.strokeStyle='#fff0cd';g.strokeText('祈福食街',400,319);
  g.fillStyle='#bb3c21';g.fillText('祈福食街',400,319);
  g.fillStyle='#fff6d6';g.font='bold 43px serif';g.fillText('CLIFFORD FOOD STREET',400,429);
  g.font='bold 71px serif';g.fillText('5',400,538);g.restore();
}

function grillBoard(g,w,h){
  g.fillStyle='#1b2120';g.fillRect(0,0,w,h);g.fillStyle='#e6e3da';
  for(let i=0;i<4;i++)g.fillRect(w*(.07+i*.085),h*(.16+.03*(i%2)),w*.06,h*.16);
  g.fillRect(w*.07,h*.4,w*.2,h*.04);g.fillRect(w*.07,h*.82,w*.12,h*.05);
  for(let i=0;i<26;i++){
    const t=i*2.4,r=.19*Math.sqrt(i/26);
    g.fillStyle=['#d8527a','#e88aa2','#b02f4e','#f0b3c0'][i%4];
    g.beginPath();g.ellipse(w*(.66+r*1.5*Math.cos(t)),h*(.6+r*Math.sin(t)),w*.07,h*.06,t,0,7);g.fill();
  }
}

// Two boards alternate with open terraces just west of the school
// crossing: a white one of the restaurant below and an orange one.
function inserts({block,word}){
  for(const [c,printed] of [[332.46,false],[340.52,true]]){
    const a=c-1.56,b=c+1.56;
    block(a,b,35.5,3.72,1.007,.148,'#dadad2','metal');
    for(const x of [a,b])block(x-.039,x+.039,35.49,3.74,1.04,.253,steel,'metal');
    for(const y of [35.46,39.2])block(a,b,y,.076,1.04,.243,steel,'metal');
    for(const y of [35.68,38.87])block(c-1.96,c+1.96,y,.126,.91,.15,steel,'metal');
    word('',c,37.35,1.093,3.04,3.64,{bg:printed?'#d98a2a':'#eceae3',glow:.3,pixelsPerMetre:60,draw(g,w,h){
      g.scale(w/320,h/380);g.textAlign='center';
      if(printed){
        // Two round seals with a dark bird on orange.
        g.fillStyle='#d98a2a';g.fillRect(0,0,320,380);
        for(const x of [88,232]){
          g.fillStyle='#e9b53c';g.beginPath();g.ellipse(x,200,52,74,0,0,7);g.fill();
          g.fillStyle='#2b231d';g.beginPath();g.ellipse(x,210,30,40,.3,0,7);g.fill();
          g.beginPath();g.arc(x+12,160,15,0,7);g.fill();
        }
        return;
      }
      g.fillStyle='#eceae3';g.fillRect(0,0,320,380);g.fillStyle='#26282a';
      g.font='italic 600 104px serif';g.fillText('吴系',160,150);
      g.font='600 46px sans-serif';g.fillText('粤菜馆',160,232);
      g.fillStyle='#b3202c';g.font='900 60px sans-serif';g.fillText('WUU’S',160,318);
    }});
  }
}

// The small red arch between the striped awning and the dim sum counter.
export function lifestyleArch({at,normal,panel,word},{buf,lin}){
  const x=323.73,[u,,v]=at(x,0,2),B=buf('white',u,v);
  const rib=i=>{
    const t=i/4-1,h=32.61-.46*t*t;
    return (y,d)=>at(x+.94*t,h+y,d);
  };
  for(let i=0;i<8;i++){
    const a=rib(i),b=rib(i+1),s=.92*(i-3.5)/4/.94,l=Math.hypot(1,s);
    const n=[normal[2]*s/l,1/l,-normal[0]*s/l];
    B.quad(a(0,2.56),b(0,2.56),b(.15,2.56),a(.15,2.56),normal,uv,lin('#a53628'));
    B.quad(a(.15,2.56),b(.15,2.56),b(.2,2.56),a(.2,2.56),normal,uv,lin('#dc7650'));
    B.quad(a(.2,1),a(.2,2.56),b(.2,2.56),b(.2,1),n,uv,lin(copper));
    B.quad(a(0,1),b(0,1),b(0,2.56),a(0,2.56),n.map(k=>-k),uv,lin('#702723'));
  }
  for(const [j,c] of ['#694e88','#28649c','#63953a','#b98e3b','#a5382c'].entries()){
    const l=x-.41+j*.166;
    panel(l,l+.095,30.2,1.68,1.414,c,'white');
  }
  word(['生活坊','Lifestyle'],x,31.01,1.44,1.05,.78,{fg:ivory,fill:.95,glow:.92});
}

// Paired rows of fan outlets project above the red parapets in the
// field photo. Keep the equipment on the cap outside the tower walls.
function condensers({at,block,panel,normal},{buf,lin},top){
  for(const [from,count,twin] of [[341.16,3,true],[435.14,4,false]]){
    block(from-.65,from+1.32*(count-1)+.65,top+.021,.115,.73,.66,steel,'metal');
    for(let j=0;j<count;j++){
      const x=from+j*1.32,h=twin?1.67:.99;
      block(x-.55,x+.55,top+.136,h,.72,.552,'#e0dcd0','metal');
      block(x-.57,x+.57,top+.136+h,.048,.72,.59,'#bbb9ae','metal');
      const [u,,v]=at(x,top,1),sheet=buf('white',u,v);
      for(let k=0;k<(twin?2:1);k++){
        const y=top+.586+k*.79;
        const point=(i,r)=>at(x-.09+r*Math.cos(i*Math.PI/8),y+r*Math.sin(i*Math.PI/8),1.002);
        for(let i=0;i<16;i++)sheet.quad(point(i,.35),point(i+1,.35),
          point(i+1,.068),point(i,.068),normal,uv,lin('#43494a'));
        for(let r=-2;r<=2;r++){
          const half=Math.sqrt(.35**2-(.108*r)**2);
          panel(x-.09-half,x-.09+half,y+.108*r,.024,1.018,'#a5a69d','white');
        }
      }
      for(let i=0;i<3;i++)panel(x+.32,x+.455,top+.26+i*.065,.025,1.005,steel,'white');
    }
  }
}

// Upper windows sit well behind their reveals. These groups, particularly
// the pair of deep red boxes, are visible across the whole football field.
// December 2022, bay by bay: o is an open terrace behind a low rail, p the
// same with plants, m the picture of the grill restaurant.
const uppers={276.4:'pm',317:'oo',330:' o o',346:'o'};
function elevation(F,env,a,b,top,kind,n){
  const {block,panel,at}=F;
  const framed=kind==='red',fins=kind==='fins',pier=kind==='pier';
  // The broad pale panels occupy wider bays. East of the truss the
  // brick return is blind and the turquoise sign fills a long opening.
  const cuts=a===330?[330,334.92,338.06,342.98,346]:a===415?[415,418.7,427]:
    a===427?[431.3,436.65,442]:null;
  const span=(b-a)/n,colour=framed?'#c08872':a<346?'#c6a985':cream;
  const sill=a===330||a===427?35.19:framed?34.38:fins?32.35:34.1;
  const lintel=pier?41.55:fins?41.66:39.76;
  const inset=fins?.14:pier?.34:framed?.51:.81;
  const width=framed?1.28:pier?1.39:1.04;
  const surface=framed||a<346?'redCourse':'plain';
  block(a,b,31.94,sill-31.94,width/2,width,colour,surface);
  block(a,b,lintel,top-lintel,width/2,width,colour,surface);
  block(a,b,top-.127,.16,width/2,width+.17,framed?'#a8604c':'#e8d6bd');
  if(framed||fins||pier){
    block(a-.086,b+.086,top-.34,.18,.86,1.98,red,'redCourse');
    block(a,b,32.07,.28,1.08,2.24,brick,'redCourse');
    block(a,b,32.009,.078,1.96,.107,ivory,'goldScreen');
  }
  for(let i=0;i<n;i++){
    const left=cuts?cuts[i]:a+i*span,right=cuts?cuts[i+1]:a+(i+1)*span;
    const l=left+inset,r=right-inset;
    if(i===0&&left>a)block(a,left,sill,lintel-sill,width/2,width,colour,surface);
    block(left,l,sill,lintel-sill,width/2,width,colour,surface);
    block(r,right,sill,lintel-sill,width/2,width,colour,surface);
    block(l,r,sill,.15,.69,.91,framed?copper:bronze,'metal');
    panel(l,r,sill+.15,lintel-sill-.15,.316,fins?'#56656d':a===317||a===330?'#2a2e2c':framed?'#537079':'#43575a');
    const use=uppers[a]?.[i];
    if(use==='m'){
      F.word('',(l+r)/2,(sill+lintel)/2,.5,r-l,(lintel-sill)*.9,{bg:'#1f2524',glow:.25,pixelsPerMetre:60,draw:grillBoard});
      for(const y of [sill+.15,lintel-.12])F.rail(l,r,y,.12,.52,.1,'#3f7d80');
      continue;
    }
    if(use&&use!==' '){
      panel(l,r,sill+.15,lintel-sill-.15,.331,'#15191a','white');
      panel(l,r,sill+.15,1.55,width-.1,'#5d6262','rail',[[0,0],[(r-l)/1.1,0],[(r-l)/1.1,1],[0,1]]);
      if(use==='p')for(let j=0;j<7;j++){
        const [x,y,z]=at(l+(j+.5)*(r-l)/7,sill+.4+1.5*(j%3)/2,.75);
        env.plants.push([x,z,y,.95+.25*(j%2),[.5,.68,.38]]);
      }
      continue;
    }
    // The two bays over the bus stop are recessed and flower-lined in
    // 2019, 2021 and 2022. Their lower ledges project beyond the stone.
    if(a===374){
      panel(l,r,sill+.15,lintel-sill-.15,.331,'#202a2f','metal');
      for(const h of [37.58,38.64])F.rail(l,r,h,.21,.549,.53,'#354a4d');
      block(l,r,sill,.211,.903,.674,'#9d5345','metal');
      for(let j=0;j<4;j++){
        const u=l+(j+.5)*(r-l)/4;
        panel(u-.312,u+.312,34.31,.349,1.136,'#dbab83','white');
        panel(u-.355,u+.355,34.554,.082,1.16,'#efc99d','white');
        panel(u-.387,u+.387,34.61,.265,1.18,'#4d7433','white');
        panel(u-.216,u+.178,34.74,.244,1.195,'#6e8c3a','white');
        for(let k=-1;k<=1;k++){
          const c=u+.234*k;
          panel(c-.073,c+.073,34.79+.101*Math.sin(j*2+k),.135,1.223,
            (k+j)%2?'#ed9b91':'#f1e7c1','white');
        }
      }
      continue;
    }
    const divs=fins?26:Math.max(2,Math.floor((r-l)/1.36));
    for(let j=0;j<=divs;j++){
      const x=l+(r-l)*j/divs;
      F.rail(x-.047,x+.047,sill+.15,lintel-sill-.15,fins?.67:.424,fins?.59:.15,
        fins?'#8d979b':steel);
    }
    for(const y of [sill+1.23,lintel-1.36])F.rail(l,r,y,.097,.465,.22,ink);
  }
}

const kerb=x=>x<275?-604-Math.max(0,275-x)*.31:(x<299.2?-604-(x-275)*3.5/24.2:
  x<335.6?-607.5-(x-299.2)*6.6/36.4:-614.1-(x-335.6)*1.9/262.8);
export function foodLane(x,z){
  if(x<317||x>465.2||z< -622||z> -610)return false;
  const d=kerb(x)-z;
  return d>=0&&d<=6.33;
}
function promenade({ground,buf,lin,cyl,solid,plants,box}){
  const up=[0,1,0],items=[];
  const stone=lin('#e9dfce'),inlay=lin('#9f9387'),ash=[.5,.5,.47];
  const along=x=>{
    for(let i=1;i<cornerKerb.length;i++){
      const [a,b]=cornerKerb[i-1],[c,d]=cornerKerb[i];
      if(x<=c)return b+(d-b)*(x-a)/(c-a);
    }
  };
  const last=cornerKerb.at(-1)[0];
  const point=(x,f,queue=false)=>{
    const back=bevel(x);
    if(queue){
      const edge=kerb(x)-6.18,z=f<=.58?back+(edge-back)*f/.58:edge+(f-.58)*5.09/.42;
      return [x,ground(x,z)+.098,z];
    }
    const outer=x<=last?along(x):kerb(x)-1.95;
    const z=back+(outer-back)*f;
    return [x,ground(x,z)+.098,z];
  };
  // Low, worn kerb of the corner, which has no generic pavement.
  streetEdge({ground,buf},{line:cornerKerb,out:-1,kerb:'plain',rise:.045,base:.1,stone:.2,walk:[],skirt:0});
  const stops=[244,255.5,261.4,268.3,last,307.9,317,327.6,465.2,470,485,563.8];
  const stoneFlags=[[0,.21,ash],[.21,.237,inlay],[.237,.75,stone],[.75,.78,inlay],[.78,1,ash]];
  // The pavement continues underneath the palm beds. Carry its grey
  // inlay along the vehicle edge, then a separate band of asphalt.
  const grey=lin('#bcc5cd'),slate=lin('#6a7783'),lane=lin('#585656');
  const dropoffFlags=[[0,.21,grey],[.21,.237,slate],[.237,.55,grey],[.55,.58,slate],
    [.58,1,lane]];
  for(let k=1;k<stops.length;k++)for(let x=stops[k-1];x<stops[k];x+=1.5){
    const end=Math.min(x+1.5,stops[k]),pave=buf('pave',x,edge(x));
    for(const [a,b,c] of stops[k]===465.2?dropoffFlags:stoneFlags){
      const row=stops[k]===465.2;
      const q=[point(x,a,row),point(x,b,row),point(end,b,row),point(end,a,row)];
      const ramp=stops[k]===317||stops[k]===485,queue=c===lane;
      // Grey slabs like the footway in front of the corner restaurants.
      const plain=!queue&&x<317&&!ramp,tone=plain?[.46,.53,.62]:ramp?lin('#777571'):!queue&&x<346?c.map(u=>u*.66):c;
      const shadow=t=>Math.min(1,.16+1.77*t);
      const surface=queue?buf('lane',x,edge(x)):pave;
      surface.quad(...q,up,q.map(([u,,v])=>plain?[u*.24,v*.24]:[u*.45,v*.45]),tone,undefined,
        ramp?[shadow(a),shadow(b),shadow(b),shadow(a)]:undefined);
    }
  }
  for(const [x,s] of [[347.7,.73],[376,.86],[389,.89],[399.69,.94],[412.6,.91],[425.8,.88],[448.7,.92],[463,.72],[492.4,.91]]){
    const z=kerb(x)-(x<465?7.11:5.83),y=ground(x,z)+.09;
    items.push({x,z,k:1,s,crown:1,azimuth:x*1.42,c:[.94,1,.93]});
    if(x>=389&&x<427){
      // Low, square stone beds and clipped edges along the restaurant row.
      box('plain',x,y-.137,z,1.43,.324,1.43,'#8c8174',0);
      box('hedge',x,y+.187,z,1.34,.32,1.34,[1.54,1.38,.73],0);
      solid(x,z,1.43,1.43);
      continue;
    }
    cyl('plain',x,y-.155,z,.75,.48,'#a99d8a',16,.86);
    cyl('plain',x,y+.325,z,.88,.08,'#e3d8be',16);
    cyl('plain',x,y+.405,z,.79,.022,'#4c4035',16);
    solid(x,z,1.43,1.43);
    for(let i=0;i<7;i++){
      const a=i*2*Math.PI/7;
      plants.push([x+.54*Math.sin(a),z+.54*Math.cos(a),y+.45,.34,i%2?[1.06,1.14,.72]:[.81,.98,.67]]);
    }
  }
  return items;
}

// Unresolved lettering is represented by shop categories. Only named
// tenants go into SHOPS. The evergreen panel fits inside a single reveal.
const banners={
  317:['蒙自源',ivory],356:['时  装','#e4d6bd'],
  434.5:['轻 食   ·   咖 啡',ivory],442:['时  装',ivory],
  455:['COFFEE',ivory]
};

function teaGarden(g,w,h){
  g.save();g.scale(w/670,h/400);
  const light=g.createLinearGradient(0,0,241,359);
  light.addColorStop(0,'#123434');light.addColorStop(.42,'#125457');light.addColorStop(1,'#26988a');
  g.fillStyle=light;g.fillRect(0,0,670,400);
  for(let j=0;j<74;j++){
    const x=j*9,y=279+42*Math.cos(j*.11)+22*Math.sin(j*.39);
    g.strokeStyle=j%2?'#5ea583':'#9bbd8b';g.lineWidth=2;
    g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+78,y-60,x+97,222,x+156,192);g.stroke();
  }
  for(const [x,y,t] of [[224,187,-1.3],[251,181,-.5],[253,206,-.08]]){
    g.save();g.translate(x+155,y-16);g.rotate(t);g.fillStyle='#bcd59f';
    g.beginPath();g.moveTo(-45,0);g.quadraticCurveTo(-16,-38,54,0);
    g.quadraticCurveTo(-12,29,-45,0);g.fill();g.restore();
  }
  g.strokeStyle='#d4e2b7';g.lineWidth=3;g.strokeRect(14,14,642,372);
  g.fillStyle='#fff2cd';g.font='bold 51px serif';g.fillText('春  茶',175,122);
  g.font='24px serif';g.fillText('S P R I N G    T E A',467,327);
  g.restore();
}

export function wonderlandSouth({top},site){
  const env=terraced(site,top);
  if(env.mats)retailMaterials(env);
  const F=facade(env,268.3,-622,slope,268.3);
  const {block,word,door}=F;
  corner(facade(env,261.4,-628.7,Math.atan2(-6.7,6.9),0),0,Math.hypot(6.7,6.9),top,false);
  corner(F,268.3,276.4,top,true);
  const groups=[
    [276.4,288,'red',2],[288,293,'pier',1],[293,308,'fins',1],
    [317,330,'stone',2],[330,346,'red',4],[346,350,'stone',1],
    [356,363,'stone',1],[374,384.1,'stone',2],
    [399,415,'stone',3],[415,427,'stone',2],[427,442,'red',2],
    [442,455,'stone',2],[455,470,'stone',3],[470,485,'fins',1],
    [485,499,'stone',2],[499,515,'red',3],[515,536,'stone',4],
    [536,551,'red',2],[551,563.8,'stone',2]
  ];
  for(const args of groups)elevation(F,env,args[0],args[1],top,args[2],args[3]);
  // Raised entrance, enclosed crossing and the relief beyond the truss.
  foodStreet(F,env,top);
  wonderPark(F,env,top);
  F.panel(350,356,31.1,top-31.1,.055,'#334a50');
  gateSix(F,env,top);
  stopShelter(env,kerb);
  parkingReader(env,kerb);
  word('祈福食街',300.5,38.19,1.68,10.46,8.51,{draw:diningSign,glow:1,pixelsPerMetre:96});
  inserts(F);
  condensers(F,env,top);
  const gaps=[276.4,283.6,289.4,293,300.5,308,317,323.8,330,337,346,350,356,363,
    368.5,374,384.1,391,399,407,415,421,427,434.5,442,450,455,463,470,477.5,485,490,
    499,507,515,522,530,536,542,551,556,563.8];
  const rooms=[6,7,5,3,6,4,2,7,6,2,3,4,5,0,1,7,2,4,7,7,1,3,0,0,5,6,7,3,5,0,1,6,5,7,4,0,5,7,3,6,5];
  const bands=[ink,'#503833','#704436','#414337','#383537'];
  for(let j=1;j<gaps.length;j++){
    const a=gaps[j-1],b=gaps[j];
    // The grill restaurant has its own front in wonderland-food.js.
    if(a<293)continue;
    if(a>=293&&a<317||a>=363&&a<374||a>=470&&a<485)continue;
    const c=(a+b)/2,span=b-a,w=Math.min(span-.59,6.3);
    const restaurant=a>=515&&a<551,dining=a>=384.1&&a<434.5;
    const g=door(a+.21,b-.21,restaurant?j%4:rooms[j-1],j%2?'#fff4dd':'#e9f0ef',span>6?6:4);
    const head=g+3.92,over=a===350,cap=over?31.08:a>=499?33.27:32.14;
    block(a+.21,b-.21,head,cap-head,.41,.89,a===317?'#2f3f2c':a===337?'#49251a':dining?ink:restaurant?'#332a23':bands[j%5],'metal');
    block(a+.21,b-.21,head,.075,.878,.124,bronze,'metal');
    for(const l of [a,b-.21]){
      block(l,l+.21,g+.53,cap-g-.53,.508,1.11,j%3?brick:cream,j%3?'redCourse':'plain');
      block(l,l+.21,g-.41,.94,.522,1.19,'#767068');
    }

    if(a>=499)continue;
    if(a===337)word('叉烧',341.82,31.19,.973,3.69,.91,{fg:'#ffc565',glow:.91});
    if(a===374){
      block(374.22,378.47,30,2.12,.99,.32,ink,'metal');
      word('HELLO YANGS',376.33,31,1.18,3.62,.92,{fg:'#82b0bd',glow:.77});
      block(378.47,382.55,30.02,2.06,1.05,.41,ivory,'metal');
      word('霓裳茶舞',380.5,31.31,1.27,3.53,.97,{tenant:true,fg:'#1c5b54',glow:.53});
      word('CHINA FRESH TEA',380.5,30.61,1.27,2.46,.224,{fg:ink,glow:.33});
      for(const [i,tint] of ['#88ba75','#e3a934','#9b494e','#429e91','#5899c3'].entries()){
        const x=382.71+i*.252;
        F.panel(x,x+.17,30.32,1.72,1.037,tint,'metal');
      }
      // The shelter roof obscures the small lettering on the fins.
      for(let j=0;j<3;j++){
        const x=382.87+j*.337;
        F.panel(x,x+.266,30.51,.064,1.095,ivory,'white');
        F.panel(x+.052,x+.208,30.41,.053,1.095,ivory,'white');
      }
    }
    if(a===415){
      block(419.35,426.35,34.48,4.34,.965,.27,'#21302d','metal');
      word('',422.85,36.65,1.126,6.71,4.05,{bg:'#10473e',glow:.61,draw:teaGarden,pixelsPerMetre:76});
    }
    if(a===317){
      block(322.93,324.53,g-.122,9.42,1.05,.48,cream);
      block(323.2,324.26,g+.19,5.96,1.26,.2,steel,'metal');
      block(323.27,324.19,g+.29,5.8,1.366,.074,'#47342c','metal');
      lifestyleArch(F,env);
    }
    if(dining)continue;
    if(banners[a]){
      const [name,col]=banners[a];
      const width=a===317?3.95:Math.min(span*.72,5.06);
      word(name,c,(head+cap)/2,.976,width,Math.min(1.06,cap-head-.19),{fg:col,fill:.76,glow:.93});
    }else if(a>337&&a!==374&&a!==485&&a!==490&&!over){
      // Timber baffles above the display, with recessed lights.
      const dark=j%2?'#322d28':'#563c31';
      for(let y=head+.2;y<cap-.11;y+=.184)F.rail(a+.34,b-.34,y,.076,.911,.106,dark);
      for(const d of [-.24,0,.24])block(c+span*d-.23,c+span*d+.23,head-.034,.042,.71,.082,ivory,'goldScreen');
    }
    const s=awnings.find(x=>x>=a&&x<b);
    if(s)shade(env,F,s,a===317?4.31:w,33.62,32.38,1.17,j%3?'#4f4041':copper,13);
  }
  diningRow(F,env,top);
  eastRestaurants(F,env);
  foodShops(F,env);
  shade(env,F,279.39,4.7,34.23,32.3,1.36,'#6d7072',11);
  shade(env,F,285.05,4.7,34.23,32.3,1.36,'#6d7072',11);
  shade(env,F,290.51,3.06,34.24,33.11,1.47,copper,9);
  shade(env,F,333.87,7.98,30.11,29.31,1.49,'#908476',1);
  shade(env,F,341.82,5.73,30.35,29.68,1.1,'#b4a99a',1);
  foodApron(env);
  return [...terraceRoof(site,top),...courtPlants(env,kerb),...promenade(env),...dropoff(env,kerb),...deliveryBays(env,kerb)];
}
