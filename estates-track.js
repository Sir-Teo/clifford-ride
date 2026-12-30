// Opposite corners of the playing field at 晋福路35号.
// See docs/estates-track.md for the survey angles and roof registration.
import {trackRooms} from './estate-annexes.js';

const white='#e4e1d7',trim='#c8c7bb',metal='#747b77',glass='#4a5452';
const uv=[[0,0],[1,0],[1,1],[0,1]];
function southRoom({box,ground,buf,lin}){
  const outline=trackRooms[0],[[a,z],[u],[,v],[b],[,end]]=outline,y=ground(a,z);
  // The east half starts farther back, leaving a shallow step toward the track.
  for(const [l,r,t] of [[a,u,z],[u,b,v]]){
    const x=(l+r)/2,h=(t+end)/2;
    box('plain',x,y-.4,h,r-l,4.05,end-t,white);
    box('plain',x,y-.27,h,r-l+.045,.78,end-t+.045,'#a99f8c');
    box('plain',x,y+3.65,h,r-l+.66,.17,end-t+.67,'#d4cdbb');
    box('plain',x,y+3.82,h,r-l-.2,.015,end-t-.12,'#a9a699');
    for(const offset of [-2.42,2.42]){
      const X=x+offset;
      box('plain',X,y+.09,t,1.22,2.31,.09,metal);
      box('plain',X,y+.16,t-.059,1.08,2.17,.046,trim);
      box('metal',X+.41,y+1.14,t-.1,.13,.044,.06,metal);
    }
  }
  for(const [i,[x,Z]] of outline.entries()){
    const [X,T]=outline[(i+1)%outline.length],L=Math.hypot(X-x,T-Z);
    box('plain',(X+x)/2,y+3.82,(T+Z)/2,Math.abs(X-x)+.15,.11,Math.abs(T-Z)+.15,white);
    if(L<4)continue;
    const dx=(X-x)/L,dz=(T-Z)/L,n=[dz,0,-dx],p=buf('plain',x,Z);
    const v=(a,h,d)=>[x+a*dx+dz*d,y+h,Z+a*dz-dx*d];
    const panes=Math.round(L/1.1);
    for(let j=0;j<panes;j++){
      const l=.46+j*(L-.92)/panes,r=.4+(j+1)*(L-.92)/panes;
      p.quad(v(l,2.64,.034),v(l,3.25,.034),v(r,3.25,.034),v(r,2.64,.034),n,uv,lin(j%3?glass:'#56625f'));
    }
  }
}

function northRoom({box,ground,buf,lin}){
  const [[a,z],[b],[,end]]=trackRooms[1],y=ground(a,z),x=(a+b)/2;
  box('plain',x,y-.4,(z+end)/2,b-a,3.31,end-z,white);
  box('plain',x,y+2.91,(z+end)/2,b-a+.46,.17,end-z+.62,trim);
  // Silver panel and narrow doors with handles along the pavement.
  for(const [i,d] of [1.32,2.66,4.04,6.23,7.52,8.81,10.1].entries()){
    const X=a+d;
    box('metal',X,y-.1,z-.021,1.12,2.48,.056,metal);
    box('plain',X,y-.1,z-.056,1.054,2.426,.038,i===2?'#b4ac9d':'#f2f0ea');
    box('metal',X+.39,y+1.01,z-.105,.054,.157,.069,'#454844');
  }
  const p=buf('metal',x,z),color=lin('#aaa999');
  for(let i=0;i<4;i++){
    const X=b-1.78*(i+1);
    box('metal',X,y-.17,z-.035,.04,3.08,.053,trim);
    for(const s of [1,-1]){
      const edge=(t,h)=>[X+1.78*t,y+1.45+s*(t-.5)*2.53+h,z-.041];
      p.quad(edge(0,-.022),edge(0,.022),edge(1,.022),edge(1,-.022),[0,0,-1],uv,color);
    }
  }
}

// The narrow south gate is shut in both May 2017 views. The two leaves
// meet over the paving. The playable entrance stays on 晋福路.
function courtGate({box,ground,walls},left,right){
  const z=68,y=ground((left+right)/2,z),black='#252627';
  walls.push([left,z,right,z]);
  for(const [i,x] of [left,right].entries()){
    box('white',x,y-.24,z,.62,3.38,.62,white);
    box('white',x,y+2.73,z,.71,.09,.71,trim);
    box('white',x,y+3.14,z,.82,.16,.82,white);
    box('white',x,y+3.30,z,1,.094,1,trim);
    if(i)box('metal',x,y+1.69,z+.325,.42,.204,.032,'#e1bd45');
    const dir=i?-1:1,X=x+dir*.31,w=(right-left)/2-.32;
    for(const h of [.22,1.06,2.24])box('metal',X+dir*w/2,y+h,z,w,.076,.064,black);
    for(let j=0;j<=13;j++){
      const t=j/13,d=j===0||j===13?.067:.031;
      box('metal',X+dir*(.04+t*(w-.08)),y+.16,z,d,2.23,d,black);
    }
  }
}

// Match the existing 4.79 m fence subdivision. Span the corner with the
// room wall instead of putting iron bars across the row of street doors.
export function trackEdge(env){
  const {box,fence,ground,buf,lin,walls}=env;
  const [[west,z],[east]]=trackRooms[1],step=4.79,left=-651.6,right=-647.4;
  fence([[-693.6,-121],[-794,-121],[-794,68],[left,68]],2.05,step);
  courtGate(env,left,right);
  fence([[right,68],[-500,68],[-500,-121],[east,-121]],2.05,step);
  fence([[west,-121],[-682.4,-121]],2.05,step);
  for(const x of [east,west])walls.push([x,-121,x,z]);
  for(const room of trackRooms)room.forEach((v,i)=>walls.push([...v,...room[(i+1)%room.length]]));
  southRoom(env);northRoom(env);
  // Dark circular castings and milky lenses on the outer faces of the piers.
  const bronze=lin('#39322b'),milk=lin('#efe8cd');
  for(const [x,Z,dx,dz,L] of [[left,68,1,0,0],[right,68,1,0,-500-right],[-500,68,0,-1,189]]){
    const count=Math.max(1,Math.round(L/step));
    for(let j=0;j<count;j++){
      const X=x+dx*j*L/count,T=Z+dz*j*L/count;
      // Low rendered masonry below the bars follows the grade pier by pier.
      if(L){
        const w=L/count,u=X+dx*w/2,v=T+dz*w/2;
        box('white',u,ground(u,v)-.15,v,dx?w:.305,.49,dz?w:.305,white);
      }
      const gate=X===right||X===left;
      const Y=ground(X,T)+(gate?2.18:1.68),p=buf('plain',X,T);
      const dot=(a,r,d,c)=>{
        const u=r*Math.cos(a);
        return p.v(X+dx*u-dz*d,Y+r*Math.sin(a),T+dz*u+dx*d+(gate?.1:0),-dz,0,dx,0,0,...c);
      };
      const k=dot(0,0,.257,milk);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        dot(a,.103,.246,milk);dot(a,.158,.225,bronze);
        const l=k+1+i*2,r=k+1+(i+1)%8*2;
        p.tri(k,l,r,l,l+1,r+1,l,r+1,r);
      }
    }
  }
}

// The worn centre and greener ends persist in several aerial editions.
// Paint on the original field canvas, with a fixed local scatter so the
// pitch does not change the random sequence for buildings or pedestrians.
export function fieldGrass(g){
  g.save();g.clip();
  let seed=1736;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function scuff(x,z,w,d,c){
    g.save();g.translate(x,z);g.scale(w,d);
    const t=g.createRadialGradient(0,0,0,0,0,1);
    t.addColorStop(0,c);t.addColorStop(1,'#b0976500');
    g.fillStyle=t;g.fillRect(-1,-1,2,2);g.restore();
  }
  scuff(41,84,45,93,'#b29a69ec');
  for(let i=0;i<165;i++){
    scuff(9+rand()*74,18+rand()*133,2+rand()*9,1.3+rand()*8,
      i%4?'#ceae7d61':'#36543369');
  }
  for(const z of [35.2,144])scuff(46,z,12,4,'#cfb888cf');
  g.restore();
}

export function trackCorners(g){
  // The blue and green pockets are tucked against the north bend.
  g.fillStyle='#638779';g.fillRect(0,0,92,170);
  g.fillStyle='#399ca7';g.fillRect(0,0,20,15.5);
  g.fillStyle='#318777';g.fillRect(72,0,20,19.8);
  g.fillStyle='#b46550';g.fillRect(0,15.5,13,137);
  g.fillRect(79,19.8,13,131);
  // The southern return has two low, dark planted beds.
  g.fillStyle='#44634a';
  for(const x of [1.1,4.36])g.fillRect(x,153.25,2.47,5.41);
}

// Called with the infield outline still current. The dark band and pale
// border at the turf edge are visible at 0:27 in BV1TYTuzMEFK.
export function sprintLanes(g){
  g.strokeStyle='#dad7bd';g.lineWidth=.54;g.stroke();
  g.strokeStyle='#50595a';g.lineWidth=.29;g.stroke();
  g.strokeStyle='#c4beac';g.lineWidth=.07;g.setLineDash([.07,.52]);g.stroke();g.setLineDash([]);

  // Tangents continue past both bends. The west finish is transverse,
  // not a set of staggered marks terminating in the middle of the straight.
  g.fillStyle='#f8e6c7';g.font='bold .92px sans-serif';
  for(let i=0;i<=6;i++){
    const x=.7+1.21*i;
    for(const [X,a,b] of [[x,18,149],[92-x,23,147]]){
      g.fillRect(X-.04,a,.08,46-a);
      g.fillRect(X-.04,124,.08,b-124);
    }
    if(i===6)break;
    g.fillText(String(6-i),x+.35,123.36);
    g.fillRect(x+.34,121.1,.53,.107);
  }
  for(const z of [24,124])g.fillRect(.66,z,7.34,.138);
}

// A narrow brick apron between the service doors and the 晋福路 path.
// Keep the trees at its outer edge, clear the hedge in front of the doors.
export const apronLift=z=>.098+.162*Math.max(0,Math.min(1,(-z-122.4)/1.07));
export const onApron=(x,z)=>z<=-120.4&&z>=-123.47&&x>=-527.3&&x<=-508.3;
export function serviceApron({ground,buf,lin}){
  const b=buf('pave',-518,-122),clay=lin('#af8071'),edge=lin('#c6b3a2');
  const point=(x,z)=>[x,ground(x,z)+apronLift(z),z];
  for(let i=0;i<16;i++)for(const [z,Z,c] of [[-123.47,-122.4,edge],[-122.4,-120.4,clay]]){
    const x=-527.3+19*i/16,X=x+19/16;
    const q=[point(x,z),point(x,Z),point(X,Z),point(X,z)];
    b.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.44,z*.44]),c);
  }
}
