// The restaurant row east of stop 1/2/3, looking north from 鸿福路.
// See docs/wonderland-dining.md for the dated panoramas and scale.
const charcoal='#282b2b',iron='#56302b',paper='#f6e6cc',brick='#923934',
  red='#a0342e',peach='#dfb28d',bronze='#77553b',uv=[[0,0],[1,0],[1,1],[0,1]];

// Two shallow, pitched roofs. The western one has two courses of smoky
// panes separated by a purlin. Its frame follows the pitch of the glass.
function canopy({at,normal,block},{lin,buf},a,b,high,low,front,colour,panes){
  const back=.87,reach=front-back,rise=high-low,length=Math.hypot(reach,rise);
  const n=[normal[0]*rise/length,reach/length,normal[2]*rise/length];
  const [x,,z]=at(a,low,front),sheet=buf('metal',x,z);
  function strip(l,r,bottom,top,lift,c){
    const p=(u,t)=>at(u,low+t*rise+lift,front-t*reach);
    sheet.quad(p(l,bottom),p(r,bottom),p(r,top),p(l,top),n,uv,lin(c));
  }
  strip(a,b,0,1,0,colour);
  if(panes){
    strip(a,b,.48,.51,.014,charcoal);
    for(let i=0;i<=panes;i++){
      const u=a+(b-a-.058)*i/panes;
      strip(u,u+.058,0,1,.029,charcoal);
    }
    for(const u of [a+.046,(a+b)/2,b-.046])
      block(u-.038,u+.038,low-.107,.111,(front+back)/2,reach,charcoal,'metal');
  }
  block(a,b,low-(panes?.116:.297),panes?.156:.337,front,.107,panes?charcoal:colour,'metal');
}

// The red grid sits over the barbecue restaurant. The next bay is a
// single teal window with clustered fins and a broad projecting cap.
function upperWindows({panel,block,rail},top){
  for(const [a,b,grid] of [[384.1,391,true],[391,399,false]]){
    const y=grid?33.45:34.32,h=40.1-y;
    block(a,b,31.94,y-31.94,.556,1.12,grid?peach:charcoal);
    block(a,b,40.1,top-40.1,.556,1.12,grid?peach:iron);
    panel(a,b,y,h,.318,grid?'#89909d':'#284649');
    const posts=grid?[a+.1,a+2.32,a+4.58,b-.1]:[a+.12,a+.41,a+.7,b-.7,b-.41,b-.12];
    for(const u of posts)rail(u-.091,u+.091,y,h,.74,.86,grid?brick:'#337574');
    if(grid)for(const f of [1/3,2/3])rail(a,b,y+f*h-.104,.208,.782,.95,brick);
    for(const v of [y-.18,40.073])block(a,b,v,.203,.846,1.21,brick,'metal');
    if(!grid)block(a,b,top-.25,.25,1.12,2.33,brick,'metal');
  }
}

function beiYuan(g,w,h){
  g.clearRect(0,0,w,h);
  g.save();g.scale(w/880,h/196);
  g.lineJoin='round';
  // A small duck medallion stands in for the circular badge.
  g.fillStyle=paper;g.beginPath();g.arc(102,99,81,0,Math.PI*2);g.fill();
  g.fillStyle=brick;g.beginPath();g.arc(117,73,24,0,Math.PI*2);
  g.lineTo(155,76);g.lineTo(132,85);g.lineTo(128,122);
  g.bezierCurveTo(107,163,51,142,45,100);
  g.quadraticCurveTo(67,113,97,98);g.fill();
  g.fillStyle=paper;g.beginPath();g.arc(124,68,3,0,Math.PI*2);g.fill();
  for(const [text,u,v,font] of [['北院',365,84,'900 151px sans-serif'],
    ['B E I      Y U A N',365,171,'bold 24px sans-serif'],['果木烤鸭',699,116,'bold 83px serif']]){
    g.font=font;g.fillStyle=iron;g.fillText(text,u+4,v+6);
    g.fillStyle=paper;g.fillText(text,u,v);
  }
  g.restore();
}

function redFront({block,panel,rail,word,base,at},{solid,plants}){
  // Both windows belong to one red front. Keep the step in the head
  // below the central tray, with the two shorter wings tucked under it.
  block(399,415,30.52,1.86,1.15,.57,red);
  block(403.28,410.72,30.52,3.57,1.32,.52,red);
  block(399,415,30.41,.19,1.05,1.39,charcoal,'metal');
  block(403.16,410.84,34.06,.115,1.24,1.08,iron,'metal');
  word('北院   果木烤鸭',407,31.81,1.629,7.24,1.62,{draw:beiYuan,glow:.93});
  for(const x of [400.06,407,413.94]){
    const w=x===407?.39:1.05,g=base(x);
    block(x-w,x+w,g+.28,30.53-g-.28,.694,1.237,red);
    block(x-w-.014,x+w+.014,g-.22,.53,.705,1.28,'#827a71');
    for(const side of [-1,1]){
      const s=x+side*w*.64;
      rail(s-.058,s+.058,g+2.84,.238,1.367,.116,bronze);
      panel(s-.047,s+.047,g+2.86,.192,1.431,paper,'goldScreen');
    }
    const [u,,v]=at(x,0,.68);
    solid(u,v,w*2,1.32);
  }
  // Trailing flowers on the two west sills. The third opening carried
  // a blue leasing poster when the panorama was recorded.
  for(const x of [401.67,407]){
    block(x-1.73,x+1.73,34.16,.25,1.041,.507,iron);
    for(let i=0;i<11;i++){
      const [u,y,z]=at(x+(i-5)*.289,34.332,1.1+.125*Math.cos(i*3));
      plants.push([u,z,y,.43+.087*Math.sin(i*2),i%3?[.84,1.05,.79]:[3.8,.83,1.45]]);
    }
  }
  word(['祈福缤纷世界','招商中'],412.33,36.72,.634,3.51,2.91,
    {fg:'#f8db78',bg:'#373e82',fill:.48,glow:.28});
}

// One little sheet per stand. The photographs show contrasting pale
// and red inserts. Dishes here are illustrations without prices.
function menuCards(g,w,h,labels,light){
  g.save();g.scale(w/(100*labels.length),h/188);
  for(const [i,label] of labels.entries()){
    const x=50+i*100,ink=light?iron:paper;
    g.fillStyle=light?'#edd69c':i%2?red:iron;
    g.fillRect(x-46,0,92,188);
    g.fillStyle=ink;g.font='bold 22px serif';g.fillText(label,x,30,85);
    g.fillStyle=paper;g.beginPath();g.ellipse(x,85,39,35,0,0,2*Math.PI);g.fill();
    for(let j=0;j<21;j++){
      const d=5.52*Math.sqrt(j),phase=2.4*j+i;
      g.fillStyle=['#b95824','#c68241','#778935','#893923','#d59749'][j%5];
      g.beginPath();g.arc(x+d*Math.sin(phase),85+d*Math.cos(phase),7,0,Math.PI*2);g.fill();
    }
    g.fillStyle=ink;
    for(let j=0;j<3;j++)g.fillRect(x-31,137+10*j,60-7*((j+i)%3),3);
  }
  g.restore();
}

function menus({at,block,word,base},{solid}){
  for(const [u,labels] of [[385.59,['烧烤','鲜蔬']],[389.47,['烤串','小食']],
    [397.28,['茶点','面食','小炒']],[409.11,['烤鸭','鲜蔬','点心']]]){
    const g=base(u)+.087,w=labels.length*.523;
    block(u-w/2,u+w/2,g+.157,1.04,.784,.16,charcoal,'metal');
    for(const v of [u-w*.36,u+w*.36])block(v-.042,v+.042,g-.12,.319,.797,.38,iron,'metal');
    word('',u,g+.681,.878,w,.95,{bg:charcoal,glow:.36,pixelsPerMetre:170,
      draw:(g,w,h)=>menuCards(g,w,h,labels,u===397.28)});
    const [x,,z]=at(u,0,.79);
    solid(x,z,w,.38);
  }
}

function steakhouse(g,w,h){
  g.fillStyle='#43764c';g.fillRect(0,0,w,h);
  g.save();g.scale(w/600,h/141);
  g.fillStyle=paper;g.fillRect(449,0,151,141);
  g.fillStyle=red;g.beginPath();g.ellipse(92,70,46,62,.74,0,Math.PI*2);
  g.fill();g.lineWidth=6;g.strokeStyle=paper;g.stroke();
  g.beginPath();g.arc(104,53,13,0,Math.PI*2);g.stroke();
  g.font='900 97px sans-serif';
  g.fillStyle=paper;g.fillText('肉  工',304,65);
  g.fillStyle=charcoal;g.fillText('所',520,65);
  g.restore();
}

export function diningRow(F,env,top){
  const {block,panel,word,rail,at}=F;
  upperWindows(F,top);
  // The blue shop face ends before the barbecue restaurant's timber.
  block(384.1,387.29,30.13,2.22,1.02,.411,'#183467','metal');
  word('FANS',385.68,31.35,1.26,2.62,.81,{fg:'#dde1df',glow:.52});
  block(387.29,391,30.49,1.86,1.02,.411,'#422f2a','metal');
  for(let i=0;i<21;i++){
    const x=387.36+i*.172;
    panel(x,x+.052,30.49,1.86,1.234,'#7c533b','metal');
  }
  word('串城缘   BBQ',389.15,31.39,1.266,3.4,.81,{fg:paper,serif:true,glow:.97});
  canopy(F,env,391.11,398.89,32.92,30.62,2.26,'#557578',7);
  redFront(F,env);
  menus(F,env);
  block(415,421,30.51,1.93,1.05,.415,'#43764c');
  word('肉工所',418,31.82,1.276,4.85,1.13,{bg:'#43764c',draw:steakhouse,glow:.53});
  canopy(F,env,415.04,420.96,31.23,30.64,1.97,'#43794c',0);
  word('ITALIAN FOOD STEAKHOUSE',418,30.51,2.048,4.06,.28,{fg:paper,glow:.46});
  block(421,427,30.6,1.76,1.01,.51,'#382724');
  block(421,427,32.37,.17,1.034,2.15,iron,'metal');
  block(421.38,424.26,31.2,.777,1.33,.18,'#b67847');
  word('砦串居酒屋',422.82,31.57,1.443,2.47,.59,{fg:charcoal,serif:true,glow:.36});
  for(const a of [421.3,425.08]){
    for(let i=0;i<11;i++)panel(a+i*.156,a+i*.156+.063,26.74,3.87,.531,iron,'metal');
    for(const y of [27.5,29.52])rail(a,a+1.629,y,.086,.563,.104,bronze);
    const [x,,z]=at(a+.815,0,.79);
    env.cyl('metal',x,29.66,z,.116,.988,charcoal,8);
    env.cyl('goldScreen',x,29.76,z,.207,.736,'#c02a18',12);
  }
  for(let i=0;i<5;i++){
    const u=424.6+i*.45;
    rail(u-.16,u+.16,31.19+.076*Math.cos(i),.68,1.33,.12,'#bd8649');
    panel(u-.045,u+.045,31.376,.34,1.401,iron,'white');
  }
  block(427,434.5,30.61,1.78,1.1,.57,'#20252b','metal');
  block(427,434.5,30.55,.17,1.17,1.39,'#9a9891','metal');
  word("Domino's  达美乐比萨",430.75,31.47,1.42,6.91,1.07,{fg:paper,glow:1});
}
