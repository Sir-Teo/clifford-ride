// East side of 绿怡东路 behind its north gate, with the entrance to 千色园,
// May 2017. hongfu-mouth.js draws the barrier itself as it stood in 2022.
import {northPlayFrame} from './qianse-slides.js';
import {playhouses} from './luyi-playhouses.js';

const zinc='#a9acab',shade='#616663',ivory='#ecebe0',ink='#212828';
const fitted=r=>r?.n==='绿怡东路'&&r.w===9&&r.p.at(-1)?.[0]===99.9&&
  r.p.at(-2)?.join()==='99.7,-554.6';
const centre=z=>99.7-(z+554.6)*.2/42.9;

export function gateVerge(items,r){
  if(!fitted(r))return;
  for(const t of items){
    if(t.x<94||t.x>117||t.z< -584||t.z> -541)continue;
    if(t.k===4&&t.x===96.3&&(t.z===-575||t.z===-581.2)){
      t.x=103.01;t.z=t.z===-575?-544.1:-537.9;t.s=Math.PI;
    }
    if(t.x<105.8||t.x>109.9||t.k>2)continue;
    if(t.k===2){
      if(t.z> -563){t.x=108.13;if(t.z< -545.5)t.y=25.27}
      else t.x=109.94;
    }else if(t.z> -563){
      t.x=t.z< -555||t.z> -546?108.36:109.67;
      if(t.z< -545.5)t.y=25.13;
    }else{
      t.x=t.z===-575.3?110.28:108.94;
      if(t.z===-570)t.z=-569.1;
      if(t.z===-565.5)t.x=112.33;
    }
  }
}

function playground({ground,box,solid,sign,...rest}){
  const y=25.24,x=112.01,z=-554.07;
  box('plain',111.46,y-1.714,z,11.01,1.642,17.15,'#a29478');
  box('pave',111.46,y-.079,z,11.04,.079,17.16,'#b6aa91');
  solid(111.46,z,11.01,17.15);
  for(const dz of [-8.55,8.55]){
    box('white',111.46,y-.121,z+dz,11.12,.148,.237,'#ccc2af');
    box('hedge',111.46,y,z+dz*.96,10.65,.468,.63,[.82,.87,.54]);
  }
  // Return the tiled walls into the ungated pedestrian opening.
  for(const [Z,s] of [[-565.53,-1],[-563,1]]){
    const X=centre(Z)+6.08,wall=rest.buf('parkTiles',X,Z);
    const P=(d,h)=>[X+d,ground(X+d,Z)+h,Z];
    wall.quad(P(.02,-.062),P(1.76,-.062),P(1.76,1.32),P(.02,1.32),[0,0,-s],
      [[0,0],[.65,0],[.65,1],[0,1]],[1,1,1],undefined,[.51,.51,.97,.96]);
    box('plain',X+.926,ground(X+.926,Z)+1.281,Z+s*.127,1.674,.084,.291,'#928676');
    box('plain',X+.954,ground(X+.954,Z)-.066,Z+s*.157,1.621,1.383,.276,'#aba095');
    solid(X+.954,Z+s*.157,1.621,.282);
  }
  // These three little arches are behind the tiled wall of 千色园.
  playhouses({box,solid,...rest},x,y,z,-Math.PI/2,true);
  // Separate green regulations board near the white post. The fine
  // print is unresolved. Keep the face and supports tight to the wall.
  const board=-561.48,h=ground(105.72,board);
  box('metal',105.721,h+.62,board,.041,.714,1.36,'#14504a');
  for(const side of [-1,1])box('metal',105.719,h+.1,board+side*.697,.034,1.29,.034,zinc);
  const p=-558.03,G=ground(105.75,p);
  box('metal',105.727,G+.589,p,.041,.557,1.254,'#5b635b');
  sign('祈福千色园',105.695,G+.97,p,-Math.PI/2,1.194,.244,
    {fg:'#184f45',bg:'#bad6c8',glow:0,pixelsPerMetre:156});
  sign('',105.695,G+.725,p,-Math.PI/2,1.194,.25,{glow:0,pixelsPerMetre:188,bg:'#8db8bb',
    draw(g,w,h){
      // The low-resolution strip below the name reads as blue sky
      // over a roofline and a band of green. Omit the tiny caption.
      g.scale(w,h);
      const gradient=g.createLinearGradient(0,0,0,.72);
      gradient.addColorStop(0,'#bad6c8');gradient.addColorStop(.65,'#4998bc');
      gradient.addColorStop(1,'#c5d2bf');
      g.fillStyle=gradient;g.fillRect(0,0,1,1);
      for(let i=0;i<16;i++){
        g.fillStyle=i%3?'#4c6a4b':'#254a42';
        g.fillRect(i/16,.48+.17*Math.sin(i*1.38),.064,.53);
      }
      for(let i=0;i<9;i++){
        g.fillStyle=i%3?'#c4b99e':'#9a6246';
        g.fillRect(.146+i*.067,.64+.08*Math.cos(i*1.32),.063,.22);
      }
    }});
  for(const u of [-1,1])box('metal',105.705,G+.143,p+u*.631,.036,1.022,.039,shade);
}

export function luyiGate(W){
  if(!fitted(W.roads[580]))return;
  seventeenth(W);
  playground(W);
  northPlayFrame(W);
}

// The blue straight-ahead disk above a weathered 20 at 十七街.
function seventeenth({box,ground,cyl,sign,solid,buf,lin}){
  directionDiscs({ground,cyl,sign,solid,buf,lin},94.29,-557.84,.87);
  // Retaining pier and the low hedge visible around the blind corner.
  const u=93.41,v=-559.53,t=ground(u,v);
  box('plain',u,t-.113,v,.594,1.793,.604,ivory);
  box('plain',u,t+1.677,v,.711,.117,.719,'#c7c4aa');
  box('hedge',u,t-.06,v-1.497,.677,.723,2.414,[.83,.94,.72]);
  solid(u,v-1.197,.676,3.127);
}

export function directionDiscs({ground,cyl,sign,solid,buf,lin},x,z,a){
  const y=ground(x,z)+.19;
  const nx=Math.sin(a),nz=Math.cos(a);
  cyl('metal',x,y-.14,z,.041,2.87,ink,8);
  cyl('metal',x,y-.12,z,.084,.209,shade,8);
  solid(x,z,.14,.14);
  const b=buf('metal',x,z);
  for(const top of [false,true]){
    const h=y+(top?2.59:1.96),k=b.nv;
    for(let i=-1;i<24;i++){
      const d=i===-1?0:.292,t=i*Math.PI/12;
      b.v(x+nx*.054+nz*d*Math.cos(t),h+d*Math.sin(t),z+nz*.054-nx*d*Math.cos(t),
        -nx,0,-nz,0,0,...lin('#82867d'));
      if(i>=0)b.tri(k,k+1+((i+1)%24),k+1+i);
    }
    sign('',x+nx*.066,h,z+nz*.066,a,.59,.59,{glow:0,pixelsPerMetre:200,draw(g,w,h){
      g.scale(w,h);
      g.fillStyle=top?'#255188':'#ae6449';
      g.beginPath();g.arc(.5,.5,.5,0,7);g.fill();
      g.fillStyle='#ede7d4';
      if(top){
        g.beginPath();g.moveTo(.42,.9);g.lineTo(.42,.397);g.lineTo(.247,.56);
        g.lineTo(.247,.336);g.lineTo(.5,.068);g.lineTo(.753,.336);
        g.lineTo(.753,.56);g.lineTo(.58,.397);g.lineTo(.58,.9);g.fill();
      }else{
        g.beginPath();g.arc(.5,.5,.429,0,7);g.fill();
        g.scale(.01,.01);g.fillStyle=ink;g.font='700 47px sans-serif';g.fillText('20',50,52);
      }
    }});
  }
}
