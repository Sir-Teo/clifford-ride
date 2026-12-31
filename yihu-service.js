// 倚湖路, May 2017. Three wide doors either side of a stone middle
// section. Across the lane the brown wall has paired high and low vents.
import {serviceRoofs} from './yihu-service-plan.js';
import {patch} from './yihu-drive-garden.js';
import {globe} from './lakeside-verge.js';

const tile='#edece4',iron='#433f38',reveal='#282621',bronze='#645e51';
const stones=['#c6ae8e','#d0b697','#ead8b9','#d9c6a0','#bda98d','#d2b893'];
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function frontage(W,roof,south,compact,seven=false){
  const [[a,z0],,[b,z1]]=roof.p,datum=roof.lo+(seven?1.72:.72),h=roof.top-datum;
  let base=datum;
  const s=south?-1:1,z=south?z0:z1,mid=(a+b)/2,depth=z1-z0,len=b-a;
  W.tops.push(roof);
  for(const [i,q] of roof.p.entries())W.walls.push([...q,...roof.p[(i+1)%4]]);
  // Positive local depth faces the carriageway on both buildings.
  const box=(x,y,v,w,H,d,c=tile,m='schoolTile')=>W.box(m,x,base+y,z+s*v,w,H,d,c);
  const part=(x,y,v,w,H,d,c)=>box(x,y,v,w,H,d,c,'metal');
  box(mid,-.72,-depth/2-.12,len,h+.41,depth-.24,south?'#a18968':tile);
  box(mid,h-.32,-depth/2,len,.068,depth,'#8a8476','plain');
  for(const v of [-.104,-depth+.104])box(mid,h-.29,v,len,.29,.208);
  for(const X of [a+.1,b-.1])box(X,h-.29,-depth/2,.2,.29,depth-.4);
  if(!south){
    box(mid,h-.235,-6.18,25.25,.116,3.1,'#a7bda3','plain');
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const x=mid+side*(1.2+i*2.25);
      box(x,h-.128,-6.1,1.22,.048,.85,'#939d8d','metal');
      part(x,h-.08,-6.1,1.16,.038,.79,'#5a685e');
    }
  }

  const B=W.buf('metal',mid,z),N=[0,.514,s*.858];
  function blades(x,y,w,H,n){
    const dy=H/n;
    part(x,y,-.118,w,H,.052,reveal);
    // A folded front lip leaves the interior recess visible even at
    // glancing angles. Reverse winding on the return side of the street.
    for(let j=0;j<n;j++){
      const bottom=base+y+j*dy;
      const p=(u,d,v)=>[x+u*s*w*.5,bottom+d,z+s*v];
      B.quad(p(-1,0,.013),p(1,0,.013),p(1,dy*.74,-.039),p(-1,dy*.74,-.039),
        N,uv,W.lin(south?'#827965':j%3?'#8c8575':'#998e7b'));
    }
  }
  function door(x,w,i){
    const label=i%2?1:-1,colour=south?'#aaa18a':'#80796e';
    const apron=W.ground(x,z+s*.44)+.105-base;
    box(x,apron,.126,w+.23,Math.max(.065,.043-apron),.718,'#a39b89','plain');
    part(x,.018,-.19,w+.11,3.101,.137,iron);
    for(const sign of [-1,1]){
      const u=x+sign*w/4,span=w/2-.061;
      part(u,1.06,-.055,span,1.033,.078,colour);
      blades(u,.09,span,.94,compact?9:11);
      blades(u,2.104,span,.944,compact?9:11);
      for(const y of [.041,1.034,2.077,3.043])part(u,y,.017,span,.041,.045,bronze);
    }
    for(const t of [-.5,0,.5])part(x+w*t,.035,.013,.046,3.075,.053,iron);
    if(south){
      blades(x,3.17,w,.395,5);
      part(x,3.16,.015,.043,.42,.068,bronze);
    }
    part(x,1.439,.074,.448,.051,.078,iron);
    part(x+.053,1.352,.115,.043,.134,.065,reveal);
    part(x+.055,1.304,.132,.073,.091,.063,'#9e7d42');
    // The small lettering cannot be resolved. Keep the contrasting
    // bands and warning colour without attributing any room numbers.
    const u=x+label*w*.234,L=Math.min(.513,w*.394);
    part(u,1.514,.026,L,.43,.039,'#eba925');
    for(const j of [0,1,2])part(u,1.578+j*.132,.049,L*(j===1?.535:.79),j===1?.044:.023,.009,iron);
    if(!south){
      const X=x-w/2-.269;
      part(X,1.67,.026,.369,.18,.06,'#746f66');
      part(X,1.735,.061,.258,.041,.012,reveal);
    }
  }
  function vent(x,w,y,H){
    part(x,y-.044,-.168,w+.112,H+.101,.12,bronze);
    blades(x,y,w,H,Math.round(H*9));
    if(south)part(x,y,.013,.032,H,.041,bronze);
  }
  // Stagger the buff facing below each grille. One recessed backing
  // per panel closes the joints, leaving the dark vent backs exposed.
  const face=W.buf('plain',mid,z),tones=stones.map(W.lin);
  function courses(l,r,b,t,rows){
    const count=Math.ceil((r-l)/.5);
    for(let j=0;j<rows;j++){
      const n=count+(count>1&&j%2?1:0),h=(t-b)/rows;
      const at=(i,k)=>[l+(r-l)*i/n+.003,base+b+(j+k)*h+.003,z-.0875];
      for(let i=0;i<n;i++){
        const a=at(i,0),c=at(i+1,1);
        c[0]-=.006;c[1]-=.006;
        face.quad(a,[c[0],a[1],a[2]],c,[a[0],c[1],a[2]],[0,0,1],uv,
          tones[(i*5+j*2+Math.floor(l))%6]);
      }
    }
  }
  if(seven){
    // The seven-bay variant has a broad stone panel with two vents
    // between the left-hand pairs and a narrow leaf beside the bins.
    for(const [i,x] of [431.791,435.064,438.183,447.035,449.086,451.213,454.158].entries()){
      base=W.ground(x,z)+.25;
      door(x,i===4?1.12:1.93,i);
      if(i<2||i>4){
        box(x,3.143,.19,2.411,.155,.942);
        box(x,3.298,-.123,2.411,h-3.298-(base-datum),.234);
      }
      base=datum;
    }
    for(const [x,w] of [[430.398,.636],[433.414,1.153],[436.63,1.068],
      [450.015,.355],[452.691,.894],[455.386,.427]]){
      box(x,-1.45,-.131,w,h+1.445,.295);
      if(w>.75)box(x,-1.37,.029,.388,h+1.343,.047,'#d4ba98','plain');
    }
    box(443.535,3.551,.093,13.443,.162,.762);
    box(443.535,3.714,-.115,13.443,h-3.714,.256);
    // The long panel stops at the outer edges of the two grille
    // frames. Carry the offset stone joints between and above them.
    const l=439.17,r=446.05;
    courses(l,r,-.478,1.97,8);
    courses(l,r,3.119,3.548,2);
    let edge=l;
    for(const x of [440.178,444.961]){
      courses(edge,x-.538,1.97,3.119,4);
      vent(x,.964,2.014,1.048);
      edge=x+.538;
    }
    courses(edge,r,1.97,3.119,4);
    for(const [x,w] of [[444.195,10.05],[448.301,.473],[449.872,.485]])
      box(x,-1.41,-.201,w,4.947,.081,'#d9c4a2','plain');
    box(mid,h-.176,-.413,len,.174,.816);
  }else if(!south){
    // Six short visors and a single long one. Buff masonry continues
    // above the piers between them as small vertical inlays.
    for(const [i,x] of [319.16,322.085,325.02,328.97,331.88,333.64,336.02,339.02,342.05].entries()){
      const centre=i>=3&&i<=5;
      if(!centre||i===4){
        const span=centre?8.07:2.263;
        const u=centre?mid:x;
        box(u,3.155,.162,span,.141,.85);
        box(u,3.125,.482,span,.048,.152,'#aba394','plain');
      }
      door(x,centre?i===4?1.32:1.116:1.967,i);
    }
    for(const [x,w] of [[318,.8],[320.62,.79],[323.55,.846],[326.356,.576],[334.79,.319],
      [337.52,.881],[340.54,.896],[343.344,.512]])box(x,-.53,-.164,w,4.4,.325);
    for(const [l,r,x] of [[326.66,328.401,327.42],[329.59,331.157,330.39],
      [332.625,333.039],[334.26,334.723]]){
      box((l+r)/2,0,-.19,r-l,3.15,.139,'#958d7e','plain');
      if(x){
        courses(l,r,0,1.869,6);
        for(const [a,b] of [[l,x-.5],[x+.5,r]])courses(a,b,1.869,3.15,4);
        courses(x-.5,x+.5,3.086,3.15,1);
        vent(x,.89,1.913,1.116);
      }else courses(l,r,0,3.15,10);
    }
    for(const x of [320.59,323.56,326.32,334.82,337.59,340.56]){
      box(x,.01,-.082,.325,3.903,.176,stones[1],'plain');
      box(x,3.883,.027,.425,.22,.115);
    }
    box(mid,3.306,-.093,len,.79,.223);
  }else{
    box(mid,3.629,.094,len,.159,.794);
    box(mid,3.793,-.12,len,.584,.269,'#b59a76');
    for(const X of [316.332,319.726,323.145,326.833,330.558,334.623])
      box(X,-.368,-.145,.647,4.325,.346);
    for(const [i,x] of [317.497,321.977,325.08,328.266,332.436,333.674].entries())
      door(x,i===5?1.034:1.215,i);
    for(const x of [318.817,320.739,324.17,327.378,329.577,331.568]){
      const w=x===327.378?.372:.877;
      vent(x,w,.28,.912);
      vent(x,w,2.303,.914);
    }
    // Two notice sheets with a blue divider under the trees.
    part(325.976,1.29,-.092,.666,1.04,.032,'#e6dbc0');
    for(const y of [1.756,2.271])part(325.976,y,-.064,.663,.056,.038,'#264b74');
    for(let j=0;j<8;j++)part(325.976,1.395+.111*j,-.058,j%2?.463:.372,.018,.021,bronze);
  }
}

export function bins({box,ground,solid},seven=false){
  const row=seven?[446.331,446.966,447.606]:[336.012,336.644,337.273];
  for(const [i,x] of row.entries()){
    const z=(seven?914.953:916.52)+.057*i,H=ground(x,z)+.119,h=!seven&&i===2?.731:.898;
    const col=i===(seven?2:1)?'#2c3137':'#174f98';
    box('plain',x,H+.082,z,.46,h-.103,.522,col);
    box('plain',x,H+h-.15,z,.523,.136,.562,col);
    box('plain',x,H+h-.016,z,.541,.067,.597,col);
    box('plain',x,H+h+.047,z-.19,.355,.045,.086,iron);
    box('plain',x,H+h*.677,z+.274,.117,.08,.027,'#c4c1ac');
    box('metal',x,H+.143,z+.262,.131,.052,.111,iron);
    for(const s of [-1,1])box('metal',x+s*.228,H,z-.181,.077,.153,.166,iron);
    solid(x,z,.512,.566);
  }
}

export function yihuService(W,compact){
  const items=[];
  serviceRoofs(W.ground).forEach((roof,i)=>frontage(W,roof,i===1,compact));
  patch(W,330.625,915.041,26.95,4.278,[.395,.367,.332]);
  patch(W,325.465,924.605,19.17,3.93,[.337,.309,.257]);
  patch(W,338.36,925.94,6.62,6.6,[.327,.303,.236]);
  for(let j=0;j<17;j++)for(let i=0;i<18;i++){
    const x=335.283+i*.36+(j%2)*.095,z=922.844+j*.384;
    const p=(u,v)=>[x+u,W.ground(x+u,z+v)+.127,z+v];
    W.buf('plain',x,z).quad(p(-.128,0),p(0,.137),p(.128,0),p(0,-.137),[0,1,0],uv,[.106,.133,.052]);
  }
  // The western yellow collar lines up with the van bonnet. The
  // middle post stands just east of the van's path onto 倚湖路.
  for(const x of [336.55,339.96,341.49]){
    const y=W.ground(x,922.985)+.12;
    for(let i=0;i<6;i++)W.cyl('metal',x,y+i*.147,922.985,.066,.148,i%2?'#dba339':iron,8);
    W.solid(x,922.985,.139,.139);
  }
  for(const x of [338.39,340.73]){
    const y=W.ground(x,923.033)+.123;
    W.cyl('plain',x,y,923.033,.366,.021,'#daab3b',20);
    W.cyl('metal',x,y+.018,923.033,.284,.012,iron,20);
  }
  for(const [x,X,z,d] of [[317.78,320.19,915.97,.788],[322.98,335.24,914.487,.75],
    [336.095,338.057,914.512,.792],[339.983,343.56,914.614,.891],
    [315.99,317.92,923.37,1.165],[320.36,330.155,923.37,1.165],[332.15,335.036,923.37,1.165]]){
    const n=Math.ceil((X-x)/.621);
    patch(W,(x+X)/2,z,X-x,d,[.164,.117,.076],'plain',.137);
    for(let i=0;i<n;i++){
      const a=x+(X-x)*(i+.5)/n,b=z+.068*Math.sin(i*1.8),purple=z>920&&(a<321.43||a>327.83);
      items.push({x:a,z:b,k:2,lift:.15,s:.94+.13*Math.sin(a*6),c:purple?[.282,.082,.09]:[.503,.704,.327]});
    }
    for(const s of [-1,1])patch(W,(X+x)/2,z+s*d/2,X-x,.097,[.451,.408,.343],'plain',.152);
  }
  for(const [x,z] of [[342.425,914.485],[317.13,923.35],[321.665,923.39],[325.773,923.46],[329.344,923.364],[333.638,923.43]])
    items.push({x,z,k:0,crown:x>340?0:1,lift:.137,s:x>340?.568:.781});
  globe(W,318.53,915.84);
  globe(W,330.182,914.465);
  globe(W,343.536,914.482);
  bins(W);
  items.push({x:331.14,z:924.553,k:5,s:1.184,c:[.023,.022,.018]});
  return items;
}
