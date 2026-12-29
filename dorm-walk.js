// Between the folded dormitory windows and Lower Elementary. See
// docs/dorm-walk.md for Photo 2, alignment limits and the inferred bend.
import {RepeatWrapping,Vector3} from './lib/three.module.min.js';
import {vergeSprays} from './xueyuan-planting.js';

const gate=261.12,axis=-14.56,half=.96,join=axis-half,arcade=274.17;
const up=[0,1,0],tau=2*Math.PI,cream='#ecece4',iron='#252d2c';
const clamp=t=>Math.max(0,Math.min(1,t));
const centre=z=>{
  const t=clamp((join-z)/11.2);
  return 268.56+(arcade-268.56)*t*t*(3-2*t);
};
const radius=z=>half+(1.95-half)*clamp((-48-z)/5);
// The near corner of the turn flares out into the main walk.
const flare=z=>.72*clamp(1+(z-join)/.96)**3;
const level=(x,z,g)=>.057+clamp((-48-z)/5)*(33.589-g(x,z)-.057);

export function dormWalkLift(x,z,g){
  if(z< -53||z>axis+half||x<gate||x>305.28)return 0;
  if(z>=join)return .057;
  const d=x-centre(z);
  return Math.abs(d)<=radius(z)+.0001+(d>0?flare(z):0)?level(x,z,g):0;
}
export function dormWalkPlant(x,z){
  if(z< -53||z> -11.75||x<259||x>306)return false;
  return z> -17.6||Math.abs(x-centre(z))<radius(z)+.84;
}

// Mipmapped individual flags. Offset the bevel from the grout line and
// allow a slight variation in stone colour. The borders use the same grid.
function stone(W){
  if(!W.mats?.white||!W.cv||!W.tx)return 'pave';
  if(W.mats.dormFlags)return 'dormFlags';
  const [c,g]=W.cv(512,512),r=W.rng(766);
  g.fillStyle='#898b89';g.fillRect(0,0,512,512);
  for(let x=0;x<512;x+=32)for(let z=0;z<512;z+=32){
    g.fillStyle='#cacac6';g.fillRect(x+1,z+1,30,30);
    g.fillStyle='#ffffff';g.fillRect(x+1,z+1,29,29);
    const h=Math.round(227+24*r());
    g.fillStyle='rgb('+[h,h,h-2]+')';g.fillRect(x+2,z+2,28,28);
    for(let j=0;j<27;j++){
      g.fillStyle=r()<.5?'#fcfaf442':'#544e4514';
      g.fillRect(x+2+r()*27,z+2+r()*27,1.48,.91);
    }
  }
  const m=W.mats.dormFlags=W.mats.white.clone();
  m.map=W.tx(c);m.map.wrapS=m.map.wrapT=RepeatWrapping;
  m.map.anisotropy=4;m.roughness=.88;
  return 'dormFlags';
}

function paving(W){
  const B=W.buf(stone(W),274,-23),edge=W.buf('white',274,-23);
  const margin=W.buf('vergeSprays',274,-23);
  const pink=W.lin('#cb9fa9'),white=W.lin('#c5cdd1'),rim=W.lin('#978982');
  // Fourteen tiles across. Keep the double pink line unbroken where
  // the branch joins, and ease the near edge out around the corner.
  const inner=5/7;
  const path=(length,main)=>{
    const point=(d,u,down=0)=>{
      const x=main?gate+d:centre(join-d)+u*radius(join-d)+Math.max(0,u)*flare(join-d);
      const z=main?axis+u*half:join-d;
      return [x,W.ground(x,z)+level(x,z,W.ground)-down,z];
    };
    for(let j=0;j*.48<length;j++){
      const a=j*.48,b=Math.min(a+.48,length),cross=j%6===5;
      const atTurn=main?j===13||j===17||j===18:j<2;
      const section=(A,D,cross)=>{
        for(const [u,v] of [[-1,-inner],[-inner,inner],[inner,1]]){
          const col=cross||u!==-inner?pink:white;
          const uv=(t,s)=>[t/(2*half),(s+1)*7/16];
          B.quad(point(A,u),point(A,v),point(D,v),point(D,u),up,
            [uv(A,u),uv(A,v),uv(D,v),uv(D,u)],col);
        }
        for(const s of [-1,1]){
          if(main&&s===-1&&A>=6.48-1e-6&&D<=9.12+1e-6)continue;
          edge.quad(point(A,s),point(D,s),point(D,s,.148),point(A,s,.148),
            main?[0,0,s]:[s,0,0],[[0,0],[1,0],[1,1],[0,1]],rim);
          // Faded patches along the straight, sampling the opaque leaf
          // cell. Sink the irregular outer lip into the existing lawn.
          if(main&&A>=9.12-1e-6&&D<=24){
            const worn=t=>point(t,s*(1+(.197+.065*Math.sin(t*4.4+s))*clamp(Math.min(t-9.12,24-t))),.068);
            margin.quad(point(A,s,.028),point(D,s,.028),worn(D),worn(A),up,
              [[.54,.06],[.95,.06],[.95,.43],[.54,.43]],[.387,.388,.173],undefined,[.95,.79,.41,.38]);
          }
        }
      };
      if((cross||atTurn)&&b-a>.241){
        section(a,a+.24,cross);
        section(a+.24,b,false);
      }else section(a,b,false);
    }
  };
  path(305.28-gate,true);path(join+53,false);
}

export function dormWalk(W){
  paving(W);
  wicket(W);
  // The cross-path passes between this palm bank and the hedge at the
  // gate. The three slender saplings stand just off the paving.
  vergeSprays(W,277.56,-18.07,-16.17,2.22,.68,1);
  for(const [x,z,h] of [[278.78,-16.74,1.067],[278.51,-17.06,2.573],[278.14,-17.43,1.794],
    [277.4,-16.78,2.56],[277.96,-16.59,1.217],[278.96,-18.15,2.68],
    [276.31,-17.29,2.28],[275.72,-16.78,1.56],[274.91,-17.04,2.59],[274.17,-17.58,1.22],
    [275.06,-18.31,1.882],[276.7,-16.51,.89]])palm(W,x,z,h);
  for(const [i,x] of [266.54,270.33,275.62].entries())sapling(W,x,-12.58+.076*i,710+i);
  const x=261.88;
  W.box('hedge',x,W.ground(x,-17.37)-.251,-17.37,1.103,2.078,1.608,'#688549');
  W.solid(x,-17.37,1.103,1.608);
  vergeSprays(W,x,-18.174,-16.566,1.103,1.826,1);
}

// A shallow recess behind the existing roadside fence. Its two dark
// leaves stay shut in both renderers. Tie the short return into the dorm.
function wicket(W){
  const {box,ground,cyl,solid}=W;
  const x=gate,y=ground(x,axis),post=1.746;
  for(const side of [-1,1]){
    const z=axis+post*side;
    box('plain',x,y-.31,z,.372,2.448,.374,cream);
    box('plain',x,y+2.122,z,.486,.125,.489,'#bdbdb3');
    box('white',x,y+2.246,z,.587,.069,.585,cream);
    const u=axis+.777*side;
    for(const h of [.141,.289,1.748,1.955])
      box('metal',x,y+h,u,.053,.044,1.526,iron);
    for(let i=0;i<=13;i++){
      const edge=i===0||i===13;
      box('metal',x,y+.137,axis+(.039+.114*i)*side,edge?.061:.024,edge?1.86:1.89,edge?.052:.023,iron);
    }
    // Two tall pulls at the centre and a row of small crossed bars.
    for(const h of [.81,1.22])box('metal',x+.054,y+h,axis+.153*side,.087,.019,.021,iron);
    box('metal',x+.094,y+.81,axis+.153*side,.022,.429,.021,'#717672');
    box('metal',x+.036,y+.85,axis+.587*side,.041,.281,.152,iron);
    for(let i=2;i<13;i+=3)for(const a of [-1,1]){
      const Z=axis+side*(.096+.114*i);
      box('metal',x,y+1.768,Z,.017,.209,.014,iron,0,a*.537);
    }
  }
  solid(x,axis,.376,post*2+.38);
  const end=axis-post;
  box('plain',x,y-.19,-12.035,.295,.674,1.537,cream);
  for(let i=0;i<11;i++)box('metal',x,y+.439,-11.321-i*.139,.023,1.561,.023,iron);
  for(const h of [.428,1.815])box('metal',x,y+h,-12.035,.052,.043,1.527,iron);
  solid(x,-12.035,.328,1.516);
  // The hedge behind the side grille stands above the wall. On the
  // garden face a pipe runs along the plinth and elbows into the soil.
  box('plain',x,y+.467,-12.035,.386,.067,1.55,'#d0d0c6');
  box('hedge',x-.57,y-.61,-12.123,.756,2.709,1.038,'#617e49');
  solid(x-.57,-12.123,.756,1.038);
  box('metal',x+.251,y+.244,-11.744,.082,.081,.891,'#914c42');
  cyl('metal',x+.251,y-.021,-12.157,.041,.338,'#914c42',7);
  for(const z of [-11.49,-12.11])box('metal',x+.251,y+.228,z,.108,.111,.043,iron);
  box('metal',x,y+2.309,axis+post,.146,.126,.188,iron);
  box('white',x+.075,y+2.329,axis+post,.018,.083,.142,cream);
  // Short masonry base with stepped coping and a raking grille.
  const slope=(x-253.25)/3;
  for(let i=0;i<3;i++){
    const a=253.25+i*slope,b=a+slope,g=ground(a,end),h=ground(b,end),u=(a+b)/2;
    const angle=Math.atan2(h-g,slope),length=Math.hypot(slope,h-g)+.015;
    box('plain',u,(g+h)/2-.218,end,length,.649,.27,cream,0,0,angle);
    box('plain',u,(g+h)/2+.422,end,length,.086,.346,'#bdbdb3',0,0,angle);
    for(const H of [.561,1.833])box('metal',u,(g+h)/2+H,end,length,.04,.054,iron,0,0,angle);
    for(let j=0;j<18;j++){
      const X=a+slope*j/18;
      box('metal',X,ground(X,end)+.403,end,.023,1.58,.023,iron);
    }
    if(i!==0){
      box('plain',a,g-.26,end,.327,2.374,.327,cream);
      box('white',a,g+2.111,end,.474,.091,.474,cream);
    }
  }
  solid((253.25+x)/2,end,x-253.25,.358);
  // Hydrant, two side caps and its little concrete apron.
  const a=x+.84,v=-12.308,H=ground(a,v),red='#ba322e';
  box('pave',a,H-.145,v,.464,.19,.448,'#bab9a6');
  cyl('metal',a,H+.042,v,.127,.077,iron,10);
  cyl('metal',a,H+.113,v,.079,.659,red,10);
  for(const h of [.139,.59,.741])cyl('metal',a,H+h,v,.105,.058,red,10);
  cyl('metal',a,H+.79,v,.117,.093,red,10,.036);
  for(const s of [-1,1]){
    box('metal',a,H+.517,v+.112*s,.088,.09,.127,red);
    box('metal',a,H+.493,v+.176*s,.121,.139,.037,'#842e28');
  }
  solid(a,v,.357,.394);
  // Flush iron drain in the lawn beside the last pair of trees.
  const U=265.47,V=-12.91,Y=ground(U,V);
  const slopeX=Math.atan2(ground(U+.5,V)-ground(U-.5,V),1);
  box('pave',U,Y-.102,V,.616,.129,.533,'#beb9ab',0,0,slopeX);
  box('metal',U,Y+.027,V,.525,.012,.434,iron,0,0,slopeX);
  for(let i=-5;i<=5;i++){
    const u=U+i*.047;
    box('metal',u,ground(u,V)+.039,V,.018,.009,.437,'#73776e',0,0,slopeX);
  }
}

function sapling(W,x,z,seed){
  const r=W.rng(seed),g=W.ground(x,z),b=W.buf('vergeSprays',x,z);
  const h=1.77+.721*r(),bark='#74583e';
  const vec=(a,H,c)=>new Vector3(x+a,g+H,z+c);
  const stem=vec(.131*r(),h,.146*r());
  W.beam('white',vec(0,-.07,0),stem,.079,.078,bark);
  W.solid(x,z,.089,.089);
  for(let i=0;i<9;i++){
    const t=i*2.4+seed,c=Math.cos(t),s=Math.sin(t);
    const d=.34+r()*.821,f=.45+.892*r();
    const root=vec(0,-.07,0).lerp(stem,.42+i*.061);
    const elbow=vec(.64*d*c,h+.267*f-.155,.64*d*s);
    const tip=vec(d*c,h+f,d*s);
    W.beam('white',root,elbow,.021,.023,bark);
    W.beam('white',elbow,tip,.015,.015,bark);
    for(let j=-3;j<=2;j++){
      const u=Math.cos(t+j*1.41),v=Math.sin(t+j*1.41);
      const a=tip.clone().lerp(elbow,r()),L=.15+r()*.159;
      // Half the shoots grow directly from the bough, saving 81 beams.
      if(j%2){
        const start=a.clone();
        a.x+=.242*u;a.z+=.242*v;a.y+=.19;
        W.beam('white',start,a,.012,.012,bark);
      }
      const p=(q,k)=>[a.x+L*(q*u-.652*k*v),a.y+L*q*.806,a.z+L*(q*v+.652*k*u)];
      const l=i%2?.004:.504;
      for(const m of [-1,1])b.quad(p(-.077,-1),p(-.077,1),p(1.16,1),p(1.16,-1),
        [-.627*u*m,.779*m,-.627*v*m],[[l,.507],[l+.489,.507],[l+.489,.994],[l,.994]],
        [.35,.598+.153*r(),.188],undefined,[.53,.59,1,.97]);
    }
  }
}

// The overlapping fronds droop below the crown. Each is a twisted strip
// with five bends cut out from the same leaflet texture as the frontage.
function palm(W,x,z,H){
  const y=W.ground(x,z),b=W.buf('vergeSprays',x,z);
  const r=W.rng(Math.round(x*749)),n=W.compact?16:23;
  W.cyl('plain',x,y-.081,z,.076,H+.093,'#736a45',7,.052);
  W.solid(x,z,.155,.155);
  for(let i=0;i<n;i++){
    const t=i*2.4+x,c=Math.cos(t),s=Math.sin(t),L=.89+.648*r(),roll=i%2?.7:-.67;
    const bend=.39+.318*r(),reach=Math.max(.12-H,-.92+1.72*i/n);
    const point=(q,k)=>{
      const d=L*q,w=k*(.093+.238*Math.sin(q*Math.PI));
      return [x+c*d-s*w,y+H+q*reach+4*bend*q*(1-q)+roll*w,z+s*d+c*w];
    };
    for(let j=0;j<5;j++){
      const a=j*.2,d=a+.2,h=reach+4*bend*(1-a-d),l=Math.hypot(L,h,roll*L);
      const v=.005+.489*a,w=.005+.489*d;
      for(const m of [-1,1])b.quad(point(a,-1),point(a,1),point(d,1),point(d,-1),
        [(s*roll*L-c*h)*m/l,L*m/l,(-c*roll*L-s*h)*m/l],[[.005,v],[.493,v],[.493,w],[.005,w]],
        [.072,.219+.094*i/n,.092],undefined,[.63+a*.31,.6+a*.25,.729+d*.22,.82+d*.173]);
    }
  }
}
