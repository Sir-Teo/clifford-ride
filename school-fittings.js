// Shared fittings for the bilingual elementary rooms. All dimensions are
// inferred in metres. Drawings, worksheets and book covers are original.
export const ink='#353c45',trim='#dedbd2',pearl='#f6f4ee',steel='#a2a6a5',wood='#ba7647';
export const paint=['#ae4051','#e2a543','#1b817f','#5377a8','#8c9b57','#754160','#ca6d46','#78adce'];
export const pi=Math.PI;

export function roomShell(W,width,depth,height,{planks=false,shades=false,doorway,through=false}={}){
  const {box,art,plane,panel,compact}=W;
  const h=width/2;
  const block=(...p)=>box('plain',...p);
  block(0,0,-.08,width,height,.16,pearl);
  block(0,0,depth+.08,width,height,.16,pearl);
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
        const tone=Math.round(6*Math.sin(i*27+j*85));
        g.fillStyle=planks?'rgb('+(219+tone)+' '+(184+tone)+' '+(155+tone)+')':
          'rgb('+(226+tone)+' '+(225+tone)+' '+(220+tone)+')';
        g.fillRect(x+.002,z+.002,length-.004,step-.004);
        if(planks){
          g.fillStyle='#8d5d3812';
          for(let k=0;k<5;k++)g.fillRect(x+length*(k%2)*.29,z+step*(k+.37)/6,length*.67,.003);
        }
      }
    }
    // Fine scuffs on the sealed finish, with faded patches along the grain.
    for(let i=0;i<3700;i++){
      const x=-h+width*(i*97%2539)/2539,z=depth*(i*157%2309)/2309;
      g.fillStyle=i%2?'#73604712':'#fffdf129';
      g.fillRect(x,z,planks?.04+i%7*.026:.01+i%5*.007,.006+i%3*.002);
    }
    const grad=g.createLinearGradient(-h,0,h,0);
    for(const [t,c] of [[0,'#625a56aa'],[.07,'#61564826'],[.56,'#ffffff04'],[.92,'#fffde398'],[1,'#594b424c']])
      grad.addColorStop(t,c);
    g.fillStyle=grad;g.fillRect(-h,0,width,depth);
    const ends=g.createLinearGradient(0,0,0,depth);
    for(const [t,c] of [[0,'#463f3ea6'],[.05,'#463f3e00'],[.95,'#463f3e00'],[1,'#463f3ea6']])ends.addColorStop(t,c);
    g.fillStyle=ends;g.fillRect(-h,0,width,depth);
    for(let j=0;j<4;j++){
      const z=depth*(j+.13)/4;
      g.fillStyle='#fffce14c';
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
    block(h-.14,.86,z,.31,.085,bay,trim);
    block(h-.14,.95+win,z,.27,.11,bay,trim);
  }
  // Suspended twin tubes in individual troughs and exposed tie rods.
  // The end plates hide the open ends of each trough and tube.
  for(const x of [-width*.284,0,width*.284]){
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

export function bookcase(W,x,z,w,height,rows,bays,blue=false){
  const {box}=W,frame=blue?'#6086bc':'#e4e0d8',pitch=(height-.09)/rows;
  const cell=(w-.03)/bays;
  const spine=W.spine||((...p)=>bookSpine(W,...p));
  const slab=(...args)=>box('plain',...args);
  slab(x,0,z-.161,w,height,.031,'#aa9f95');
  slab(x,0,z,w,.09,.33,frame);
  for(let j=0;j<=rows;j++)slab(x,.07+j*pitch,z,w,.026,.36,trim);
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
    for(let j=0;j<2;j++)for(let i=0;i<7;i++){
      const x=12+i*107,y=12+j*183,n=i+j*7;
      g.save();g.translate(x+49,y+83);g.rotate(.048*Math.sin(n*32));
      g.fillStyle='#18342e';g.fillRect(-46,-81,98,167);
      g.fillStyle=n%3?'#fffbee':'#d9ebea';g.fillRect(-49,-84,98,167);
      g.fillStyle=paint[n%8];g.fillRect(-39,-63,78,7);
      g.beginPath();g.arc(0,-7,21+n%8,0,2*pi);g.fill();
      g.fillStyle=paint[(n+5)%8];g.fillRect(-26,4,51,13);
      for(let k=0;k<4;k++)g.fillRect(-38,31+k*9,55+(k*23+n*13)%19,2);
      g.fillStyle='#e6a232';g.beginPath();g.arc(0,-78,4,0,2*pi);g.fill();
      g.restore();
    }
  });
  panel('projects',x,y,z,w,h,yaw);
}
