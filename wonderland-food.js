// 祈福食街 and vehicle entrance on 鸿福路. Recess the two entrances
// separately, keeping the back of both against the original street wall.
// The foreground paving and pots follow the same grade as the shop doors.
import {streetHedge} from './street-edge.js';

const ivory='#eaddcf',dark='#251f21',stone='#dcaa83',red='#9e3424',steel='#424749',warm='#ffe7b3';

function arcade({base,block,panel,word,at},{solid},top){
  const g=base(300)+.09;
  // The lettering is visible *through* the arcade in the January
  // panorama. Put a restaurant at the rear of the recess, off-centre.
  panel(293,308,g-.28,6,.073,'#1d1312','white');
  panel(294,302.8,g+.07,3.21,.094,'#908378','streetWindow',
    [[2.003,0],[2.997,0],[2.997,1],[2.003,1]]);
  for(let j=0;j<=6;j++){
    const x=294+j*1.47;
    block(x-.045,x+.045,g,3.41,.146,.079,dark,'metal');
  }
  block(294,302.85,g+3.21,.94,.16,.15,'#171e1b');
  word('72街',299.5,g+3.68,.247,2.76,.82,{tenant:true,fg:'#fff2dc',glow:1.25});
  for(const x of [293.1,294.5,305.7,307.62]){
    block(x-.29,x+.29,g-.28,5.56,1.18,1.92,'#5f2a21');
    block(x-.33,x+.33,g-.28,5.56,2.23,.47,red);
    const [u,,v]=at(x,g,1.31);
    solid(u,v,.66,2.34);
  }
  for(const x of [303.2,304.8]){
    block(x,x+.22,g-.22,4.99,.39,.38,'#74382a');
    block(x,x+.22,g-.22,.76,.39,.43,'#544e49');
  }
  block(293,308,31.35,.67,1.27,2.58,'#502723');
  for(let j=0;j<7;j++)block(293,308,31.2,.17,.24+j*.34,.14,'#50281e','metal');
  block(293,308,32.01,.55,2.28,2.43,'#792d22','metal');
  for(let j=0;j<6;j++){
    const c=294.1+j*2.54;
    block(c-.29,c+.29,31.972,.048,3.31,.11,warm,'goldScreen');
  }
  // Two heavy stone piers and a short projecting pergola flank the
  // vertical advertising panel just west of the food sign.
  for(const x of [288.53,292.46])block(x-.51,x+.51,31.91,top-31.59,1.12,2.19,'#ac9780','redCourse');
  block(288,293,top+.28,.16,1.15,2.36,red,'metal');
  for(let i=0;i<12;i++)block(287.91+i*.46,288.08+i*.46,top+.44,.24,1.6,3.28,'#833d28','metal');
  block(289.05,291.94,34.16,5.69,2.06,.13,'#417699','metal');
  for(const y of [34.2,39.73])block(288.96,292.04,y,.061,2.1,.14,steel,'metal');
  word(['祈福','缤纷世界'],290.5,37.05,2.141,2.39,1.65,{fg:'#e9f6f9',glow:.43});
}

function parking({base,block,panel,word,at,normal},{buf,lin,solid},top){
  const g=base(312.5)+.085,lintel=g+4.12,L=309.04,R=315.96;
  // Four panes across in a staggered grid of peach stone. The front
  // is set forward of the arcade, with a return on each side.
  block(L,R,top-2.92,3.11,1.34,2.66,stone);
  for(const x of [308,R]){
    block(x,x+1.04,g+.22,top-g-.03,1.34,2.66,stone);
    block(x,x+1.04,g-.31,.55,1.37,2.68,'#876654');
    const [u,,v]=at(x+.52,g,1.34);
    solid(u,v,1.04,2.65);
    for(let y=top-2.92;y>g+.24;y-=.96)block(x,x+1.04,y,.017,2.699,.031,'#955e49');
  }
  for(let j=0;j<3;j++){
    const y=top-2.92+j*.96;
    block(L,R,y,.019,2.699,.031,'#945e42');
    for(let x=309+j%2*.94;x<316.94;x+=1.88)
      block(x,x+.019,y,.96,2.699,.031,'#965e4b');
  }
  panel(L,R,lintel,top-2.92-lintel,2.35,'#7795a3');
  for(let j=0;j<=4;j++){
    const x=L+j*(R-L)/4;
    block(x-.047,x+.047,lintel,top-2.92-lintel,2.44,.2,'#763d35','metal');
  }
  const y=lintel+(top-2.92-lintel)*.445;
  block(L,R,y,.055,2.4,.14,dark,'metal');
  block(L,R,lintel-.72,.74,1.3,2.59,dark);
  block(L,R,lintel,.12,2.54,.49,red,'metal');
  word('入口   ENTRY     ↓       ⑤',312.5,lintel-.345,2.616,5.96,.61,{fg:ivory,glow:.67});
  panel(L,R,g-.23,lintel-g-.46,.07,'#121313','white');
  for(const x of [L,R-.09]){
    block(x,x+.09,g-.22,3.58,1.14,2.24,'#292624');
    block(x,x+.09,g+.55,.14,1.16,2.29,'#c7b168');
  }
  for(const x of [L+.2,R-1.03]){
    block(x,x+.83,g+.25,.14,.12,.045,'#706851');
    block(x,x+.83,g+.96,.14,.12,.045,'#756d55');
    block(x,x+.83,g+2.6,.06,.12,.047,warm,'goldScreen');
  }
  // The hanging height bar is a single face with diagonal paint.
  const h=lintel-.96;
  block(L+.13,R-.13,h,.158,2.25,.116,dark,'metal');
  for(const d of [L+.37,R-.37])block(d,d+.035,h,.36,2.25,.03,steel,'metal');
  const stripe=buf('white',312.5,-620);
  for(let x=L+.27;x<R-.38;x+=.43)stripe.quad(at(x,h,2.314),at(x+.21,h,2.314),
    at(x+.33,h+.158,2.314),at(x+.12,h+.158,2.314),normal,
    [[0,0],[1,0],[1,1],[0,1]],lin('#ffc047'));
  for(let j=0;j<3;j++){
    const d=.53+j*.74;
    for(const a of [309.49,314.54])block(a,a+.96,h+.16,.041,d,.09,warm,'goldScreen');
  }
}

export function foodStreet(F,env,top){
  arcade(F,env,top);
  parking(F,env,top);
}

// A row of stone spheres turns towards the ramp. Make the sphere strips
// in the existing masonry batch, darkening the lowest ring at the plinth.
export function bollard({ground,lin,buf,solid,cyl},x,z){
  const y=ground(x,z)+.099,r=.238,mesh=buf('plain',x,z),c=lin('#b7b2a9');
  const ring=(i,j)=>{
    const a=i*Math.PI/6,b=j*(Math.PI/2+1.16)/5-1.16;
    return [Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)];
  };
  const p=(i,j)=>{
    const [u,v,w]=ring(i,j);
    return [x+r*u,y+.256+r*v,z+r*w];
  };
  for(let j=0;j<5;j++)for(let i=0;i<12;i++){
    mesh.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),ring(i+.5,j+.5),
      [[0,0],[.1,0],[.1,.1],[0,.1]],c,undefined,j===0?[.35,.35,.75,.75]:undefined);
  }
  cyl('plain',x,y-.045,z,.161,.129,'#827b73',10,.109);
  solid(x,z,.4,.4);
}

export function courtPlants(env,kerb){
  const {cyl,ground,solid,plants,box}=env,trees=[];
  // Two long beds with rounded ends and a low grey wall either side of the
  // way to the corner restaurant: clipped gold round dark trees in the west
  // one, green with clipped balls in the other.
  for(const [a,b,z,west] of [[264.2,271.4,-614.3,1],[284.9,291.6,-611.5]]){
    const x=(a+b)/2,y=ground(x,z)-.03,shade='#8d8a82',hedge=west?{gold:true}:{colour:[.3,.44,.18]};
    box('plain',x,y-.15,z,b-a,.57,2.8,shade,0);
    for(const end of [a,b])cyl('plain',end,y-.15,z,1.396,.57,shade,20);
    for(let i=0;i<=5;i++)solid(a+(b-a)*i/5,z,2.38,2.56);
    streetHedge({mats:{},...env},{a:a-1,b:b+1,z,width:2.25,height:.86,bottom:.3,...hedge});
    for(let i=0;i<(west?7:5);i++)ball(a-.2+i*(b-a+.4)/(west?6:4),z+(i%2?-.35:.62),y+.55,west?.55:.62,
      west?[.24,.34,.12]:i%2?[.3,.15,.13]:[.24,.38,.13]);
  }
  // A clipped ball in three courses.
  function ball(x,z,y,r,tint){
    const B=env.buf('hedge',x,z),n=9,rows=[[-.5,.84],[.1,1],[.62,.76],[.95,.24]];
    for(let k=1;k<rows.length;k++)for(let i=0;i<n;i++){
      const p=(j,[h,w])=>{const t=j*2*Math.PI/n;return [x+Math.cos(t)*w*r,y+h*r,z+Math.sin(t)*w*r]};
      const t=(i+.5)*2*Math.PI/n,u=(rows[k][0]+rows[k-1][0])/2,l=Math.hypot(1,u);
      B.quad(p(i,rows[k-1]),p(i,rows[k]),p(i+1,rows[k]),p(i+1,rows[k-1]),[Math.cos(t)/l,u/l,Math.sin(t)/l],
        [[i/3,k/4],[i/3,(k+1)/4],[(i+1)/3,(k+1)/4],[(i+1)/3,k/4]],tint,undefined,k===1?[.4,.8,.8,.4]:[.9,1,1,.9]);
    }
  }
  // Small white pots at the two red piers.
  for(const x of [293.5,306.35])for(let i=-1;i<=1;i++){
    const X=x+.63*i,z=-619.19+.21*(1-Math.abs(i)),y=ground(X,z)+.091;
    cyl('plain',X,y,z,.185,.33,'#efebe1',10,.32);
    cyl('plain',X,y+.33,z,.33,.079,'#fffbeb',10,.31);
    plants.push([X,z,y+.362,i?.64:1.17,i?[.94,1,.81]:[1.08,1.13,.72]]);
    solid(X,z,.47,.47);
  }
  for(let i=0;i<=5;i++)bollard(env,308.25-i*.28,-618.85+i*1.22);
  for(let i=0;i<9;i++){
    if(i===4||i===5)continue;
    const x=316.64+i*1.05;
    bollard(env,x,-618.79+i*.31);
  }
  for(let i=0;i<10;i++){
    if(i===4||i===5)continue;
    const x=294.65+i*1.23;
    bollard(env,x,kerb(x)-3.31);
  }
  return trees;
}

export function foodShops(F,env){
  const {block,panel,word,base,at}=F;
  // The pale cafe curtains hang behind a continuous rank of dark fins.
  block(276.4,293,30.04,2.06,1.18,.35,'#432925','metal');
  for(let x=276.53;x<293;x+=.215)block(x,x+.072,30.04,2.06,1.454,.32,'#683c2d','metal');
  // Brick and rough stone piers, dark glass in blue frames with timber
  // lattice, and the curtain with a mark on every cloth.
  for(const [x,stone] of [[276.75],[282.2],[287.35,1],[290.45,1]]){
    const g=base(x);
    block(x-.45,x+.45,g-.3,30.1-g+.3,.45,.95,stone?'#a8947a':'#a5685a','redCourse');
  }
  for(const [a,b,lattice] of [[277.2,281.75,1],[282.65,286.9,1],[287.8,290],[290.9,292.75]]){
    const g=base((a+b)/2)+.1,n=Math.round((b-a)/.82),w=(b-a)/n;
    block(a,b,g-.35,.5,.4,.8,'#8d8a83');
    panel(a,b,g+.1,30-g,.12,'#2a3031');
    for(let i=0;i<n;i++){
      const x=a+i*w;
      panel(x+.01,x+w-.01,29,1.04,.396,'#d9cdb6','white');panel(x+w*.42,x+w*.58,29.2,.45,.4,'#6b4a36','white');
      panel(x-.03,x+.03,g+.1,28.95-g,.2,'#34606c','metal');
    }
    if(lattice)for(const l of [a+.15,(a+b)/2+.3]){
      for(let i=0;i<7;i++)panel(l+i*.19,l+i*.19+.05,g+.25,2.5,.27,'#a17a3c','white');
      for(const h of [.25,1.1,1.95,2.7])panel(l,l+1.2,g+h,.05,.28,'#a17a3c','white');
    }
  }
  // Two closed parasols on the terrace.
  for(const x of [279.7,284.3]){
    const [u,y,v]=at(x,base(x)+.1,2.5);
    env.cyl('metal',u,y,v,.03,2.6,'#8d8a84',6);env.cyl('white',u,y+.75,v,.17,1.75,'#d5d2ca',8,.05);
  }
  word('渔町鲜生',284.19,31.25,1.674,4.88,.94,{tenant:true,fg:'#fed580',glow:1.25,serif:true});
  word('MINATOMACHI',285.6,30.64,1.681,2.96,.38,{fg:warm,glow:.86,serif:true});
  // The restaurant east of the entrance spans two windows and has a
  // pale ribbed sign, red display cases and a small shaded terrace.
  block(326,338.37,29.96,2.24,1.31,.58,'#973138','metal');
  block(326.19,338.16,30.13,1.91,1.62,.073,'#e0d9cf','metal');
  for(let x=326.36;x<338.11;x+=.172)panel(x,x+.019,30.13,1.91,1.66,'#beb8b3','white');
  word('吴系包饺掂   WUU’S',330.73,31.09,1.69,7.55,.98,{tenant:true,fg:'#b3202c',glow:.92});
  word('HK DIMSUM + SWEETSOUP',335.97,31.04,1.69,3.79,.5,{fg:'#8b4947',glow:.93});
  for(const x of [326.85,329.92]){
    const g=base(x);
    block(x-.63,x+.63,g-.13,2.54,1.28,1.27,'#bb3740');
    // Both red cases have a projecting cap, rounded opening and fluted base.
    // Keep the shelves solid. The curved inset and sample bowls only face out.
    block(x-.68,x+.68,g+2.39,.065,1.29,1.43,'#da5459');
    for(let i=-4;i<=4;i++)panel(x+i*.119-.013,x+i*.119+.013,g+.14,.83,1.925,'#952836','white');
    const [u0,,v0]=at(x,g,1.93),B=env.buf('white',u0,v0);
    function face(c,y,lower,upper,h,d,tint){
      B.quad(at(c-lower,y,d),at(c+lower,y,d),at(c+upper,y+h,d),at(c-upper,y+h,d),
        F.normal,[[0,0],[1,0],[1,1],[0,1]],env.lin(tint));
    }
    const oak='#533526';
    face(x,g+1,.54,.54,1.09,1.934,oak);
    face(x,g+2.09,.54,.51,.11,1.934,oak);
    face(x,g+2.2,.51,.43,.08,1.934,oak);
    face(x,g+2.28,.43,.32,.03,1.934,oak);
    for(const [h,n] of [[1,5],[1.43,4],[1.86,4]]){
      block(x-.54,x+.54,g+h,.051,1.98,.18,'#c88d5b','metal');
      for(let i=0;i<n;i++){
        const c=x+(i-(n-1)/2)*.19;
        face(c,g+h+.051,.055,.087,.086,1.992,'#f8e1b9');
        face(c,g+h+.137,.081,.052,.045,1.992,i%2?'#cf8643':'#a37652');
      }
    }
    const [u,,v]=at(x,g,1.28);
    env.solid(u,v,1.27,1.27);
  }
  for(const [a,b] of [[276.9,286.9],[289.3,293.1],[330.06,338.17]]){
    const y=base((a+b)/2),d=a<300?3.74:2.93;
    for(const h of [.16,.92])block(a,b,y+h,.062,d,.093,steel,'metal');
    const n=Math.ceil((b-a)/1.42);
    for(let i=0;i<=n;i++){
      const x=a+i*(b-a)/n;
      block(x-.039,x+.039,y-.24,1.2,d,.081,steel,'metal');
      if(i<n){
        const [u,,z]=at(x+(b-a)/n/2,y,d);
        env.solid(u,z,(b-a)/n,.21);
      }
    }
    if(a<300){
      block(a,b,y-.17,.36,d-.29,.52,'#ddd2bf');
      for(let x=a+.21;x<b;x+=.53){
        const [u,,z]=at(x,y,d-.29);
        env.plants.push([u,z,y+.15,.7,[.62,.72,.4]]);
      }
    }else for(let x=a+.26;x<b-1.4;x+=2){
      block(x,x+1.41,y+.2,.66,d+.055,.047,'#e6dcc5');
      for(const dy of [.34,.51,.68])panel(x+.22,x+1.11,y+dy,.037,d+.09,red,'white');
    }
  }
}
