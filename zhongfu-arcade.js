// Across from the parking deck, signs and a repair bay below a long
// white teaching block. The narrow footbridge spans the service lane.
const steel='#596266',dark='#26282c',rose='#bb6169',brick='#993f46',cream='#e6dfca';
const uv=[[0,0],[1,0],[1,1],[0,1]];
function frame(W,[x,z],[X,Z]){
  const L=Math.hypot(Z-z,X-x),s=(Z-z)/L,c=(X-x)/L,angle=Math.atan2(-s,c);
  const at=(u,y,d)=>[x+c*u-s*d,y,z+s*u+c*d];
  const block=(u,y,v,w,h,d,col,mat='plain')=>W.box(mat,...at(u,y,v),w,h,d,col,angle);
  const pane=(u,w,y,h,d,col,m='plain',tex=uv)=>W.buf(m,x,z).quad(at(u-w/2,y,d),at(u+w/2,y,d),
    at(u+w/2,y+h,d),at(u-w/2,y+h,d),[-s,0,c],tex,W.lin(col));
  return {L,angle,at,pane,block};
}

function facade(W,t,i,count){
  const {L,block,pane}=frame(W,t.p[i],t.p[(i+1)%4]),h=t.top,a=L/count;
  block(L*.5,11.61,.008,L,h-11.61,.126,'#9d5861');
  block(L*.5,h-.187,.198,L+.249,.233,.943,brick);
  block(L*.5,h-.022,.23,L+.29,.133,1.128,'#c55650');
  for(let j=0;j<count;j++){
    const c=a*(j+.5),y=13.35;
    pane(c,a+.004,11.61,y-11.61,.08,'#8a5f68','zfTile');
    pane(c,a+.004,y,h-y-.167,.081,'#ffe4ed','zfTile');
    if((i===2&&j===7)||(i===1&&j===3)){
      pane(c,a-.152,y,h-y-.21,.139,'#a4ccdf','foyer',[[0,0],[3,0],[3,2],[0,2]]);
      for(let k=0;k<=6;k++)block(c+a*(k/6-.5),y,.17,.054,h-y-.23,.069,steel,'metal');
      for(let k=0;k<=4;k++)block(c,y+(h-y-.26)*k/4,.18,a,.053,.081,steel,'metal');
      block(c,h-.093,.45,a+.384,.128,1.67,rose);
    }else{
      const u=c+a*.292;
      block(u,y,.138,1.248,h-y-.24,.104,dark,'metal');
      for(let k=0;k<12;k++)pane(u,1.245,y+.175+.284*k,.123,.265,'#948783','metal');
      if(i===2&&(j<5||j>8)){
        pane(c-.829,a*.497,y+.31,2.177,.14,'#ccdae7','foyer');
        block(c-.829,y+1.61,.207,a*.5,.065,.138,steel,'metal');
        block(c-.829,y+.31,.207,.07,2.18,.116,cream,'metal');
      }
    }
  }
}

function shopfront(W,shop){
  const {L,at,angle,pane,block}=frame(W,shop.p[0],shop.p[1]);
  const names=[
    ['汽车维修  美容  保险  理赔','#262933','#e0b458'],['汽车服务','#2d3947','#efdbbb'],
    ['网络维修','#e8c739','#233469'],['上书房   易教室','#294fa1','#ffffff'],
    ['如水超市','#266bb5','#e7f4fd'],['钟福棋院','#9b2725','#f2cc67'],
    ['文具用品','#e8d5a8','#733421'],['冠桥教育','#eee8d8','#338957']
  ];
  const a=L/names.length;
  pane(L/2,L,5,shop.top-5,.091,'#c5bdb1');
  block(L/2,12.356,.41,L,.23,.892,'#a8a599');
  block(L/2,shop.top-.447,.457,L,.501,1.289,steel,'metal');
  for(let j=0;j<names.length;j++){
    const u=(j+.5)*a,[x,,z]=at(u,0,0),g=W.ground(x,z)+.098;
    const [name,bg,fg]=names[j],h=11.836-g;
    const tile=j<2?3:j===4?4:j%2;
    pane(u,a-.092,g,h,.157,'#93918d',j===4?'fuyiDisplay':'streetWindow',
      [[tile+.008,0],[tile+.992,0],[tile+.992,1],[tile+.008,1]]);
    block(u,11.652,.411,a-.03,1.232,.659,bg);
    W.sign?.(name,...at(u,12.259,.754),angle,a-.076,1.178,{bg,fg,fill:.702,glow:.53});
    if(j>=2)for(const d of [-.785,.785,-a*.487,a*.487])block(u+d,g,.238,.102,h,.142,steel,'metal');
    else{
      for(let k=0;k<8;k++)block(u,g+h-.128-k*.085,.317,a-.13,.068,.122,'#8b8883','metal');
      block(u,g+h-.875,.544,a-.16,.091,1.119,'#a7a190');
    }
    block(a*(j+.019),g-.36,.189,.355,12.654-g,.584,cream);
    for(const k of [-1,1]){
      const U=u+a*k*.223;
      pane(U,2.638,13.57,2.135,.148,'#a7b9b7','foyer');
      for(const s of [-1,0,1])block(U+1.303*s,13.5,.201,.071,2.237,.116,cream);
      block(U,13.473,.199,2.748,.089,.328,steel,'metal');
      if(k===1||j%2){
        block(U,13.016,.581,.909,.478,.593,'#aaa89d');
        for(let b=0;b<5;b++)block(U-.127,13.071+b*.081,.894,.491,.044,.049,steel,'metal');
      }
    }
    pane(u,a-.32,17.671,.716,.149,'#738499','foyer');
  }
  block(L*.5,16.331,.163,L-.286,1.2,.119,cream);
  for(const [a,b,label] of [[.14,.27,'汽车维修服务'],[.495,.362,'上 书 房    易 教 室'],[.823,.241,'钟福教育城']])
    W.sign?.(label,...at(L*a,16.97,.229),angle,L*b,1.121,{bg:a>.7?'#93312d':'#324574',fg:'#edeada'});
}

function bridge(W){
  const x=-547.28,z=-537.7,g=12.509;
  W.box('kerb',x,g-.241,z,19.26,.238,2.878,'#9b8d83');
  for(let j=0;j<5;j++)W.box('metal',x,g-.517,z-.996+j*.498,19.23,.277,.154,'#583d33');
  for(const s of [-1,1]){
    const Z=z+s*1.38;
    W.box('metal',x,g-.202,Z,19.28,.224,.115,brick);
    W.box('metal',x,g+1.085,Z,19.28,.071,.081,dark);
    W.box('metal',x,g+.213,Z,19.28,.063,.06,dark);
    const mesh=W.buf('metal',x,Z);
    for(let j=0;j<=88;j++){
      const u=x+19.21*(j/88-.5),w=j%8?.0175:.033;
      mesh.quad([u-w,g,Z],[u+w,g,Z],[u+w,g+1.122,Z],[u-w,g+1.122,Z],[0,0,s],uv,W.lin(dark));
    }
  }
  W.box('white',-539.93,g+2.87,z,4.217,.122,3.284,'#c7d2ce');
  for(const s of [-1,1])W.box('metal',-541.93,g,z+s*1.38,.084,2.88,.08,dark);
}

function food(W,t){
  // Recessed glass, projecting red lanterns and a bank of split units.
  // The bridge and the stair aisle each retain an open bay.
  const f=frame(W,t.p[2],t.p[3]);
  for(const j of [1,2,3,4]){
    const u=8*j+1.127,[x,,z]=f.at(u,0,-.457),g=W.ground(x,z)+.132;
    f.block(u,g-.52,-.56,7.99,12.39-g,1.197,cream);
    f.pane(u,7.752,g,3.76,.077,'#7a7a75',j===3?'fuyiDisplay':'streetWindow',
      [[.007,0],[.995,0],[.995,1],[.007,1]]);
    for(let k=-3;k<=3;k++)f.block(u+k*1.246,g,.127,.071,3.87,.112,dark,'metal');
    W.solid(x,z,1.46,8,f.angle-Math.PI/2);
    f.block(u,g+3.68,.241,7.92,.871,.631,'#452827');
    if(j===3)W.sign?.('家宴  饭馆',...f.at(u,g+4.08,.57),f.angle,5.25,.779,{fg:'#f5dbb0'});
    for(const k of [-1,1]){
      const c=u+k*2.164;
      f.block(c,10.652,.41,1.182,.714,.697,'#bcbcb1');
      for(let m=0;m<6;m++)f.block(c,10.748+.091*m,.781,.737,.042,.078,steel,'metal');
      const [X,,Z]=f.at(c,0,.831),h=g+3.145;
      W.cyl('metal',X,h+.303,Z,.024,11.678-h-.303,brick,6);
      for(const [l,r,b,t] of [[0,.172,.135,.333],[.135,.333,.23,.333],[.365,.333,.129,.16]])
        W.cyl('white',X,h+l,Z,r,b,'#b12e21',12,t);
      W.cyl('metal',X,h-.122,Z,.035,.133,'#e8bb41',6);
    }
  }
}

function westLane(W){
  // The brown shop fascias project from the two-storey gallery on the
  // west. Reuse the glazed ground floor behind them in both profiles.
  const p=W.D.zhongfu.west,f=frame(W,p[2],p[3]);
  for(const [u,w,red,label] of [[28.3,17.2,false,'家 居'],[46.2,18.6,true,'红 木 家 具'],[62.94,14.8,false,'中 式 家 具']]){
    const col=red?'#af322a':'#543939',h=9.25;
    f.block(u,h,.372,w,2.464,.822,col);
    f.block(u,h-.165,.43,w,.174,1.046,'#312c25');
    if(!red)for(let j=0;j<14;j++)f.block(u,h+.114+j*.172,.825,w,.053,.069,'#926c50');
    W.sign?.(label,...f.at(u,h+1.229,.872),f.angle,w*.612,1.626,
      {fg:red?'#ffe07c':'#ffffff',fill:.721,glow:.53});
    for(const offset of [-.5,0,.5])f.block(u+offset*w*.98,5.12,.32,.174,4.066,.244,col);
  }
  W.box('plain',-603.55,10.13,-543.17,.109,1.552,22.944,'#ad3228');
  W.sign?.('钟 福 教 育 城',-603.622,10.913,-543.17,-Math.PI/2,17.73,1.429,
    {fg:'#f9de7f',fill:.73,glow:.29});
  // The short return around the stair enclosure projects beyond the
  // car park. Its upper half rises above the tiled parapet.
  const x=-592.63,z=-488.11,w=7.184,d=5.081;
  W.solid(x,z,w,d);
  W.box('plain',x,5.16,z,w,13.837,d,'#bf7772');
  W.box('kerb',x,18.983,z,w+.392,.19,d+.395,'#6d3c35');
  W.box('plain',x,5.37,z+d/2,w+.043,.986,.116,'#776360');
  const wall=frame(W,[x-w/2,z+d/2],[x+w/2,z+d/2]);
  wall.pane(w/2,w,6.358,12.629,.033,'#ffe4e8','zfTile');
  for(const u of [w*.302,w*.696])for(const h of [8.549,12.195,15.827]){
    wall.pane(u,1.247,h,1.611,.077,'#94adad','foyer');
    wall.block(u,h-.09,.136,1.435,.121,.248,cream);
    wall.block(u,h,.125,.069,1.619,.1,steel,'metal');
  }
  const door=x-w/2-.048;
  W.box('metal',door,5.91,z+.71,.094,2.661,2.06,steel);
  W.box('metal',door-.51,8.592,z+.71,1.273,.132,2.359,brick);
  for(let i=0;i<3;i++){
    const x=-555.35,z=-540.5-2.176*i,y=W.ground(x,z)+.114;
    W.solid(x,z,.444,.444);
    W.box('metal',x,y,z,.445,.072,.445,dark);
    for(const [h,a,b,c] of [[.065,.163,.117,'#da4817'],[.271,.117,.087,cream],[.407,.087,.04,'#da4817']])
      W.cyl('white',x,y+h,z,a,h===.271?.137:.208,c,8,b);
  }
}

export function deckLanes(W,t,shop){
  for(let i=0;i<4;i++)facade(W,t,i,i%2===0?12:6);
  shopfront(W,shop);
  bridge(W);
  food(W,t);
  westLane(W);
}
