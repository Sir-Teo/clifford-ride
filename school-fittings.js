// Shared fittings for the bilingual elementary rooms. All dimensions are
// inferred in metres. Drawings, worksheets and book covers are original.
export const ink='#353c45',trim='#dedbd2',pearl='#f6f4ee',steel='#a2a6a5',wood='#ba7647';
export const paint=['#ae4051','#e2a543','#1b817f','#5377a8','#8c9b57','#754160','#ca6d46','#78adce'];
export const pi=Math.PI;

export function roomShell(W,width,depth,height,{planks=false,shades=false,doorway,through=false,walls={},ceiling='pendant',blinds=0}={}){
  const {box,art,plane,panel,compact}=W;
  const h=width/2;
  const block=(...p)=>box('plain',...p);
  block(0,0,-.08,width,height,.16,walls.front||pearl);
  block(0,0,depth+.08,width,height,.16,walls.back||pearl);
  // A connected room needs the wall and skirting cut through, including
  // the surfaces used by the walk mask. The tour keeps its closed door.
  const sideWall=(x,y,w,tall,col)=>{
    if(!doorway||x>0&&!through)return block(x,y,depth/2,w,tall,depth,col);
    const {z,width:span,height:head}=doorway;
    const a=z-span/2,b=z+span/2;
    block(x,y,a/2,w,tall,a,col);
    block(x,y,(b+depth)/2,w,tall,depth-b,col);
    if(y+tall>head)block(x,head,z,w,y+tall-head,span,col);
  };
  sideWall(-h-.08,0,.16,height,pearl);
  // Coloured paint stays on the room side. The gallery keeps its own wall.
  if(walls.door)sideWall(-h+.005,0,.01,height,walls.door);
  sideWall(h+.08,0,.16,height,pearl);
  block(0,height,depth/2,width,.12,depth,'#edece3');
  for(const s of [-1,1]){
    sideWall(s*(h-.018),.002,.037,.126,steel);
    block(0,.002,s<0?.018:depth-.018,width,.126,.037,steel);
  }
  // The floor carries the narrow contact patches below the stacks,
  // desks and chair feet. The shared light field adds broad shadows.
  let floor;
  const px=(compact?768:1536)/Math.max(width,depth);
  art('floor',Math.ceil(px*width),Math.ceil(px*depth),(g,w,d)=>{
    floor=g;
    g.scale(px,px);g.translate(h,0);
    g.fillStyle=planks?'#cfa889':'#b7b4a9';g.fillRect(-h,0,width,depth);
    const length=planks?1.55:.61,step=planks?.161:.61;
    for(let j=0;j<depth/step;j++){
      for(let i=-1;i<=width/length;i++){
        const x=i*length-h+(planks?j%3*.51:0),z=j*step;
        // Tiles from several boxes: each has its own depth and warmth.
        const tone=Math.round(6*Math.sin(i*27+j*85)+(planks?0:5*Math.sin(i*61.7+j*37.3))),warm=planks?0:Math.round(3*Math.sin(i*13.1-j*29.9));
        g.fillStyle=planks?'rgb('+(219+tone)+' '+(184+tone)+' '+(155+tone)+')':
          'rgb('+(224+tone+warm)+' '+(222+tone)+' '+(216+tone-warm)+')';
        g.fillRect(x+.002,z+.002,length-.004,step-.004);
        if(planks){
          g.fillStyle='#8d5d3812';
          for(let k=0;k<5;k++)g.fillRect(x+length*(k%2)*.29,z+step*(k+.37)/6,length*.67,.003);
        }
      }
    }
    // Joints darken where people walk and keep their colour by the walls.
    if(!planks)for(let j=0;j<depth/step;j++)for(let i=-1;i<=width/length;i++){
      const x=i*length-h,z=j*step,walked=Math.max(0,1-Math.abs(x)/(h*.8))*(.55+.45*Math.sin(i*7.3+j*4.1));
      g.fillStyle='rgba(74,66,56,'+(.1+.3*Math.max(0,walked)).toFixed(3)+')';
      g.fillRect(x-.0035,z,.007,length);g.fillRect(x,z-.0035,length,.007);
    }
    // Fine scuffs on the sealed finish, with faded patches along the grain.
    for(let i=0;i<3700;i++){
      const x=-h+width*(i*97%2539)/2539,z=depth*(i*157%2309)/2309;
      g.fillStyle=i%2?'#73604712':'#fffdf129';
      g.fillRect(x,z,planks?.04+i%7*.026:.01+i%5*.007,.006+i%3*.002);
    }
    const grad=g.createLinearGradient(-h,0,h,0);
    for(const [t,c] of [[0,'#625a56aa'],[.07,'#61564826'],[.56,'#ffffff04'],[.92,'#fffde34a'],[1,'#594b424c']])
      grad.addColorStop(t,c);
    g.fillStyle=grad;g.fillRect(-h,0,width,depth);
    const ends=g.createLinearGradient(0,0,0,depth);
    for(const [t,c] of [[0,'#463f3ea6'],[.05,'#463f3e00'],[.95,'#463f3e00'],[1,'#463f3ea6']])ends.addColorStop(t,c);
    g.fillStyle=ends;g.fillRect(-h,0,width,depth);
    for(let j=0;j<4;j++){
      const z=depth*(j+.13)/4;
      g.fillStyle='#fffce130';
      g.beginPath();g.moveTo(h,z);g.lineTo(h-3,z+.85);g.lineTo(h-3,z+depth*.16+.85);g.lineTo(h,z+depth*.16);g.fill();
    }
  });
  plane('floor',0,0,depth/2,width,depth);
  const shadow=(x,z,w,d,k=.44)=>{
    floor.save();
    floor.shadowColor='#38302a';floor.shadowBlur=px*.109;
    floor.globalAlpha=k;floor.fillStyle='#54483e';
    floor.fillRect(x-w/2,z-d/2,w,d);floor.restore();
  };
  // Each bay uses a different part of one hazy band of sky and leaves.
  // Nothing identifiable is inferred about the view from a given floor.
  const count=Math.max(3,Math.round(depth/2.32)),bay=(depth-.86)/count,win=height-.95-(planks?.8:.36);
  art('daylight',compact?640:1024,compact?180:280,(g,w,d)=>{
    g.scale(w/1024,d/256);
    const grad=g.createLinearGradient(0,0,0,256);
    grad.addColorStop(0,'#a9cce2');grad.addColorStop(.51,'#f8fcff');
    grad.addColorStop(.83,'#e6e9cb');grad.addColorStop(1,'#a9bea7');
    g.fillStyle=grad;g.fillRect(0,0,1024,256);
    let seed=3701;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let layer=0;layer<3;layer++){
      for(let j=0;j<18;j++){
        const x=61*j+15*rnd(),y=167+72*rnd()-40*Math.sin(.014*x)+layer*19;
        const size=15+rnd()*29;
        g.lineWidth=2.5+2*rnd();g.strokeStyle='#8a90753e';
        g.beginPath();g.moveTo(x+16,256);g.lineTo(x,y);g.stroke();
        for(let i=0;i<78;i++){
          const a=rnd()*pi*2,r=Math.sqrt(rnd())*size;
          g.fillStyle=['#8ca79423','#66926f2e','#b0c89148','#e5f4c04e'][i%4];
          g.beginPath();g.arc(x+r*Math.sin(a)*1.56,y+r*Math.cos(a),3+rnd()*13,0,2*pi);g.fill();
        }
      }
    }
    g.fillStyle='#f1fafb57';g.fillRect(0,0,1024,256);
    for(let j=0;j<count;j++){
      const x=j*1024/count,end=(j+1)*1024/count;
      const edge=g.createLinearGradient(x,0,end,0);
      for(const [u,c] of [[0,'#5e77866b'],[.067,'#dbfaff16'],[.47,'#fafbe735'],
        [.51,'#6b829443'],[.57,'#dbeefb20'],[.9,'#dbeefb20'],[1,'#64809681']])edge.addColorStop(u,c);
      g.fillStyle=edge;g.fillRect(x,0,end-x,256);
      g.fillStyle='#475e7232';g.fillRect(x,97,end-x,5);
      g.fillStyle='#ffffff47';g.fillRect(x+56,19,5,192);
    }
    if(shades){
      for(let i=0;i<1024;i++){
        const wave=i*.305+.5*Math.sin(i*.13),v=Math.round(235+16*Math.cos(wave)+6*Math.sin(2*wave));
        g.fillStyle='rgba('+v+','+v+','+(v+4)+',.785)';g.fillRect(i,0,1,256);
      }
      g.fillStyle='#baaa9544';g.fillRect(0,1,1024,10);g.fillRect(0,243,1024,6);
    }
  },true);
  // Sheer curtains cover the whole bank, so after dark it is cloth.
  if(shades)W.mats.daylight.userData.cloth=true;
  for(let j=through?1:0;j<count;j++){
    const z=.43+(j+.5)*bay;
    panel('daylight',h-.052,.95,z,bay-.15,win,-pi/2,pearl,[
      [j/count,0],[(j+1)/count,0],[(j+1)/count,1],[j/count,1]
    ]);
    for(const s of [-1,1]){
      block(h-.105,.88,z+s*(bay/2-.079),.21,win+.19,.14,pearl);
      if(shades){
        for(let k=0;k<3;k++)block(h-.18-k%2*.037,.9,z+s*(bay/2-.16-k*.049),.095,win+.14,.052,k%2?'#ede9e4':'#dedbda');
      }
    }
    if(!shades){
      block(h-.12,.95,z,.075,win,.064,steel);
      block(h-.12,.95+win*.61,z,.074,.073,bay,steel);
      // Dark glazing beads, pale inner channels and two short latches.
      for(const s of [-1,1]){
        block(h-.098,.953,z+s*.034,.043,win,.014,'#5e7072');
        block(h-.096,.95+win*.61+.035+s*.041,z,.044,.012,bay-.165,'#728889');
        block(h-.158,.943,z+s*(bay*.5-.152),.025,win,.026,'#cad3d3');
        const u=z+s*.142;
        box('metal',h-.136,.981,u,.074,.036,.099,ink);
        box('metal',h-.181,.99,u,.035,.058,.042,steel);
        box('metal',h-.201,1.026,u+s*.048,.018,.026,.132,trim);
      }
    }
    // A roller blind hangs inside the sill, with its chain beside it.
    if(blinds){
      const drop=win*(blinds+.1*Math.sin(j*2.3));
      block(h-.21,.95+win-drop,z,.012,drop,bay-.17,'#e4e5e1');
      box('metal',h-.215,.94+win-drop,z,.022,.03,bay-.16,trim);
      box('metal',h-.21,1.2,z+bay/2-.11,.006,win-.3,.006,steel);
    }
    block(h-.14,.86,z,.31,.085,bay,trim);
    block(h-.14,.95+win,z,.27,.11,bay,trim);
  }
  // Suspended twin tubes in individual troughs and exposed tie rods.
  // The end plates hide the open ends of each trough and tube.
  if(ceiling==='grid')tiledCeiling(W,width,depth,height);
  else if(ceiling==='pendant')for(const x of [-width*.284,0,width*.284]){
    for(let j=0;j<count;j++){
      const z=(j+.5)*depth/count;
      for(const s of [-1,1]){
        box('metal',x,height-.29,z+.47*s,.012,.29,.012,steel);
        block(x,height-.024,z+.47*s,.071,.024,.061,trim);
        box('metal',x,height-.37,z+.598*s,.165,.071,.029,steel);
        block(x+s*.079,height-.354,z,.012,.063,1.218,pearl,0,0,0,true);
      }
      block(x,height-.34,z,.163,.054,1.22,trim,0,0,0,true);
      for(const dx of [-.044,.044])box('glow',x+dx,height-.364,z,.044,.034,1.18,'#ffffff',0,0,0,true);
    }
  }
  // Corridor door with a slim observation pane, dark rubber gasket and
  // separate lever. Keep the floor behind the door free of furniture.
  if(doorway)return {shadow,block};
  const z=1.46;
  block(-h+.041,0,z,.085,2.32,1.09,steel);
  block(-h+.095,.025,z,.041,2.22,.975,'#90aaa2');
  block(-h+.125,1.19,z,.036,.89,.64,ink);
  block(-h+.145,1.22,z,.013,.831,.58,'#b4c6c3');
  box('metal',-h+.17,.98,z-.308,.088,.049,.189,steel);
  return {shadow,block};
}

// Mineral tiles on a 60 cm metal grid with louvred fittings let into it.
function tiledCeiling({box},width,depth,height){
  const t=.6,nx=Math.ceil(width/t/2),nz=Math.ceil(depth/t/2),mid=depth/2;
  for(let i=-nx;i<=nx;i++)if(Math.abs(i*t)<width/2)box('plain',i*t,height-.008,mid,.022,.012,depth,'#c9cbc8',0,0,0,true);
  for(let i=-nz;i<=nz;i++)if(Math.abs(i*t)<mid)box('plain',0,height-.007,mid+i*t,width,.011,.022,'#c9cbc8');
  for(let i=-nx;i<nx;i++)for(let j=-nz;j<nz;j++){
    const x=(i+.5)*t,z=mid+(j+.5)*t;
    if((i+nx)%4!==1||(j+nz)%4>1||(j+nz)%4<0||Math.abs(x)>width/2-.5||Math.abs(z-mid)>mid-.6)continue;
    box('metal',x,height-.02,z,.576,.014,.576,'#d5d8d6');
    for(const u of [-.18,0,.18]){
      box('glow',x+u,height-.036,z,.085,.022,.57,'#fffdf4');
      box('metal',x+u+.09,height-.044,z,.012,.03,.57,'#e3e6e4');
    }
    for(const k of [-.19,0,.19])box('metal',x,height-.046,z+k,.57,.012,.008,'#cfd3d2');
  }
}

// Recessed spines share one small texture. The backs and bottoms are
// hidden by the cabinet and the barcode is part of the spine, not a box.
export function bookSpine(W,x,y,z,w,h,d,n,yaw=0){
  if(!W.mats.spine)W.art('spine',512,192,g=>{
    for(let i=0;i<8;i++){
      const u=i*64;
      g.fillStyle=paint[i];g.fillRect(u,0,64,192);
      g.fillStyle='#ffffff29';g.fillRect(u+3,0,8,192);
      g.fillStyle='#10131842';g.fillRect(u+54,0,10,192);
      g.fillStyle=pearl;
      g.fillRect(u+10,14,44,4);g.fillRect(u+14,22,36,3);g.fillRect(u,136,64,34);
      g.fillStyle=ink;
      for(let j=0;j<6;j++)g.fillRect(u+7+j*9,143,2+j%3,18);
    }
  });
  const i=n%8,a=i/8+.002,t=(i+1)/8-.002;
  W.panel('spine',x,y,z,w,h,yaw,pearl,[[a,0],[t,0],[t,1],[a,1]]);
  const c=Math.cos(yaw),s=Math.sin(yaw),X=x-s*d/2,Z=z-c*d/2;
  for(const k of [-1,1])W.panel('plain',X+c*k*w/2,y,Z-s*k*w/2,d,h,yaw+pi/2*k,paint[i]);
  W.plane('plain',X,y+h,Z,Math.abs(c)*w+Math.abs(s)*d,Math.abs(s)*w+Math.abs(c)*d,'#d8cebd');
}

export function bookcase(W,x,z,w,height,rows,bays,blue=false,tone){
  const {box}=W,frame=tone||(blue?'#6086bc':'#e4e0d8'),pitch=(height-.09)/rows;
  const cell=(w-.03)/bays;
  const spine=W.spine||((...p)=>bookSpine(W,...p));
  const slab=(...args)=>box('plain',...args);
  slab(x,0,z-.161,w,height,.031,'#aa9f95');
  slab(x,0,z,w,.09,.33,frame);
  for(let j=0;j<=rows;j++)slab(x,.07+j*pitch,z,w,.026,.36,tone||trim);
  for(let i=0;i<=bays;i++)slab(x-w/2+.015+i*cell,0,z,.03,height+.036,.36,frame);
  for(let j=0;j<rows;j++)for(let i=0;i<bays;i++){
    const y=.096+j*pitch,a=x-w/2+.04+i*cell;
    for(let k=0;k<Math.floor((cell-.054)/.039);k++){
      const n=k+7*j+13*i;
      const offset=.018+.039*k;
      if((n+j*4)%23>19)continue;
      const d=.224+.041*Math.sin(n*11),h=pitch*(.69+.11*Math.cos(n*3));
      spine(a+offset,y,z+.125,.035,h,d,n*11+i);
    }
  }
}

// Turn both the frame and the book spines toward the classroom.
export function rearBookcase(W,x,z,...size){
  const shelves={
    box:(m,u,y,v,...a)=>W.box(m,x-u,y,z-v,...a),
    spine:(u,y,v,...a)=>bookSpine(W,x-u,y,z-v,...a,pi)
  };
  bookcase(shelves,0,0,...size);
}

export function workBoard(W,x,y,z,w,h,yaw=0){
  const {art,panel}=W;
  if(!W.mats.projects)art('projects',768,384,(g,W,H)=>{
    g.fillStyle='#376863';g.fillRect(0,0,W,H);
    const r=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
    const o=(a,b,w,h=w,c,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(a,b,w,h,t,0,2*pi);g.fill()};
    const poly=(c,...q)=>{
      g.fillStyle=c;g.beginPath();
      for(let k=0;k<q.length;k+=2)g.lineTo(q[k],q[k+1]);
      g.closePath();g.fill();
    };
    // Fourteen paintings, each in a 78 x 72 window around its centre.
    const drawings=[
      // A house and a tree
      ()=>{r(-39,-36,78,48,'#bfe0ef');r(-39,12,78,24,'#86b255');r(-20,-10,34,30,'#e9b65c');
        poly('#b5493f',-25,-10,-3,-30,19,-10);r(-8,4,10,16,'#6b4a36');r(4,-4,8,8,'#dff1f6');
        r(25,0,5,20,'#7a5637');o(27,-8,11,13,'#4f8a45');o(-29,-26,7,7,'#f5c63f')},
      // Fish
      ()=>{r(-39,-36,78,72,'#4f9fc2');o(-3,-4,20,12,'#ee8b3c');poly('#ee8b3c',14,-4,30,-15,28,8);
        r(-4,-15,4,22,'#fbf3df');o(-15,-7,3,3,'#222');for(let k=0;k<5;k++)o(-28+k*3,-26+k*8,2,2,'#d9f0f5');
        r(-39,26,78,10,'#e4cf93');poly('#3d8a58',20,28,24,8,28,28);poly('#3d8a58',-30,28,-27,14,-22,28)},
      // Rocket
      ()=>{r(-39,-36,78,72,'#232f5c');for(let k=0;k<16;k++)o(-35+k*29%73,-33+k*17%66,1.3,1.3,'#fff3b8');
        o(22,-20,10,10,'#e2c05a');poly('#e9ecef',-8,18,-8,-10,0,-28,8,-10,8,18);o(0,-6,4,4,'#57a8cf');
        poly('#c8433e',-8,8,-17,22,-8,18);poly('#c8433e',8,8,17,22,8,18);poly('#f29b38',-6,18,0,33,6,18)},
      // Cat
      ()=>{r(-39,-36,78,72,'#f4d9c4');o(0,14,18,20,'#6c6f79');o(0,-10,15,13,'#6c6f79');
        poly('#6c6f79',-14,-14,-12,-31,-3,-20);poly('#6c6f79',14,-14,12,-31,3,-20);
        for(const s of [-1,1]){o(s*6,-12,3,4,'#f1e25f');o(s*6,-12,1,3.4,'#222');r(s*14-5,-6,11,1,'#eee')}o(0,-5,2,1.6,'#e89a9a')},
      // Rainbow
      ()=>{r(-39,-36,78,72,'#d4ecf5');for(const [k,c] of ['#d9473f','#ef8c38','#f1cf45','#5dab58','#4a86c5','#7b56a5'].entries()){
        g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.arc(0,20,38-k*5,pi,2*pi);g.stroke()}
        r(-39,20,78,16,'#7fb357');for(const s of [-1,1]){o(s*26,18,12,7,'#fff');o(s*18,15,8,7,'#fff')}},
      // Flowers in a pot
      ()=>{r(-39,-36,78,72,'#fbf1d2');for(const [u,v,c] of [[-16,-14,'#d8507d'],[2,-22,'#e8a532'],[18,-10,'#7f62b5']]){
        r(u*.6-1,v,2,32,'#4c8b4f');for(let k=0;k<6;k++)o(u+7*Math.cos(k*pi/3),v+7*Math.sin(k*pi/3),5,5,c);o(u,v,4,4,'#fbe38a')}
        poly('#b8633f',-15,10,15,10,11,33,-11,33)},
      // Bus
      ()=>{r(-39,-36,78,72,'#cde6ec');r(-39,16,78,20,'#8d9094');r(-29,-12,58,30,'#efbd33');
        for(let k=0;k<4;k++)r(-25+k*13,-7,10,10,'#eaf6f8');r(-29,7,58,3,'#47413a');
        for(const s of [-17,17]){o(s,19,7,7,'#2e3033');o(s,19,3,3,'#c6c9c9')}},
      // Mountains and a lake
      ()=>{r(-39,-36,78,72,'#f6cfa2');o(18,-18,9,9,'#e9673f');poly('#6f83a5',-39,8,-18,-22,4,8);
        poly('#52688d',-10,8,12,-12,39,8);r(-39,8,78,28,'#5f9fb0');for(let k=0;k<6;k++)r(-30+k*11,13+k*3,15,1.4,'#cfe6e6');
        poly('#fff',-6,24,-6,8,6,24);r(-9,24,18,4,'#8a4b36')},
      // Butterfly
      ()=>{r(-39,-36,78,72,'#e3efd0');for(const s of [-1,1]){o(s*14,-11,14,16,'#4c7fc4',s*.5);o(s*11,13,10,13,'#e07a3c',s*-.5);
        o(s*15,-12,5,6,'#f3dd6b');o(s*11,14,4,4,'#fbeedd')}r(-2,-20,4,42,'#35332f')},
      // Family
      ()=>{r(-39,-36,78,72,'#fdf6e4');r(-39,24,78,12,'#9fc476');for(const [u,h,c] of [[-22,44,'#3f6da3'],[0,30,'#e2a13b'],[21,41,'#c4506b']]){
        const t=26-h;r(u-7,t+12,14,h*.42,c);r(u-5,t+10+h*.42,4,h*.3,'#3d4250');r(u+1,t+10+h*.42,4,h*.3,'#3d4250');
        o(u,t+5,7,7.5,'#eac19c');r(u-7,t-3,14,5,'#2f2a27')}},
      // Elephant
      ()=>{r(-39,-36,78,72,'#f5e3a6');r(-39,22,78,14,'#c9a35b');o(6,-1,22,15,'#8c97a8');o(-17,-8,12,12,'#8c97a8');
        o(-11,-8,7,10,'#a8b1bf');r(-29,-6,5,26,'#8c97a8');for(const u of [-8,0,14,22])r(u,8,6,18,'#7f8a9b');o(-21,-11,1.8,1.8,'#222')},
      // Autumn tree
      ()=>{r(-39,-36,78,72,'#dcebef');r(-39,24,78,12,'#c0a45e');poly('#6d4b35',-5,28,-2,-10,3,-10,6,28);
        for(let k=0;k<30;k++)o(24*Math.cos(k*2.4)*Math.sqrt(k/30),-14+17*Math.sin(k*2.4)*Math.sqrt(k/30),5,4,['#d9602f','#eba337','#b8432f'][k%3]);
        for(let k=0;k<8;k++)o(-32+k*9,26+k%3*3,3,1.6,'#d9602f')},
      // Panda
      ()=>{r(-39,-36,78,72,'#bcd9ae');o(0,15,19,19,'#f6f5ef');o(0,-9,17,15,'#f6f5ef');
        for(const s of [-1,1]){o(s*13,-22,6,6,'#26282b');o(s*7,-9,4.5,6,'#26282b',s*.5);o(s*7,-10,1.4,1.4,'#fff');o(s*17,12,6,12,'#26282b')}
        o(0,-2,3,2,'#26282b');for(const u of [-34,31])r(u,-36,4,72,'#5c9a4e')},
      // Market fruit
      ()=>{r(-39,-36,78,72,'#f9efe2');r(-39,16,78,20,'#a8704a');o(-18,6,13,13,'#cf3f3b');o(7,8,12,12,'#efa034');
        o(24,8,8,13,'#8fb04a');r(-19,-12,2,8,'#5c4331');o(-13,-9,5,2.5,'#4f8a45',-.5);poly('#e9cf4a',-14,-16,16,-30,30,-20,14,-22)}
    ];
    for(let j=0;j<2;j++)for(let i=0;i<7;i++){
      const x=12+i*107,y=12+j*183,n=i+j*7,tilt=.03*Math.sin(n*32);
      g.save();g.translate(x+45,y+80);g.rotate(tilt);
      r(-43,-77,94,163,'#18342ea0');
      r(-47,-80,94,163,n%3?'#fffbee':'#e8f0ee');
      g.save();g.translate(0,-36);g.beginPath();g.rect(-39,-36,78,72);g.clip();drawings[n*5%14]();g.restore();
      // Title, then pencil writing on ruled lines of uneven length.
      r(-38,10,30+n*17%34,6,'#4c5361');
      for(let k=0;k<6;k++){
        r(-38,28+k*8.4,76,.8,'#b7c6d2');
        for(let u=-38,m=0;u<20+(k*31+n*19)%18&&k<3+n%4;m++){
          const w=4+(m*7+k*5+n*3)%9;r(u,24+k*8.4,w,2.2,'#59606c');u+=w+2.6;
        }
      }
      o(0,-77,3.4,3.4,paint[n%8]);o(-1,-78,1.2,1.2,'#ffffffb0');
      g.restore();
    }
  });
  // Start each board on a different sheet so neighbours never match.
  const k=Math.round(Math.abs(x*5.3+z*2.9+y))%7,cut=1-k/7,c=Math.cos(yaw),s=Math.sin(yaw);
  for(const [a,b,t] of k?[[0,cut,k/7],[cut,1,0]]:[[0,1,0]]){
    const u=(a+b-1)*w/2;
    panel('projects',x+c*u,y,z-s*u,w*(b-a),h,yaw,pearl,[[t,0],[t+b-a,0],[t+b-a,1],[t,1]]);
  }
}
