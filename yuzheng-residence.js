import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

// 祈福护老公寓. The seven and eleven repeated upper levels and the stepped
// east face are inferred from the exterior photograph in the Hong Kong
// care-home directory. The unseen apartment layouts are estimates.
// X increases east and Z south. Local coordinates in each face increase
// to the viewer's right (u), upwards (y) and towards the viewer (d).
const white=[.851,.85,.824],chalk=[.726,.742,.744],shade=[.332,.356,.359];
const clay=[.082,.08,.084],graphite=[.036,.04,.046],iron=[.067,.078,.093];
const stone=[.023,.025,.03],silver=[.429,.467,.484],gold=[.866,.491,.159];
const glass=[[.085,.135,.152],[.114,.163,.176],[.078,.111,.146],
  [.152,.192,.194],[.091,.117,.122],[.088,.124,.149]];
const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const colour=(c,s)=>c.map(x=>x*s);

function facade({buf},base,[x,z],[X,Z],seed){
  const length=Math.hypot(X-x,Z-z),tx=(X-x)/length,tz=(Z-z)/length;
  const P=(u,y,d)=>[x+tx*u-tz*d,base+y,z+tz*u+tx*d];
  const N=(u,v,d)=>[tx*u-tz*d,v,tz*u+tx*d];
  const batch=m=>buf(m,x,z),face=N(0,0,1);
  const panel=(l,r,y,Y,d,c,m='plain',tex,id,light)=>{
    batch(m).quad(P(l,y,d),P(r,y,d),P(r,Y,d),P(l,Y,d),face,
      tex||uv((r-l)*.34,(Y-y)*.34),c,id,light);
  };
  const slab=(l,r,y,d,D,c,n=1,m='plain')=>{
    batch(m).quad(P(l,y,d),P(r,y,d),P(r,y,D),P(l,y,D),[0,n,0],
      uv((r-l)/3,(D-d)/3),c);
  };
  const box=(l,r,y,Y,d,D,c,m='plain',back=false)=>{
    panel(l,r,y,Y,D,c,m);
    const b=batch(m);
    if(back)b.quad(P(r,y,d),P(l,y,d),P(l,Y,d),P(r,Y,d),N(0,0,-1),uv((r-l)/3,(Y-y)/3),c);
    for(const k of [-1,1]){
      const s=k<0?l:r;
      b.quad(P(s,y,d),P(s,y,D),P(s,Y,D),P(s,Y,d),N(k,0,0),uv((D-d)/3,(Y-y)/3),c);
    }
    slab(l,r,Y,d,D,c,1,m);
    slab(l,r,y,d,D,colour(c,.72),-1,m);
  };
  // Narrow cladding returns and glazing bars. Compose each curtain-wall
  // pane from one interior layer, so the light never splits across mullions.
  let seq=seed;
  const window=(l,r,y,Y,d,cols,c=glass[(seq*73+Math.floor(seq/5))%6],top=.42,frame=iron,hall=false)=>{
    const id=seq++&65535;
    if(hall){
      const lobby=y<4&&Y>3.9;
      const q=(lobby?.37:.62)+(id%7)*.035;
      panel(l,r,y,Y,d,colour(c,q),lobby?'yzFoyer':'foyer',uv(),undefined,[.83,.91,1,.95]);
    }else panel(l,r,y,Y,d,c,'dquPane',room,id,[.79,.91,.81,.76]);
    for(let j=0;j<=cols;j++){
      const u=l+(r-l)*j/cols,t=j&&j<cols?.029:.041;
      panel(u-t,u+t,y,Y,d+.029,frame,'metal');
    }
    for(const v of [y,Y-.065,...(top?[Y-top]:[])])
      panel(l-.041,r+.041,v,v+.065,d+.037,frame,'metal');
    return id;
  };
  const rail=(l,r,y,d,c=iron)=>{
    panel(l,r,y,y+1.08,d,c,'rail',uv((r-l)*.84,1));
    panel(l,r,y+1.057,y+1.115,d+.012,c,'metal');
    slab(l,r,y+1.115,d-.033,d+.033,silver,1,'metal');
    for(const u of [l+.036,(l+r)/2,r-.036])panel(u-.027,u+.027,y,y+1.076,d+.017,c,'metal');
  };
  const bar=(u,v,U,V,d,w,c,m='metal')=>{
    const s=w*.5/Math.hypot(U-u,V-v),h=(V-v)*s,k=(u-U)*s;
    batch(m).quad(P(u+h,v+k,d),P(U+h,V+k,d),P(U-h,V-k,d),P(u-h,v-k,d),face,uv(),c);
  };
  return {length,P,N,batch,panel,slab,box,window,rail,bar};
}

// Single-line brass lettering and a square tree emblem. The source
// photograph shows one sign at the floor above the door and one below.
// Each stroke connects grid points in a 10 by 10 em square.
const characters=[
  // 祈 福 护 老 公 寓
  '1021 0333 3307 252a 2537 9052 5257 574a 54a4 848a',
  '1021 0333 3307 252a 2537 40a0 5292 9294 9454 5452 46a6 a6aa aa4a 4a46 48a8 767a',
  '0343 202a 2a1a 0745 6071 53a3 a3a6 a656 5357 573a',
  '1282 4044 04a4 9136 3607 3966 3639 393a 3a9a 9aa8',
  '4005 60a5 5439 3919 1998 76aa',
  '4051 0103 01a1 a1a3 2383 8386 8626 2623 2484 5359 1797 979a 9a8a 171a 2988 7889'
];
const alphabet={
  C:'8060 6020 2002 0208 082a 2a8a',L:'000a 0a8a',I:'1080 404a 1a8a',
  F:'0a00 0080 0575',O:'2060 6082 8288 886a 6a2a 2a08 0802 0220',
  R:'0a00 0060 6081 8184 8465 6505 458a',D:'0a00 0050 5082 8288 885a 5a0a',
  A:'0a40 408a 2666',E:'0a00 0080 0575 0a8a',H:'000a 808a 0585',M:'0a00 0046 4680 808a'
};
function sign({bar},x,y,d,s,paint=gold){
  const stroke=(u,v,U,V,w)=>bar(x+u*s,y+v*s,x+U*s,y+V*s,d,w*s,paint,'yzBrass');
  const glyph=(path,X,Y,h,w)=>{
    for(const line of path.split(' ')){
      const [a,b,c,e]=[...line].map(t=>parseInt(t,11));
      stroke(X+a*h*.1,Y-b*h*.1,X+c*h*.1,Y-e*h*.1,w);
    }
  };
  characters.forEach((row,i)=>glyph(row,1.73+i*1.08,1.40,.77,.071));
  [...'CLIFFORD CARE HOME'].forEach((ch,i)=>{
    if(ch!==' ')glyph(alphabet[ch],1.75+i*.36,.428,.302,.042);
  });
  const frame=[[0,.04],[1.35,.04],[1.35,1.4],[0,1.4]];
  frame.forEach((a,i)=>stroke(...a,...frame[(i+1)%4],.058));
  stroke(.671,.17,.671,1.23,.077);
  for(let j=0;j<4;j++){
    const Y=.344+j*.16,W=.48-j*.074;
    for(const k of [-1,1])stroke(.671,Y,.671+k*W,Y+.345,.091);
  }
}

function upperEnd(f,plinth,height,n,step,kind){
  const {length:w,panel,window,box}=f;
  panel(0,w,plinth,height,0,[.806,.824,.833],'white');
  const north=kind==='north',east=kind==='east';
  const slots=north?[w*.37,w*.61]:[east?w*.42:w*.66];
  const span=north?w*.071:east?1.76:1.27;
  for(const u of slots){
    panel(u-span,u+span,plinth,height,.021,north?clay:shade);
    for(let i=0;i<n;i++){
      const y=plinth+i*step;
      const id=window(u-span+.072,u+span-.072,y+.68,y+step-.62,.057,3,[.42,.44,.622],.47,iron,true);
      // Intermittent outward-tilting casements in the two stair slots.
      if(id%7===1||id%9===0){
        const l=u-span+.106+(id%3)*((span-.066)*2/3),r=l+span*.608;
        const H=y+step-1.105,h=H-1.03;
        const {P,N}=f;
        f.batch('metal').quad(P(l,h,.346),P(r,h,.346),P(r,H,.127),P(l,H,.127),
          N(0,.208,.978),uv(),[.253,.369,.441]);
        panel(l,r,h-.049,h,.346,graphite,'metal');
      }
      if(!north)box(u-span-.085,u+span+.085,y+.481,y+.618,.022,.327,chalk);
    }
  }
  if(east){
    for(let i=0;i<n;i++){
      const y=plinth+i*step;
      panel(slots[0]+span+.86,w-.87,y+step-.78,y+step-.46,.017,shade);
      box(slots[0]+span+.82,w-.83,y+step-.46,y+step-.395,.017,.175,white);
    }
  }else{
    const breaks=[0,...slots.flatMap(s=>[s-span,s+span]),w];
    for(let i=2;i<n;i+=2){
      const h=plinth+i*step;
      for(let j=0;j<breaks.length;j+=2)
        for(const y of [h-.085,h+.149])
          panel(breaks[j],breaks[j+1],y,y+.023,.017,[.42,.417,.401]);
    }
  }
}

function clothes({panel},id,l,y,d){
  const fabric=[[.62,.743,.791],[.72,.413,.323],[.869,.844,.737],[.112,.17,.275]];
  panel(l-.07,l+1.92,y-.065,y-.024,d,iron,'metal');
  for(let j=0;j<3;j++){
    const u=l+.63*j,k=(id+j*3)%4;
    const a=k*.25+.005;
    panel(u,u+.584,y-.64-.12*((j+id)%3),y,d+.016,fabric[(j+id)%4],
      'cloth',[[a,0],[a+.24,0],[a+.24,1],[a,1]]);
  }
}

function balconies(f,l,r,y,n,step,count,depth,service=false){
  const {panel,box,window,rail}=f,w=(r-l)/count;
  for(let i=0;i<n;i++){
    const h=y+i*step,b=h+step;
    for(let j=0;j<count;j++){
      const u=l+j*w,U=u+w;
      const d=service&&i%2===0?depth*.63:depth;
      panel(u,U,h,b,.013,service?clay:chalk,'plain',undefined,undefined,[.62,.69,.52,.46]);
      const id=window(u+.376,U-.376,h+.147,b-.302,.055,3,undefined,.62);
      box(u+.011,U-.011,h-.019,h+.198,.028,d,service?chalk:white);
      rail(u+.054,U-.054,h+.198,d-.081,service?iron:graphite);
      if((service&&id%4===0)||id%17===0){
        clothes(f,id,u+.742,h+1.366,d-.02);
      }else if(id%13===5){
        panel(u+.46,u+1.74,h+.41,h+1.193,d-.16,[.206,.249,.239]);
      }
    }
  }
  for(let j=0;j<=count;j++){
    const u=l+j*w;
    const edge=j===0||j===count;
    const d=edge?.165:.135;
    box(u-d,u+d,y+.018,y+n*step+.014,.022,depth+.031,edge?white:chalk);
  }
}

function curtain(f,l,r,y,Y,n){
  const {panel,window}=f,w=(r-l)/n;
  for(let i=0;i<n;i++){
    const a=l+i*w;
    window(a+.044,a+w-.044,y+.035,Y-.041,.32,2,[.588,.667,.91],(Y-y)*.48,iron,true);
  }
  for(const h of [y+.038,Y-.072])panel(l,r,h,h+.066,.38,silver,'metal');
}

function rib(f,u,y,Y,d,w=.52){
  f.box(u-w*.5,u+w*.5,y-.042,Y+.042,.046,d,graphite,'metal');
  for(let j=-1;j<=1;j++){
    const a=u+j*w*.284;
    f.panel(a-.033,a+.033,y+.081,Y-.081,d+.024,[.188,.193,.191],'metal');
  }
}

// Northern and southern faces of the lower bar. The dark vertical strips
// frame six pairs of large windows. Some sashes are propped open.
function gardenWall(f,plinth,height,step){
  const {length:w,panel,window,box}=f;
  const count=6,p=(w-.94)/count;
  panel(0,w,plinth,height,0,chalk);
  for(let i=0;i<count;i++){
    const l=.47+i*p,r=l+p;
    for(let k=0;k<7;k++){
      const y=plinth+k*step;
      for(const j of [0,1]){
        const a=l+.408+j*(p-.07)/2,b=a+p/2-.781;
        const id=window(a,b,y+.51,y+step-.34,.084,3,undefined,.682);
        panel(a,b,y+.382,y+.506,.125,shade);
        box(a-.021,b+.021,y+.401,y+.49,.056,.356,white);
        const u=id%2===0?a+.128:b-.779;
        if(id%5===1||id%8===3){
          const Y=y+step-1.052,h=Y-1.147;
          const {P,N}=f;
          f.batch('metal').quad(P(u,h,.472),P(u+.685,h,.472),P(u+.685,Y,.178),P(u,Y,.178),
            N(0,.249,.968),uv(),[.13,.221,.237]);
          panel(u,u+.685,h-.035,h,.481,graphite,'metal');
        }
      }
      box(l+.054,r-.054,y+.162,y+.346,.012,.26,white);
    }
    curtain(f,l+.139,r-.139,plinth+7*step,height,3);
    if(i)rib(f,l,plinth,height+.065,.627,.62);
    for(const j of [0,1]){
      const a=j===0?l+.29:r-.29;
      box(a-.104,a+.104,plinth-.02,height,.013,.535,white);
    }
  }
}

// Upright supports and slim diagonal stays over the covered drop-off.
export const careLamps=[11.34,17.3,23.33,29.32,34.89,41.82,42.857,44.62];

function entrance(f){
  const {length:w,panel,window,box,P,N,batch}=f;
  const left=10.68,right=w-11.5;
  for(let i=0;i<7;i++){
    const a=left+(right-left)*i/7,b=left+(right-left)*(i+1)/7;
    window(a+.092,b-.092,.19,3.94,.144,3,[.286,.302,.371],.732,iron,true);
    window(a+.092,b-.092,4.61,8.43,.092,4,[.403,.446,.585],1.54,iron,true);
    box(a-.061,a+.064,.146,8.591,.054,.258,iron,'metal');
    if(i===1||i===2||i===3){
      const u=(a+b)*.5;
      // Paired glass doors below the transom. The slim meeting stiles
      // and vertical handles stay out in front of the recessed glass.
      panel(a,b,.18,.272,.332,silver,'metal');
      for(const v of [a+.175,u,b-.175]){
        box(v-.029,v+.029,.241,2.696,.176,.237,graphite,'metal');
      }
      box(a+.152,b-.152,2.67,2.761,.169,.281,iron,'metal');
      for(const v of [a+.176,u+.018]){
        panel(v,v+(b-a)*.5-.191,1.274,1.305,.246,[.34,.337,.32],'metal');
      }
      for(const j of [-1,1])box(u+.128*j-.028,u+.128*j+.028,.91,1.913,.166,.257,silver,'metal');
    }
  }
  // The pale row below the transoms reads as a recessed service ledge.
  const tray=left+7.64;
  box(tray-.18,right-.022,4.493,4.64,.09,.854,shade,'metal');
  for(let i=0;i<12;i++){
    const s=tray+.62+i*1.316;
    box(s-.543,s+.543,4.618,5.432,.164,.61,silver,'metal');
    for(let j=0;j<7;j++)
      panel(s-.49,s+.153,4.71+j*.094,4.748+j*.094,.63,iron,'metal');
    panel(s+.259,s+.472,5.248,5.352,.631,chalk,'white');
  }
  panel(tray,right-.113,4.666,5.495,.831,iron,'rail',uv((right-tray)*.76,1));
  box(tray-.076,right-.057,5.458,5.511,.779,.895,iron,'metal');
  // Two angled notice stands like those visible under the canopy.
  for(const a of [left+1.297,left+8.256]){
    box(a-.508,a+.508,.136,.202,.68,1.361,graphite,'metal');
    for(const x of [a-.367,a+.367])box(x-.026,x+.026,.177,1.284,.796,.86,iron,'metal');
    const sheet=(l,r,h,H,d,c)=>{
      const point=(u,y)=>P(u,y,1.49-.467*y+d);
      batch('white').quad(point(l,h),point(r,h),point(r,H),point(l,H),
        N(0,.423,.906),uv(),c);
    };
    sheet(a-.508,a+.508,.583,1.358,0,graphite);
    for(const x of [a-.442,a+.032]){
      sheet(x,x+.412,.647,1.289,.012,[.753,.714,.617]);
      sheet(x+.031,x+.386,1.155,1.248,.022,shade);
      for(let j=0;j<4;j++)sheet(x+.051,x+.347,.774+j*.081,.792+j*.081,.022,shade);
    }
  }
  // A low granite step, the bronze lettered entrance and wall lights.
  box(left-.6,right+.21,.023,.151,.014,1.67,[.358,.321,.308]);
  sign(f,right+1.26,1.57,.102,.641,gold.map(k=>k*.28));
  sign(f,right+.75,6.09,.101,1.034);
  for(const l of careLamps){
    box(l-.238,l+.238,.01,4.061,.018,.393,graphite);
    box(l-.153,l+.153,2.14,3.77,.372,.537,[.863,.818,.722],'yzSconce');
    for(const h of [2.069,3.77])box(l-.173,l+.173,h,h+.065,.369,.559,iron,'metal');
  }
  box(w-3.412,w-.541,.043,.188,.061,1.574,shade);
  for(const d of [.392,1.482]){
    for(let i=0;i<=4;i++){
      const u=w-3.232+i*.642;
      box(u-.019,u+.019,.179,1.232,d-.019,d+.019,iron,'metal');
    }
    panel(w-3.29,w-.621,1.213,1.26,d+.028,silver,'metal');
    panel(w-3.29,w-.621,.947,.981,d+.024,iron,'metal');
  }
  box(left-.58,w-.197,3.921,4.36,.079,1.914,stone);
  box(left-.73,w-.049,4.284,4.43,1.833,2.072,iron,'metal');
  for(let i=0;i<6;i++){
    const l=left+.645+4.34*i;
    for(const a of [l-.045,l+.045])
      batch('metal').quad(P(a,4.382,1.923),P(a,6.915,.215),P(a,7.029,.215),
        P(a,4.496,1.923),N(a>l?1:-1,0,0),uv(),silver);
    batch('metal').quad(P(l-.045,4.495,1.923),P(l+.045,4.495,1.923),
      P(l+.045,7.028,.215),P(l-.045,7.028,.215),N(0,.559,.829),uv(),silver);
  }
}

function podium(f,tower,edge,p){
  const {length:w,panel,box,window}=f;
  const dark=tower?stone:[.128,.129,.127];
  panel(0,w,-3.1,p,0,dark);
  panel(0,w,-1,.198,.008,graphite);
  // Fine joints in the stone cladding.
  for(let y=1.14;y<p-.3;y+=1.132)panel(0,w,y,y+.021,.012,[.013,.014,.018]);
  if(tower&&edge===2){
    panel(0,10.11,.198,p,.017,white);
    box(6.295,9.547,.013,3.12,.021,.142,clay);
    entrance(f);
  }else{
    const count=tower?edge===0?10:5:edge%2?6:3;
    const q=(w-1.2)/count;
    for(let i=0;i<count;i++){
      const a=.6+q*i,b=a+q,c=tower?.315:.426;
      window(a+c,b-c,.524,3.788,.096,3,[.245,.268,.342],.709,iron,true);
      if(tower)window(a+c,b-c,4.659,i%3?7.702:8.423,.083,3,[.467,.518,.622],1.523,iron,true);
      box(a-.134,a+.134,.16,p-.22,.042,.19,tower?graphite:chalk);
    }
    if(tower)box(.06,w-.061,4.017,4.281,.01,.291,graphite);
  }
  box(-.011,w+.011,p-.29,p,.017,.265,tower?graphite:white);
  if(tower&&edge>1){
    const start=edge===2?11.1:.13;
    const n=Math.ceil((w-start)/1.356);
    for(let i=0;i<=n;i++){
      const u=start+(w-start-.186)*i/n;
      panel(u-.026,u+.026,p,p+1.144,-.086,iron,'metal');
      if(i<n){
        const end=u+(w-start-.186)/n;
        panel(u+.027,end-.027,p+.116,p+1.104,-.096,[.25,.45,.51],'yzBarrier');
      }
    }
    for(const y of [p+.085,p+1.109])
      panel(start,w-.186,y,y+.047,-.063,silver,'metal');
  }
}

// The eastern corner is articulated as an inset lift bank, four open bays,
// and a short staggered run turning toward the white southern stair tower.
function easternWall(f,p,H,step){
  const {length:w,panel,box,window}=f;
  panel(0,w,p,H,0,chalk);
  const crown=p+11*step;
  balconies(f,1.112,5.247,p,11,step,1,1.183,true);
  panel(5.41,6.38,p,H,.107,clay);
  balconies(f,6.591,23.299,p,11,step,4,1.396);
  for(const u of [6.594,14.943,23.295])rib(f,u,p,H,1.578,.665);
  box(23.961,28.046,p+.009,crown,.012,1.29,iron);
  for(let i=0;i<11;i++){
    const y=p+i*step;
    window(24.1,27.938,y+.096,y+step-.208,1.327,3,[.489,.502,.727],1.122,graphite,true);
    panel(24.052,27.991,y+.408,y+.466,1.378,graphite,'metal');
    if(i%2===1)box(28.285,w-2.253,y-.128,y+.124,.044,1.132,white);
  }
  box(23.709,23.954,p+.021,H,.03,1.46,white);
  box(28.063,28.304,p+.021,H,.024,1.365,white);
  box(w-2.212,w-.023,p+.021,H,.019,1.244,white);
  for(const [l,r,n] of [[.061,5.357,2],[6.991,14.514,3],[15.355,22.908,3],[24.011,28.053,2]])
    curtain(f,l,r,crown+.044,H,n);
}

// Boxed mechanical rooms, pairs of condenser hoods, and shallow rooftop
// collectors inferred from the broad rectangular bands in the overhead.
function coping(f,H){
  const {length,box}=f;
  box(.195,length-.195,H-.3,H+.051,-.185,.039,white,'plain',true);
  box(.228,length-.228,H+.032,H+.113,-.209,.049,shade,'metal',true);
}

function plant(f,w,d,h,tower){
  const {box,panel,slab}=f;
  const l=tower?w*.29:w*.24,r=tower?w*.684:w*.478;
  const front=tower?-d*.415:-d*.354,back=front-(tower?6.42:4.45);
  box(l,r,h,h+2.05,back,front,chalk,'plain',true);
  box(l-.183,r+.183,h+2.035,h+2.246,back-.174,front+.185,shade,'plain',true);
  for(let i=0;i<9;i++)panel(l+.59,l+3.1,h+.307+i*.132,h+.381+i*.132,front+.035,iron);
  for(let i=0;i<(tower?4:8);i++){
    const a=tower?w-4.27:2.04+i*3.47,b=tower?-3.29-i*4.575:-3.122;
    box(a,a+2.235,h,h+.73,b-1.113,b,chalk,'metal',true);
    for(const u of [a+.173,a+1.224])
      slab(u,u+.912,h+.746,b-1.015,b-.093,graphite,1,'metal');
  }
  const n=tower?4:6,width=(w-3.97)/n,y=h+.43;
  for(let i=0;i<n;i++){
    const a=1.976+i*width,b=a+width-.317,z=-d+1.52,t=tower?6.1:4.26;
    box(a,b,h,y,z,z+t,silver,'metal',true);
    for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      const u=a+.062+(b-a-.114)*k/3,v=z+.058+j*(t-.117)/5;
      slab(u,u+(b-a-.172)/3,y+.018,v,v+(t-.214)/5,[.092,.144,.192],1,'metal');
    }
  }
}

export function makeYuzhengResidence(env,{A,B,base}){
  const {tops,walls,mats,night}=env;
  if(mats&&!mats.yzBarrier){
    const finish=(key,colour,level,source)=>{
      const m=mats[key]=source?.clone()??new MeshStandardMaterial({vertexColors:true,side:DoubleSide});
      m.emissive.set(colour);m.emissiveIntensity=0;
      if(m.map)m.emissiveMap=m.map;
      night?.push([m,level]);
    };
    // The cream sconces flank the darker lower inscription. Use the
    // existing foyer texture to keep reflections in the entrance at dusk.
    finish('yzSconce','#ffe9c7',1.39);
    finish('yzFoyer','#ffd3a0',.36,mats.foyer);
    finish('yzBrass','#f6ac59',.46);
    mats.yzBarrier=new MeshStandardMaterial({vertexColors:true,roughness:.14,metalness:.17,
      transparent:true,opacity:.38,side:DoubleSide,depthWrite:false});
  }
  for(const p of [A,B]){
    const tower=p===B,podiumH=tower?8.9:4.43,step=tower?3.19:3.3;
    const height=podiumH+(tower?11:7)*step+(tower?3.09:1.39);
    const [[west,north],[,south],[east]]=p,w=east-west,d=south-north;
    const side=(a,b,i)=>facade(env,base,a,b,(tower?4784:16930)+i*873);
    const ring=p.map((a,i)=>side(a,p[(i+1)%4],i));
    tops.push({p,lo:base,top:base+height,st:7,floors:tower?13:8,name:'祈福护老公寓',yuzhengResidence:tower?'B':'A'});
    for(let i=0;i<4;i++){
      walls.push([...p[i],...p[(i+1)%4]]);
      podium(ring[i],tower,i,podiumH);
    }
    const face=ring[3];
    if(tower){
      const n=north+2.83,r=east-4.526,z=south-10.188;
      face.slab(0,w,podiumH-.065,-d,0,[.206,.229,.214]);
      const main=side([r,z],[r,n],4);
      const end=side([east,z],[r,z],5);
      const westWall=side([west,n],[west,south],6);
      upperEnd(side([r,n],[west,n],7),podiumH,height,11,step,'north');
      upperEnd(side([east,south],[east,z],8),podiumH,height,11,step,'east-stair');
      upperEnd(ring[1],podiumH,height,11,step,'south');
      easternWall(main,podiumH,height,step);
      end.panel(0,end.length,podiumH,height,0,graphite);
      balconies(end,.166,end.length-.166,podiumH,11,step,1,.841,true);
      curtain(end,.071,end.length-.072,podiumH+11*step,height,2);
      westWall.panel(0,westWall.length,podiumH,height,0,chalk);
      balconies(westWall,.431,westWall.length-.431,podiumH,11,step,10,1.17);
      curtain(westWall,.41,westWall.length-.41,podiumH+11*step,height,12);
      for(let j=1;j<5;j++)
        rib(westWall,.431+j*(westWall.length-.862)/5,podiumH,height,1.347);
      face.slab(east-r,w,height-.243,-d,north-n,[.224,.239,.251]);
      face.slab(0,east-r,height-.243,-d,north-z,[.224,.239,.251]);
      const northFace=side([r,n],[west,n],9);
      for(const f of [northFace,main,end,westWall,ring[1],side([east,south],[east,z],8)])
        coping(f,height);
      plant(northFace,r-west,south-n,height-.237,true);
    }else{
      for(const i of [1,3])gardenWall(ring[i],podiumH,height,step);
      for(const i of [0,2])upperEnd(ring[i],podiumH,height,7,step,'east');
      face.slab(0,w,height-.231,-d,0,[.248,.249,.233]);
      for(const f of ring)coping(f,height);
      plant(face,w,d,height-.224,false);
    }
  }
}
