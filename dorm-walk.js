// Between the folded dormitory windows and Lower Elementary. See
// docs/dorm-walk.md for Photo 2, alignment limits and the inferred bend.
import {RepeatWrapping,Vector3} from './lib/three.module.min.js';
import {vergeSprays} from './xueyuan-planting.js';
import {linkX,linkHalf} from './school-south-plan.js';

const gate=261.12,axis=-14.56,half=.96,join=axis-half,arcade=274.17;
const up=[0,1,0],cream='#ecece4',iron='#252d2c';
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
export function dormStone(W){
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
  const B=W.buf(dormStone(W),274,-23),edge=W.buf('white',274,-23);
  const margin=W.buf('vergeSprays',274,-23);
  const pink=W.lin('#be99a6'),white=W.lin('#b5c1c8'),rim=W.lin('#978982');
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
          if(main&&A>=9.12-1e-6&&D<=24&&(s<0||gate+D<=linkX-linkHalf||gate+A>=linkX+linkHalf)){
            const worn=t=>point(t,s*(1+(.276+.047*Math.sin(t*2.6+s))*clamp(Math.min(t-9.12,24-t))),.064);
            margin.quad(point(A,s,.028),point(D,s,.028),worn(D),worn(A),up,
              [[.54,.06],[.95,.06],[.95,.43],[.54,.43]],[.43,.377,.223],undefined,[.96,.89,.71,.62]);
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
  // Small, uneven patches of worn grass along the dorm wall. Keep the
  // outer edge below the tiles and clear of the drain and gate.
  const grass=(x,k)=>{
    const z=-13.53+.763*k+.081*Math.sin(x*2.81+k);
    return [x,W.ground(x,z)+[.003,.024,.026,.004][k],z];
  };
  // The spur into the dormitory runs between the middle and near tree.
  for(const [start,n] of [[linkX-linkHalf-5.3,5],[linkX+linkHalf,10]])for(let i=0;i<n;i++)for(let k=0;k<3;k++){
    const a=start+1.06*i,b=a+1.06,l=.84+.14*Math.sin(5.913*i+1.601*k);
    const f=[.58,1,.81,.49];
    margin.quad(grass(a,k),grass(a,k+1),grass(b,k+1),grass(b,k),up,
      [[.528,.047],[.966,.047],[.966,.474],[.528,.474]],[.151,.319,.093],
      undefined,[f[k]*l,f[k+1],f[k+1]*l,f[k]]);
  }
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
  for(const [i,x] of [267.58,270.78,275.64].entries())sapling(W,x,-11.93+.045*i,710+i);
  // The near palm clump has a dark skirt of smaller, round leaves.
  const b=W.buf('vergeSprays',277,-16);
  for(let i=0;i<19;i++){
    const x=274.39+i*.272,z=-16.19+.094*Math.sin(i*2.49);
    const y=W.ground(x,z),R=.31+.097*Math.sin(4.3*i);
    spray(b,x,y-.023,z,.18,1.21*i,R,.47,.134);
  }
  shadeTree(W,258.49,-11.71,8.26);
  shadeTree(W,257.21,-17.18,9.35);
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
  const wall=W.buf('white',x,axis),tone=W.lin(iron),uv=[[0,0],[1,0],[1,1],[0,1]];
  // Only the sides of the uprights show between the rails.
  const upright=(X,Y,Z,H)=>{
    const pt=(a,b,k)=>[X+a*.012,Y+k*H,Z+b*.012];
    for(const d of [-1,1]){
      wall.quad(pt(d,-1,0),pt(d,1,0),pt(d,1,1),pt(d,-1,1),[d,0,0],uv,tone);
      wall.quad(pt(-1,d,0),pt(1,d,0),pt(1,d,1),pt(-1,d,1),[0,0,d],uv,tone);
    }
  };
  // Close the gap below the fixed gate with a worn concrete sill.
  // Its top follows the lawn across the full width of the leaves.
  const p=(u,v)=>[x+u,ground(x+u,axis+v)+.046,axis+v];
  for(const [a,b] of [[-.53,0],[0,.298]]){
    for(const [u,v] of [[-1.568,-half],[-half,half],[half,1.568]]){
      if(a===0&&u===-half)continue;
      wall.quad(p(a,u),p(a,v),p(b,v),p(b,u),up,uv,W.lin('#afa492'));
    }
  }
  for(const side of [-1,1]){
    const z=axis+post*side;
    box('plain',x,y-.31,z,.372,2.448,.374,cream);
    box('white',x,y+2.246,z,.587,.069,.585,cream);
    const u=axis+.777*side;
    for(const h of [.141,.289,1.748,1.955])
      box('metal',x,y+h,u,.053,.044,1.526,iron);
    for(const i of [0,13])box('metal',x,y+.137,axis+(.039+.114*i)*side,.061,1.86,.052,iron);
    for(let i=1;i<13;i++)upright(x,y+.16,axis+(.039+.114*i)*side,1.814);
    // Photo 2. Tall pale plates at the seam and two dark fittings
    // farther apart, straddling thin horizontal rails.
    const grip=axis+.153*side,latch=axis+.495*side;
    for(const h of [.817,.953])box('metal',x,y+h,u,.031,.019,1.526,iron);
    box('metal',x+.023,y+.96,grip,.024,.45,.146,'#aaa698');
    for(const h of [.98,1.36])box('metal',x+.064,y+h,grip,.064,.019,.021,iron);
    box('metal',x+.094,y+.98,grip,.022,.4,.021,iron);
    box('metal',x+.031,y+.704,latch,.041,.34,.158,iron);
    box('metal',x+.054,y+.955,latch,.008,.024,.157,'#98825b');
    // The white batch is double sided. Weave the two diagonals.
    for(let i=2;i<13;i+=3)for(const a of [-1,1]){
      const Z=axis+side*(.096+.114*i);
      const bar=(e,s)=>[x+a*.009,y+1.87+.091*e,Z+a*.048*e+s*.009];
      wall.quad(bar(-1,-1),bar(-1,1),bar(1,1),bar(1,-1),[1,0,0],uv,tone);
    }
  }
  solid(x,axis,.376,post*2+.38);
  const end=axis-post;
  // The small ledges overhang the neck of each tapered pier cap.
  for(const s of [-1,1])for(const d of [-1,1]){
    const Z=axis+post*s;
    const pt=(a,b,k)=>[x+a*(.186+k*.104),y+2.108+k*.138,Z+b*(.186+k*.104)];
    wall.quad(pt(d,-1,0),pt(d,1,0),pt(d,1,1),pt(d,-1,1),[d*.8,-.6,0],uv,W.lin('#d2cfc5'));
    wall.quad(pt(-1,d,0),pt(1,d,0),pt(1,d,1),pt(-1,d,1),[0,-.6,d*.8],uv,W.lin('#d2cfc5'));
  }
  box('plain',x,y-.19,-12.035,.295,.674,1.537,cream);
  for(let i=0;i<11;i++)upright(x,y+.51,-11.321-i*.139,1.464);
  for(const h of [.428,1.815,1.955])box('metal',x,y+h,-12.035,.052,.043,1.527,iron);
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
  box('plain',x,y+2.416,axis+post,.206,.024,.248,'#8d8d82');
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
      upright(X,ground(X,end)+.49,end,1.364);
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

// Reuse the two leaf silhouettes in the street atlas on the sloping
// shoots around each branch, with darker foliage at the base.
function spray(b,x,y,z,reach,t,w,h,tone){
  const c=Math.cos(t),s=Math.sin(t),l=s<0?.004:.504;
  const p=(u,v)=>[x+c*reach*v-s*u*w,y+h*v,z+s*reach*v+c*u*w];
  const lgt=1/Math.hypot(reach,h);
  for(const k of [-1,1])b.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),
    [-k*c*h*lgt,k*reach*lgt,-k*s*h*lgt],[[l,.507],[l+.489,.507],[l+.489,.994],[l,.994]],
    [tone*.52,tone,tone*.344],undefined,[.38,.44,.94,.86]);
}

// The gate stands in the shade of two mature, forked trees. Their
// crowns overlap above the gate but leave the street visible below.
function shadeTree(W,x,z,H){
  const y=W.ground(x,z),b=W.buf('vergeSprays',x,z);
  const r=W.rng(Math.round(x*100)),wood='#56483b';
  const fork=new Vector3(x,y+2.66,z);
  W.cyl('white',x,y-.16,z,.19,3.04,wood,7,.142);
  W.solid(x,z,.38,.38);
  for(let i=0;i<3;i++){
    const t=2.1*i+x;
    const u=fork.clone().add(new Vector3(Math.cos(t),1.47+r(),Math.sin(t)));
    const root=fork.clone();
    root.y-=.52*i;
    W.beam('white',root,u,.174,.17,wood);
    for(let j=-1;j<=1;j++){
      const a=t+.68*j,w=j===0?.916:2.61+r();
      const tip=new Vector3(x+w*Math.cos(a),y+H-1.63*Math.abs(j)-r(),z+w*Math.sin(a));
      const branch=u.clone().lerp(root,(j+1)*.149);
      const knuckle=branch.clone().lerp(tip,.424);
      knuckle.x+=.267*Math.cos(4*a);knuckle.y-=.413;knuckle.z+=.234*Math.sin(3*a);
      W.beam('white',branch,knuckle,.115,.098,wood);
      W.beam('white',knuckle,tip,.076,.071,wood);
      for(let k=0;k<9;k++){
        const v=tip.clone().lerp(knuckle,r());
        const outer=k%3===2,t=a+2.4*k;
        if(outer){
          v.x+=Math.cos(t);v.z+=Math.sin(t);v.y+=.43;
        }
        const size=outer?.66:1;
        spray(b,v.x,v.y-.531,v.z,.73+r()*1.97,t,size*(1.28+.81*r()),size*(2.37+1.91*r()),.317+.274*r());
      }
    }
  }
}

function sapling(W,x,z,seed){
  const r=W.rng(seed),g=W.ground(x,z),b=W.buf('vergeSprays',x,z);
  const h=1.39+.524*r(),bark='#68574c';
  const vec=(a,H,c)=>new Vector3(x+a,g+H,z+c);
  const stem=vec(.13*r(),h,-.186*r());
  W.cyl('white',x,g-.066,z,.065,h*.55+.067,bark,7,.044);
  const trunk=vec(0,h*.52,0);
  W.beam('white',trunk,stem,.083,.074,bark);
  W.solid(x,z,.142,.142);
  for(let i=0;i<9;i++){
    const t=i*2.4+seed,c=Math.cos(t),s=Math.sin(t);
    const d=.36+r()*.84,f=.654+1.42*r();
    const root=trunk.clone().lerp(stem,.097+i*.105);
    const elbow=vec(.56*d*c,h+.267*f-.139,Math.min(.288,.6*d*s));
    const tip=vec(d*c,h+f,Math.min(.343,d*s));
    W.beam('white',root,elbow,.021,.023,bark);
    W.beam('white',elbow,tip,.015,.015,bark);
    for(let j=-3;j<=2;j++){
      const u=Math.cos(t+j*1.41),v=Math.sin(t+j*1.41);
      const a=tip.clone().lerp(elbow,r()),L=.13+r()*.203;
      if(j===-1||(j===2&&i%2)){
        const start=a.clone();
        a.x+=.214*u;a.z+=.171*v;a.y+=.218;
        W.beam('white',start,a,.01,.01,bark);
      }
      spray(b,a.x,a.y,a.z,L,t+j*1.41,L*.71,L*1.14,.61+.42*r());
    }
  }
}

// The overlapping fronds droop below the crown. Each is a twisted strip
// cut from the same leaflet texture as the frontage.
function palm(W,x,z,H){
  const y=W.ground(x,z),b=W.buf('vergeSprays',x,z);
  const r=W.rng(Math.round(x*749)),n=W.compact?15:22;
  W.cyl('plain',x,y-.081,z,.058,H+.093,'#524d38',6,.042);
  W.solid(x,z,.155,.155);
  for(let i=0;i<n;i++){
    const t=i*2.4+x,c=Math.cos(t),s=Math.sin(t),L=.94+.684*r(),roll=i%2?.52:-.45;
    const bend=.302+.345*r(),reach=Math.max(.106-H,-1.47+2.13*i/n);
    const point=(q,k)=>{
      const d=L*q,w=k*(.136+.283*Math.sin(q*Math.PI));
      return [x+c*d-s*w,y+H+q*reach+4*bend*q*(1-q)+roll*w,z+s*d+c*w];
    };
    for(let j=0;j<4;j++){
      const a=j*.25,d=a+.25,h=reach+4*bend*(1-a-d),l=Math.hypot(L,h,roll*L);
      const v=.005+.489*a,w=.005+.489*d;
      for(const m of [-1,1])b.quad(point(a,-1),point(a,1),point(d,1),point(d,-1),
        [(s*roll*L-c*h)*m/l,L*m/l,(-c*roll*L-s*h)*m/l],[[.005,v],[.493,v],[.493,w],[.005,w]],
        [.062,.188+.091*i/n,.078],undefined,[.63+a*.31,.6+a*.25,.729+d*.22,.82+d*.173]);
    }
  }
}
