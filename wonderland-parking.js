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

export function parkingMouth({sign,plants,ground,solid},sheet,beam){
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
  sign('遇见湘',470.7,30.79,-649.59,side,3.9,.96,{fg:'#f8ebcd',glow:.72});
  sign('TYGRIN',485.25,30.79,-655.38,-side,4.24,.9,{fg:'#f9f8ef',glow:.75});
  sign('家兴二街   11',485.14,27.56,-657.9,-side,1.18,.46,{fg:'#fff',bg:'#193985'});
  // Planted island behind the turn and the striped awning beyond.
  beam(475.42,25.13,-660.7,7.5,.4,1.42,'#6e6153');
  solid(475.42,-660.7,7.5,1.42);
  for(let i=0;i<14;i++)plants.push([472+i*.523,-660.7,25.45,i%5?.79:1.52,
    i%3?[1.07,1.21,.54]:[.7,.86,.72]]);
  for(let i=0;i<12;i++)beam(475.2+i*.293,29.38,-661.41,.294,.17,1.2,i%2?'#af3f4c':'#f6eaec');
  for(const [x,z] of [[475.82,-651.65],[474.6,-653.1],[472.52,-653.66],[470.1,-653.66]]){
    const h=ground(x,z)+.098;
    for(let j=0;j<3;j++)beam(x,h+j*.15,z,.38-j*.036,.15,.38-j*.036,j%2?'#302e30':'#edbd43');
    solid(x,z,.38,.38);
  }
}
