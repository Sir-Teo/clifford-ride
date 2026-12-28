// Probable 二街16栋 north of the garden lane west of road 573.
// The pier reads 二街 clearly. See docs/qingyi-pier.md for number uncertainty.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {qingyiSite} from './qingyi-site.js';
import {compactWalkupShell,compactWalkupGarden,qingyiTrim} from './qingyi-fronts.js';
import {planDiewuDoors} from './diewu-doors.js';
import {qingluDoors} from './qinglu-doors.js';
import {yueFringe} from './yue-banks.js';

const bi=342,street='祈福青怡二街',english='QIFU QINGYI 2 JIE';
const lo=-344.3,hi=-323.82,axis=x=>-22.6-(x+455)/240;
const white='#eeeae0',smoke='#444444',stone='#c8c0b1',paper=[1,1,1];

// Cover the old 4.6 m service strip only along this frontage. The eastern
// end laps the road 573 parking break. Keep the opposite garden spur.
export function pierWalk(x,z){
  if(x<lo||x>hi||z< -31.82||z> -20.45)return 0;
  const d=z-axis(x);
  if(d>=-2.3&&d<=2.3)return .114;
  if(d>=-3.28&&d< -2.3&&x>=-338&&x<=-325.3)return .105;
  if(Math.abs(x+334.33)<.94&&d< -3.28)return z< -28.64?.055:.086;
  return 0;
}

export function pierPlant({x,z,k}){
  return k<=2&&x>=-344.4&&x<=-323.56&&z>=-32&&z<=-19.8;
}

function paving({ground,buf}){
  const Q=buf('pave',-333,-23),up=[0,1,0];
  const stone=[.384,.477,.592],brick=[.512,.271,.247],dark=[.298,.362,.457];
  function patch(a,b,d,D,tint,h,flat=false){
    const n=Math.ceil((b-a)/.92),m=Math.ceil((D-d)/.97);
    const p=(i,j)=>{
      const x=a+(b-a)*i/n,v=d+(D-d)*j/m,z=flat?v:v+axis(x);
      return [x,ground(x,z)+h,z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const r=[p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j)];
      Q.quad(...r,up,r.map(([x,,z])=>[x*.555,z*.555]),tint);
    }
  }
  patch(lo,hi,-2.3,-2.11,brick,.114);
  patch(lo,hi,2.11,2.3,brick,.114);
  patch(lo,hi,-2.11,2.11,stone,.114);
  patch(-338,-325.3,-3.28,-2.3,dark,.105);
  patch(-335.27,-333.39,-28.64,axis(-334.33)-3.269,stone,.086,true);
}

// The cornice inscription and the white-on-blue pier share a small sheet.
// Keep the existing plaza, gate and number materials intact.
function inscriptions({cv,tx,mats},number){
  const [c,g]=cv(192,104);
  g.fillStyle='#f3efe6';g.fillRect(0,0,192,104);
  g.fillStyle='#193d75';g.fillRect(3,3,186,64);
  g.textBaseline='middle';g.textAlign='center';
  g.fillStyle='#fcfbf4';g.font='bold 29px "Noto Sans CJK SC",sans-serif';
  g.fillText(street,96,23,170);
  g.font='bold 15px monospace';g.fillText(english,96,53,166);
  g.fillStyle='#342e26';g.font='bold 17px serif';g.fillText(number,96,86);
  mats.secondTile=new MeshStandardMaterial({map:tx(c),side:DoubleSide,roughness:.62});
  const coords=(x,y,w,h)=>[[x,104-y-h],[x+w,104-y-h],[x+w,104-y],[x,104-y]].map(([u,v])=>[u/192,v/104]);
  return {blue:coords(0,0,192,70),digits:coords(70,70,52,34)};
}

function corner(W,t,{blue,digits}){
  const {ground,box,solid,buf}=W,{x:X,z:Z,y:Y}=t.walkup;
  const x=-324.48,z=-31.39,y=ground(x,z);
  for(const [u,w,h,c] of [[-.19,.787,1.876,white],[1.686,.848,.061,stone],
    [1.747,.901,.088,white],[1.835,1.01,.068,'#e3decf']])
    box('plain',x,y+u,z,w,h,w,c);
  solid(x,z,.79,.79);
  const label=buf('secondTile',x,z);
  const plate=(X,Y,Z,w,h,uv)=>label.quad([X-w/2,Y,Z],[X+w/2,Y,Z],
    [X+w/2,Y+h,Z],[X-w/2,Y+h,Z],[0,0,1],uv,paper);
  box('metal',x,y+1.342,z+.397,.682,.253,.02,stone);
  plate(x,y+1.348,z+.409,.674,.244,blue);
  // The mapped no. 16 on the pale face of the stepped entrance hood.
  box('plain',X,Y+2.563,Z+1.467,2.963,.34,.048,white);
  plate(X,Y+2.576,Z+1.494,.486,.318,digits);
  for(const s of [-1,1]){
    const a=x+s*.208,b=z+s*.036;
    box('plain',a,y+1.903,b,.328,.154,.319,'#89442d',s*.07);
    box('plain',a,y+2.037,b,.378,.048,.362,'#b56541',s*.07);
    box('plain',a,y+2.085,b,.329,.011,.318,'#56392b');
    yueFringe(W,a,b,3+s,.273,.317,false,2.073);
    yueFringe(W,a+s*.039,b+.034,2-s,.122,.164,true,2.274);
  }
}

function screen(W,t){
  const {ground,box,buf,lin}=W,{lo:y}=t;
  // Reeds are in front of the iron, with two thin binding strips.
  const x=-330.564,z=-31.214,g=ground(x,z);
  for(let i=0;i<59;i++){
    const a=x+(i-29)*.063;
    box('plain',a,g+.29,z,.056,1.29+.083*Math.sin(i*7.1),.041,
      ['#a9774f','#bc9464','#d1ac79','#bc9666'][i%4],0,0,.012*Math.sin(i));
  }
  for(const h of [.68,1.39])box('metal',x,g+h,z+.025,3.72,.023,.018,'#593825');
  const sheet=buf('glass',x,z),a=-332.48,b=-328.55;
  const pt=(x,d)=>[x,y+2.729-d*.093,-33.039+d];
  for(let i=0;i<13;i++){
    const u=a+i*(b-a)/13,v=a+(i+1)*(b-a)/13;
    sheet.quad(pt(u,2.05),pt(v,2.05),pt(v,0),pt(u,0),[0,.996,.093],
      [[0,0],[1,0],[1,1],[0,1]],lin(i%2?'#d1d3c8':'#c0c4b9'));
    box('metal',u,y+2.628,-32.017,.032,.034,2.054,'#c0bfb4',0,.093);
  }
  box('metal',(a+b)/2,y+2.491,-30.997,b-a,.074,.058,'#928f85');
  for(const X of [a,b]){
    const base=ground(X,-31.093);
    box('metal',X,base,-31.093,.049,y+2.526-base,.049,'#999487');
  }
  box('metal',x,y+2.224,-31.479,3.16,.024,.027,smoke);
  for(const [i,c] of ['#e1e3df','#4d656a','#cba492','#a4adb3'].entries()){
    const h=.615+.081*Math.sin(7*i);
    box('plain',x-.94+i*.597,y+2.238-h,-31.473,.479,h,.027,c,-.14*i);
  }
  // Stacked narrow shelves outside the east column of windows.
  for(let i=1;i<=4;i++){
    const a=-325.10,z=-33.053,h=y+3.1*i+.833;
    box('plain',a,h,z+.25,.925,.101,.597,white);
    // A triangular gusset tapers down to the wall beneath each ledge.
    const Q=buf('plain',a,z),col=lin(stone);
    for(const s of [-1,1]){
      const u=a+s*.094;
      Q.quad([u,h-.37,z-.052],[u,h-.37,z+.017],[u,h,z+.441],[u,h,z-.052],
        [s,0,0],[[0,0],[1,0],[1,1],[0,1]],col);
    }
    Q.quad([a-.094,h-.37,z+.017],[a+.094,h-.37,z+.017],
      [a+.094,h,z+.441],[a-.094,h,z+.441],[0,-.753,.658],[[0,0],[1,0],[1,1],[0,1]],col);
    // Both renderers can already attach a condenser at this window.
    // Set it on its shelf instead of adding another fan over it.
    const Y=h+.451;
    const old=W.fits.find(([k,x,y,z])=>k===3&&x> -326&&x< -324.5&&Math.abs(y-Y)<1.45&&
      z> -33.11&&z< -32.71);
    if(old){old[1]=a;old[2]=Y;old[3]=z+.048}
    else W.fits.push([3,a,Y,z+.048,.005,1,1,[.86,.847,.795]]);
  }
}

function verge(W){
  const {ground,box,solid,cyl}=W;
  const x=-331.494,z=-26.145,y=ground(x,z)+.102;
  for(const s of [-1,1])
    box('plain',x+s*.578,y-.14,z,.177,.526,.41,'#c7ba9e');
  box('plain',x,y+.386,z,1.911,.098,.471,'#e6d7bd');
  solid(x,z,1.91,.471);
  const X=-329.653,Z=-26.969,Y=ground(X,Z);
  cyl('metal',X,Y-.131,Z,.094,.774,'#313b32',10,.061);
  for(let i=0;i<4;i++)cyl('metal',X,Y+.646+i*.037,Z,.073,.026,smoke,10);
  cyl('qingyiLantern',X,Y+.644,Z,.055,.131,'#f6f0d7',10);
  solid(X,Z,.142,.142);
  for(let i=0;i<13;i++)yueFringe(W,-332.236+i*.592,-30.392+.235*Math.sin(i*2),i*.85,.666,.531+.182*Math.sin(8*i));
  for(let i=0;i<7;i++)yueFringe(W,-339.743+i*.537,-30.11+i*.173,i*.75,.596,.391);
}

export function qingyiPier(W,grounds){
  const {D,pts,inside,roads}=W,b=D.buildings?.[bi];
  if(!D.qiSecond||!D.estate?.[0]||!D.zones?.[6]||b?.[3]!=='二街16栋'||
    b[4].length!==32||b[4].slice(0,4).join()!=='-3443,-330,-3244,-331')return;
  const qingyi=qingyiSite(b,roads),p=pts(b[4]);
  if(qingyi?.side!=='north'||qingyi.frontEdge!==0)return;
  for(const P of [pts(D.estate[0]),pts(D.zones[6][3])])
    if(!p.every(([x,z])=>inside(P,x,z))||![[-345,-49],[-323,-49],[-345,-18],[-323,-18]].every(([x,z])=>inside(P,x,z)))return;
  const rows=grounds?.blocks||W.tops;
  const i=rows.findIndex(t=>t.st===1&&t.floors===5&&t.p[0]?.[0]===lo&&t.p.join()===p.join());
  if(i<0)return;
  const t={...rows[i],bi,qingyi};
  if(grounds)planDiewuDoors([t],{...W,items:D.items});
  if(t.walkup?.edge!==0||t.walkup.bay!==2)return;
  const tiles=inscriptions(W,b[3].match(/\d+/)[0]);
  if(grounds){
    // Only remove this roof from the disposable compact drawing queue.
    // The map and the roof used by reflections stay intact.
    rows.splice(i,1);
    for(const [j,a] of p.entries())W.walls.push([...a,...p[(j+1)%p.length]]);
    compactWalkupShell(W,t);
    compactWalkupGarden(W,t);
    qingluDoors([t],{...W,plates:new Map([[qingyi.address,tiles.digits]]),
      buf:(m,x,z)=>W.buf(m==='qingyiNumber'?'secondTile':m,x,z)});
  }
  qingyiTrim(W,t);
  corner(W,t,tiles);
  screen(W,t);
  verge(W);
  paving(W);
  const trees=[{x:-329.04,z:-28.584,k:0,s:1.13},{x:-338.693,z:-28.181,k:0,s:.977},
    {x:-337.2,z:-18.781,k:1,s:.88}];
  pierRoots(W,trees[0],!!grounds);
  return {t,trees};
}

// The foreground tree has a cut leader, a low dogleg on its east side,
// and a curtain of fine aerial roots. Keep the shared moving canopy.
export function pierRoots({buf,ground,lin},tree,compact=false){
  const {x,z}=tree,y=ground(x,z),mesh=buf('plain',x,z);
  const bark=['#63574c','#564a3b','#74624d','#574b40','#887260'].map(c=>lin(c));
  const root=['#59402b','#715342','#996e52','#7d5a3d'].map(c=>lin(c));
  // Horizontal profile rings let the hanging roots taper continuously.
  function shoot(path,colour,sides,cap=false){
    let last;
    for(const [X,H,Z,r] of path){
      const row=mesh.nv;
      for(let i=0;i<sides;i++){
        const angle=2*Math.PI*i/sides,u=Math.cos(angle),v=Math.sin(angle);
        const c=colour[i%colour.length],radius=r*(1+.079*Math.cos(i*1.67));
        mesh.v(x+X+radius*u,y+H,z+Z+radius*v,u,0,v,u,H,...c);
      }
      if(last!=null)for(let i=0;i<sides;i++){
        const j=(i+1)%sides;
        mesh.tri(last+i,row+i,row+j,last+i,row+j,last+j);
      }
      last=row;
    }
    if(cap){
      const [X,H,Z,r]=path.at(-1);
      const k=mesh.v(x+X,y+H,z+Z,0,1,0,0,0,...bark[4]);
      for(let i=0;i<sides;i++)mesh.tri(k,last+(i+1)%sides,last+i);
    }
  }
  // Widen the buttress only at ground level, keeping the path by the
  // bench clear. The cut face and low branch meet the same main stem.
  shoot([[0,-.13,0,.45],[0,.11,.02,.368],[.018,.44,.028,.247],
    [0,1.14,.039,.236],[-.04,2.04,.04,.216],[-.126,2.93,.081,.18],
    [-.273,3.682,.127,.117]],bark,11,true);
  shoot([[.082,.866,.073,.136],[.58,1.649,.089,.126],[.492,2.36,.028,.096],
    [.494,2.743,.051,.098],[.651,3.205,-.091,.075],[.956,3.82,-.327,.047],
    [1.113,4.63,-.465,.029]],bark,8);
  shoot([[-.175,2.842,.073,.089],[.024,3.777,.134,.111],[.302,4.852,.112,.092],
    [.219,5.68,.158,.065],[.125,6.417,.212,.042]],bark,8);
  shoot([[.56,2.666,.051,.056],[.135,3.537,.143,.048],[-.344,4.124,.26,.028],
    [-.62,4.76,.299,.016]],bark,6,true);
  // Short traces of ochre paint around the fork.
  for(let i=0;i<3;i++){
    const point=(a,h)=>[x+.263*Math.sin(a),y+h,z+.04+.26*Math.cos(a)];
    const a=.5+i*.116,h=.89-.018*i;
    mesh.quad(point(a,h),point(a+.119,h),point(a+.116,h+.138),point(a,h+.151),
      [Math.sin(a),0,Math.cos(a)],[[0,0],[1,0],[1,1],[0,1]],lin('#ce9439'));
  }
  const count=compact?11:33,steps=compact?4:7;
  for(let i=0;i<count;i++){
    const a=i*2.39996,k=Math.sin(a),l=Math.cos(a),fall=2.996+.935*Math.sin(a*1.719);
    const h=5.52+.21*l,w=(compact?.013:.008)+.003*k;
    const branch=[];
    for(let j=0;j<=steps;j++){
      const t=j/steps;
      branch.push([.243+.044*k-.245*t+.223*t*k+.039*Math.sin(a+8*t),
        h-t*fall,.173+.035*l+t*(.477+.181*l)+.026*Math.sin(17*t+a),w*(1-t*.78)]);
    }
    shoot(branch,[root[i%4]],3);
  }
}
