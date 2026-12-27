// 鸿福路, opposite the school field. The X positions are a fit against
// the towers in the photograph, not the boundaries of individual leases.
import {retailMaterials} from './wonderland-window.js';

const brick='#a95441',red='#9b4838',cream='#e2c79e',ink='#252b2d',steel='#49565a',
  bronze='#aa8051',ivory='#f3e9d3',copper='#864938';
const edge=x=>-622-(x-268.3)*2.9/295.5;
const slope=Math.atan2(2.9,295.5);
const uv=[[0,0],[1,0],[1,1],[0,1]];
const awnings=[280.2,286.9,320.6,326.8,445.9,458.8,494.3,503.3,546.5];

// Visible openings between the crowns in the photograph. Keep the avenue
// median and both traffic lanes intact, including the existing lamps.
export function blocksWonderlandSouth({x,z,k}){
  if(x<261.4||x>563.8||k>2)return false;
  const back=x<268.3?-628.7+(x-261.4)*6.7/6.9:edge(x);
  const limit=x<275?-605:x<299.2?-605-(x-275)*3.5/24.2:
    x<335.6?-608.5-(x-299.2)*6.6/36.4:-615.1-(x-335.6)*1.9/262.8;
  return z>=back-.06&&z<=limit&&(x<452||z-back<4.1);
}

// Work in a local frame on each of the two wall planes. Ground sheets
// share a single storey height, stepped to the street at every jamb.
function facade(env,x,z,angle,origin){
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
      block(s-.035,s+.035,g,h,.22,.128,steel,'metal');
    }
    for(const off of [.07,2.84,3.82])block(a,b,g+off,.082,.225,.13,ink,'metal');
    block(c-leaf,c+leaf,g+2.67,.15,.25,.19,steel,'metal');
    for(const side of [-1,1]){
      const q=c+leaf*side,u=c+.105*side;
      block(q-.028,q+.028,g+.08,2.66,.269,.077,steel,'metal');
      block(u-.021,u+.021,g+.88,.84,.41,.044,ivory,'metal');
      for(const h of [.99,1.6])block(u-.018,u+.018,g+h,.04,.32,.19,'#c8c3b9','metal');
    }
    // Narrow double safety stripe across both leaves.
    for(const y of [1.14,1.205])panel(c-leaf,c+leaf,g+y,.022,.31,'#e6e2cd','white');
    return g;
  }
  return {at,base,block,panel,word,door,normal};
}

function shade(env,F,s,w,high,low,d,colour,n){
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
function corner(F,a,b,top,front){
  const {block,panel,door,word}=F;
  const c=(a+b)/2,g=door(a+.2,b-.2,0,'#fffff0');
  const y=g+5.88,H=top-y-.62;
  block(a,b,g+3.92,1.96,.54,1.15,'#191f20','metal');
  block(a,b,g+3.93,.068,1.156,.075,'#ffe79f','goldScreen');
  block(a,b,g+5.86,.14,.76,.92,steel,'metal');
  panel(a,b,y,H,.32,'#497881');
  for(let i=0;i<=5;i++){
    const u=a+(b-a)*i/5;
    block(u-.09,u+.09,y,.01+H,.635,.81,'#923d32','redCourse');
  }
  for(let i=1;i<4;i++)block(a,b,y+H*i/4,.087,.395,.15,'#24363a','metal');
  block(a,b,top-.68,.5,.67,1.4,red,'redCourse');
  block(a,b,top-.18,.18,.68,1.46,cream);
  if(front){
    // The two outer corner faces meet on a mitre beyond the map ring.
    block(a-.47,a,g+3.92,1.96,.54,1.15,'#191f20','metal');
    block(a-.47,a,g+3.93,.068,1.156,.075,'#ffe79f','goldScreen');
    block(a-.46,a,top-.68,.5,.67,1.4,red,'redCourse');
    block(a-.47,a,top-.18,.18,.68,1.46,cream);
    block(a-.28,a+.25,g-.27,4.19,.22,.76,ink,'metal');
    block(a-.37,a-.09,y,H,.51,.85,red,'redCourse');
    word('麦当劳 McDonald’s',c,g+4.9,1.154,8,1.47,{tenant:true,fg:'#fffdeb',glow:1.18,draw(ctx,w,h){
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
    block(b,b+.46,g+3.92,1.95,.54,1.15,'#191f20','metal');
    block(b,b+.47,g+3.93,.068,1.156,.075,'#ffe79f','goldScreen');
    block(b,b+.59,top-.68,.5,.67,1.4,red,'redCourse');
    block(b,b+.59,top-.18,.18,.68,1.46,cream);
    word('麦当劳  McDonald’s',c,g+4.92,1.15,b-a-1,.88,{fg:'#ffdb62',glow:1.08});
  }
}

function diningSign(g,w,h){
  // The cropped lettering cannot establish a particular proprietor.
  // Reinterpret the food sign with a bowl, flanking leaves and a ribbon.
  g.save();g.scale(w/800,h/610);g.lineJoin='round';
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
  oval(400,142,174,83,'#302c26',-.12);
  for(let j=0;j<4;j++)oval(303+62*j,143+Math.sin(j*4)*16,40,26,j%2?'#f6c365':'#db8238',j*.3);
  for(let i=0;i<2;i++){
    g.beginPath();g.moveTo(356+i*64,99);g.bezierCurveTo(382+i*64,59,339+i*64,51,357+i*64,21);
    g.lineWidth=8;g.strokeStyle='#fff0cf';g.stroke();
  }
  outline(()=>{g.moveTo(103,370);g.lineTo(697,370);g.lineTo(720,483);g.lineTo(85,483)},'#96522d');
  g.font='900 98px sans-serif';g.strokeStyle='#482923';g.lineWidth=26;g.strokeText('祈福缤纷世界',400,319);
  g.lineWidth=16;g.strokeStyle='#fff0cd';g.strokeText('祈福缤纷世界',400,319);
  g.fillStyle='#bb3c21';g.fillText('祈福缤纷世界',400,319);
  g.fillStyle='#fff6d6';g.font='bold 39px sans-serif';g.fillText('CLIFFORD WONDERLAND',400,429);
  g.font='bold 71px serif';g.fillText('5',400,538);g.restore();
}

// Two pale inserts alternate with dark glazing just west of the school
// crossing. Only the coloured wedges on the second are readable.
function inserts({block,word}){
  for(const [c,printed] of [[332.46,false],[340.52,true]]){
    const a=c-1.56,b=c+1.56;
    block(a,b,35.5,3.72,1.007,.148,'#dadad2','metal');
    for(const x of [a,b])block(x-.039,x+.039,35.49,3.74,1.04,.253,steel,'metal');
    for(const y of [35.46,39.2])block(a,b,y,.076,1.04,.243,steel,'metal');
    for(const y of [35.68,38.87])block(c-1.96,c+1.96,y,.126,.91,.15,steel,'metal');
    if(!printed){
      for(let j=0;j<3;j++)block(a,b,35.55+j*1.21,1.17,1.085,.029,j?'#dadad2':'#cbcbc3','metal');
      continue;
    }
    word('',c,37.35,1.093,3.04,3.64,{bg:'#f3efdf',glow:.3,pixelsPerMetre:72,draw(g,w,h){
      g.scale(w/320,h/380);
      for(const [y,col] of [[0,'#964331'],[131,'#e7b365'],[262,'#296e7b']]){
        g.fillStyle=col;g.beginPath();g.moveTo(0,y-10);g.lineTo(122,y+53);
        g.lineTo(0,y+125);g.fill();
      }
      g.fillStyle='#354956';g.font='bold 34px sans-serif';
      g.fillText('缤纷世界',212,122);g.font='bold 21px sans-serif';
      g.fillText('CLIFFORD',212,168);g.fillText('WONDERLAND',212,195);
      g.fillStyle='#c09966';g.fillRect(158,231,108,4);
      for(let i=0;i<12;i++)g.fillRect(145+i*13,298,6,12);
    }});
  }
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
function elevation(F,a,b,top,kind,n){
  const {block,panel}=F;
  const framed=kind==='red',fins=kind==='fins',pier=kind==='pier';
  // The broad pale panels occupy wider bays. East of the truss the
  // brick return is blind and the turquoise sign fills a long opening.
  const cuts=a===330?[330,334.92,338.06,342.98,346]:a===415?[415,418.7,427]:
    a===427?[431.3,436.65,442]:null;
  const span=(b-a)/n,colour=framed?'#9c5344':cream;
  const sill=a===330||a===427?35.19:framed?34.38:fins?32.35:34.1;
  const lintel=pier?41.55:fins?41.66:39.76;
  const inset=fins?.14:pier?.34:framed?.51:.81;
  const width=framed?1.28:pier?1.39:1.04;
  const surface=framed?'redCourse':'plain';
  block(a,b,31.94,sill-31.94,width/2,width,colour,surface);
  block(a,b,lintel,top-lintel,width/2,width,colour,surface);
  block(a,b,top-.127,.16,width/2,width+.17,framed?'#864134':'#e8d6bd');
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
    panel(l,r,sill+.15,lintel-sill-.15,.316,fins?'#347182':framed?'#537079':'#43575a');
    const divs=fins?26:Math.max(2,Math.floor((r-l)/1.36));
    for(let j=0;j<=divs;j++){
      const x=l+(r-l)*j/divs;
      block(x-.047,x+.047,sill+.15,lintel-sill-.15,fins?.67:.424,fins?.59:.15,
        fins?'#65959b':steel,'metal');
    }
    for(const y of [sill+1.23,lintel-1.36])block(l,r,y,.097,.465,.22,ink,'metal');
  }
}

function entrance(F,a,b,top){
  const {block,panel,door,word}=F;
  const c=(a+b)/2,l=a+1.14,r=b-1.14;
  const g=door(l,c-.045,4,'#ddd6b9',2);
  door(c+.045,r,4,'#ddd6b9',2);
  const y=g+3.91,h=top-3.31-y;
  panel(l,r,y,h,.22,'#467377');
  for(let i=0;i<=6;i++){
    const s=l+(r-l)*i/6;
    block(s-.043,s+.043,y,h,.35,.21,steel,'metal');
  }
  for(let i=1;i<=3;i++)block(l,r,y+i*h/4,.1,.364,.21,ink,'metal');
  for(const x of [a,r]){
    block(x,x+1.14,g+.56,top-g-.31,.94,1.97,cream);
    block(x,x+1.14,g-.4,.96,1,2.02,'#736259');
    for(let j=1;j<=10;j++)block(x,x+1.14,g+1.37*j,.019,1.93,.035,'#957a5c');
  }
  block(l,r,top-3.31,3.56,.94,1.97,cream);
  block(a,b,top+.23,.13,.95,2.12,ivory);
  block(l,r,y-.22,.21,1.63,3.09,steel,'metal');
  block(l,r,y-.27,.073,3.05,.16,'#ffefc9','goldScreen');
  block(l,r,y-.007,.075,1.55,2.93,'#9faaa2','metal');
  for(const x of [l+.22,c,r-.22])block(x-.063,x+.063,g-.17,y-g,1.3,.16,bronze,'metal');
  word('祈福缤纷世界',c,y+1.29,.64,5.38,.8,{fg:'#fff3cf',glow:1});
}

const kerb=x=>x<275?-604-Math.max(0,275-x)*.31:(x<299.2?-604-(x-275)*3.5/24.2:
  x<335.6?-607.5-(x-299.2)*6.6/36.4:-614.1-(x-335.6)*1.9/262.8);
function promenade({ground,buf,lin,cyl,solid,plants}){
  const up=[0,1,0],items=[];
  const stone=lin('#e9dfce'),inlay=lin('#9f9387'),ash=lin('#bbb3a6');
  const point=(x,f)=>{
    const z=edge(x)+(kerb(x)-1.95-edge(x))*f;
    return [x,ground(x,z)+.098,z];
  };
  for(let x=268.3;x<563.8;x+=1.5){
    const end=Math.min(x+1.5,563.8),pave=buf('pave',x,edge(x));
    for(const [a,b,c] of [[0,.21,ash],[.21,.237,inlay],[.237,.4,stone],[.4,.58,stone],
      [.58,.75,stone],[.75,.78,inlay],[.78,1,ash]]){
      const q=[point(x,a),point(x,b),point(end,b),point(end,a)];
      pave.quad(...q,up,q.map(([u,,v])=>[u*.45,v*.45]),c);
    }
  }
  for(const [x,s] of [[265,.91],[282.7,.72],[289.5,.95],[333.6,.54],[347.7,.59],
    [376,.86],[389,.61],[412.6,.86],[423.1,.57],[448.7,.92]]){
    const z=kerb(x)-(x<275?3.1:2.97),y=ground(x,z)+.09;
    items.push({x,z,k:0,s,crown:1,azimuth:x*1.42,c:[.94,1,.93]});
    cyl('plain',x,y-.155,z,.75,.48,'#a99d8a',16,.86);
    cyl('plain',x,y+.325,z,.88,.08,'#e3d8be',16);
    cyl('plain',x,y+.405,z,.79,.022,'#4c4035',16);
    solid(x,z,1.43,1.43);
    for(let i=0;i<7;i++){
      const a=i*2*Math.PI/7;
      plants.push([x+.54*Math.sin(a),z+.54*Math.cos(a),y+.45,.34,i%2?[1.06,1.14,.72]:[.81,.98,.67]]);
    }
  }
  for(let i=0;i<=6;i++){
    if(i===3)continue;
    const x=312.5+(i-3)*1.64,z=kerb(x)-2.52,y=ground(x,z)+.09;
    cyl('metal',x,y,z,.109,.73,'#848687',12);
    cyl('metal',x,y+.73,z,.108,.07,ivory,12);
    cyl('metal',x,y+.8,z,.11,.122,steel,12,.078);
    solid(x,z,.2,.2);
  }
  return items;
}

// Unresolved lettering is represented by shop categories. Only named
// tenants go into SHOPS. The evergreen panel fits inside a single reveal.
const banners={
  276.4:['鲜 茶   ·   TEA','#faf2b6'],289.4:['鲜  制',ivory],
  293:['缤 纷 美 食','#f6c981'],300.5:['FOOD  ·  5',ivory],
  317:['现 磨 咖 啡',ivory],323.8:['广 式 点 心','#fed178'],
  330:['茶 饮   ·   轻 食',ivory],356:['时  装','#e4d6bd'],
  363:['海 鲜   ·   小 炒','#f9dd99'],384.1:['鲜  茶',ivory],
  391:['时 装   ·   FASHION',ivory],399:['茶  楼','#ffd292'],
  415:['冰  饮',ivory],427:['粤  菜   ·   点  心','#f7d69d'],
  434.5:['轻 食   ·   咖 啡',ivory],442:['时  装',ivory],
  455:['COFFEE',ivory],477.5:['轻  食',ivory],499:['茗  茶','#ffd8a3'],
  522:['饰  品',ivory],542:['美  食',ivory]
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

export function wonderlandSouth({top},env){
  if(env.mats)retailMaterials(env);
  const F=facade(env,268.3,-622,slope,268.3);
  const {block,word,door}=F;
  corner(facade(env,261.4,-628.7,Math.atan2(-6.7,6.9),0),0,Math.hypot(6.7,6.9),top,false);
  corner(F,268.3,276.4,top,true);
  const groups=[
    [276.4,288,'stone',2],[288,293,'pier',1],[293,308,'fins',1],
    [317,330,'stone',2],[330,346,'red',4],[346,350,'stone',1],
    [356,363,'stone',1],[374,391,'stone',3],[391,399,'red',1],
    [399,415,'stone',3],[415,427,'stone',2],[427,442,'red',2],
    [442,455,'stone',2],[455,470,'stone',3],[470,485,'red',3],
    [485,509,'stone',4],[509,515,'pier',1],[515,530,'stone',3],
    [530,542,'red',2],[542,556,'stone',2],[556,563.8,'fins',1]
  ];
  for(const args of groups)elevation(F,args[0],args[1],top,args[2],args[3]);
  // Raised entrance, enclosed crossing and the relief beyond the truss.
  entrance(F,308,317,top);
  F.panel(350,356,31.1,top-31.1,.055,'#334a50');
  block(363,374,31.91,top-31.91,.677,1.35,red,'redCourse');
  block(363,374,top-.17,.17,.7,1.52,ivory);
  word('',300.5,37.44,1.68,10.3,7.91,{draw:diningSign,glow:1});
  inserts(F);
  condensers(F,env,top);
  const gaps=[276.4,283.6,289.4,293,300.5,308,317,323.8,330,337,346,350,356,363,
    368.5,374,384.1,391,399,407,415,421,427,434.5,442,450,455,463,470,477.5,485,490,
    499,507,515,522,530,536,542,551,556,563.8];
  const rooms=[6,7,5,3,6,4,2,7,6,2,3,4,5,0,1,7,6,5,7,1,2,5,7,0,5,6,7,3,5,0,1,6,5,7,4,0,5,7,3,6,5];
  const bands=[ink,'#503833','#704436','#414337','#383537'];
  for(let j=1;j<gaps.length;j++){
    const a=gaps[j-1],b=gaps[j];
    if(a===308)continue;
    const c=(a+b)/2,span=b-a,w=Math.min(span-.59,6.3);
    const g=door(a+.21,b-.21,rooms[j-1],j%2?'#fff4dd':'#e9f0ef',span>6?6:4);
    const head=g+3.92,over=a===350,cap=over?31.08:32.14;
    block(a+.21,b-.21,head,cap-head,.41,.89,a===337?'#b3392a':bands[j%5],'metal');
    block(a+.21,b-.21,head,.075,.878,.124,bronze,'metal');
    for(const l of [a,b-.21]){
      block(l,l+.21,g+.53,cap-g-.53,.508,1.11,j%3?brick:cream,j%3?'redCourse':'plain');
      block(l,l+.21,g-.41,.94,.522,1.19,'#767068');
    }
    if(a===337)word('72街',c,31.06,.97,6,.97,{tenant:true,fg:ivory,glow:1.28});
    if(a===374)word('芳村榕树头叹佬鸡煲',c,31.09,.97,8.46,1.08,{tenant:true,fg:ivory,glow:1.22});
    if(a===415){
      block(419.35,426.35,34.48,4.34,.965,.27,'#21302d','metal');
      word('',422.85,36.65,1.126,6.71,4.05,{bg:'#10473e',glow:.61,draw:teaGarden,pixelsPerMetre:76});
    }
    if(a===317){
      block(322.93,324.53,g-.122,9.42,1.05,.48,cream);
      block(323.2,324.26,g+.19,5.2,1.26,.2,steel,'metal');
      block(323.27,324.19,g+.29,4.98,1.366,.074,'#47342c','metal');
      for(let i=0;i<9;i++)block(323.3,324.16,g+.9+.14*i,.069,1.41,.042,bronze,'metal');
    }
    if(banners[a]){
      const [name,col]=banners[a];
      const width=a===317||a===323.8?3.95:Math.min(span*.72,5.06);
      word(name,c,(head+cap)/2,.976,width,Math.min(1.06,cap-head-.19),{fg:col,fill:.76,glow:.93});
    }else if(a!==337&&a!==374&&!over){
      // Timber baffles above the display, with recessed lights.
      const dark=j%2?'#322d28':'#563c31';
      for(let y=head+.2;y<cap-.11;y+=.184)block(a+.34,b-.34,y,.076,.911,.106,dark,'metal');
      for(const d of [-.24,0,.24])block(c+span*d-.23,c+span*d+.23,head-.034,.042,.71,.082,ivory,'goldScreen');
    }
    const s=awnings.find(x=>x>=a&&x<b);
    if(s)shade(env,F,s,a===317||a===323.8?4.31:w,33.62,32.38,1.17,j%3?'#4f4041':copper,13);
  }
  return promenade(env);
}
