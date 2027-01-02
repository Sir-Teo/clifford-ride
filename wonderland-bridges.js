// The east and south crossings of 祈福缤纷世界. See docs/wonderland-bridges.md.
// Intersect the actual exterior rings instead of embedding stairs and
// supports in the shopping centre. Coordinates are in local metres.
import {terraced} from './wonderland-terrace.js';
function cut(p,axis,line,outer){
  let face=null;
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],other=1-axis;
    if((a[other]>line)===(b[other]>line))continue;
    const t=(line-a[other])/(b[other]-a[other]);
    const value=a[axis]+t*(b[axis]-a[axis]);
    if(face===null || outer*(value-face)>0)face=value;
  }
  return face;
}

export function bridgePlans(tops,ground){
  const mall=tops.find(t=>t.name==='祈福缤纷世界'&&t.st===3);
  if(!Number.isFinite(mall?.top))return [];
  const club=tops.find(t=>t.st===5&&t.p.some(([x,z])=>x===635.2&&z===-865.1));
  const plans=[];
  for(const east of [true,false]){
    const start=east?cut(mall.p,0,-832,1):cut(mall.p,1,353,1);
    const end=east?(club&&cut(club.p,0,-832,-1)):-584;
    if(start==null||end==null||end-start<30)continue;
    const point=(s,d)=>east?[start+s,-832+d]:[353-d,start+s];
    const length=end-start;
    // Keep the original landings level over the sloping road. The photo
    // places the east crossing farther south than the original game did.
    const y=(east?Math.max(ground(567,-853),ground(601,-853),ground(635,-853)):
      Math.max(ground(353,-632),ground(353,-608),ground(353,-584)))+5.4;
    const roof=Math.min(y+3.8,mall.top-.42);
    if(roof-y<3.1)continue;
    const piers=(east?[578,589,609,630]:[-619,-585.6]).map(v=>v-start);
    // The clubhouse end continues straight into the building. Only
    // the school end has a photographed exterior return.
    const top=y+.35;
    const foot=east?top:ground(...point(length+schoolEnd.second,-schoolEnd.west))+.04;
    const risers=east?0:2*Math.ceil((top-foot)/.33);
    const flights=east?0:2;
    const run=east?0:2*(schoolEnd.turn-schoolEnd.west)+schoolEnd.landing-schoolEnd.turn;
    const tread=east?0:(run-schoolEnd.landing+schoolEnd.turn)/risers;
    const panels=east?10:6;
    plans.push({east,point,length,y,roof,piers,run,top,foot,flights,risers,tread,panels});
  }
  return plans;
}

// At 鸿福路 the roof turns east towards the glass tower. Local d runs
// west, so the east return has negative offsets. Separate this distance
// from the walking length of the folded stairs.
const schoolEnd={
  west:2.17, turn:7.22, landing:8.9, east:11.73,
  front:-3.34, back:2.28, first:-.76, second:1.24, width:1.83,
};

const white='#cfc3b4',stone='#cdb49c',steel='#869494',dark='#32454a';

export function buildWonderlandBridges(tops,{ground,box,beam,V,solid,sign,blob,buf,lin}){
  for(const bridge of bridgePlans(tops,ground)){
    const {east,point,length:L,y,roof,piers,top,panels}=bridge;
    const angle=east?0:-Math.PI/2;
    const pt=(s,h,d)=>{
      const [x,z]=point(s,d);
      return V(x,h,z);
    };
    const block=(s,h,d,w,H,D,c,m='metal')=>{
      const [x,z]=point(s,d);
      box(m,x,h,z,w,H,D,c,angle);
    };
    // White Warren truss with the exposed walkway between the side frames.
    // The relief on the slab edge is raised, keeping the underside clear.
    const rim=east?2.02:2.24;
    // The slab ends flush with the top riser at the school return.
    const trim=east?0:rim+.09-schoolEnd.west;
    block(L/2,y-.35,trim/2,L+.2,.7,2*rim+.18-trim,stone,'plain');
    block(L/2,top,0,L,.04,east?2*rim-.16:2*schoolEnd.west,'#b9b2a3','plain');
    block(L/2,roof,0,L,.13,2*rim+.3,'#a59b8b');
    for(const s of east?[0,L]:[0]){
      const inward=s===0?1:-1;
      const h=roof-top;
      block(s+inward*.21,top,0,.15,h,4.45,dark);
      for(const k of [-1,1]){
        block(s+inward*.32,top+.09,k*.94,.075,h-.24,1.78,'#8fadb4','lobbyGlass');
        block(s+inward*.37,top+.94,k*.94,.04,.08,1.78,white);
        block(s+inward*.42,top+.71,k*.15,.065,1.02,.053,stone);
        block(s+inward*.24,top,k*2.15,.56,h,.38,white,'plain');
      }
      block(s+inward*.27,roof-.19,0,.68,.36,4.72,white,'plain');
    }
    if(!east){
      pierPairs(bridge,block,solid,ground,angle);
      // Strings of small lamps hang in rows below the slab.
      if(buf)for(const d of [-1.9,-1.1,-.3,.5,1.3,2])for(const k of [0,1])
        buf('rail',...point(L/2,d)).quad(...(k?[[0,0],[0,1],[1,1],[1,0]]:[[1,0],[1,1],[0,1],[0,0]])
          .map(([u,v])=>[point(3+u*(L-9),d)[0],y-.44-(1-v)*.22,point(3+u*(L-9),d)[1]]),
          [k?1:-1,0,0],[[0,0],[0,1],[L/2,1],[L/2,0]],lin('#5d5042'));
      for(const s of [9,17])block(s,y-.4,.2,1.1,.05,.5,'#3d3a34');
    }
    for(const s of east?piers:[]){
      const [x,z]=point(s,0),base=ground(x,z)-.3;
      block(s,base,0,1.08,y-.42-base,1.32,stone,'plain');
      block(s,y-.99,0,1.34,.64,3.94,white,'plain');
      block(s,base,0,1.17,.88,1.41,'#918678','plain');
      block(s,y-1.21,0,1.16,.22,1.4,'#d9ccb3');
      for(const side of [-1,1]){
        block(s,y-.39,side*1.53,1.23,.051,.69,dark);
        block(s,base+.88,side*.661,.72,y-2.09-base,.031,'#b5a58e','plain');
      }
      solid(x,z,1.17,1.41,angle);
    }

    for(const side of [-1,1]){
      const rail=side*(rim-.26),edge=side*rim;
      // End the kerb and facing panels with the truss. Continuing them
      // past the opening put an 8 cm ridge across both upper paths.
      const a=0,b=!east&&side<0?L+schoolEnd.front:L;
      const n=Math.round(b/1.53);
      block(b/2,y-.34,edge,b,.78,.28,east?'#a88b74':'#aa9f8b');
      for(let i=0;i<n;i++)
        block(b*(i+.5)/n,y-.315,side*(rim+.14),b/n-.03,.71,.082,east?'#dbc09f':'#bdab96','plain');
      block(b/2,y-.33,side*(rim+.18),b,.085,.048,'#ad977a');
      block(b/2,y+.39,edge,b,.08,.46,east?'#c6af94':'#c0af9a');
      block(L/2,roof-.34,edge,L,.42,.46,east?'#bf6c62':'#c8b8a4');
      block(L/2,roof+.06,edge,L,.115,.54,white);
      block(L/2,roof-.38,edge,L,.05,.49,east?'#a33c4a':'#ac9b83');

      const posts=Math.ceil((b-a)/2);
      for(let i=0;i<=posts;i++)block(a+(b-a)*i/posts,top,rail,.054,1.21,.07,steel);
      for(const h of [.36,.77,1.18])block((a+b)/2,top+h,rail,b-a,.066,.07,steel);
      const count=Math.max(1,Math.round((b-a)/(L/panels)));
      for(let i=0;i<2*count;i++){
        const x=a+(b-a)*i/(2*count),u=a+(b-a)*(i+1)/(2*count);
        // Two parallel shoes per diagonal on the east span. The school
        // view shows deep white box members below a pale raised spine.
        for(const off of east?[-.094,.094]:[0])
          beam('metal',pt(x,i%2?roof-.24:y+.36,edge+off),
            pt(u,i%2?y+.36:roof-.24,edge+off),east?.15:.34,east?.31:.39,white);
      }
    }
    for(let j=0;j<=panels;j++){
      block(L*j/panels,roof-.19,0,.18,.19,2*rim,white);
      // Panel seams and recessed strips seen while passing under it.
      if(j&&j<panels)block(L*j/panels,y-.368,0,.063,.025,2*rim,'#8d7e6a');
      if(j<panels)block(L*(j+.5)/panels,roof-.05,0,.17,.058,1.37,'#ffeebc');
    }
    for(const d of [-1.47,1.47])block(L/2,y-.369,d,L,.03,.053,'#8d7e6a');
    if(east){
      eastLights(bridge,block,sign);
    }else{
      block(L/2,roof+.13,0,L,.205,1.53,'#b7a68f');
      block(L/2,roof+.335,0,L,.125,1.79,'#cbbaa3');
      for(const d of [-1.65,-.96,.96,1.65])
        block(L/2,roof+.13,d,L,.044,.067,'#d6c6af');
      if(buf)bridgePaving(buf,lin,ground);
      schoolLanding(bridge,block,pt,beam,solid,ground,angle);
      prawnRelief(terraced({box,blob,beam,V},tops.find(t=>t.mall)?.top??42.08),V);
    }
  }
}

// Three-dimensional rooftop relief behind the crossing in the school's
// photograph. Ochre and coral shells, cream segment edges and swept tails.
// The lettering below them is illegible in that image, so is left out.
function prawnRelief({box,blob,beam},V){
  const x=369,y=40.69,z=-621.26;
  const broth='#6f3028',ivory='#ffe4c4';
  box('plain',x,y-2.66,z-.21,6.71,4.15,.42,broth);
  for(const side of [-1,1]){
    box('metal',x+side*3.26,y-2.64,z,.135,4.13,.14,'#be8d56');
    for(const h of [-2.38,1])box('metal',x+side*2.8,y+h,z-1,.17,.19,1.46,dark);
  }
  for(let i=0;i<13;i++){
    const a=i*2.17,px=x+(i-6)*.46;
    blob(px,y-1.29+.11*Math.cos(5*a),z+.27,[.74,.245,.29],
      ['#416b4e','#91b968','#43846c'][i%3],0,.95*Math.sin(a));
  }
  for(const [cx,cy,size,turn,hand] of [[-2,-.15,.84,-.41,1],[.02,.42,1.04,.32,1],[2.06,.21,.93,-.29,-1]]){
    const q=Math.cos(turn),s=Math.sin(turn);
    const pos=(u,h,d)=>[x+cx+size*(u*hand*q-h*s),y+cy+size*(u*hand*s+h*q),z+d];
    const shape=(u,h,d,w,H,D,c,r=0)=>blob(...pos(u,h,d),[w*size,H*size,D],c,0,turn+r*hand);
    shape(-.43,.81,.53,.88,.515,.51,'#ee8652',-.32);
    shape(-.93,1.07,.6,.49,.16,.23,'#f1a051',-.44);
    shape(-.68,.96,1,.093,.098,.061,'#37262a');
    shape(.32,-.75,.5,.46,.21,.2,'#c75833',.3);
    for(let j=0;j<5;j++){
      const a=1.1-j*.49,r=.425-j*.041;
      shape(.77*Math.cos(a),.77*Math.sin(a),.43,r,.405,r+.08,
        j%2?'#ea7e4a':'#ce502e',a);
      shape(.83*Math.cos(a),.83*Math.sin(a),.47+r,.85*r,.052,.094,ivory,a-.37);
    }
    for(const sign of [-1,1]){
      shape(.11+sign*.13,-.93,.57,.44,.16,.17,'#d14e2e',sign*.42);
      const u=-.94+sign*.12;
      const antenna=[[u,.79,.79],[u-.21,.6,.91],[u-.31,.31,.95],[u-.26,.09,.92]];
      for(let i=1;i<antenna.length;i++)
        beam('metal',V(...pos(...antenna[i-1])),V(...pos(...antenna[i])),.037,.039,ivory);
    }
  }
}

// Build the strings of light in a single cutout. Where there are no tubes,
// the view through the truss stays completely open. The north face is the
// one shown in the November 2024 view down 福华路.
function toucans(g,w,h){
  g.save();
  g.scale(w/1300,h/108);
  g.lineJoin='round';g.lineCap='round';
  const gold='#f99b29',lemon='#ffdd69',ice='#4abeff',blue='#568dff',coral='#fb6333';
  const stroke=(c,pts,weight=1,fill=0)=>{
    g.beginPath();
    g.moveTo(...pts[0]);
    for(const p of pts.slice(1)){
      if(p.length===2)g.lineTo(...p);
      else if(p.length===4)g.quadraticCurveTo(...p);
      else g.bezierCurveTo(...p);
    }
    // Translucent coloured fabric behind the tubes, then halo and core.
    if(fill){g.fillStyle=c;g.globalAlpha=fill;g.fill()}
    for(const [d,a,k] of [[19,.044,c],[9,.17,c],[2.38,.83,c],[.8,.87,'#fff8da']]){
      g.globalAlpha=a;g.lineWidth=d*weight;g.strokeStyle=k;g.stroke();
    }
    g.globalAlpha=1;
  };
  const leaf=(x,y,u,v,b,c)=>{
    const dx=u-x,dy=v-y,s=Math.hypot(dx,dy);
    const mid=f=>[(x+u)/2-f*b*dy/s,(y+v)/2+f*b*dx/s];
    stroke(c,[[x,y],[...mid(1),u,v],[...mid(-.44),x,y]],.82,.17);
    stroke(c,[[x,y],[...mid(.42),u,v]],.59);
  };
  const fan=(x,y,span,count,c,lean=0,spread=2.36)=>{
    for(let j=0;j<count;j++){
      const a=lean+spread*(j/(count-1)-.5);
      const r=span*(.83+.17*Math.sin(j*1.63));
      const tip=Math.min(100,Math.max(15,y-Math.cos(a)*r));
      leaf(x,y,x+Math.sin(a)*r,tip,r*.17,c[j%c.length]);
    }
  };
  const bird=(x,y,dir,s)=>{
    g.save();g.translate(x,y);g.scale(dir*s,s);
    stroke(blue,[[-15,7],[-41,28,-63,70,-77,76],[-23,57],[-8,65,9,56,9,35],[7,27,19,26,16,6]],1,.41);
    stroke(ice,[[-15,23],[-28,24,-48,52,-49,69],[-16,57,-1,37,-15,23]],1,.32);
    for(const x of [-32,-21,-10])stroke(ice,[[x,31+x*-.31],[x-5,48,x-7,57]],.67);
    stroke(blue,[[-16,35],[-24,45,-39,54,-49,67]],.78);
    stroke(lemon,[[15,8],[0,17,-11,51,6,46]],1.15);
    stroke(gold,[[-17,10],[-3,-11,53,-6,61,26],[45,22,23,22,13,32],[-9,32,-21,25,-17,10]],1.27,.43);
    stroke(coral,[[8,0],[0,12,3,23,17,31],[25,6,46,16,60,26],[43,0,14,0,8,0]],1.7,.76);
    stroke(ice,[[41,7],[32,12,36,23,44,23]]);
    stroke(lemon,[[-6,11],[-5,6,3,10,-2,15],[-6,16,-6,11]],.82);
    for(const u of [-19,-7])stroke(lemon,[[u,57],[u+2,64],[u+7,64]]);
    g.restore();
  };

  // The rose-coloured head beam and the illuminated strings are separate
  // from the freestanding letters above.
  g.fillStyle='#ec3968';g.globalAlpha=.8;g.fillRect(0,7,1300,9);g.globalAlpha=1;
  stroke('#ff557c',[[0,12],[1300,12]],1.6);
  stroke(blue,[[0,105],[1300,105]],1.8);
  fan(16,103,97,7,[lemon,gold,ice],.68,1.47);
  fan(89,14,83,7,[ice,lemon],Math.PI);
  fan(178,103,52,6,[lemon,ice],.58,1.8);
  bird(245,21,-1,1.03);
  fan(342,105,103,9,[ice,blue,ice],-.13);
  bird(468,19,1,1.09);
  fan(584,102,106,9,[gold,lemon,coral],.25);
  fan(636,105,99,5,[ice,gold,blue],1.03);
  fan(795,11,112,8,[ice,blue],Math.PI+.24);
  fan(851,11,81,7,[ice,lemon,gold],Math.PI-.22);
  fan(994,106,104,9,[ice,blue,lemon],-.24);
  bird(1104,23,1,.98);
  fan(1237,102,99,8,[lemon,gold,ice],-.46,1.93);
  fan(1268,15,69,4,[gold,lemon],Math.PI+.45,1.62);
  for(const [x,y,r] of [[48,40,9],[106,58,12],[194,83,8],[411,82,10],[551,69,10],
    [711,38,14],[898,87,8],[915,67,17],[1075,28,8],[1200,83,13]]){
    const points=[];
    for(let i=0;i<=8;i++){
      const a=i*Math.PI/4,k=i%2?r*.39:r;
      points.push([x+Math.cos(a)*k,y+Math.sin(a)*k]);
    }
    stroke(ice,points,.85,.22);
  }
  g.restore();
}

// Deep, wide sign faces with circular counters. Tracing the shapes keeps
// the weight and widths consistent on systems with different CJK fonts.
function rooftopLetters(g,w,h,text,colors){
  const round=[[51,0],[121,0,121,100,51,100],[-18,100,-18,0,51,0]];
  const hole=[[51,28],[81,28,81,72,51,72],[21,72,21,28,51,28]];
  const glyphs={
    C:[94,[[93,16],[52,-21,0,6,0,50],[0,94,52,121,93,84],[75,63],
      [55,84,31,69,31,50],[31,31,55,16,75,37]]],
    L:[69,[[0,0],[31,0],[31,73],[69,73],[69,100],[0,100]]],
    I:[32,[[0,0],[32,0],[32,100],[0,100]]],
    F:[74,[[0,0],[74,0],[74,26],[31,26],[31,42],[68,42],[68,66],[31,66],[31,100],[0,100]]],
    O:[102,round,hole],
    R:[92,[[0,0],[50,0],[91,0,102,48,71,66],[93,100],[59,100],[41,72],[31,72],[31,100],[0,100]],
      [[31,25],[46,25],[62,25,62,47,46,47],[31,47]]],
    D:[96,[[0,0],[43,0],[113,0,113,100,43,100],[0,100]],
      [[31,27],[42,27],[73,27,73,73,42,73],[31,73]]],
    W:[130,[[0,0],[32,0],[45,50],[57,0],[77,0],[89,50],[101,0],[131,0],[104,100],
      [78,100],[66,55],[53,100],[27,100]]],
    N:[97,[[0,0],[28,0],[67,50],[67,0],[97,0],[97,100],[69,100],[30,51],[30,100],[0,100]]],
    E:[77,[[0,0],[77,0],[77,25],[31,25],[31,38],[73,38],[73,61],[31,61],[31,75],[77,75],[77,100],[0,100]]],
    A:[106,[[0,100],[38,0],[68,0],[106,100],[74,100],[69,86],[36,86],[32,100]],
      [[43,63],[53,37],[62,63]]],
    ' ':[45],
  };
  const run=Array.from(text,c=>glyphs[c]);
  const total=run.reduce((n,[size])=>n+size+6,-6);
  g.clearRect(0,0,w,h);g.save();
  g.translate(.024*w,.2*h);g.scale(.952*w/total,.65*h/100);
  run.forEach(([size,...paths],i)=>{
    g.beginPath();
    for(const [start,...segments] of paths){
      g.moveTo(...start);
      for(const p of segments)p.length===2?g.lineTo(...p):g.bezierCurveTo(...p);
      g.closePath();
    }
    g.fillStyle=colors[i];g.fill('evenodd');
    g.translate(size+6,0);
  });
  g.restore();
}

function eastLights({point,length:L,roof,y},block,sign){
  // Keep the foot of the letters visible from the boulevard on the
  // northern approach by mounting them near the north eave.
  const middle=L*.527,eave=-1.86;
  for(let k=-3;k<=3;k++)block(middle+k*4,roof+.13,eave,.12,.24,.23,dark);
  block(middle,roof+.31,eave,25.75,.082,.29,dark);
  const yellow='#ffdb29';
  const text='CLIFFORD WONDERLAND';
  const fg=Array.from(text,(_,i)=>
    ({5:'#ef4133',7:'#ff8b16',10:'#a3df2b',12:'#29bcee',18:'#00c961'})[i]||yellow);
  for(const side of [-1,1]){
    const [x,z]=point(middle,eave+.12*side);
    sign(text,x,roof+1.25,z,side>0?0:Math.PI,27,2.54,
      {fg,glow:1.55,day:.63,draw:(g,w,h)=>rooftopLetters(g,w,h,text,fg)});
  }

  const [x,z]=point(L/2,-2.34);
  const lights=sign('',x,(roof+y)/2,z,Math.PI,L-.3,roof-y+.63,
    {glow:2.05,day:0,draw:toucans});
  // Match the shared street lighting time control, without a second clock
  // or light source. During the day the open steelwork is unobscured.
  if(lights?.material){
    const m=lights.material;
    m.alphaTest=.014;
    m.depthWrite=false;
    lights.onBeforeRender=()=>{m.opacity=Math.min(1,m.emissiveIntensity*.62)};
  }
}

// The short return fits between the kerb and the north edge of the raised
// playing deck. Two flights fold back under the roof. A narrow gallery on
// the street side leads past the treads to the glass lift enclosure.
function schoolLanding({point,length:L,top,roof,foot,risers,tread},block,pt,beam,solid,ground,angle){
  const {west,turn,landing,east,front,back,first,second,width}=schoolEnd;
  const axis=(front+back)/2,mid=(east+west)/2;
  const place=(u,h,t,w,H,d,c,m)=>block(L+t,h,-u,d,H,w,c,m);
  const rod=(u,h,t,v,H,T,w,c)=>beam('metal',pt(L+t,h,-u),pt(L+T,H,-v),w,w,c);
  const [X,Z]=point(L+axis,-mid);
  solid(X,Z,back-front,east-west,angle);
  place(mid,roof-.013,axis,east-west+.37,.19,back-front+.38,'#cdbeaa');
  place(.06,roof-.022,back/2,4.72,.19,back,white);
  place(-.5,roof,back+.59,3.42,.18,1.21,'#e0ceaf');
  for(const u of [-2.02,.99]){
    place(u,roof-.22,(back+1)/2,.19,.24,back+1.37,white);
    rod(u,roof-1.03,0,u,roof-.21,1.33,.14,white);
  }
  place(mid,roof-.31,front-.057,east-west+.22,.38,.17,white);
  place(mid,roof-.31,back+.057,east-west+.22,.38,.17,white);
  // Match the finished deck at the turn. The ochre strip follows the
  // exposed stair edge only, leaving the level gallery unmarked.
  place((west+landing)/2,top-.32,front+.74,landing-west,.36,1.48,'#b9b2a3','plain');
  place(west-.055,top+.04,first,.11,.006,width,'#ce963d');
  const door=front+.76;
  place(landing-.11,top,door,.055,2.48,1.34,dark);
  for(const side of [-1,1])
    place(landing-.15,top+.04,door+side*.242,.052,2.23,.47,'#91a4a3');
  place(landing-.153,top+1.14,door+.568,.046,.097,.082,white);
  for(const u of [west+.12,turn+.17,landing-.12]){
    for(const t of [front+.1,back-.1]){
      const base=ground(...point(L+t,-u))-.13;
      place(u,base,t,.21,roof-base,.21,white);
    }
  }
  for(const t of [front+.12,front+1.44]){
    for(const h of [top+.51,top+1.09])place((west+landing)/2,h,t,landing-west,.058,.055,steel);
    for(let i=1;i<5;i++)place(west+(landing-west)*i/5,top,t,.06,1.14,.06,steel);
  }
  const count=risers/2,rise=(top-foot)/risers;
  const halfHeight=top-count*rise;
  place((turn+landing)/2,halfHeight-.25,(first+second)/2,
    landing-turn,.25,second-first+width,stone,'plain');
  for(const t of [first-width/2,second+width/2]){
    for(const dh of [.46,1.05])place((turn+landing)/2,halfHeight+dh,t,landing-turn,.065,.065,steel);
    place(landing-.08,halfHeight,t,.065,1.085,.065,steel);
  }
  for(const [u,v,t,H] of [[west,turn,first,top],[turn,west,second,halfHeight]]){
    for(let i=0;i<count;i++)
      place(u+(v-u)*(i+.5)/count,H-rise*(i+1)-.18,t,tread+.002,.18,width,white,'plain');
    for(const d of [t-width/2,t+width/2]){
      for(const dh of [-.17,.46,1.05])
        rod(u,H+dh,d,v,H+dh-rise*count,d,dh<0?.21:.065,dh<0?stone:steel);
      for(let i=0;i<=count;i+=3)
        place(u+(v-u)*i/count,H-i*rise-.13,d,.055,1.21,.055,steel);
    }
  }
  for(const h of [.41,.83,1.19])place(0,top+h,0,4.25,.07,.07,steel);
  for(const u of [-2.02,.99,2.12])place(u,top,0,.16,roof-top,.16,white);

  // In December 2022 the east end is an open white frame: square columns
  // to the ground, ribbed cladding round the upper level, and planting
  // below. The floor plan keeps the earlier solid outline.
  const shaft=(landing+east)/2,base=ground(...point(L+axis,-shaft))-.22;
  const wide=east-landing,deep=back-front,lid=roof+.68;
  for(const u of [landing+.1,east-.25])for(const t of [front+.25,back-.25])
    place(u,base,t,.5,lid-base,.5,'#e9e7e1','plain');
  for(const t of [front+.06,back-.06]){
    place(shaft,top-.75,t,wide,1.9,.12,'#dfddd7');place(shaft,roof-.5,t,wide,1.1,.12,'#dfddd7');
    for(let i=0;i<12;i++)place(landing+wide*(i+.5)/12,top-.75,t+(t<axis?-.07:.07),.05,1.9,.04,'#c9c8c2');
    for(const u of [landing+wide*.33,landing+wide*.67])place(u,top+1.1,t,.07,roof-top-1.6,.08,steel);
  }
  place(east-.06,top-.75,axis,.12,lid-top+.75,deep,'#dfddd7');
  for(let i=0;i<20;i++)place(east+.02,top-.75,front+deep*(i+.5)/20,.05,lid-top+.75,.06,'#c9c8c2');
  place(shaft,lid,axis,wide+.49,.22,deep+.46,'#cfc4b2');
  place(shaft,base,axis,wide-.3,.66,deep-.5,'#6f8c46','hedge');
}

// Square tiled piers stand in pairs under the school crossing.
function pierPairs({point,y,piers},block,solid,ground,angle){
  for(const [i,s] of piers.entries()){
    const pair=i?[.2,-4.3]:[1.95,-2.15];
    for(const d of pair){
      const [x,z]=point(s,d),base=ground(x,z)-.3,h=y-.42-base;
      block(s,base,d,.98,h,.98,'#e0d3bf','plain');
      for(let k=1.55;k<h;k+=1.5)block(s,base+k,d,.996,.025,.996,'#a98f78','plain');
      for(const e of [-.497,.497])block(s,base,d+e,.02,h,.012,'#b9a48e','plain');
      solid(x,z,1,1,angle);
    }
    const mid=(pair[0]+pair[1])/2;
    block(s,y-.62,mid,1.1,.27,pair[0]-pair[1]+1.1,'#efe9dc','plain');
  }
}

function bridgeConflict({east,origin,length,piers},{x,z,k}){
  const s=east?x-origin[0]:z-origin[1];
  if(s<0)return false;
  const d=east?z-origin[1]:origin[0]-x;
  const margin=k===4?2.5:k===0||k===1?1.9:.7;
  if(!east&&s>length+schoolEnd.front-margin&&s<length+schoolEnd.back+margin&&
    d>-schoolEnd.east-margin&&d<2.6+margin)return true;
  if(s>length+2)return false;
  if(Math.abs(d)<.75+margin){
    for(let i=0;i<piers.length;i++)if(Math.abs(piers[i]-s)<.6+margin)return true;
  }
  return (k===0||k===1||k===3)&&Math.abs(d)<(east?2.36:2.6)+margin;
}

// Keep the road surface and moving traffic intact. Remove scenery inside
// the stairs and the supports, plus tall objects intersecting a span.
export function clearBridgeApproaches(tops,items,ground){
  const plans=bridgePlans(tops,ground);
  if(!plans.length)return;
  // Origins belong to the two bridges, independent of all the planted items.
  for(const plan of plans)plan.origin=plan.point(0,0);
  let write=0;
  outer: for(const item of items){
    for(let i=0;i<plans.length;i++)if(bridgeConflict(plans[i],item))continue outer;
    items[write++]=item;
  }
  items.length=write;
  return schoolBridgeWalk(plans.find(p=>!p.east));
}

// Inferred path around the west side of the last pier. Meet the
// Hongfu sidewalk first, then fall to the foot of the lower flight.
export function bridgeApproach(x,z){
  if(x<350.66||x>355.17||z< -587||z> -581.85||x>352.16&&z< -583.67)return 0;
  return .04+.22*Math.min(1,Math.max(0,(-z-584.3)/2.2));
}
function bridgePaving(buf,lin,ground){
  const B=buf('pave',352,-584),c=lin('#eadccb');
  const point=(x,z)=>[x,ground(x,z)+bridgeApproach(x,z),z];
  for(const [x,X,rows] of [[350.66,352.16,[-587,-586.5,-585.4,-584.3,-583.67,-581.85]],
    [352.16,355.17,[-583.67,-581.85]]]){
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      const p=[point(x,a),point(x,b),point(X,b),point(X,a)];
      B.quad(...p,[0,1,0],p.map(([u,,v])=>[u*.5,v*.5]),c);
    }
  }
}

// Foot traffic reaches the upper level only from the bottom of the
// switchback. A pedestrian or vehicle under the span stays on the road.
export function schoolBridgeWalk(plan){
  if(!plan||plan.east)return;
  const {length,point,foot,top,roof}=plan;
  const [X,Z]=point(length,0),end=point(0,0)[1]-Z;
  const {west,turn,landing,first,second,width,front}=schoolEnd;
  const mouth=west-.4,mid=(first+second)/2,grade=(top-foot)/(2*(turn-west));
  const strip=(t,axis,r)=>Math.abs(t-axis)<=width/2-r;
  function inside(u,t,r){
    if(t<=-r&&t>=end+.47+r&&Math.abs(u)<=1.94-r)return true;
    if(u>=1&&u<=landing-r-.09&&t>=front+r+.16&&t<=front+1.4-r)return true;
    if(u>landing-r-.15||t<first-width/2+r||t>second+width/2-r)return false;
    if(u>=turn+r+.04)return true;
    if(t>mid)return u>=mouth&&strip(t,second,r);
    return u>=1&&strip(t,first,r);
  }
  function height(x,z){
    const u=x-X,t=z-Z;
    if(t<first-width/2||u<=west&&t<mid)return top+.04;
    const rise=Math.max(0,Math.min(turn,u)-west)*grade;
    return t>mid?foot+rise:top-rise;
  }
  return {
    active:false,
    near(x,z){
      return x>X+mouth&&x<X+west&&strip(z-Z,second,.33);
    },
    height,
    move(body,x,z){
      const u=x-X,t=z-Z,r=.33;
      if(!this.active){
        if(body.x>X+mouth||u<=mouth||!strip(t,second,r))return;
        this.active=true;
      }
      if(u<=mouth&&strip(t,second,r)){
        this.active=false;
        return [x,z];
      }
      const a=inside(u,body.z-Z,r)?x:body.x;
      return [a,inside(a-X,t,r)?z:body.z];
    },
    pitch(x,z,h){
      const u=x-X,t=z-Z;
      if(t<first-width/2||u<=west||u>=turn)return 0;
      const along=Math.sin(h)*(t>mid?1:-1);
      return Math.min(1,u-west,turn-u)*along*(along<0?.35:.12);
    },
    camera(x,z,eye){
      return inside(x-X,z-Z,.1)&&eye>height(x,z)+.2&&eye<roof-.28;
    }
  };
}
