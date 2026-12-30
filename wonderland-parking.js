// Last two views of Baidu run c48f92, 4 November 2019. The lens
// stops in the courtyard. Only model the visible mouth of the ramp.
function limitBar(g,w,h){
  g.fillStyle='#f6cf45';g.fillRect(0,0,w,h);
  g.fillStyle='#242221';
  for(let i=0;i<30;i++){
    if(i>=12&&i<18)continue;
    const x=i*w/30,d=w/60;
    g.beginPath();g.moveTo(x+d,0);g.lineTo(x+2*d,0);g.lineTo(x+d,h);
    g.lineTo(x,h);g.closePath();g.fill();
  }
  g.textAlign='center';g.font='bold '+h*.74+'px sans-serif';
  g.fillText('小心慢行',w/2,h*.77);
}

// Green hills and trees running down the right-hand wall. The small
// painted character and the clearance numbers are indistinct in the photo.
function hills(g,w,h){
  g.fillStyle='#dedfd4';g.fillRect(0,0,w,h);
  for(let i=0;i<2;i++){
    g.fillStyle=i?'#618c6a':'#9bc58f';g.beginPath();g.moveTo(0,h);
    for(let j=0;j<=32;j++)g.lineTo(w*j/32,h*(.68+i*.12+.06*Math.sin(j*.35+i)));
    g.lineTo(w,h);g.fill();
  }
  for(let j=0;j<10;j++)for(let k=0;k<3;k++){
    const x=w*(.07+j*.08),y=h*(.7-k*.09),d=h*(.078-k*.013);
    g.fillStyle=j%2?'#447757':'#3a6c69';
    g.beginPath();g.moveTo(x-d,y);g.lineTo(x,y-h*(.12+j%3*.04));g.lineTo(x+d,y);g.fill();
  }
  const grad=g.createLinearGradient(0,0,w,0);
  grad.addColorStop(0,'#181615');grad.addColorStop(1,'rgba(20,18,17,0)');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
}

export function parkingMouth({sign,plants,ground,solid,buf,lin},sheet,beam){
  const face=(x,z,y,w,h,color)=>sheet([x,z+w/2],[x,z-w/2],y,y+h,color);
  const side=Math.PI/2;
  // A deep reveal blocks the unsurveyed continuation. Light falls away
  // into the garage as the rows of guide lamps recede.
  face(465.06,-656,24,8,6,'#191715');
  beam(467.7,29.13,-656,5.5,.28,8,'#534c48');
  beam(470.33,29.03,-656,.52,.88,8.2,'#352e2f');
  sign('入口   ENTRY      P',470.64,29.49,-655.47,side,5.75,.58,{fg:'#ece5d4',glow:.7});
  sign('Ⓟ  鸿福路B',470.42,30.63,-656,side,6.66,1.32,{fg:'#ffffff',bg:'#454694',glow:.72});
  sign('',467.65,27.02,-659.92,0,5.24,3.84,{draw:hills,pixelsPerMetre:48});
  for(let i=0;i<3;i++){
    const x=466+i*1.67;
    for(const z of [-659.67,-652.33])beam(x,28.22,z,.48,.12,.18,'#fce9b2');
  }
  // The suspended blade is above heads, with slender hangers.
  for(const z of [-653.25,-658.75])beam(470.82,28.38,z,.044,.82,.044,'#474644');
  beam(470.82,28.18,-656,.114,.21,7.87,'#f6cf45');
  sign('',470.9,28.285,-656,side,7.89,.22,{draw:limitBar,pixelsPerMetre:96});
  // Window garden on the turn. The folded backdrop draws back at the
  // right to expose a sculpted tree against the pale pebble bed.
  // The first angle shows a shadowed recess under the centre of
  // the plinth. Return its two cheeks beneath a continuous lintel.
  const plinth='#242325';
  for(const [a,b] of [[-647.57,-649.03],[-650.24,-651.81]])
    face(471.34,(a+b)/2,25.76,a-b,.68,plinth);
  for(const z of [-647.57,-651.81])sheet([470.3,z],[471.34,z],25.76,26.44,plinth);
  face(471.34,-649.635,26.18,1.21,.26,plinth);
  face(471.1,-649.635,25.76,1.21,.42,'#110f0f');
  for(const z of [-649.03,-650.24])sheet([471.34,z],[471.1,z],25.76,26.18,'#19181a');
  solid(470.82,-649.69,1.04,4.24);
  beam(470.84,26.44,-649.69,.97,.063,4.16,'#efe6ce');
  beam(470.85,30.05,-649.69,1.1,1.28,4.28,'#5a3e34');
  beam(471.39,30.05,-649.69,.18,.35,4.3,'#382825');
  sign('遇见湘',471.42,30.86,-649.59,side,3.9,.85,{fg:'#f8ebcd',glow:.72});
  sign('Yu   Jian   Xiang    地道湖南',471.49,30.22,-649.59,side,3.82,.31,{fg:'#fff9ef',glow:.55});
  face(470.63,-649.69,26.5,4.18,3.55,'#282725');
  // A dark gap separates the narrower curtain beside the tree.
  for(let i=0;i<20;i++){
    const z=-647.63-i*.112-(i>=12?.36:0);
    sheet([i%2?470.98:470.79,z],[i%2?470.79:470.98,z-.112],26.5,30.05,
      i%2?'#bdbab7':'#ece8e3');
  }
  for(const z of [-647.61,-649.21,-650.48,-651.76])
    beam(471.31,26.5,z,.024,3.55,.021,'#9ea6a5');
  // Sloping branches and folded foliage stay inside the display. Reuse
  // the wall buffer so the seeded street planting and car colours stay fixed.
  const tree=buf('plain',471,-651),uv=[[0,0],[1,0],[1,1],[0,1]];
  const branch=(y,z,Y,Z,r)=>{
    const across=Math.abs(Z-z)>Math.abs(Y-y);
    const p=(a,b,d)=>across?[471,a-Math.sign(Z-z)*d*r,b]:[471,a,b+d*r];
    tree.quad(p(y,z,1),p(y,z,-1),p(Y,Z,-.65),p(Y,Z,.65),[1,0,0],uv,lin('#76503a'));
  };
  branch(26.5,-651.03,27.23,-651.19,.087);
  branch(27.18,-651.19,28.17,-650.98,.062);
  // The lower branch reaches across two rocks in the second view.
  for(const [z,y,r,spread] of [[-650.49,27.04,.23,1.85],[-650.78,27.4,.26,1.1],[-651.29,27.85,.34,1],[-651,28.24,.47,1.16]]){
    branch(y<27.2?27.13:y-.24,y<27.7?-651.16:-651.08,y,z,.046);
    const p=(j,k,h)=>[471+.63*k*r*Math.cos(j),y+r*h,z-k*r*spread*Math.sin(j)];
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3,b=a+Math.PI/3,h=j%2?.29:.17;
      tree.quad(p(a,.6,-.45),p(b,.6,-.45),p(b,1,.46-h),p(a,1,h),
        [Math.cos(a),0,-Math.sin(a)],uv,lin(j%2?'#64963b':'#4a7828'));
      tree.quad(p(a,1,h),p(b,1,.46-h),p(b,.03,.69),p(a,.03,.69),[0,1,0],uv,lin(j%2?'#719732':'#88ae43'));
    }
  }
  for(const [z,r] of [[-650.38,.13],[-650.77,.24]]){
    const p=(i,k,h)=>[471.05+k*r*Math.cos(i*side+.43),26.5+r*h,z-k*r*1.12*Math.sin(i*side+.43)];
    for(let i=0;i<4;i++){
      const a=(i+.5)*side+.43;
      tree.quad(p(i,1,0),p(i+1,1,0),p(i+1,.41,.77),p(i,.41,.77),
        [Math.cos(a)*.8,.6,-Math.sin(a)*.8],uv,lin(i%2?'#c6b8a1':'#afa38e'));
    }
    tree.quad(p(0,.41,.77),p(1,.41,.77),p(2,.41,.77),p(3,.41,.77),[0,1,0],uv,lin('#e6d6bb'));
  }
  sign('TYGRIN',485.25,30.79,-655.38,-side,4.24,.9,{fg:'#f9f8ef',glow:.75});
  sign('家兴二街   11',485.14,27.56,-657.9,-side,1.18,.46,{fg:'#fff',bg:'#193985'});
  // Planted island behind the turn and the striped awning beyond.
  beam(475.42,25.13,-660.7,7.5,.4,1.42,'#6e6153');
  solid(475.42,-660.7,7.5,1.42);
  for(let i=0;i<14;i++)plants.push([472+i*.523,-660.7,25.45,i%5?.79:1.52,
    i%3?[1.07,1.21,.54]:[.7,.86,.72]]);
  for(let i=0;i<12;i++)beam(475.2+i*.293,29.38,-661.41,.294,.17,1.2,i%2?'#af3f4c':'#f6eaec');
}
