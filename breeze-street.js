// Two neighbouring entrances, the 迎风阁 shelter and fire accesses.
// Road 22 runs west between the booths. See docs/breeze-street.md.
import {breezePlate} from './breeze-plate.js';
import {breezePanel,breezePier,breezeHedge} from './breeze-fence.js';
import {breezeMonuments} from './breeze-signs.js';
import {straightAhead,speed20} from './aqu-corner.js';
import {boxes,corner,gardenGates,landings,rows} from './breeze-kerb.js';
import {pitch} from './yiyun-parking.js';
import {paveRows} from './parking-surface.js';
import {basis,shelter,stopBay} from './club-street.js';
import {hydrant} from './lakeview-verges.js';

const ivory='#edece5',brass='#c69d4d',ink='#262929',red='#af3028',glass='#284748';
const apron=(W,d,t)=>basis(W,d,t,corner);
const fireways=[[14.99,8.79],[59.8,7.45]];

// The open gates park flat against the sides of the entrance. The
// closed fire gates have matching ironwork but span the driveway.
function grille(W,d,t,w,open){
  if(!open&&t>0)return breezePanel(W,apron(W,d,t),w);
  const {block,floor,solid,at}=apron(W,d,t);
  const y=floor(0,0),H=2.03;
  function bar(x,Y,X,h,width,tone=ink){
    const p=(u,v)=>W.V(...at(open?0:u,open?u:0,v+y));
    W.beam('metal',p(x,Y),p(X,h),width,width,tone);
  }
  const n=Math.ceil(w/.245);
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5);
    bar(x,.12,x,H,i===0||i===n?.052:.023);
  }
  for(const h of [.115,.31,1.91,H])bar(-w/2,h,w/2,h,.047);
  for(const r of [1.03,1.29])for(const i of [-1,1])for(const j of [-1,1])
    bar(i*r,1.095,0,1.095+j*.891,.035);
  for(const i of [-1,1])for(const j of [-1,1])bar(i*.76,1.095,0,1.095+j*.666,.031,brass);
  for(const s of [-1,1]){
    bar(0,.77,s*.14,1.22,.032,brass);
    bar(s*.14,1.22,0,1.42,.032,brass);
    bar(0,.77,s*.49,1.16,.032,brass);
    bar(s*.49,1.16,s*.13,1.12,.032,brass);
  }
  block(0,0,y+.103,open?.106:w,.063,open?w:.106,ink);
  solid(0,0,open?.132:w,open?w:.132);
}

function post(W,d,t,h=2.49){
  if(t>0)return breezePier(W,apron(W,d,t));
  const {block,solid,floor}=apron(W,d,t),y=floor(0,0);
  block(0,0,y-.31,.63,h+.31,.63,'#deddd3','white');
  for(const [v,w,H] of [[-.16,.739,.47],[h-.51,.74,.094],[h-.208,.856,.161],[h-.052,.746,.091]]){
    block(0,0,y+v,w,H,w,'#bebeb4','white');
  }
  solid(0,0,.73,.73);
}

function booths(W){
  for(const north of [false,true]){
    const d=north?5.54:-5.41,t=north?-18.53:-18.75;
    const {block,floor,solid,at,a}=apron(W,d,t),y=floor(0,0),side=north?-1:1;
    const paint=north?'#dbddd3':'#b29373';
    block(0,0,y-.39,3.995,3.566,4.55,paint,'white');
    solid(0,0,4.04,4.56);
    for(const h of [.732,2.722,3.033])block(0,0,y+h,4.192,.132,4.774,ivory,'white');
    block(0,0,y+3.14,4.548,.167,5.03,ivory,'white');
    for(const s of [-1,1]){
      block(s*1.89,2.292,y,.113,2.74,.117,ivory);
      block(s*2.014,2.17,y,.113,2.74,.117,ivory);
    }
    // Green frames behind a white sill on both street-facing elevations.
    for(const width of [3.08,3.44]){
      const end=width===3.08;
      function panel(u,z0,h,w,H,D,c){
        block(end?u:side*z0,end?z0:u,y+h,end?w:D,H,end?D:w,c);
      }
      const face=end?2.292:2.017;
      panel(0,face,.89,width,1.52,.035,glass);
      for(let i=-2;i<=2;i++)panel(i*width/4,face+.037,.89,.056,1.57,.061,ivory);
      for(const h of [.87,1.955,2.42])panel(0,face+.046,h,width,.041,.062,ivory);
    }
    if(north){
      block(-2.747,0,y+2.744,1.6,.088,4.97,'#98afa9');
      for(let i=-3;i<=3;i++)block(-2.735,i*.814,y+2.706,1.638,.092,.06,ivory);
      block(-3.46,0,y+2.69,.09,.16,5.021,ivory);
    }else{
      for(let i=-5;i<=5;i++)block(i*.368,2.329,y+2.85,.114,.204,.105,ivory);
      for(let i=-6;i<=6;i++)block(2.024,i*.358,y+2.85,.122,.204,.114,ivory);
      for(let j=0;j<3;j++)block(1.71,2.343,y+1.86-j*.243,.307,.209,.038,[brass,red,ivory][j]);
      const H=floor(0,3.06);
      block(0,3.06,H-.21,.108,2.28,.11,ink);
      block(0,3.06,H+.83,1.27,1.49,.098,ink);
      block(0,3.119,H+.902,1.148,1.336,.024,'#9ea8bc');
      solid(0,3.06,1.293,.136);
      const Y=floor(2.78,-3.92);
      block(2.78,-3.92,Y-.21,.074,3.28,.075,'#78807a');
      for(const [v,draw] of [[2.83,speed20],[2.028,straightAhead]]){
        W.sign('',...at(2.78,-3.86,Y+v),a,.708,.708,{draw,streetPlate:true,pixelsPerMetre:190,day:.05,glow:.16});
      }
    }
    grille(W,north?3.23:-3.08,-16.68,3.47,true);
  }
  // Raised south arm and short fixed white and red barrier on the
  // opposite side. Keep the two bicycle lines clear through the gap.
  const {block,floor,solid}=apron(W,0,-16.19);
  const y=floor(-2.446,0);
  block(-2.446,0,y-.17,.438,1.215,.531,'#c3832e');
  solid(-2.446,0,.465,.531);
  for(let j=0;j<13;j++)block(-2.448,0,y+1.041+j*.278,.125,.279,.11,j%2?red:ivory);
  const h=floor(2.417,0);
  for(const d of [1.791,3.271])block(d,0,h-.19,.06,.813,.06,brass);
  for(let j=0;j<5;j++)block(1.774+j*.379,0,h+.587,.381,.103,.108,j%2?red:ivory);
  solid(2.532,0,1.887,.126);
}

function fireGates(W,kit){
  for(const [d,w] of fireways){
    const l=d-w/2,r=d+w/2;
    kit.strip(l,r,-18.29,-12,.116,'lane',[.38,.36,.31]);
    for(const s of [-1,1]){
      post(W,d+s*3.33,-17.83);
      grille(W,d+s*1.5,-17.83,2.96,false);
    }
  }
  // Light masonry and grille panels keep the ground floor behind the
  // heavily planted west verge. The returns turn in at the fire drives.
  for(const [l,r] of [[18.68,55.93],[63.68,132.42]]){
    const n=Math.ceil((r-l)/4.32),w=(r-l)/n;
    for(let i=0;i<=n;i++){
      const x=l+i*w;
      post(W,x,-14.11,2.044);
      if(i===n)break;
      const {block,solid,floor}=apron(W,x+w/2,-14.11);
      const y=floor(0,0),fence=i<2||i>=n-2;
      block(0,0,y-.462,w,fence?1.19:2.265,.285,'#dbd7c6','white');
      block(0,0,y+(fence?.657:1.81),w,.122,.371,'#aeac9f','white');
      if(fence){
        for(let j=1;j<20;j++)block(w*(j/20-.5),0,y+.695,.027,1.154,.026,ink);
        block(0,0,y+1.768,w,.062,.066,ink);
      }
      solid(0,0,w,.342);
    }
    const {block,floor,solid}=apron(W,r===55.93?r:l,-15.98);
    block(0,0,floor(0,0)-.49,.285,2.15,3.75,'#dbd7c6','white');
    solid(0,0,.285,3.75);
  }
}

// The south panorama shows the gold emblem above a low ladder rail.
// Turn the same grille inwards, keeping the old folded-leaf clearance.
function foldedLeaf(W,d,t,s){
  const {a,at,floor,block,solid}=apron(W,d,t),w=3.05,y=floor(0,0);
  breezePanel(W,{a:a+s*Math.PI/2,floor,
    at:(u,v,h)=>at(s*v,-s*u,h),
    block:(u,v,h,L,H,D,c)=>block(s*v,-s*u,h,D,H,L,c),
    solid:()=>solid(0,0,.132,w)},w);
  block(0,0,y+.103,.106,.063,w,ink);
  for(const side of [-1,1])block(0,side*(w-.052)/2,y+.103,.052,2.11,.052,ink);
  const metal=W.buf('metal',...corner(d,t)),col=W.lin(ink);
  const n=[Math.cos(a),0,-Math.sin(a)],uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=-6;i<=6;i++){
    const p=(k,h)=>at(0,w*i/14+.012*k,y+h);
    metal.quad(p(-1,.153),p(-1,.393),p(1,.393),p(1,.153),n,uv,col);
  }
}

function gardens(W,kit){
  const verge=18.24;
  for(const d of gardenGates){
    kit.strip(d-3.29,d+3.29,13.12,25.72,.124,'pave',[.366,.296,.254]);
    for(const s of [-1,1]){
      post(W,d+s*3.6,verge);
      foldedLeaf(W,d+s*3.236,verge+1.51,s);
      kit.edge(d+s*3.29,13.12,d+s*3.29,25.72);
    }
    for(const u of [-1.617,0,1.617]){
      const {block,solid,floor}=apron(W,d+u,verge-1.456);
      const y=floor(0,0);
      block(0,0,y-.23,.077,1.063,.077,'#a7a394');
      block(0,0,y+.758,.082,.024,.082,brass);
      solid(0,0,.082,.082);
    }
  }
  // Keep a break opposite the walk to the island. The posts and hedge
  // follow the slope so that no iron panel floats above the bank.
  for(const [l,r] of [[.46,11.2],[18.4,42.42],[51.28,103.2],[110.4,130.8]]){
    const n=Math.round((r-l)/4.3),w=(r-l)/n;
    breezeHedge(W,apron(W,l,verge-1.07),n,w);
    for(let i=0;i<n;i++){
      const d=l+w*i;
      if(i||l!==18.4&&l!==110.4)post(W,d,verge);
      grille(W,d+w/2,verge,w-.56,false);
      const {solid}=apron(W,d+w/2,verge-1.07);
      solid(0,0,w,1.043);
    }
    if(r!==11.2&&r!==103.2)post(W,r,verge);
  }
}

// The pool-side parking row has a lower, interrupted strip in front
// of the walk, separate from the taller hedge below the gold grille.
function shelterVerge(W){
  for(const [a,b] of [[60.35,64.82],[65.65,68.5],[68.84,72.67],[72.94,74.91]]){
    const {block,floor}=apron(W,(a+b)/2,10.16);
    block(0,0,floor(0,0)-.17,b-a,.48,.912,[1.66,1.56,.81],'hedge');
  }
  hydrant(W,...corner(65.23,10.09),.124);

  // Small dark litter bin at the south end of the yellow box.
  const {block,solid,floor}=apron(W,51.18,6.98);
  const [x,z]=corner(51.18,6.98),y=floor(0,0);
  W.cyl('metal',x,y,z,.276,.53,ink,10,.253);
  W.cyl('metal',x,y+.528,z,.26,.031,'#464c52',10);
  for(const s of [-1,1])block(s*.211,0,y+.556,.047,.167,.12,ink);
  W.cyl('metal',x,y+.72,z,.3,.128,'#30363d',10,.222);
  W.cyl('metal',x,y+.848,z,.222,.055,'#30363d',10,.103);
  solid(0,0,.52,.52);
  for(const d of [51.02,58.72]){
    const bed=apron(W,d,8.67);
    bed.block(0,0,bed.floor(0,0)-.16,2.83,.491,1.444,[1.66,1.56,.81],'hedge');
  }
}

function furniture(W){
  shelter(W,54.87,corner);
  shelterVerge(W);
  const {block,solid,floor}=apron(W,55.01,-8.54);
  for(let j=-1;j<=1;j++){
    const d=j*.696,h=floor(d,0);
    block(d,0,h,.594,.91,.651,j?'#215298':'#222925');
    block(d,0,h+.88,.639,.109,.733,j?'#2c66a8':'#414650');
    block(d,.337,h+.681,.231,.126,.039,ivory);
    solid(d,0,.602,.672);
  }
  const board=apron(W,58.14,12.348),y=board.floor(0,0);
  for(const d of [-.771,.771])board.block(d,0,y-.31,.058,2.072,.074,'#4a3b27');
  board.block(0,0,y+.856,1.612,.965,.087,'#624b30');
  board.block(0,0,y+1.828,1.774,.085,.31,'#342c22');
  // West-facing cork board. The large coloured sheet reaches the
  // lower rail. Two shorter sheets leave cork showing below them.
  const paper=W.buf('metal',...corner(58.14,12.348));
  const normal=[-Math.sin(board.a),0,-Math.cos(board.a)];
  function print(u,h,w,H,c,t=-.052){
    const at=(x,v)=>board.at(u+x,t,y+h+v);
    paper.quad(at(w/2,0),at(-w/2,0),at(-w/2,H),at(w/2,H),
      normal,[[0,0],[1,0],[1,1],[0,1]],W.lin(c));
  }
  print(0,.897,1.514,.883,'#a18565',-.046);
  print(.476,.901,.517,.862,'#e1ca92');
  print(.476,.903,.517,.387,'#a9c79d',-.058);
  for(const [h,w,c] of [[1.635,.373,ink],[1.541,.308,red],[1.477,.375,red],[1.187,.317,'#536f50'],[1.066,.257,ink]])
    print(.476,h,w,.027,c,-.064);
  for(const u of [.021,-.375]){
    print(u,1.146,.384,.609,'#cfdae0');
    for(let j=0;j<7;j++)print(u,1.664-j*.069,j===6?.18:.295,j?.014:.026,'#84909e',-.058);
  }
  board.solid(0,0,1.624,.098);
}

// Pool-facing roof edges of towers 3, 5, 6 and 7, in compact ring order.
// The full elevations already carry their own trellises in breeze-fronts.
const poolEdges=[[-998.5,291.7,10],[-969.6,319.2,17],[-966.1,355.9,10],[-984.7,387.7,10]];
export function breezePergolas({tops,box}){
  for(const {p,st,floors,top} of tops){
    if(st!==2||floors!==31||p.length!==28)continue;
    for(const [x,z,i] of poolEdges){
      if(p[i][0]!==x||p[i][1]!==z)continue;
      const [X,Z]=p[i+1],l=Math.hypot(X-x,Z-z);
      const u=(X-x)/l,v=(Z-z)/l;
      const place=(a,d,y,w,h,b,c)=>box('plain',(x+X)/2+a*u+d*v,top+y,
        (z+Z)/2+a*v-d*u,w,h,b,c,Math.atan2(-v,u));
      for(const side of [-1,1]){
        for(const d of [.17,3.26])place(side*l/4,d,-.21,.42,5.26,.42,'#eee9db');
        place(0,1.7+1.57*side,5.05,11.52,.4,.45,'#c6a48d');
      }
      for(let j=-4;j<=4;j++)place(j*1.4,1.4,5.45,.26,.33,5.05,'#d5b396');
    }
  }
}
export function breezeStreet(W){
  breezePlate(W);
  if(W.mats?.compactRoof)breezePergolas(W);
  const kit=paveRows(W,corner,rows,pitch);
  for(const args of boxes){
    stopBay(W,kit,...args,corner);
    const [a,b,s]=args;
    kit.strip(a,b,Math.min(s*9.3,s*9.57),Math.max(s*9.3,s*9.57),.171,'pave',[.309,.25,.219]);
  }
  for(const [a,b,s] of landings){
    const e=s*(a>45&&a<46?5.89:3.76);
    kit.strip(a,b,Math.min(e,9.6*s),Math.max(e,9.6*s),.171,'pave',[.433,.408,.367]);
  }
  for(const [a,b,t,h] of [[2,131,13.12,.124],[4,132,-12.01,.119]]){
    const l=Math.min(9.57*Math.sign(t),t),r=Math.max(9.57*Math.sign(t),t);
    kit.strip(a,b,l,r,h,'pave',[.366,.296,.254]);
    kit.edge(a,l,b,l);kit.edge(b,r,a,r);
  }
  kit.covers([[7.31,2.29],[32.18,-2.35],[55.58,.68],[62.88,2.24],[81.26,-2.11],[98.66,1.63]],[15.62,36.32,71.4,99.81]);
  fireGates(W,kit);gardens(W,kit);booths(W);furniture(W);
  const items=[];
  // Pale trim and taller leaves at the foot of the oval. Leave the gold
  // English lettering visible from the middle of the road.
  const m=breezeMonuments[1],c=Math.cos(m.a),s=Math.sin(m.a);
  for(let i=-11;i<=11;i++){
    const u=i*.21;
    for(const v of [.89,1.36]){
      const x=m.x+u*c+v*s,z=m.z-u*s+v*c;
      items.push({x,z,k:2,c:v>1?[1.34,1.45,.42]:[.44,.93,.39],azimuth:i,
        s:v>1?.38:.58+.18*Math.abs(u),stretch:v>1?1:1.23});
    }
  }
  for(const s of [-1,1])for(let d=5.94;d<132;d+=1.017){
    if(s<0&&(d<21||d>54.11&&d<64.22)||s>0&&(d<18.66||d>43&&d<50||d>99&&d<114))continue;
    const t=s>0?13.911:-12.933,[x,z]=corner(d,t);
    items.push({x,z,k:2,c:s<0?[.72,1.13,.46]:[1.38,.65,.463],s:1.24+.26*Math.cos(3*d),azimuth:d});

    if(Math.floor(d)%9===0)items.push({x,z,k:s<0?0:1,s:.797+.157*Math.cos(d),stretch:1.09,azimuth:d});
  }
  for(const [l,r,s] of [[21.3,43.15,1],[62.15,74.91,1],[79.89,99.014,1],[112.2,130.3,1],[21.13,44.92,-1],[69.18,129.2,-1]]){
    for(let d=l;d<r;d+=3.91){
      const [x,z]=corner(d,s*10.117);
      items.push({x,z,k:2,c:[.63,1.2,.414],s:1.356,azimuth:d,stretch:1.206});
    }
  }
  for(const d of [50.7,58.2]){
    const [x,z]=corner(d,8.67);
    items.push({x,z,k:2,c:[.63,1.2,.414],s:1.28,azimuth:d,stretch:1.13});
  }
  // Photo 4 and the views either side of the 迎风阁 garden crossing.
  // The longer leaves stand well above the fans behind the parked cars.
  for(const [x,z,s,stretch] of [
    [-1101.74,346.59,.63,2.76],[-1101.64,351.44,.56,3.4],
    [-1100.88,357.36,.63,2.67],[-1097.92,353.54,1.07,1.22]
  ])items.push({x,z,k:1,s,stretch,azimuth:z});
  for(const [x,z,s,stretch] of [
    [-1102.17,346.04,.89,1.3],[-1101.4,348.78,.81,1.52],
    [-1098.04,349.29,.93,1.36],[-1097.14,356.13,.88,1.16]
  ])items.push({x,z,k:1,s,stretch,azimuth:z,fanBed:true});
  return items;
}
