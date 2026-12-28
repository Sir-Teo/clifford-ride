// South and service elevations of 1–3座. The north side, high-level crown
// and both outer end walls retain the lake model. See docs/yihu-one.md.
import {wallSeed} from './architecture.js';
import {oneGarden} from './yihu-one-garden.js';
import {driveGarden} from './yihu-drive-garden.js';
import {doorInset} from './yihu-one-entry.js';

const white=[.84,.842,.814],sill=[.59,.574,.512],shade=[.364,.34,.298];
const railGlass=[.656,.623,.579],iron=[.104,.097,.081],glass=[.106,.141,.148],stone=[.974,.911,.862];
const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const up=[0,1,0],down=[0,-1,0];

function wall(W,t,i){
  const {p,lo}=t,[x,z]=p[i],[X,Z]=p[(i+1)%p.length],l=Math.hypot(X-x,Z-z);
  const u=(X-x)/l,v=(Z-z)/l,angle=Math.atan2(-v,u);
  const point=(s,h,d=0)=>[x+s*u-d*v,lo+h,z+s*v+d*u];
  function block(m,s,h,d,w,H,D,c){W.box(m,...point(s,h,d),w,H,D,c,angle)}
  function face(a,b,L,R,y,Y,c,m='plain',texture,id){
    const A=point(a,y,L),B=point(b,y,R),len=Math.hypot(b-a,R-L);
    W.buf(m,x,z).quad(A,B,point(b,Y,R),point(a,Y,L),[(A[2]-B[2])/len,0,(B[0]-A[0])/len],texture||uv(len/3,(Y-y)/3),c,id);
  }
  const panel=(a,b,y,Y,d,c,m,texture,id)=>face(a,b,d,d,y,Y,c,m,texture,id);
  function flat(a,b,y,L,R,back=0,c=white,top=true){
    const q=[point(a,y,back),point(a,y,L),point(b,y,R),point(b,y,back)];
    if(!top)q.reverse();
    W.buf('plain',x,z).quad(...q,top?up:down,uv((b-a)/3,(R+L-2*back)/6),c);
  }
  const pane=(a,b,y,Y,d,seed)=>panel(a,b,y,Y,d,glass,'dquPane',uv(.247,.247),seed);
  function screen(a,b,y,d,id){
    panel(a,b,y+.483,y+2.65,d,iron);
    const n=Math.max(1,Math.round((b-a)/1.31));
    for(let j=0;j<n;j++){
      const s=a+j*(b-a)/n;
      pane(s+.041,s+(b-a)/n-.038,y+.547,y+2.594,d+.013,wallSeed(id,j));
    }
    if(!W.compact||y<15)panel(a,b,y+2.122,y+2.167,d+.026,iron);
  }
  function shell(){
    panel(0,l,-1.34,12.4,0,stone,'shoreStone');
    panel(0,l,12.4,94.4,0,white);
    panel(0,l,12.25,12.4,.033,sill);
  }
  return {l,point,block,panel,face,flat,screen,shell};
}

function balconies(W,t){
  const {l,face,panel,flat,screen,block}=wall(W,t,0);
  const c=l/2,inset=doorInset(t.lobby),bi=t.lobby.yihuDrive||1124;
  // The two banks share a tall centre rib. Keep their ledge and top
  // guard continuous around the bend, including above the canopy.
  const left=c-4.12,right=c+4.12;
  panel(0,left,-1.4,6.2,0,stone,'shoreStone');
  panel(right,l,-1.4,6.2,0,stone,'shoreStone');
  panel(left,right,5.42,6.2,0,stone,'shoreStone');
  panel(left,right,-1.38,5.42,-inset,[.135,.112,.087]);
  panel(c-2.96,c+2.96,2.781+(inset?t.lobby.y+.104-t.lo:0),4.86,.037-inset,glass,'foyer');
  if(inset){
    flat(left,right,5.42,0,0,-inset,shade,false);
    face(left,left,0,-inset,-1.38,5.42,stone,'shoreStone');
    face(right,right,-inset,0,-1.38,5.42,stone,'shoreStone');
  }
  block('plain',c,6.08,1.082,.265,88.32,2.19,white);
  for(const side of [-1,1]){
    const centre=c+side*10.224;
    const louvre=c+side*7.525;
    const left=side<0?0:c+.133,right=side<0?c-.133:l;
    // Double-height recess beneath the rounded end windows.
    const start=side<0?.62:l-3.45;
    for(const [a,b] of [[.08,3.64],[3.97,5.98]]){
      panel(start,start+2.83,a,b,.04,[.117,.103,.085]);
      panel(start+.28,start+2.55,a,b-.24,.058,[.052,.048,.043]);
    }
    panel(start,start+2.83,.14,1.154,.116,iron,'rail',uv(3,1));
    const arch=side<0?c-5.97:c+.132;
    const factor=s=>1.48+.538*(1-((s-c-side*3.046)/2.92)**2);
    for(let j=2;j<30;j++){
      const y=3.1*j,id=wallSeed(bi,side+1,j),detail=!W.compact||j<6;
      panel(left,right,y,y+3.1,0,j<4?stone:white,j<4?'shoreStone':'plain');
      screen(arch+.187,arch+5.625,y,.033,id);
      // Four glass lights, split by dark stanchions under a metal cap.
      const n=4;
      for(let k=0;k<n;k++){
        const a=arch+5.84*k/n,b=arch+5.84*(k+1)/n,L=factor(a),R=factor(b);
        face(a,b,L,R,y-.24,y+.091,white);
        flat(a,b,y-.24,L,R,0,shade,false);
        flat(a,b,y+.091,L,R,0,sill);
        face(a,b,L-.046,R-.046,y+.092,y+1.035,railGlass,'foyer',uv());
        face(a,a+.064,L-.029,L-.029+(R-L)*.064/(b-a),y+.091,y+1.034,iron,'metal');
        face(a,b,L-.038,R-.038,y+1.03,y+1.082,iron,'metal');
      }
      const q=c+side*5.97,D=factor(q);
      const back=side<0?0:D;
      face(q,q,back,D-back,y-.24,y+.091,white);
      face(q,q,back,D-back,y+.091,y+1.063,railGlass,'foyer',uv());
      screen(louvre-1.286,louvre+1.286,y,.027,id+2);
      panel(louvre-1.36,louvre+1.36,y+.367,y+.489,.133,white);
      if(j<4){
        // The lower balcony skirting continues to each curved end bay.
        const a=louvre-1.52,b=louvre+1.52;
        panel(a,b,y-.24,y+.091,.43,white);
        flat(a,b,y-.24,.43,.43,0,shade,false);
        flat(a,b,y+.091,.43,.43,0,white);
        for(let k=0;k<4;k++)panel(a,b,y+.21+k*.26,y+.245+k*.26,.389,sill,'metal');
        for(const s of [a,louvre,b])panel(s,s+.047,y+.091,y+1.034,.4,iron,'metal');
      }
      // Rounded six-light corner bay with white tiled spandrels.
      const steps=detail?6:4;
      for(let k=0;k<steps;k++){
        const s=k/steps,r=(k+1)/steps;
        const a=centre-1.418+s*2.836,b=centre-1.418+r*2.836;
        const depth=u=>.118+.863*Math.sin(Math.PI*u),L=depth(s),R=depth(r);
        face(a,b,L,R,y-.087,y+.829,white);
        face(a,b,L,R,y+.829,y+2.867,glass,'dquPane',uv(.247,.247),id);
        face(a,b,L,R,y+2.867,y+3.014,white);
        if(detail){
          face(a,a+.041,L+.022,L+.022+(R-L)*.041/(b-a),y+.829,y+2.872,iron,'metal');
          face(a,b,L+.011,R+.011,y+2.228,y+2.267,iron,'metal');
        }
        if(j===2)flat(a,b,y-.087,L,R,0,sill,false);
        if(j===29)flat(a,b,y+3.014,L,R);
      }
      for(const u of [centre-1.418,centre+1.418]){
        const D=u<centre?0:.118;
        face(u,u,D,.118-D,y-.087,y+3.014,sill);
      }
    }
    panel(left,right,93,94.4,0,white);
    const a=side<0?c-5.97:c+.132;
    for(let k=0;k<5;k++){
      const u=a+k*5.84/5,v=a+(k+1)*5.84/5,L=factor(u),R=factor(v);
      face(u,v,L,R,92.72,93.03,white);
      flat(u,v,92.72,L,R,0,shade,false);flat(u,v,93.03,L,R);
    }
    const q=c+side*5.97;
    face(q,q,side<0?0:factor(q),side<0?factor(q):0,92.72,93.03,white);
  }
  // A low fan of translucent panels, edged with white ribs.
  for(let j=0;j<10;j++){
    const a=c-5.1+j*1.02,b=a+1.02;
    const depth=s=>2.15+1.23*(1-((s-c)/5.1)**2);
    const L=depth(a),R=depth(b);
    face(a,b,L,R,4.45,4.574,white);
    flat(a,b,4.45,L,R,0,[.536,.557,.53],false);
    flat(a,b,4.574,L,R,0,[.61,.67,.668]);
    block('metal',a,4.4,L/2,.094,.222,L+.161,white);
    if(j===9)block('metal',b,4.4,R/2,.094,.222,R+.161,white);
  }
  for(const s of [-1,1]){
    block('plain',c+s*3.718,-1.13,.997-inset,1.062,5.614,2.082,'#dbd2c5');
    for(let j=-1;j<7;j++)panel(c+s*3.718-.525,c+s*3.718+.525,j*.634,j*.634+.016,2.044-inset,sill);
    block('plain',c+s*4.426,-1.13,.135,.38,5.666,.32,shade);
  }
}

function service(W,t){
  // Narrow lightwell and stair behind the drainpipes, framed by
  // solid tiled ends. Vent bands match the stacked landing windows.
  const bi=t.lobby.yihuDrive||1124,mirror=bi===1125;
  const edge=mirror?6:t.p.length-6;
  for(const j of [-1,0,1,2,3,4,5]){
    const i=j===-1?1:j===5?t.p.length-1:edge+(mirror?-j:j);
    const {l,panel,face,flat,screen,block,shell}=wall(W,t,i);
    if(j===-1||j===5){
      const mid=i===1?l*.67:l*.33;
      panel(mid-1.441,mid+1.441,-.18,4.96,.056,[.137,.112,.099]);
      panel(mid-1.22,mid+1.22,-.15,4.675,.067,[.071,.053,.042]);
      panel(mid-1.447,mid+1.447,.012,1.071,.095,iron,'rail',uv(3,1));
      continue;
    }
    shell();
    if(j===1||j===4)continue;
    const stack=i===edge;
    const span=(a,b)=>mirror?[l-b,l-a]:[a,b];
    for(let j=0;j<30;j++){
      const y=j*3.1,id=wallSeed(bi,i,j);
      if(stack){
        screen(...span(.668,1.594),y,.039,id);
        screen(...span(2.346,5.968),y,.041,id+1);
        const [a,b]=span(2.113,l-.274),D=.802;
        if(j){
          flat(a,b,y-.19,D,D,0,sill,false);
          flat(a,b,y+.036,D,D);
          panel(a,b,y-.19,y+.036,D,sill);
          face(a,a,0,D,y-.19,y+.036,sill);
          face(b,b,D,0,y-.19,y+.036,sill);
        }
        panel(a,b,y+.04,y+1.041,D-.048,iron,'walkupIron',uv(4,1));
        panel(a,b,y+1.041,y+1.086,D-.04,iron,'metal');
      }else{
        screen(.123,l-.114,y,.043,id);
        panel(.117,l-.106,y+.46,y+1.58,.079,iron,'rail',uv(3,1));
        panel(.015,l-.015,y+.088,y+.279,.087,white);
      }
    }
    if(stack)for(const a of [.216,.413,l-.127])
      block('plain',mirror?l-a:a,-.36,.118,.127,93.77,.144,'#d6d0c1');
  }
}

export function oneTower(W,t,items){
  balconies(W,t);
  service(W,t);
  if(t.lobby.yihuOne)oneGarden(W,items);
  else driveGarden(W,t,items);
}
