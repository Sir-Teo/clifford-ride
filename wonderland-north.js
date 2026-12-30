// North of 5座 / 6座. Locally s increases west, as seen looking at
// the shops from 迎福路. The street surveys are in docs/wonderland-front.md.
import {roadProfile} from './road-wear.js';
import {facade,shade} from './wonderland-south.js';
import {hoopRails} from './wonderland-dropoff.js';
import {bollard} from './wonderland-food.js';

const centre=420.25,back=x=>-877.5-(x-380.4)*2/180.5;
const asphalt=x=>x<390.7?-897.9+(390.7-x)*9.8/50.9:
  x<416.3?-900.1+(416.3-x)*2.2/25.6:-900.1+(x-416.3)*2.7/292.5;
const rail=x=>asphalt(x)+5.51;
// The queue follows the bend. Leave a continuous lane from the west
// shelter to the exit beyond the rail (see docs/wonderland-front.md).
const curb=x=>Math.max(-888.9,rail(x)+5.45);
export function coachLane(x,z){
  return x>=380.4&&x<=486&&z>=-897&&z<=curb(x)&&
    z>=(x<382.5||x>478.4?asphalt(x)+3.42:rail(x));
}
const ink='#29272a',stone='#c59a7c',brick='#a65a4a',ruby='#963b39';
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function blocksWonderlandDoors({x,z,k}){
  if(x<379.7||x>488||z>back(x)+.6)return false;
  if(k===4)return z>asphalt(x)&&x<481;
  return k!==3&&z>=asphalt(x)+3.42;
}

// Wave crests project beyond the recessed brass. The alternate rows
// terminate at different points, casting staggered scalloped shadows.
function waves(F,{buf,lin},a,b,y,H){
  const {at,normal,block}=F,[X,,Z]=at(0,y,0),mesh=buf('goldScreen',X,Z);
  const n=88,rows=8;
  for(let j=0;j<rows;j++){
    const light=lin(j%2?'#f5dea2':'#e8c983');
    const point=(i,t)=>{
      const u=i/n,x=a+(b-a)*u;
      const wave=Math.sin(Math.PI*(i/4+j*.161));
      return at(x,y+H*(j+t)/rows+.117*wave,1.268+.068*wave+.183*(1-t));
    };
    for(let i=0;i<n;i++){
      const a=point(i,0),b=point(i+1,0),c=point(i+1,.946),d=point(i,.946);
      mesh.quad(a,b,c,d,normal,uv,light,undefined,[.87,.92,.69,.72]);
    }
  }
  for(let k=0;k<=8;k++){
    const u=a+(b-a)*k/8;
    block(u-.033,u+.033,y-.13,H+.26,1.47,.13,'#604431','metal');
  }
}

function nameplate(F,y){
  const {word}=F;
  word('',-5.72,y,1.78,5.32,5.32,{day:.47,glow:1.1,draw(g,w,h){
    g.beginPath();g.arc(w/2,h/2,w*.484,0,2*Math.PI);g.clip();
    const colours=['#bc403f','#e07c42','#ffdd6b','#60a54a','#177d6a','#4c9ad7','#67418b','#b33d55'];
    g.fillStyle='#292027';g.fillRect(0,0,w,h);
    colours.forEach((c,i)=>{
      g.fillStyle=c;g.fillRect(0,i*h/8,w,h*.105);
    });
    g.beginPath();g.arc(w*.942,h*.519,w*.55,1.865,4.68);
    g.strokeStyle='#3d2a26';g.lineWidth=w*.013;g.stroke();
  }});
  // Three compact lines of individual letters on a shallow dark return.
  const lettering=(text,v,height)=>{
    const fg=Array.from(text,(t,j)=>t==='O'&&j===5?'#aa4746':t==='O'?'#76ad4d':
      t==='D'&&j===7?'#c55e40':t==='D'?'#379587':t==='E'?'#51a2c9':'#f5f2e2');
    word(text,2.14,v,1.73,10.14,height,{fg,fill:.94,weight:900,day:.5,glow:1.22,
      draw(g,w,h){
        g.globalCompositeOperation='destination-over';
        g.strokeStyle='#45342b';g.lineWidth=h*.065;g.lineJoin='round';
        g.strokeText(text,w/2,h*.57);
      }});
  };
  lettering('祈福缤纷世界',y+1.36,1.41);
  lettering('CLIFFORD',y-.11,1.83);
  lettering('WONDERLAND',y-1.57,1.44);
}

function portal(F,W,g){
  const {at,door,block,panel,word}=F;
  // Two shadowed passages and their common stone pier. Set their
  // recessed rear glass back against the closed collision footprint.
  for(const s of [-1,1]){
    const a=s<0?-19.45:8.54,b=s<0?-8.54:19.45,m=(a+b)/2;
    const sill=door(a,b,s<0?2:5,s<0?'#b6cbc8':'#dfdfdf',6);
    block(a,b,sill+3.912,g+6.37-sill-3.912,.48,1.03,s<0?'#256875':'#317c86','metal');
    const name=s<0?'Watsons':'EIFFEL YU';
    word(name,m,g+5.13,1.034,b-a-.69,1.49,{fg:'#e2ddc5',glow:1.1,weight:500});
    const c=s*4.33;
    block(c-3.14,c+3.14,g-.31,6.7,.04,.12,'#231d1c');
    panel(c-2.79,c+2.79,g+.06,5.74,.127,'#725751','streetWindow',
      [[4.002,.04],[4.998,.04],[4.998,.97],[4.002,.97]]);
    for(const u of [-2.88,2.88])
      block(c+u-.24,c+u+.24,g,6.24,.383,.59,'#46352c');
    for(const u of [-1.48,1.48]){
      block(c+u-.13,c+u+.13,g+6.135,.046,2.03,.193,'#fff7d9','goldScreen');
      const [x,y,z]=at(c+u,g+6.116,2.03);
      W.canopyLamps?.push({x,z,h:y-W.ground(x,z)});
    }
    for(const u of [s*7.92,s*19.91]){
      block(u-.555,u+.555,g-.59,7.01,.967,2.06,stone);
      const [x,,z]=at(u,g,1);
      W.solid(x,z,1.11,2.06,-Math.PI+.01108);
    }
  }
  block(-1.25,1.25,g-.55,6.95,.965,2.08,stone);
  const [x,,z]=at(0,g,1);
  W.solid(x,z,2.5,2.08,-Math.PI+.01108);
  // Stone joints, twin sconces and the blue notice on the common pier.
  for(let i=1;i<9;i++)panel(-1.25,1.25,g+.687*i,.014,2.014,'#906d57','white');
  for(const s of [-1,1]){
    const u=.64*s;
    panel(s*.085-.009,s*.085+.009,g,6.11,2.015,'#906d57','white');
    block(u-.077,u+.077,g+2.94,.38,2.06,.12,ink,'metal');
    panel(u-.055,u+.055,g+2.98,.3,2.13,'#fff5d7','goldScreen');
  }
  panel(.7,1.22,g+1.62,.75,2.02,'#24366b','metal');
  for(let i=0;i<5;i++){
    const w=i===0?.12:.192;
    panel(.96-w,.96+w,g+2.24-i*.107,.036,2.031,'#c4ccda','metal');
  }
  block(-20.47,20.47,g+6.29,8.72,.51,1.19,stone);
  block(-20.53,20.53,g+6.17,.18,1.12,2.31,'#713d38','metal');
  block(-19.46,19.46,g+7.41,6.79,1.12,.148,'#a47536','metal');
  waves(F,W,-19.36,19.36,g+7.67,6.31);
  nameplate(F,g+10.81);
  const colours=['#70202c','#96263f','#ae353c','#ce4737','#dd6940','#d6ac42','#9dac3c','#858f30',
    '#327163','#21765e','#25957b','#1a7790','#187faa','#264c86','#393362','#542c52'];
  for(const s of [-1,1])for(let j=0;j<8;j++){
    const u=s*(20.2-1.37*j),h=3.92-.453*j;
    const y=s<0?g+7.64+.11*Math.pow(j-3.7,2):g+13.77-h-.11*Math.pow(j-3.7,2);
    block(u-.7,u+.7,y,h,1.74,.48,colours[s<0?j:15-j],'metal');
  }
}

// Extra depth around the red brick returns, shaded doors and the two
// fabric awnings just east of the portal. Retail interiors share one atlas.
function shops(F,W,top){
  const {block,door,base,word,panel}=F;
  const y=base(0)+.07,lintel=y+15.02;
  portal(F,W,y);
  const runs=[[-140.64,-77,6],[-77,-42,3],[-42,-20.47,2],[20.47,39.83,2]];
  for(const [l,r,n] of runs)for(let i=0;i<n;i++){
    const w=(r-l)/n,a=l+w*i,b=a+w,c=(a+b)/2;
    const red=c>-46,colour=red?brick:i%2?'#a17051':'#c59e7a';
    const g=door(a+.55,b-.55,(i+1+(l===-77?2:0))%4,'#ddd9cd',6);
    const side=red?'redCourse':'plain';
    for(const s of [a+.275,b-.275])block(s-.27,s+.27,g-.56,lintel-g+.56,.394,.87,colour,side);
    block(a,b,g+3.91,lintel-g-3.91,.273,.626,colour,side);
    block(a+.47,b-.47,g+3.92,1.44,.625,.24,c>29?'#682221':'#35272b','metal');
    if(c<29)block(a+.38,b-.38,g+5.37,.16,.99,1.76,ink,'metal');
    block(a+.93,b-.93,g+7.18,5.63,.57,.22,'#4b3833');
    panel(a+1.1,b-1.1,g+7.31,5.32,.72,'#6a8387');
    for(const u of [a+1.13,c,b-1.13])block(u-.061,u+.061,g+7.23,5.38,.79,.115,ink,'metal');
    if(c>29){
      shade(W,F,c,w*.92,g+6.45,g+4.78,.91,'#ab2d30',1);
      word('KFC',c,g+4.63,2.305,4.54,.5,{fg:'#fffbec',glow:1.5,fill:.98});
      word('肯德基',c,g+6.96,1.02,3.86,.92,{fg:'#fffaec',glow:1.3});
    }
    if(c< -28&&c> -42)for(const side of [-1,1])
      shade(W,F,c+side*w*.215,w*.392,g+7.57,g+6.56,.84,ruby,13);
    if(c< -42&&c> -54)
      word('汉堡王   BURGER KING',c,g+4.63,.788,w-.97,1.18,{fg:'#f8e0bf',glow:1.12});
    if(c>-29&&c< -20||c>20&&c<28){
      block(a+.35,b-.35,g+5.39,.19,1.375,2.78,'#29252d','metal');
      for(const off of [-2,0,2])block(c+off-.12,c+off+.12,g+5.346,.054,2.37,.18,'#fff4c7','goldScreen');
    }
  }
  // The common raised deck stands high above this downhill frontage.
  // Continue the dark and white bands immediately above the shop signs.
  for(let i=0;i<18;i++){
    const a=-140.64+i*10.026,b=a+10.026,H=top-lintel;
    block(a,b,lintel,H,.136,.356,'#c6c5bf');
    panel(a+.33,b-.33,lintel+.37,H-.88,.334,'#293b48');
    if(i>=10){
      block(a+.23,b-.23,lintel+.12,1.29,.585,.59,'#484c4d','metal');
      block(a,b,lintel+1.38,.174,.7,.52,'#e2ddd3');
    }
    block(a,b,lintel+H-.62,.35,.38,.72,'#eee8de');
    for(let j=0;j<4;j++){
      const u=a+.29+j*2.38;
      block(u-.051,u+.051,lintel+.34,H-.72,.423,.079,'#33373a','metal');
    }
  }
}

// The two coach bays sit out on the apron, clear of both blue shops.
// 2019 resolves the hanging sign. The 2022 views still show both shelters.
function coachStop({ground,box,buf,lin,sign,solid},x){
  const z=-886.2,g=ground(x,z)+.11,steel='#343941',plum='#523860';
  const b=(u,y,v,w,h,d,c)=>box('metal',x+u,g+y,z+v,w,h,d,c);
  const face=(u,y,v,w,h,c)=>{
    const p=(a,t)=>[x+u+a*w,g+y+t*h,z+v];
    buf('metal',x,z).quad(p(.5,0),p(-.5,0),p(-.5,1),p(.5,1),[0,0,-1],uv,lin(c));
  };
  b(0,3.49,0,8.32,.29,3.17,steel);
  b(0,3.78,0,8.14,.05,3.02,'#838589');
  for(const s of [-1,1]){
    const u=2.54*s;
    b(u,.4,0,.84,3.09,.85,'#883735');
    b(u,-.17,0,.89,.59,.92,'#555861');
    solid(x+u,z,.89,.92);
    b(s*.77,2.97,-.33,.043,.52,.046,ink);
    // Paired drum fans on the inner sides of the brick-red piers.
    const fan=1.72*s;
    b(1.9*s,2.49,0,.55,.11,.12,'#ddd3be');
    b(fan,2.51,0,.125,.31,.12,'#ddd3be');
    const rim=(j,v)=>{
      const a=j*Math.PI/4;
      return [x+fan+.284*Math.cos(a),g+2.96+.284*Math.sin(a),z+v];
    };
    const mesh=buf('metal',x,z);
    for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI/4;
      mesh.quad(rim(j,-.24),rim(j+1,-.24),rim(j+1,.24),rim(j,.24),
        [Math.cos(a),Math.sin(a),0],uv,lin('#e1d7bf'));
    }
    for(const k of [-1,1])for(let j=0;j<3;j++){
      const p=i=>rim(k*i,.24*k);
      mesh.quad(p(0),p(1+2*j),p(2+2*j),p(3+2*j),[0,0,k],uv,lin(ink));
    }
    for(let j=-2;j<=2;j++){
      const y=j*.088;
      face(fan,2.95+y,-.248,2*Math.sqrt(.245**2-y*y),.018,'#596168');
    }
    face(fan,2.91,-.255,.1,.1,steel);
  }
  b(0,2.58,-.33,2.16,.49,.084,plum);
  sign(['旅游大巴落客点','COACH STOP'],x,g+2.825,z-.38,Math.PI,2.13,.48,
    {bg:plum,fg:'#fff9ec',glow:.68,fill:.87});
  // Represent the timetable columns without inventing operating times.
  b(-3.43,-.16,0,.91,2.52,.24,steel);
  solid(x-3.43,z,.91,.24);
  face(-3.43,2.02,-.13,.82,.28,'#263755');
  for(const u of [-3.62,-3.24]){
    face(u,.27,-.13,.35,1.72,'#e2dfd5');
    for(let j=0;j<12;j++)face(u,.36+j*.137,-.144,.29,.026,'#7490a3');
  }
}

function court(W){
  const {ground,box,solid,lin,buf}=W;
  const lane=buf('lane',centre,-891),walk=buf('pave',centre,-885),paint=buf('paint',centre,-892);
  const pt=(x,z,y=.11)=>[x,ground(x,z)+y,z],up=[0,1,0];

  // Both edges grade independently. The strip behind the white rail
  // carries the cars. Only the walking apron uses pale alternating pavers.
  let prev=380.4;
  for(let j=1;j<=61;j++){
    const a=prev,b=j===61?486:380.4+105.6*j/61;
    const l=rail(a)-.65,r=rail(b)-.65;
    lane.quad(pt(a,l),pt(a,curb(a)),pt(b,curb(b)),pt(b,r),up,
      [[l-curb(a)+3,a],[3,a],[3,b],[r-curb(b)+3,b]],lin('#bbb7ae'),roadProfile({w:6},0,true));
    for(let k=0;k<4;k++){
      const edge=(x,i)=>curb(x)+(back(x)-curb(x)+.07)*i/4;
      const q=[[a,edge(a,k)],[a,edge(a,k+1)],[b,edge(b,k+1)],[b,edge(b,k)]];
      const c=j>=19&&j<=28?j%2?'#bcb4ad':'#978e88':'#c4beb5';
      walk.quad(...q.map(([x,z])=>pt(x,z)),up,q.map(([x,z])=>[x/3,z/3]),lin(c),undefined,
        k===3?[.93,.58,.58,.93]:[.91,.92,.91,.92]);
    }
    prev=b;
  }
  // A narrower strip continues under the trees beyond the rail.
  for(let i=0;i<30;i++){
    const x=486+i*2.5;
    for(let j=0;j<4;j++){
      const z=-888.9+j*2.62;
      walk.quad(pt(x,z),pt(x,z+2.62),pt(x+2.5,z+2.62),pt(x+2.5,z),
        up,[[0,0],[0,.873],[.833,.873],[.833,0]],lin('#bcb5aa'));
    }
  }
  // Transverse paint spans the shorter drop-off lane. Stop at the
  // black posts rather than continuing onto the running carriageway.
  for(let i=0;i<5;i++){
    const d=curb(420)-.83-1.03*i;
    for(const x of [413.6,420.2])
      paint.quad(pt(x,d,.14),pt(x,d+.47,.14),pt(x+6.6,d+.47,.14),
        pt(x+6.6,d,.14),up,uv,lin('#efe7da'));
  }
  hoopRails(W,rail,[[382.5,390.7,3],[390.7,411.8,7],[428.4,478.4,17]]);
  // Keep the row continuous but centre a wider interval on each door.
  for(let i=-10;i<=10;i++){
    const x=420.2+i*.75+(Math.abs(i)>5?Math.sign(i)*.25:0),z=rail(x),y=ground(x,z)+.256;
    for(let j=0;j<5;j++)
      box('metal',x,y+j*.177,z,.116,.177,.119,j%2?'#c99a39':'#272525');
    solid(x,z,.119,.119);
  }
  for(const u of [-5.43,-3.14,-1.05,1.05,3.14,5.43])bollard(W,centre+u,-888.2);
  coachStop(W,397.3);
  coachStop(W,438.8);
  // Broken white guide and the L-shaped ends of the marked bays.
  const row=[383.45,392.1,400.65,409.24,432.3,442.4,452.45,462.56,472.8];
  const stripe=(a,b,d,w)=>{
    const p=(x,t)=>pt(x,rail(x)+d+t,.127);
    paint.quad(p(a,0),p(a,w),p(b,w),p(b,0),up,uv,lin('#c6c5b9'));
  };
  for(const x of row){
    stripe(x-3.25,x-3.14,2.79,2.48);
    for(let i=-1;i<2;i++)stripe(x+i*2-1,x+i*2+1,2.79,.105);
    stripe(x+3.14,x+3.25,2.79,2.48);
    stripe(x-1,x+.82,2.01,.12);
  }
  return row.map((x,i)=>({
    x,z:rail(x)+4.02,k:4,s:x<390?1.76:x<416?1.66:1.56,parkModel:[1,2,0,3,4][i%5],
    c:lin(['#f3f1ea','#963737','#e5e0d7','#f3f1ea','#f6f4ee','#efeee7','#d3d2ca','#34373c','#c0c3c4'][i])
  }));
}

export function wonderlandNorth({top},W){
  const F=facade(W,centre,back(centre)-.48,Math.atan2(-2,-180.5),0);
  shops(F,W,top);
  return court(W);
}
