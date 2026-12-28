// The green arrows face both directions on the west verge, pointing
// across the median toward the numbered streets.
function arrow(n,face,title,subtitle){
  return (g,w,h)=>{
    g.save();
    g.scale(w,h);
    g.beginPath();
    for(const [x,y] of [[.021,.035],[.772,.035],[.982,.5],[.772,.965],[.021,.965]])
      g.lineTo(face>0?x:1-x,y);
    g.closePath();
    g.fillStyle='#17554b';
    g.fill();
    g.lineWidth=.045;g.strokeStyle='#f1eedc';g.stroke();
    g.fillStyle='#f1eedc';
    g.translate(face>0?.4:.6,0);
    g.fillRect(-.339,.614,.678,.025);
    g.font='bold .447px sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.fillText(title+' '+n,0,.36,.656);
    g.font='bold .186px sans-serif';
    g.fillText(subtitle,0,.813,.619);
    g.restore();
  };
}

function stop(g,w,h){
  g.fillStyle='#eeeede';g.fillRect(0,0,w,h);
  g.fillStyle='#196480';g.fillRect(.03*w,.04*h,.94*w,.92*h);
  g.fillStyle='#f1f3e7';g.textBaseline='middle';g.textAlign='center';
  g.font='bold '+h*.36+'px sans-serif';
  g.fillText('5号站',w*.5,h*.32,w*.77);
  // The divider survives. The tiny service information is unresolved.
  g.fillRect(.081*w,.674*h,.838*w,.018*h);
}

export function streetArrow({sign,box,cyl,ground,solid},x,z,n,title,subtitle){
  const y=ground(x,z);
  cyl('metal',x-.45,y+.15,z,.042,2.56,'#40624c',9);
  solid(x-.45,z,.13,.13);
  for(const signY of [2.19,2.68])box('metal',x-.104,y+signY,z,1.077,.043,.066,'#416250');
  for(const face of [1,-1]){
    sign('',x,y+2.45,z+.049*face,face>0?0:Math.PI,1.341,.652,
      {draw:arrow(n,face,title,subtitle),streetPlate:true,pixelsPerMetre:162,glow:.048});
  }
}

export function crossingFurniture(W){
  const {sign,box,cyl,ground,solid}=W;
  for(const [x,z,n] of [[-499.42,222.8,9],[-499.1,315.8,8]])streetArrow(W,x,z,n,'蝶舞','BUTTERFLY');
  stopBoard({cyl,ground,box,sign,solid},-501.02,233.39);
  const post=markers({box,cyl,ground,solid});
  for(let j=-2;j<=2;j++)post(-484.54+j*1.826,226.63);
  for(const d of [226.27,236.37])post(-498.36,d);
  for(let j=0;j<10;j++){
    const x=-497.86,z=226.75+j*1.016;
    box('plain',x,ground(x,z)+.162,z,1.66,.006,.093,'#caa557',-.671);
  }
}

export function stopBoard({cyl,ground,box,sign,solid},x,z){
  const y=ground(x,z);
  cyl('metal',x,y-.04,z,.021,1.98,'#888578',8);
  box('metal',x,y+1.498,z,.039,.491,.622,'#858479');
  sign('',x+.021,y+1.746,z,Math.PI/2,.619,.486,{draw:stop,streetPlate:true,glow:.048});
  solid(x,z,.114,.114);
}

export function markers({box,cyl,ground,solid},lift=.148){
  const dark='#2d2b28',gold='#d39e39';
  return function post(x,z){
    const y=ground(x,z)+lift;
    box('metal',x,y,z,.322,.135,.322,dark);
    for(const s of [-1,1]){
      box('plain',x,y+.012,z+s*.162,.104,.119,.008,gold);
      box('plain',x+s*.162,y+.012,z,.008,.119,.104,gold);
    }
    for(let k=0;k<6;k++)cyl('metal',x,y+.135+.128*k,z,.044,.128,k%2?dark:gold,8);
    solid(x,z,.322,.322);
  };
}
