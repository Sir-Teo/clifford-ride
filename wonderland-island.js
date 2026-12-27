// The triangular strip between Clifford Suites and 市广路. Coordinates
// follow the existing water outline and the bend at the top of 福华路.
import {basin} from './wonderland-basin.js';

// Leave a view of the steel from the T-junction. Move the original
// roadside trees to the flanks of the pool, preserving the seeded list.
const sideTrees=new Map([
  [577.2,[548.82,-1044.44]],[581.2,[556.38,-1037.04]],
  [588.4,[548.39,-1055.11]],[593.9,[555.23,-1054.96]],
  [600.2,[635.84,-1036.62]],[606.9,[638.79,-1027.58]],
  [612.4,[628.77,-1019.26]],[577.5,[568.86,-1029.51]],
  [580.1,[570.54,-999.28]],[601,[616.04,-991.34]],
  [599.5,[609.72,-987.41]],[598.5,[603.99,-978.54]],
  [597.6,[603.22,-972.23]]
]);
export function poolVerge(items){
  for(const t of items){
    if(t.x<574||t.x>615||t.z< -1026||t.z> -982)continue;
    if(t.k===0&&t.z!==-984.8&&sideTrees.has(t.x))[t.x,t.z]=sideTrees.get(t.x);
    if(t.k===2&&t.z< -1012&&t.x>=581&&t.x<610)t.z-=2.74;
  }
}

// A turf bank over the original recessed pond. Its outer edge dies
// into the terrain before the road, leaving the entire pavement clear.
function grassBank({buf,ground}){
  const [x,z,w,d]=basin;
  const sheet=buf('hedge',x,z),uv=p=>[p[0]*.22,p[2]*.22];
  for(let i=0;i<4;i++){
    const side=(i===0||i===3)?1:-1;
    function P(t,r){
      const u=(w/2+r*6.43)*(i%2?side:t),v=(d/2+r*4.32)*(i%2?t:side);
      const X=x+u+.83*v,Z=z+v-.14*u;
      const y=r===1?Math.max(ground(X,Z)-.11,21.6):22.54;
      return [X,y,Z];
    }
    // Start just inside the coping. The recessed central floor and
    // reflected shell remain clear of the top of the bank.
    for(let j=-16;j<16;j++){
      const t=j/16,u=(j+1)/16;
      for(const [inner,outer]of [[-.46,.03],[.03,1]]){
        const q=[P(t,inner),P(u,inner),P(u,outer),P(t,outer)];
        sheet.quad(...q,[0,1,0],q.map(uv),[1.38,1.32,.94],undefined,
          inner<0?[.73,.73,.85,.85]:[.85,.85,.98,.98]);
      }
      const outer=[P(u,1),P(t,1),P(t,1),P(u,1)];
      for(const p of outer.slice(2))p[1]-=2.2;
      sheet.quad(...outer,[i%2?side:0,0,i%2?0:side],[[0,0],[.5,0],[.5,1],[0,1]],[.87,.87,.6]);
    }
  }
}

function mast({cyl,box,ground,solid},x,z,yaw){
  const g=ground(x,z),ink='#3c4141';
  const block=(s,t,v,w,h,d,c,k=0,mat='metal')=>box(mat,
    x+s*Math.cos(yaw)+v*Math.sin(yaw),g+t,z+v*Math.cos(yaw)-s*Math.sin(yaw),w,h,d,c,yaw,k);
  cyl('metal',x,g-.18,z,.219,.617,'#8c9087',10);
  cyl('metal',x,g+.28,z,.113,10.85,ink,10,.065);
  solid(x,z,.45,.45);
  for(const y of [10.32,11.07]){
    block(0,y,0,2.29,.071,.084,ink);
    for(const s of [-.91,-.41,.41,.91]){
      block(s,y+.04,0,.048,.152,.059,ink);
      block(s,y+.144,0,.365,.238,.252,ink,-.41);
      block(s,y+.196,.117,.298,.188,.021,'#caf0ec',-.41,'poolLamp');
    }
  }
}

function booth({ground,box,solid}){
  const x=586.08,z=-1013.55,g=ground(x,z)+.19,trim='#c8bfad',body='#dfd9c9';
  box('plain',x,g-.29,z,1.99,2.849,1.866,body);
  for(const y of [.139,1.08,2.246,2.401])box('metal',x,g+y,z,2.048,.068,1.91,trim);
  box('metal',x,g+2.521,z,2.311,.125,2.155,body);
  for(const s of [-1,1]){
    box('foyer',x,g+1.122,z+s*.941,1.373,.932,.036,'#798c90');
    box('foyer',x+s*1.003,g+1.122,z,.034,.932,1.304,'#748688');
    for(const v of [-.697,0,.697]){
      box('metal',x+v,g+1.12,z+s*.97,.053,.969,.052,trim);
      box('metal',x+s*1.033,g+1.12,z+v,.053,.969,.052,trim);
    }
    for(const y of [.25,.851,2.058])box('metal',x,g+y,z+s*.97,1.471,.056,.065,trim);
  }
  solid(x,z,2.05,1.941);
}

export function silverGarden(site){
  grassBank(site);
  rightTurn(site);
  booth(site);
  for(const [x,z,a]of [[563.61,-1028.24,2.21],[577.79,-1057.27,.56],[619.58,-1043.93,-.96]])
    mast(site,x,z,a);
  // Clipped hedge behind the attendant and rounded topiary to its west.
  for(let j=-6;j<7;j++){
    const x=593.6+j*2.88,z=-1019.23+1.38*Math.cos(j*.28),g=Math.max(21.95,site.ground(x,z));
    site.box('hedge',x,g-2.09,z,2.951,2.99,.893,[.96,1.06,.68],.122*Math.sin(j*.28));
    site.solid(x,z,2.936,.916);
    if(j< -3)site.ball('hedge',x,g+.86,z,.894,[1.14,1.17,.73]);
  }
}

// Driver-facing plates on the black and faded yellow kerb. In the
// game road 191 is one way towards the east, matching the right arrow.
function rightTurn({box,buf,ground,cyl,sign,solid,lin}){
  const yaw=Math.atan(4.4/26.9),c=Math.cos(yaw),s=Math.sin(yaw);
  const P=(d,t=0)=>[593.9-s*d+c*(4.19+t),-979.8-c*d-s*(4.19+t)];
  const ink='#303334';
  for(let i=0;i<8;i++){
    const [x,z]=P(3.47+i*.844),y=ground(x,z)+.078;
    box('plain',x,y,z,.673,.247,.84,i%2?'#363531':'#d8b34e',yaw);
  }
  const [x,z]=P(9.03),g=ground(x,z)+.308;
  const [u,v]=P(6.42);
  solid(u,v,.663,6.713,yaw);
  cyl('metal',x,g,z,.039,2.436,ink,10);
  for(const [d,t,palette]of [[7.85,-.17,['#f3efe0','#ba6658']],[8.88,.205,['#d39f35',ink]]]){
    const [X,Z]=P(d,t);
    for(let i=0;i<5;i++)cyl('metal',X,g+i*.149,Z,.057,.152,palette[i%2],9);
  }
  const back=buf('metal',x,z),grey=lin('#95958b');
  for(const top of [false,true]){
    const Y=g+(top?2.31:1.59),k=back.v(x+.044*s,Y,z+.044*c,-s,0,-c,0,0,...grey);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,t=.342*Math.cos(a);
      back.v(x+.044*s+c*t,Y+.342*Math.sin(a),z+.044*c-s*t,-s,0,-c,0,0,...grey);
      back.tri(k,k+1+(i+1)%24,k+1+i);
    }
    sign('',x+s*.055,Y,z+c*.055,yaw,.69,.69,{glow:0,pixelsPerMetre:172,draw(g,w,h){
      g.scale(w,h);
      g.fillStyle=top?'#20558c':'#b74234';
      g.beginPath();g.arc(.5,.5,.5,0,7);g.fill();
      if(!top){
        g.fillStyle='#eee8da';g.beginPath();g.arc(.5,.5,.42,0,7);g.fill();
        g.translate(1,0);g.scale(-1,1);
      }
      g.fillStyle=top?'#f0ecda':ink;
      g.beginPath();g.moveTo(.28,.813);g.lineTo(.28,.305);g.lineTo(.58,.305);
      g.lineTo(.58,.153);g.lineTo(.848,.39);g.lineTo(.58,.627);
      g.lineTo(.58,.475);g.lineTo(.438,.475);g.lineTo(.438,.813);g.fill();
      if(!top){
        g.strokeStyle='#b74234';g.lineWidth=.085;
        g.beginPath();g.moveTo(.187,.187);g.lineTo(.813,.813);g.stroke();
      }
    }});
  }
}
