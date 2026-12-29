// Photo 3. The folds, stacked grilles and six occupied levels suggest the
// southwest block. Its middle roof opening is 37 × 10.3 m. See docs/academy-dorms.md.
import {RepeatWrapping} from './lib/three.module.min.js';
import {walkingJoints} from './academy-paving.js';

export const tileLift=.077;
const chalk='#fbf6ee',alloy='#d5d0c9',black='#333939',door='#1c5042';
const east=299.04,tip=296.39,mid=23.55;
const fold=[[east,20.79],[tip,23.31],[tip,23.79],[east,26.31]];
const post=[296.85,21.59];
const grateStart=281.25,grateEnd=293.85,grateZ=20.64,grateWidth=.45;

function finishes(W){
  const {cv,tx,mats,compact}=W;
  if(mats.dormTile)return;
  function sheet(name,w,h,draw){
    const [c,g]=cv(w/(compact?2:1),h/(compact?2:1));
    if(compact)g.scale(.5,.5);
    draw(g,w,h);
    const m=mats[name]=mats.white.clone(),map=m.map=tx(c);
    map.wrapS=map.wrapT=RepeatWrapping;
    map.anisotropy=4;
    return m;
  }
  // A three-metre repeat, matching the UV scale of the site box builder.
  function ceramic(g,w,h){
    g.fillStyle='#a6a5a0';g.fillRect(0,0,w,h);
    const colours=['#f8f9f6','#f2f4f2','#f4f6f5','#efefed','#f6f6f3'];
    for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){
      g.fillStyle=colours[(i*7+j*13+(i*j>>5))%5];
      g.fillRect(i,j,7.36,7.36);
    }
  }
  sheet('dormTile',480,480,ceramic).roughness=.63;
  sheet('dormFoot',576,160,(g,w,h)=>{
    ceramic(g,w,h);
    const band=g.createLinearGradient(0,0,0,h);
    band.addColorStop(0,'#54453900');band.addColorStop(.72,'#84736655');band.addColorStop(1,'#4e433b72');
    g.fillStyle=band;g.fillRect(0,0,w,h);
    // Clusters of missing or stained tesserae on the folded plinth.
    const random=W.rng(937);
    for(let i=0;i<w;i+=8){
      const depth=15+9*Math.sin(i*.091)+41*(Math.abs(i-275)>198);
      for(let j=0;j<depth+19;j+=8)if(random()>.26+j/(depth+19)){
        g.fillStyle=random()>.5?'#958b80':'#514841';
        g.fillRect(i,h-21-j,7.7,7.7);
        g.fillStyle='#8b8e8c';g.fillRect(i,h-21-j,7,.84);
      }
    }
  });
  const grille=sheet('dormGrille',192,256,(g,w,h)=>{
    g.fillStyle='#303638';
    for(let x=0;x<w;x+=24){
      g.fillRect(x,0,3,h);
      for(let i=0;i<4;i++)g.fillRect(x,9+i*67+(x%48?24:0),26,3);
    }
    for(const y of [2,246])g.fillRect(0,y,w,5);
  });
  grille.alphaTest=.27;
}

function pavement(g,w,d,random){
  g.fillStyle='#625d54';g.fillRect(0,0,w,d);
  const tones=['#d0b49a','#ddbea5','#d3b79e','#d1b39c','#dabcab'];
  for(let i=0;i<247;i++)for(let j=0;j<69;j++){
    const stripe=[21,22,25,26,50,51,54,55].includes(j)||i%42<2;
    g.fillStyle=stripe?'#988c82':tones[(i*113+37*j+157*i*j)%5];
    g.fillRect(i*.15,j*.15,.149,.149);
  }
  g.fillStyle='#228478a0';
  const lines=[3.54,4,8.32,8.78];
  for(const z of lines)g.fillRect(18.7,z,13.4,.05);
  for(const x of [18.7,19.46,23.42,27.38,31.34,32.1])g.fillRect(x,lines[0],.05,lines[3]-lines[0]);
  for(const x of [18.7,27.38])g.fillRect(x,(lines[0]+lines[3])/2,4.72,.045);
  // Patchy scuff marks across the glaze and the remnants of the paint.
  g.fillStyle='#423a2e34';
  for(let i=0;i<2800;i++){
    const x=random()*w,z=random()*d;
    for(let j=0;j<4;j++)g.fillRect(x+random()*.064,z+random()*.057,random()*.063,.019);
  }
  g.fillStyle='#bfb4a1a0';
  for(let i=0;i<550;i++){
    const x=18.7+random()*13.4,z=lines[i%4];
    g.fillRect(x,z,.046,.044);
  }
  // The grille ends just beyond the second pier and turns in to the walk.
  g.fillStyle='#15171b';
  g.fillRect(grateStart-264,grateZ-18.4,grateEnd-grateStart,grateWidth);
  g.fillRect(grateEnd-264-.083,1.2,.083,grateZ-18.4-1.2);
  g.fillStyle='#4c5252';g.fillRect(0,8.8,w,.19);
  g.fillStyle='#1b2526';
  for(let i=0;i<w;i+=.094)g.fillRect(i,8.813,.062,.163);
  for(const [x,z] of [[w,0],[0,d]]){
    const a=g.createLinearGradient(0,0,x,z);
    const r=2.7/(x+z);
    for(const [t,c] of [[0,'#172024a0'],[r,'#27343700'],[1-r,'#27343700'],[1,'#172024b0']])a.addColorStop(t,c);
    g.fillStyle=a;g.fillRect(0,0,w,d);
  }
  for(let i=0;i<8;i++){
    g.fillStyle='#1e202211';
    const r=i*.078;
    g.beginPath();g.moveTo(w,2.1-r);
    for(const [x,z] of fold)g.lineTo(x-264-r,z-18.4+(z>mid?r:-r));
    g.lineTo(w,8.2+r);g.fill();
    g.fillRect(post[0]-264-.2-r*.4,post[1]-18.4-.16-r*.3,.4+.8*r,.32+.6*r);
  }
}

// A slot is narrower than a texel on compact devices. Lay flat strips
// over the dark paving instead of allocating a larger paving map.
function grate(W){
  const start=grateStart,z=grateZ,b=W.buf('metal',start,z);
  function strip(x,v,w,d,col,height){
    const at=(x,v)=>[x,W.ground(x,v)+tileLift+height,v];
    b.quad(at(x,v),at(x,v+d),at(x+w,v+d),at(x+w,v),[0,1,0],
      [[0,0],[0,1],[1,1],[1,0]],W.lin(col));
  }
  for(let i=0;i<=8;i++){
    const rim=i===0||i===8;
    const width=rim?.022:.016;
    strip(start,z+.011+i*(grateWidth-.022)/8-width/2,grateEnd-start,
      width,rim?'#525459':'#79797a',.009);
  }
  for(let i=0;i<Math.round((grateEnd-start)/.15);i++){
    const joint=i%3===0;
    strip(grateEnd-(i+1)*.15+.01,z,joint?.027:.017,grateWidth,joint?'#68676b':'#838184',.011);
  }
}

function plane(W,Y,[x,z],[X,Z]){
  const L=Math.hypot(X-x,Z-z),s=(z-Z)/L,c=(X-x)/L,angle=Math.atan2(s,c);
  const at=(u,y,d)=>[x+c*u+s*d,Y+y,z-s*u+c*d];
  const panel=(u,y,d,w,h,col,m='white',U=1,V=1)=>{
    const a=u-w/2,b=u+w/2;
    W.buf(m,x,z).quad(at(a,y,d),at(b,y,d),at(b,y+h,d),at(a,y+h,d),
      [s,0,c],[[0,0],[U,0],[U,V],[0,V]],W.lin(col));
  };
  const box=(u,y,d,w,h,D,col,m='dormTile',tilt=0)=>W.box(m,...at(u,y,d),w,h,D,col,angle,tilt);
  const solid=(u,d,w,D)=>{
    const [a,,b]=at(u,0,d);
    W.solid(a,b,w,D,angle);
  };
  const underside=(u,y,d,w,h,col)=>{
    const p=(i,j)=>at(u+i*w/2,y,d+j*h/2);
    W.buf('white',x,z).quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),
      [0,-1,0],[[0,0],[1,0],[1,1],[0,1]],W.lin(col));
  };
  return {L,at,panel,box,solid,underside};
}

function stair(W,Y,H){
  for(let i=0;i<3;i++){
    const {L,panel,box,solid,underside}=plane(W,Y,fold[i],fold[i+1]),u=L/2;
    const tile=i===2?'#dad6ce':chalk;
    panel(u,-.29,0,L,H+.29,tile,'dormTile',L/3,(H+.29)/3);
    panel(u,-.063,.012,L,1,tile,'dormFoot',L/3.6);
    box(u,H-.078,0,L+.04,.12,.105,alloy);
    solid(u,-.051,L,.11);
    if(i===1){
      // Slim surface run on the clipped corner with a pale box at eye level.
      box(.129,1.82,.022,.023,3.05,.026,'#aaa69a','metal');
      box(.129,1.74,.034,.105,.136,.058,'#e0dcca','white');
      for(const y of [1.74,1.86,2.98,4.23,4.83])panel(.129,y,.068,.094,.021,'#756c62');
      continue;
    }
    for(let f=1;f<=5;f++){
      const y=f*(H-.72)/6-.62,w=2.12,h=2.13;
      panel(u,y-.043,.026,w+.11,h+.115,'#6b6761');
      // The highest panes reflect daylight. The lower two flights are
      // visible through much darker glass below the open gallery.
      for(let j=0;j<3;j++)for(let k=0;k<3;k++){
        const light=k+f*.65+(j===1?.26:0);
        panel(u+(j-1)*w/3,y+k*h/3,.046,w/3,h/3,
          light>4.4?i?'#cfaca0':'#d9ccbc':light>3.3?'#a5a19b':light>2.5?'#686968':'#393a3b');
      }
      const dir=i===0?1:-1;
      if(f<4)for(let j=-5;j<=5;j++){
        const v=u+j*.18,a=y+.58+j*.089*dir;
        panel(v,a,.056,.182,.098,'#232322');
        panel(v,a+.09,.059,.018,.58,'#292825');
      }
      // Flush mullions can share the glass batch. Only the shallow
      // upper reveal, sill and hinged light project from the opening.
      box(u,y-.065,.043,w+.14,.062,.138,'#c4c1b9');
      underside(u,y+h-.023,.071,w,.122,'#93877d');
      for(let j=0;j<=3;j++){
        panel(u+(j/3-.5)*w,y-.02,.068,j===0||j===3?.058:.042,h+.04,alloy);
        panel(u,y+h*j/3-.024,.071,w+.048,.048,alloy);
      }
      if(i===2&&f<4||i===0&&f===3){
        panel(u,y+.73,.073,.664,.656,'#1d2020');
        box(u,y+.738,.148,.657,.646,.033,alloy,'metal',-.233);
        box(u,y+.773,.164,.595,.576,.028,'#4d5050','metal',-.233);
      }
    }
  }
  // Close the roof up to the adjacent gallery parapet.
  W.buf('white',east,mid).quad(...fold.map(([x,z])=>[x,Y+H,z]),[0,1,0],
    [[0,0],[0,1],[1,1],[1,0]],W.lin('#a1a5a3'));
}

export function makeTiledCourt(W,t){
  const Y=W.ground(tip,mid)+tileLift,H=t.top-Y;
  finishes(W);
  const paving=W.patch(264,18.4,301,28.7,W.compact?22:36,(g,w,d)=>pavement(g,w,d,W.rng(503)),tileLift,.84,false);
  walkingJoints(paving,37,10.3,.15,.15);
  // This pad already sits above the terrain. A slope bias would occlude
  // the far ribs of the grate when looking along it from eye level.
  if(paving?.material)paving.material.polygonOffsetFactor=0;
  grate(W);
  gallery(W,Y,H,[301,18.4],[301,28.7],301-east,[9.16],true);
  gallery(W,Y,H,[281,18.4],[east,18.4],1.06,[.28,4.5,9.28,13.99,17.78]);
  gallery(W,Y,H,[east,28.7],[264,28.7],1.52,[.27,4.48,8.86,13.24,17.56,21.86,26.18,30.48,34.77]);
  // The near right pier carries the short return above the yellow rack.
  W.box('dormTile',286.74,Y-.3,24.22,.55,H+.3,.58,'#b0aaa0');
  W.solid(286.74,24.22,.55,.58);
  for(let i=1;i<=6;i++){
    W.box('dormTile',286.74,Y+(H-.72)*i/6-.376,25.78,.47,.374,3.17,chalk);
  }
  stair(W,Y,H);
  equipment(W);
}

function gallery(W,Y,H,a,b,depth,pillars,rear=false){
  const {L,at,box,panel,solid,underside}=plane(W,Y,a,b),pitch=(H-.72)/6;
  const left=!rear&&a[1]===18.4;
  const wall=depth-.15,edge=L/2;
  // Shaded wall at the back of the walk. The end gallery runs behind the
  // folded stair. Its two ground-floor doors face out on either side.
  box(edge,-.43,0,L,H+.43,.072,'#b6b4aa','white');
  box(edge,-.28,.064,L,.4,.085,'#807d78','white');
  box(edge,H-.72,wall,L,.72,.224,chalk);
  const spans=rear?[[.11,2.39],[7.91,8.93],[9.39,10.22]]:
    pillars.slice(1).map((v,i)=>[pillars[i]+.245,v-.245]);
  const doorways=rear?[1.47,8.48]:spans.map(([l,r])=>(l+r)/2);
  for(let i=1;i<=6;i++){
    const y=i*pitch;
    box(edge,y-.31,depth/2,L,.31,depth,'#d0d2cd');
    box(edge,y-.464,wall,L,.325,.279,'#e0e1da');
    for(const u of doorways){
      // The upper strip lights are visible only through the screens.
      if(i>1){
        underside(u,y-.326,depth*.45,1.15,.129,'#8c918e');
        underside(u,y-.35,depth*.45,1.07,.072,'#fff5e0');
        continue;
      }
      box(u,y-.37,depth*.45,1.15,.065,.129,'#8c918e','metal');
      box(u,y-.414,depth*.45,1.07,.044,.072,'#f8f4df','white');
      const [x,h,z]=at(u,y-.417,depth*.45);
      W.canopyLamps?.push({x,z,h:h-W.ground(x,z)});
    }
    if(i===6)continue;
    box(edge,y-.38,wall,L,1.488,.196,chalk);
    box(edge,y+1.101,wall,L,.045,.23,'#7d8687','metal');
    for(const [l,r] of spans){
      const w=r-l,h=pitch-1.546;
      if(i<5){
        const width=rear&&i===1&&l<1?w*.55:w;
        if(width<w)box(l+width+(w-width)/2,y+1.092,wall,w-width,h,.196,chalk);
        panel(l+width/2,y+1.115,wall,width,h,'#ffffff','dormGrille',Math.max(1,Math.round(width/1.24)));
      }
      // Daylight behind the grilles of the landings.
      panel((l+r)/2,y+.77,.053,w*.86,1.72,rear&&l<1&&i>1&&i<4?'#f7ffff':'#565653');
      for(const k of [-1,0,1])panel((l+r)/2+k*w*.271,y+.77,.061,.041,1.72,'#969f9b');
    }
  }
  for(const u of pillars){
    // Keep a metre clear on both sides of the stair by recessing the
    // final pair of columns towards the covered walk.
    const corner=!rear&&at(u,0,0)[0]>298;
    // The broad face in the left foreground projects past the rail.
    const extra=left&&u===4.5?.31:0;
    const d=extra?1.425:corner?wall-.235:wall;
    box(u,-.344,d,.49,H+.344,.478+extra,extra?'#b2aca2':chalk);
    solid(u,d,.49,.478+extra);
  }
  for(const u of doorways){
    if(left&&u<4)continue;
    const w=rear?1.37:1.57;
    panel(u,-.275,.072,w+.18,3.04,'#273a3b');
    for(const sign of [-1,1]){
      const p=u+sign*w*.25;
      panel(p,-.26,.091,w*.5-.012,2.46,rear&&u>2?'#146061':door);
      panel(p,2.27,.093,w*.5-.036,.421,rear&&u<2&&sign<0?'#ffe4df':'#3e4845');
      box(u+sign*.071,1.014,.124,.031,.14,.046,alloy,'metal');
    }
    box(u,2.204,.104,.19,.043,.055,alloy,'metal');
    solid(u,.1,w+.18,.15);
  }
  if(rear){
    box(edge,-.23,wall,5.52,H+.23,.277,chalk);
    solid(edge,wall,5.52,.28);
    // Drain pipe fittings on each side of the return.
    for(const u of [2.272,10.094]){
      const [x,y,z]=at(u,-.23,depth+.014);
      W.cyl('white',x,y,z,.053,H+.21,'#ebebe1',8);
      for(let j=0;j<11;j++)W.cyl('metal',x,y+j*pitch*.5+.42,z,.065,.048,'#a6a79f',8);
    }
    for(const u of [9.704,9.93]){
      const [x,y,z]=at(u,-.04,.252);
      W.cyl('metal',x,y,z,.089,.584,'#a53129',9);
      W.cyl('metal',x,y+.56,z,.063,.088,black,8);
      box(u,.592,.25,.16,.045,.049,black,'metal');
    }
    panel(9.816,.739,.065,.475,.224,'#89342d');
    for(const y of [.784,.864])panel(9.816,y,.075,.37,.026,chalk);
    solid(9.816,.259,.53,.432);
    return;
  }
  if(left){
    // Low exit pictogram with surface conduit beside the nearest pier.
    const u=3.91,light='#a3ffbb';
    box(u,.382,.072,.38,.151,.056,'#363839','metal');
    panel(u,.395,.104,.35,.127,'#17553e');
    panel(u+.044,.452,.109,.157,.012,light);
    for(const s of [-1,1])W.box('white',...at(u+.112,.452+s*.017,.11),.067,.011,.009,light,0,0,-s*.63);
    panel(u-.091,.412,.11,.069,.094,light);
    panel(u-.103,.416,.112,.051,.076,'#17553e');
    box(u,.534,.061,.018,2.276,.025,'#b8b8b2','metal');
    box(u,2.524,.097,.167,.179,.131,'#aeafa8','metal');
  }
  // The foreground rail stops short of the exit marker. Leave an open
  // bay beyond the deep pier and alternate the remaining runs.
  for(const [j,[l,r]] of spans.entries()){
    const near=left&&!j;
    if(!near&&(j%2===0||at(r,0,0)[0]>298))continue;
    const a=near?r-1.54:l,u=(a+r)/2,w=r-a,d=near?1.71:wall;
    box(u,-.27,d,w,.369,.27,'#d5d2c7');
    for(const v of [a+.06,u,r-.06])box(v,.088,d,.047,.812,.053,black,'metal');
    for(let k=0;k<4;k++)box(u,.218+k*.208,d,w,.039,.049,black,'metal');
    solid(u,d,w,.27);
  }
}

function equipment(W){
  // The portable net post has no net attached. Its separate inclined
  // stays fasten near a dark collar on the upright.
  const [x,z]=post,y=W.ground(x,z)+tileLift;
  W.box('metal',x,y+.046,z,.403,.307,.327,'#506881',-.31);
  W.box('metal',x,y+.344,z,.424,.029,.344,'#72594d',-.31);
  W.box('metal',x,y+.023,z,.414,.044,.333,'#534741',-.31);
  for(const s of [-1,1]){
    // Three crossed pieces give each small tyre a twelve-sided profile.
    for(let j=0;j<3;j++)
      W.box('metal',x-.051*s,y+.04,z+s*.167,.147,.072,.049,'#282e34',-.31,0,j*Math.PI/3);
    W.box('metal',x-.061*s,y+.058,z+s*.194,.032,.032,.013,'#8a8880',-.31);
    W.box('metal',x-.048,y+.353,z+s*.063,.026,.513,.029,chalk,-.31,-s*.22,-.27);
  }
  W.cyl('metal',x+.04,y+.361,z,.025,1.292,chalk,8);
  for(const h of [.793,1.426,1.618])W.cyl('metal',x+.04,y+h,z,.031,.045,'#594d4b',8);
  W.solid(x,z,.45,.397,-.31);

  // Only the yellow edges and the two tiers of this portable rack are in
  // frame. The reverse and the depth of the steel frame are estimates.
  const X=287.73,Z=24.48,Y=W.ground(X,Z)+tileLift;
  for(const k of [-1,1]){
    const z=Z+k*.521;
    W.box('metal',X,Y,z,.825,.038,.056,'#454a47');
    for(const s of [-1,1])W.box('metal',X,Y,z+.04*s,.03,1.47,.028,'#646e6c');
    for(const h of [.46,1.42])W.box('metal',X,Y+h,z,.694,.035,.035,'#7f8582');
  }
  for(const h of [.51,1.47]){
    for(const s of [-1,1])W.box('white',X+s*.177,Y+h,Z,.363,.055,1.246,'#dda855',0,0,s*.128);
    W.box('metal',X,Y+h-.03,Z,.045,.04,1.072,black);
  }
  W.solid(X,Z,.822,1.246);
}
