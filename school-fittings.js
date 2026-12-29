// Shared fittings for the bilingual elementary rooms. All dimensions are
// inferred in metres. Drawings, worksheets and book covers are original.
export const ink='#353c45',trim='#dedbd2',pearl='#f6f4ee',steel='#a2a6a5',wood='#ba7647';
export const paint=['#ae4051','#e2a543','#1b817f','#5377a8','#8c9b57','#754160','#ca6d46','#78adce'];
export const pi=Math.PI;

export function roomShell(W,width,depth,height,{planks=false,shades=false,doorway}={}){
  const {box,art,plane,panel,compact}=W;
  const h=width/2;
  const block=(...p)=>box('plain',...p);
  block(0,0,-.08,width,height,.16,pearl);
  block(0,0,depth+.08,width,height,.16,pearl);
  // A connected room needs the wall and skirting cut through, including
  // the surfaces used by the walk mask. The tour keeps its closed door.
  const leftSide=(x,y,w,tall,col)=>{
    if(!doorway)return block(x,y,depth/2,w,tall,depth,col);
    const {z,width:span,height:head}=doorway;
    const a=z-span/2,b=z+span/2;
    block(x,y,a/2,w,tall,a,col);
    block(x,y,(b+depth)/2,w,tall,depth-b,col);
    if(y+tall>head)block(x,head,z,w,y+tall-head,span,col);
  };
  leftSide(-h-.08,0,.16,height,pearl);
  block(h+.08,0,depth/2,.16,height,depth,pearl);
  block(0,height,depth/2,width,.12,depth,'#edece3');
  for(const s of [-1,1]){
    if(s<0)leftSide(-h+.018,.002,.037,.126,steel);
    else block(h-.018,.002,depth/2,.037,.126,depth,steel);
    block(0,.002,s<0?.018:depth-.018,width,.126,.037,steel);
  }
  // One painted floor stores all contact shadows. No shadow maps or
  // transparent meshes are needed for the stacks, desks and chair feet.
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
  // Diffuse daylight behind the curtains, with a thicker fold at each
  // sash. The glass is opaque outside the reconstruction.
  art('daylight',256,256,(g,w,d)=>{
    const grad=g.createLinearGradient(0,0,0,d);
    grad.addColorStop(0,'#bad3eb');grad.addColorStop(.57,'#f5fbfc');
    grad.addColorStop(.81,'#dfe6c9');grad.addColorStop(1,'#aec4aa');
    g.fillStyle=grad;g.fillRect(0,0,w,d);
    for(let i=0;i<145;i++){
      const n=(Math.sin(i*8)+1)/2;
      g.fillStyle=i%3?'#f4f7e742':'#83a47e30';
      g.beginPath();g.arc(i*53%w,d-55*n,8+21*n,0,pi*2);g.fill();
    }
    if(shades){
      for(let i=0;i<w;i++){
        const v=Math.round(240+12*Math.cos(i*.31)+3*Math.sin(i*.13));
        g.fillStyle='rgba('+v+','+v+','+(v+3)+',.88)';g.fillRect(i,0,1,d);
      }
    }
  },true);
  const count=Math.max(3,Math.round(depth/2.32)),bay=(depth-.86)/count,win=height-.95-(planks?.8:.36);
  for(let j=0;j<count;j++){
    const z=.43+(j+.5)*bay;
    panel('daylight',h-.052,.95,z,bay-.15,win,-pi/2);
    for(const s of [-1,1]){
      block(h-.105,.88,z+s*(bay/2-.079),.21,win+.19,.14,pearl);
      if(shades){
        for(let k=0;k<3;k++)block(h-.18-k%2*.037,.9,z+s*(bay/2-.16-k*.049),.095,win+.14,.052,k%2?'#ede9e4':'#dedbda');
      }
    }
    if(!shades){
      block(h-.12,.95,z,.075,win,.064,steel);
      block(h-.12,.95+win*.61,z,.074,.073,bay,steel);
    }
    block(h-.14,.86,z,.31,.085,bay,trim);
    block(h-.14,.95+win,z,.27,.11,bay,trim);
  }
  // Suspended twin tubes in individual troughs and exposed tie rods.
  for(const x of [-width*.284,0,width*.284]){
    for(let j=0;j<count;j++){
      const z=(j+.5)*depth/count;
      for(const dz of [-.47,.47])box('metal',x,height-.29,z+dz,.012,.29,.012,steel);
      block(x,height-.34,z,.163,.054,1.22,trim);
      for(const dx of [-.044,.044])box('glow',x+dx,height-.364,z,.044,.034,1.18,'#ffffff');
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
