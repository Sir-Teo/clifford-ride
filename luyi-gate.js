// North barrier and entrance to 千色园, May 2017. Both through arms
// are shown raised to keep the two moving lanes and the bike route open.
import {northPlayFrame} from './qianse-slides.js';
import {playhouses} from './luyi-playhouses.js';

const zinc='#a9acab',shade='#616663',ivory='#ecebe0',ink='#212828',red='#a62c33',amber='#e4b334';
const fitted=r=>r?.n==='绿怡东路'&&r.w===9&&r.p.at(-1)?.join()==='99.9,-597.5'&&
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

function island({box,cyl,ground,solid,sign},side){
  const z=-574.6,x=centre(z)+side*3.955;
  const Y=t=>ground(x,t)+.15;
  // Pale square tile caps, curved impact strips and black-yellow noses.
  box('plain',x,Y(z)-.162,z,.836,.328,7.46,'#b7b5a7',0,-.036);
  solid(x,z,.842,8.29);
  for(let i=-8;i<=8;i++){
    const Z=z+i*.439;
    for(const v of [-1,0,1])
      box('white',x+v*.275,Y(Z)+.164,Z,.265,.037,.431,i%3?'#e3dccb':'#d7d4c7',0,-.036);
  }
  for(const v of [-1,1]){
    const Z=z+v*3.73,y=Y(Z);
    cyl('plain',x,y-.15,Z,.418,.342,ivory,14);
    for(let j=0;j<9;j++){
      const a=(j+.5)*Math.PI/9;
      box('metal',x+Math.cos(a)*.416,y-.031,Z+v*Math.sin(a)*.416,
        .148,.22,.023,j%2?ink:amber,a*v-Math.PI/2);
    }
  }
  // Cabinets, card readers, dark display windows, lenses and safety posts.
  for(const v of [-1,1]){
    const Z=z+v*1.55,y=Y(Z);
    box('metal',x,y+.184,Z,.39,1.08,.35,'#999e9e');
    box('metal',x,y+1.244,Z,.43,.116,.35,'#514e49');
    box('metal',x,y+.208,Z,.42,.116,.35,shade);
    const post=Z+v*.7;
    cyl('metal',x,Y(post)+.16,post,.045,1.86,zinc,8);
    box('metal',x,Y(post)+1.04,post,.433,.315,.164,ink);
    box('metal',x,Y(post)+1.105,post+v*.087,.346,.189,.012,'#2b6947');
    for(let j=0;j<2;j++)box('white',x,Y(post)+1.136+j*.076,post+v*.099,
      j===0?.247:.303,.018,.014,'#72b98a');
    box('metal',x,Y(post)+1.869,post,.202,.181,.393,ivory,0,.24*v);
    box('metal',x,Y(post)+1.828,post+v*.196,.138,.135,.037,ink,0,.24*v);
    for(let j=0;j<5;j++){
      const end=z+v*3.72;
      cyl('metal',x,Y(end)+.18+j*.16,end,.043,.163,j%2?amber:ink,8);
    }
    // Keep the east pavement through to the booth open. Only the
    // west shoulder has room to walk around a lowered side arm.
    if(side===v){
      for(let j=0;j<10;j++)box('metal',x-side*.161,Y(Z)+1.13+.358*j,Z,
        .078,.36,.084,j%2?red:ivory);
    }else if(side===1){
      for(let j=0;j<5;j++)box('metal',x+.161,Y(Z)+1.13+j*.303,Z,
        .086,.306,.084,j%2?red:ivory);
    }else{
      for(let j=0;j<5;j++)box('metal',x+side*(.21+j*.303),Y(Z)+1.123,Z,
        .306,.082,.086,j%2?red:ivory);
      solid(x+side*.83,Z,1.57,.09);
    }
  }
  const a=x+.02*side,b=-569.37,y=Y(b);
  for(const s of [-1,1]){
    box('metal',a+s*.337,y,b,.032,1.031,.039,zinc);
    box('metal',a+s*.337,y,b,.038,.041,.52,zinc);
  }
  box('metal',a,y+.392,b,.66,.032,.031,zinc);
  box('metal',a,y+.63,b,.712,.45,.051,shade);
  solid(a,b,.706,.26);
  sign(['闸口开放时间','07:15-08:30','18:00-19:30'],a,y+.854,b+.03,0,.705,.428,
    {fg:'#e8eee8',bg:'#1e5a99',glow:0,pixelsPerMetre:245});
}

function cabin({box,cyl,ground,solid}){
  const x=106.76,z=-575.31,g=ground(x,z)+.346;
  box('plain',x,g-.743,z,2.22,.743,2.91,'#85827c');
  box('metal',x,g,z,2.06,1.07,2.71,zinc);
  box('foyer',x,g+1.048,z,2.017,1.25,2.664,'#496065');
  for(const m of [0,1.021,2.29,2.442])box('metal',x,g+m,z,2.13,.077,2.792,shade);
  for(const v of [-1,1]){
    for(const dz of [-1.32,0,1.32])
      box('metal',x+1.011*v,g,z+dz,.072,2.41,.082,zinc);
    if(v<0)for(let j=0;j<12;j++)box('metal',x-1.038,g+.068,z-1.22+.22*j,.026,.94,.019,'#828584');
    box('metal',x,g+1.086,z+v*1.343,.061,1.22,.076,zinc);
    box('metal',x,g+2.402,z+v*1.437,2.34,.093,.235,'#555954');
  }
  box('metal',x,g+2.31,z,2.343,.145,3.03,'#6b716c');
  solid(x,z,2.222,2.91);
  // Small galvanized signal post by the garden retaining wall.
  const X=104.98,Z=-564.57,Y=ground(X,Z);
  solid(X,Z,.17,.17);
  cyl('metal',X,Y+.19,Z,.067,4.17,ivory,9);
  box('metal',X,Y+4.23,Z,.237,.339,.194,ivory);
  box('metal',X,Y+4.02,Z+.142,.172,.155,.304,shade,0,.35);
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
  for(const s of [-1,1])island(W,s);
  cabin(W);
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
