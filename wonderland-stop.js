// Hongfu Road in December 2022. The shelter under the school-side towers
// is separate from both the old terminal and the transport centre.
const charcoal='#24272a',sand='#e3b181',steel='#969795',red='#973829',paper='#fff2d8';

function seafood(g,w,h){
  g.clearRect(0,0,w,h);
  g.save();g.scale(w/800,h/406);g.lineJoin='round';
  // The existing three-dimensional food relief projects above the lettering.
  g.beginPath();g.arc(400,304,86,0,Math.PI*2);
  g.fillStyle='#512d22';g.fill();g.strokeStyle='#95664a';g.lineWidth=12;g.stroke();
  g.fillStyle=paper;g.font='bold 96px sans-serif';g.fillText('6',400,327);
  g.beginPath();g.moveTo(19,151);g.quadraticCurveTo(400,110,781,151);
  g.lineTo(753,295);g.quadraticCurveTo(400,232,47,295);g.closePath();
  g.fillStyle='#673529';g.fill();
  g.font='900 159px sans-serif';g.strokeStyle='#512717';g.lineWidth=29;
  g.strokeText('祈福食街',400,112);g.strokeStyle='#ffe5c5';g.lineWidth=18;
  g.strokeText('祈福食街',400,104);g.fillStyle='#c04430';g.fillText('祈福食街',400,104);
  g.font='900 51px serif';g.fillStyle=paper;g.fillText('CLIFFORD FOOD STREET',400,220);
  g.restore();
}

export function gateSix({base,block,word,panel,at},{solid,canopyLamps,ground},top){
  const g=base(369)+.1;
  panel(363,374,g-.26,6.2,.067,'#1d1716','white');
  panel(365,372,g+.07,3.46,.107,'#594c48','streetWindow',
    [[4.003,0],[4.997,0],[4.997,1],[4.003,1]]);
  for(const x of [363.85,373.15]){
    block(x-.85,x+.85,g-.38,top-g+.38,1.1,2.09,sand);
    block(x-.85,x+.85,g-.38,1.06,1.17,2.18,'#ad8e78');
    for(let y=g+1;y<top;y+=.86)panel(x-.85,x+.85,y,.022,2.153,'#b78862','white');
    block(x-.119,x+.119,g+2.94,.56,2.2,.19,charcoal,'metal');
    block(x-.093,x+.093,g+3.04,.36,2.3,.04,paper,'goldScreen');
    const [a,,b]=at(x,g,1.1);
    solid(a,b,1.74,2.22);
  }
  block(364.7,372.3,31.52,.71,1.65,3.33,'#692b1c');
  block(364.7,372.3,31.66,.52,3.34,.17,'#ad4027','metal');
  for(let i=0;i<6;i++)block(364.7,372.3,31.46,.074,.43+i*.47,.12,'#522d27','metal');
  for(const u of [365.6,371.4]){
    block(u-.42,u+.42,31.43,.057,2.7,.067,paper,'goldScreen');
    const [x,y,z]=at(u,31.43,2.7);
    canopyLamps?.push({x,z,h:y-ground(x,z)});
  }
  panel(364.7,372.3,32.2,top-32.2,.25,'#30475d');
  for(let j=0;j<=5;j++){
    const x=364.7+j*1.52;
    block(x-.045,x+.045,32.21,top-32.21,.32,.139,charcoal,'metal');
  }
  word('祈福食街 6',368.99,37.17,2.45,8.12,4.12,{draw:seafood,pixelsPerMetre:105,glow:1.04});
}

// Red piers, a broad aluminium lid, three seats and a turquoise hanging
// plate. The bus numbers record a photograph, not a current timetable.
export function stopShelter({box,solid,ground,sign,canopyLamps,buf,lin},kerb){
  const x=382.16,z=kerb(x)-5.69,g=ground(x,z)+.1;
  const b=(u,y,v,w,h,d,c,m='metal')=>box(m,x+u,g+y,z+v,w,h,d,c,0);
  const Q=buf('metal',x,z);
  const paint=(u,h,d,w,H,col)=>{
    const p=(s,v)=>[x+u+s*w/2,g+h+v*H/2,z+d];
    Q.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,0,1],
      [[0,0],[1,0],[1,1],[0,1]],lin(col));
  };
  b(0,2.94,0,5.6,.18,1.94,steel);
  b(0,2.902,.62,4.85,.042,.09,paper,'goldScreen');
  for(const u of [-1.45,0,1.45])canopyLamps?.push({x:x+u,z:z+.62,h:g+2.902-ground(x+u,z+.62)});
  for(const s of [-1,1]){
    const u=s*2.24;
    b(u,-.18,0,.51,3.13,.68,red,'redCourse');
    b(u,-.2,0,.55,.65,.73,steel);
    // Glazed panels stand beyond the piers. Keep the green and violet
    // layouts but leave out the temporary advertising and small print.
    const v=u+s*.603;
    b(v,.021,0,.702,2.23,.156,charcoal);
    solid(x+v,z,.702,.156);
    paint(v,.249,.081,.669,.441,steel);
    paint(v,1.362,.084,.638,1.733,s<0?'#194731':'#382d5e');
    paint(v,2.118,.089,.638,.19,s<0?'#3476a4':'#8c3872');
    for(let j=0;j<4;j++){
      const h=1.904-.367*j;
      paint(v-.078,h,.091,.403,.046,paper);
      if(s>0)for(const i of [-1,0,1])paint(v+i*.185,h-.151,.095,.146,.178,j%2?'#ddaabf':'#ded6c6');
      else paint(v,h-.125,.094,.531,.099,j%2?'#bed68e':'#709451');
    }
    solid(x+u,z,.55,.73);
    sign(['1,2,3号线','BUS STOP'],x+u,g+1.91,z+.354,0,.47,.25,
      {fg:paper,bg:'#108682',pixelsPerMetre:252,glow:.25});
    paint(u,1.64,.352,.244,.132,'#ece2c8');
  }
  for(const side of [-1,1]){
    b(side*.94,.002,0,.068,.46,.41,charcoal);
    b(side*.94,0,0,.21,.039,.5,steel);
  }
  b(0,.397,0,2.39,.081,.14,charcoal);
  for(let i=-1;i<=1;i++){
    b(i*.74,.474,0,.713,.076,.49,steel);
    b(i*.74,.54,-.219,.713,.4,.06,'#6b7372');
    for(const y of [.61,.71,.81])paint(i*.74,y,-.181,.65,.036,charcoal);
  }
  solid(x,z,2.37,.53);
  b(-3.39,0,.03,.09,3.66,.09,'#7e837c');
  b(-4.11,3.51,.03,1.52,.064,.08,'#a69870');
  b(-4.13,2.58,.03,1.41,.93,.084,'#227b77');
  sign(['1,2,3 号线','巴士上落点 BUS STOP'],x-4.13,g+3.08,z+.082,0,1.37,.78,
    {fg:'#fbf8d7',bg:'#1f827c',fill:.88,glow:.22,pixelsPerMetre:166});
  solid(x-3.39,z+.03,.13,.13);
  for(const s of [-1,1]){
    const u=3.56+s*.21;
    b(u,0,.16,.4,.81,.49,s>0?'#3174a3':'#504d47');
    paint(u,.699,.412,.37,.147,charcoal);
    paint(u,.48,.412,.079,.079,paper);
    for(let j=0;j<3;j++)paint(u,.366-.065*j,.413,.22,.019,paper);
  }
  solid(x+3.56,z+.16,.85,.49);
}

export function parkingReader({ground,box,solid,sign},kerb){
  // The ticket island sits in line with the side lane, west of the
  // splayed stone balls. Keep the entrance apron at Wonder Park clear.
  const x=465.67,z=kerb(x)-3.31,y=ground(x,z)+.11;
  const b=(u,h,v,w,H,d,c)=>box('metal',x+u,y+h,z+v,w,H,d,c,0);
  b(0,-.21,0,1.22,.44,1.29,'#a89980');
  b(-.24,.2,-.12,.41,1.41,.46,'#d49424');
  b(-.02,1.21,-.12,.07,.27,.32,charcoal);
  b(.21,.21,.39,.14,2.01,.09,charcoal);
  b(.21,1.04,.39,.97,1.23,.12,'#243961');
  sign(['P   ←','停车场'],x+.21,y+1.67,z+.463,0,.91,1.08,{bg:'#223763',fg:paper,glow:.67});
  solid(x,z,1.22,1.29);
  const hump=kerb(477.5)-4.96;
  for(let j=0;j<16;j++){
    const X=473.75+j*.5;
    box('metal',X,ground(X,hump)+.106,hump,.5,.068,.35,j%2?'#313130':'#cf9d35',0);
  }
  for(let j=0;j<9;j++){
    const Z=kerb(x)-2.17-.39*j;
    box('metal',x-1.32,ground(x-1.32,Z)+.119,Z,.36,.057,.392,
      j%2?'#ce942d':charcoal,0);
  }
}
