// Eastern court of the lower school. The aerial resolves the bow, blue
// surface, circular pad and equipment footprint. See docs/kindergarten.md.
import {groundFinish} from './school-ground.js';
import {playFrame,westTower as left,eastTower as right,towerZ as z} from './dorm-plan.js';
import {kindergartenLink} from './school-kindergarten-link.js';
import {sportsToys,awardsBay} from './school-kindergarten-sports.js';
import {blueCourt} from './school-blue-court.js';
import {R,xc,zc,at,hall,court,sides,first,inHall} from './school-blue-plan.js';
const lift=.081,west=343,east=364.4,north=-55,south=-32;
const white='#f3f1e8',steel='#c1cbca',ink='#344d58';
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function kindergartenLift(x,z){
  return inHall(x,z)?lift:0;
}

// Half-metre rubber tiles. The mat and its pale ring step along the joints.
const tile=.5,tx=1.411,mat=[9.94,12.17],rim=5,halo=6.15;
function pad(g,w,d){
  g.fillStyle='#c9c4b9';g.fillRect(0,0,w+1,d+1);
  // The west border follows the bow of the arcade.
  const X=xc-west,Z=zc-north;
  const area=(e,c)=>{
    const a=Math.asin((Z-e)/(R+e));
    g.fillStyle=c;g.beginPath();g.moveTo(w-e,e);g.lineTo(w-e,d-e);
    g.arc(X,Z,R+e,a,-a,true);g.closePath();g.fill();
  };
  // Blue square rubber tiles and the yellow border beside the gallery.
  area(.12,'#71aec5');area(1.12,'#edbf61');area(1.39,'#3582b8');
  for(let i=0;i<39;i++)for(let j=0;j<41;j++){
    const x=tx+i*tile,z=tx+j*tile,r=Math.hypot(x+tile/2-mat[0],z+tile/2-mat[1]);
    if(r>halo)continue;
    g.fillStyle=r<rim?'#7b4b4e':'#86bdd8';g.fillRect(x,z,tile,tile);
  }
  for(let i=0;i<8;i++){
    g.fillStyle='#1a22300e';
    const e=.3+i*.162;
    g.fillRect(w-e,0,e,d);g.fillRect(0,0,w-e,e);g.fillRect(0,d-e,w-e,e);
  }
  // The yellow line returns around the projecting frame, February 2024.
  g.fillStyle='#edbf61';g.fillRect(7.0,1.12,7.4,.568);
  g.fillStyle='#82bbcf';g.fillRect(7.25,.5,6.9,1);
  g.fillStyle='#deb64d';
  for(let i=0;i<8;i++){
    g.beginPath();g.ellipse(8.39+i*1.5,3.39,.077,.077,0,0,Math.PI*2);g.fill();
  }
  // Soft contact shadows keep the platforms legible in flat light.
  g.fillStyle='#271b273d';
  for(const [x,z,r,h] of [[9.97,11.17,2.97,1.27],[8.42,13.48,.72,1.94],[13.66,11.17,1.75,.72],[8.42,9.49,.82,1.22],[16.2,8.1,1.7,.8]]){
    for(let i=1;i<=6;i++){
      g.beginPath();g.ellipse(x,z,r*i/6,h*i/6,0,0,Math.PI*2);
      g.fill();
    }
  }
}

// The north bay of the awards photographs, now set back under the gallery.
function awardsWall(W,Y){
  const z=hall.north,b=W.buf('plain',353.7,z),n=[0,0,1];
  const panel=(u,y,d,w,h,c,m)=>(m?W.buf(m,353.7,z):b).quad(...[[-1,0],[1,0],[1,1],[-1,1]]
    .map(([s,t])=>[353.7+u+s*w/2,Y+y+t*h,z+d]),n,uv,typeof c==='string'?W.lin(c):c);
  // In both the 2021 awards portrait and 2024 dragon dance, doors flank
  // the same centred five-part window.
  const w=3.586,y=.846,h=1.912,d=.115;
  panel(0,y-.036,d-.021,w+.105,h+.072,ink);
  panel(0,y,d,w,h,[.65,.81,.86],'foyer');
  for(const f of [-.25,-.11,.11,.25])panel(w*f,y,d+.016,.052,h,steel);
  for(const f of [.25,.5,.75])panel(0,y+f*h,d+.025,w,.052,steel);
  // Project the two narrow top-hinged panes. The opening direction
  // follows the graduation arcade. The tilt is approximate.
  for(const side of [-1,1]){
    const leaf=(a,b,A,B,col,m='plain')=>{
      const pt=(s,t)=>[353.7+w*(side*.18+s),Y+y+h*(.75-.22*t),z+d+.042+.16*t],l=Math.hypot(.16,.22*h);
      W.buf(m,353.7,z).quad(pt(a,B),pt(A,B),pt(A,b),pt(a,b),[0,.16/l,.22*h/l],uv,typeof col==='string'?W.lin(col):col);
    };
    leaf(-.061,.085,.061,.916,[.55,.69,.78],'foyer');
    for(const a of [-.068,.061])leaf(a,0,a+.007,1,steel);
    for(const b of [0,.916])leaf(-.061,b,.061,b+.085,steel);
    const v=2.57*side;
    panel(v,0,.07,1.014,2.41,'#b99555');
    panel(v,.025,.092,.935,2.341,'#223541');
    panel(v,.041,.116,.714,2.295,side<0?'#996d38':'#254b5b');
    panel(v,.998,.126,.226,1.106,'#202e36');
  }
  // 2021 awards portrait. A pale landscape to the left, a dark
  // plaque above a switch plate on the right. No legible text.
  panel(-1.95,1.28,.136,.19,.157,'#9ac4d0');
  panel(-1.95,1.28,.143,.19,.061,'#709d61');
  panel(1.951,1.368,.136,.147,.058,'#243749');
  panel(1.951,1.271,.136,.129,.077,white);
  panel(1.951,1.28,.142,.068,.043,'#88aabd');
  // Red indicator and pale box left of the brown door, February 2024.
  const v=-3.323;
  panel(v,2.059,.12,.18,.239,steel);
  panel(v,2.077,.128,.158,.21,white);
  panel(v,2.146,.134,.071,.079,ink);
  panel(v,2.298,.128,.119,.034,ink);
  panel(v,2.332,.134,.097,.092,'#bf3137');
  // The 2024 dragon dance shows two rows of pale sheets in the right bay.
  for(let r=0;r<2;r++){
    const h=1.03+r*.52;
    panel(7.4,h+.284,.1,3.5,.03,ink,'metal');
    for(let k=0;k<6;k++){
      const u=7.4+(k-2.5)*.56+.03*Math.sin(5*k+r);
      panel(u,h-.01*(k%3),.11,.248,.322,k%2?'#f1ede1':'#d9e6ed','white');
      panel(u,h+.3-.01*(k%3),.118,.048,.036,ink,'metal');
    }
  }
  W.sign(['祈福英语实验幼儿园','CLIFFORD KINDERGARTEN'],353.7,Y+first+.5,court.north-.03,0,4.297,.739,
    {fg:'#fffbea',bg:'#1f8f84',pixelsPerMetre:71,fill:.83,glow:.32});
}

// A frieze of small children below the south window. Original figures, the
// painted ones in the photograph are only a few pixels high.
function frieze(W,Y){
  const b=W.buf('plain',sides.sx,hall.south),z=hall.south-.032,n=[0,0,-1];
  const mark=(u,y,w,h,c,k=1,d=0)=>b.quad(...[[-1,0],[1,0],[k,1],[-k,1]].map(([s,t])=>[sides.sx+.5-u-s*w/2,Y+y+t*h,z-d]),n,uv,W.lin(c));
  mark(0,.17,3.1,.1,'#8fc06a');
  for(let i=0;i<7;i++){
    const u=(i-3)*.42+.05*Math.sin(i*4),c=['#d8574c','#3f7fc1','#f0b83c','#58a65e','#b8639f'][i*3%5],y=.24+.02*(i%3);
    for(const s of [-1,1]){mark(u+s*.035,y,.03,.1,'#38424e');mark(u+s*.1,y+.17+.03*(i%2),.09,.03,'#efc19a')}
    mark(u,y+.09,.16,.17,c,i%2?.55:.9,.002);
    mark(u,y+.26,.1,.1,'#efc19a',.9,.003);
    mark(u,y+.33,.12,.05,['#3b2a22','#20211f','#6b4023'][i%3],.7,.004);
  }
}

// Round palms in white pots at the stair, darker shrubs at the south frame.
function planting(W,Y){
  const plants=[];
  for(const s of [-1,1]){
    const [x,z]=at(s*2.55,-1.02);
    W.cyl('plain',x,Y-.02,z,.31,.44,'#e9e5da',10,.4);
    W.cyl('plain',x,Y+.4,z,.43,.07,'#f1eee5',10);
    W.solid(x,z,.72,.72);
    plants.push({x,z,k:2,s:1.02,lift:.4,c:[1.05,1.5,.5]});
    const X=sides.sx+s*4.15,Z=court.south-.45;
    W.cyl('plain',X,Y-.02,Z,.25,.36,'#8a5140',10,.33);
    W.solid(X,Z,.6,.6);
    plants.push({x:X,z:Z,k:2,s:.98,lift:.3,c:[.55,.8,.5]});
  }
  if(W.compact)return plants;
  // Flower pots hooked on a rail below the west windows.
  const leaf=W.buf('plain',hall.west,sides.z);
  for(const c of [-10.9,-4.6,4.6,10.9]){
    const x=hall.west+.22,z=sides.z+c;
    W.box('metal',x,Y+.72,z,.04,.04,3.2,ink);
    for(const k of [-1.5,1.5])W.box('metal',x-.1,Y+.72,z+k,.22,.04,.04,ink);
    for(let i=0;i<5;i++){
      const Z=z+(i-2)*.62+.07*Math.sin(i*3+c),h=.13+.03*Math.cos(i*5+c);
      W.cyl('plain',x+.02,Y+.63,Z,.07,h,['#9c5744','#d9d3c6','#7b4a3b'][(i+(c>0))%3],6,.1);
      for(let j=0;j<5;j++){
        const a=j*1.257+i,u=Math.cos(a),v=Math.sin(a),r=.13+.05*Math.sin(j*3+i);
        const p=(t,y,w)=>[x+.02+u*r*t-v*w,Y+.63+h+y,Z+v*r*t+u*w];
        const q=[p(.1,-.02,-.02),p(.1,-.02,.02),p(1,.1+.05*(j%2),.05),p(1,.1+.05*(j%2),-.05)],g=W.lin(['#4d7a3c','#6f9a48','#3b6234'][(i+j)%3]);
        leaf.quad(...q,[0,1,0],uv,g);
        leaf.quad(q[1],q[0],q[3],q[2],[0,-1,0],uv,g);
      }
    }
  }
  return plants;
}

// Hollow plastic blocks with a wavy bridge and steps, beside the pad.
function blocks(W,Y){
  const x=359.1,z=-46.9,r=.62,c=Math.cos(r),s=Math.sin(r),red='#d5342d',blue='#2f74c9',green='#2f9d4a';
  const box=(u,y,v,w,h,d,col,roll=0)=>W.box('plain',x+u*c+v*s,Y+y,z-u*s+v*c,w,h,d,col,r,0,roll);
  for(const u of [-1.15,-.3,.72]){
    const w=u>.5?.72:.3;
    box(u,.12,0,w,.3,.7,red);
    for(const e of [-1,1])for(const k of [-1,1])box(u+e*(w/2-.06),0,k*.27,.12,.13,.15,red);
    for(let i=0;i<(u>.5?6:3);i++)for(const k of [-1,1])box(u+(i-(u>.5?2.5:1))*.11,.15,k*.352,.05,.24,.02,'#b92923');
  }
  box(-.78,.42,0,.72,.05,.6,blue);
  const n=W.compact?6:9;
  for(let i=0;i<n;i++){
    const a=Math.PI*(i+.5)/n,l=.56*Math.sin(Math.PI/2/n)*1.1;
    box(.06-.28*Math.cos(a),.42+.26*Math.sin(a)-.025,0,l,.05,.6,blue,Math.PI/2-a);
  }
  for(let i=0;i<3;i++)box(1.2+i*.2,0,0,.21,.32-i*.1,.6,i%2?'#3aa957':green);
  box(-1.42,0,0,.2,.14,.5,green);
  W.solid(x+.12*c,z-.12*s,3.1,.72,r);
}

// Swept slides and folded canopies share the solid colour batch.
function play(W,y){
  const post='#21428c',gold='#ffc83b',amber='#e59a24',red='#c9372f',blue='#21428c';
  // The frame stands on a low black rubber base.
  W.box('plain',352.97,y+.004,z,5.2,.06,2.3,'#2c2b2e');
  const box=(x,h,z,w,H,d,c,...angles)=>W.box('plain',x,y+h,z,w,H,d,c,...angles);
  const cyl=(x,h,z,r,H,c,n=8,R=r)=>W.cyl('plain',x,y+h,z,r,H,c,n,R);
  const mesh=W.buf('plain',353,-43);
  function normal(a,b,d){
    const U=b.map((x,i)=>x-a[i]),V=d.map((x,i)=>x-a[i]);
    const n=U.map((_,i)=>U[(i+1)%3]*V[(i+2)%3]-V[(i+1)%3]*U[(i+2)%3]);
    const l=Math.hypot(...n);
    return n.map(k=>k/l);
  }
  function sheet(a,b,c,d,col){
    mesh.quad(a,b,c,d,normal(a,b,d),uv,W.lin(col));
  }
  // Stay in the close-detail tiles even when emitting indexed strips.
  const trim=(x,z)=>W.details?.batch('plain',x,z,W.Buf)??mesh;
  function upright(x,z,h,H,r,count,col){
    const m=trim(x,z),base=m.nv,c=W.lin(col);
    for(let j=0;j<count;j++){
      const a=j*2*Math.PI/count,u=Math.cos(a),v=Math.sin(a);
      for(const t of [h,H])m.v(x+r*u,y+t,z+r*v,u,0,v,0,0,...c);
      const i=base+2*j,k=base+2*((j+1)%count);
      m.tri(i,i+1,k+1,i,k+1,k);
    }
  }
  const deck=1.31;
  for(const X of [left,right]){
    box(X,deck-.128,z,1.633,.129,1.634,ink);
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=X+.759*i,v=z+.763*j;
      upright(x,v,-.022,2.965,.078,8,post);
      for(const h of [.02,deck-.138,deck+.926])cyl(x,h,v,.102,.128,amber,6);
    }
    // Faceted projecting eaves, alternating shallow and steep pitches.
    const p=(j,r,h)=>[X+r*Math.cos(j*Math.PI/2+Math.PI/4),y+h,z+r*Math.sin(j*Math.PI/2+Math.PI/4)];
    const radii=[[1.3,2.846],[1.36,2.948],[.74,3.37],[.05,3.8]];
    for(let j=0;j<4;j++){
      for(let k=1;k<radii.length;k++){
        const a=radii[k-1],b=radii[k];
        sheet(p(j+1,...a),p(j,...a),p(j,...b),p(j+1,...b),k===1?amber:k===2?'#f2bb3a':gold);
      }
      sheet(p(j,1.3,2.846),p(j+1,1.3,2.846),p(j+1,.02,2.846),p(j,.02,2.846),'#c68732');
    }
  }
  for(let i=0;i<9;i++)box(352.97+(i-4)*.166,deck-.098,z,.158,.098,1.167,'#a76c45');
  function rail(x,v,across,c){
    for(const h of [deck+.06,deck+.887])
      box(x,h,v,across?1.548:.079,.082,across?.079:1.548,c);
    // The uprights meet closed rails, so their end caps are hidden.
    for(let i=-3;i<=3;i++)upright(x+(across?i*.19:0),v+(across?0:i*.19),
      deck+.13,deck+.892,.028,5,c);
  }
  // Yellow crawl tube between the towers, red beams over it.
  {
    const n=W.compact?8:12,r=.43,h=deck+.47,a=left+.72,b=right-.72;
    const at=(x,i,k)=>[x,y+h+k*Math.cos(2*i*Math.PI/n),z+k*Math.sin(2*i*Math.PI/n)];
    for(let i=0;i<n;i++){
      sheet(at(a,i,r),at(a,i+1,r),at(b,i+1,r),at(b,i,r),gold);
      sheet(at(a,i+1,r-.03),at(a,i,r-.03),at(b,i,r-.03),at(b,i+1,r-.03),'#b98417');
      for(const [x,X] of [[a,a+.07],[b-.07,b]]){
        sheet(at(x,i,r+.05),at(x,i+1,r+.05),at(X,i+1,r+.05),at(X,i,r+.05),amber);
        sheet(at(x,i+1,r-.03),at(x,i+1,r+.05),at(x,i,r+.05),at(x,i,r-.03),amber);
        sheet(at(X,i,r-.03),at(X,i,r+.05),at(X,i+1,r+.05),at(X,i+1,r-.03),amber);
      }
    }
    for(const j of [-1,1])box(352.97,deck+.99,z+j*.762,1.5,.07,.07,red);
  }
  // Noughts and crosses. Nine yellow drums turn on three bars.
  for(let i=0;i<3;i++){
    const h=deck+.12+i*.29;
    box(left-.76,h+.1,z,.035,.035,1.5,blue);
    for(let j=0;j<3;j++){
      const v=z+(j-1)*.43;
      box(left-.76,h,v,.2,.25,.37,i+j&1?'#f6c231':gold);
      for(const s of [-1,1]){
        const X=left-.76+s*.104,p=(a,b)=>[X,y+h+.125+b,v-s*a];
        if((i*2+j)%3)for(const k of [-1,1]){
          sheet(p(k*.06-.014,-.06),p(k*.06+.014,-.06),p(k*.06+.014,.06),p(k*.06-.014,.06),ink);
          sheet(p(-.046,k*.06-.014),p(.046,k*.06-.014),p(.046,k*.06+.014),p(-.046,k*.06+.014),ink);
        }
        else for(const k of [-1,1])
          sheet(p(-.07,-k*.07-.016),p(.07,k*.07-.016),p(.07,k*.07+.016),p(-.07,-k*.07+.016),ink);
      }
    }
  }
  // Moulded yellow shields with a round window over each slide.
  for(const [X,v,across] of [[left,z+.76,true],[right+.76,z,false]])for(const k of [-1,1])
    box(X+(across?k*.64:0),deck,v+(across?0:k*.64),across?.25:.07,1,across?.07:.25,gold);
  rail(right,z+.745,true,red);
  const section=[[-.493,.042],[-.487,.258],[-.395,.315],[-.311,.243],[-.268,.051],
    [0,.017],[.268,.051],[.311,.243],[.395,.315],[.487,.258],[.493,.042],[.368,-.07],[-.368,-.07]];
  function slide(x,v,side,len){
    const path=typeof side==='function'&&side;
    function row(t){
      const a=len*t,b=deck-(deck-.252)*t*t*(3-2*t);
      return section.map(([u,h])=>{
        const w=u*(1+.138*t**4),H=y+b+h*(1-.434*t**4);
        if(path){
          const [X,Z,c,s]=path(t);
          return [x+X-s*w,H,v+Z+c*w];
        }
        return side?[x+a,H,v+w]:[x-w,H,v+a];
      });
    }
    // Share each pair of vertices along the run. The centred tangent
    // smooths the slope without rounding the creases across the trough.
    const m=trim(x,v),rows=Array.from({length:13},(_,i)=>row(i/12));
    for(let k=0;k<section.length;k++){
      const j=(k+1)%section.length,col=W.lin(k<2||k>7?amber:gold);
      for(let i=0;i<rows.length;i++){
        const a=rows[i][k],b=rows[i][j],base=m.nv;
        const lo=rows[Math.max(0,i-1)][k],hi=rows[Math.min(12,i+1)][k];
        const n=normal(a,b,hi.map((h,l)=>h-lo[l]+a[l]));
        for(const p of [a,b])m.v(...p,...n,0,0,...col);
        if(i)m.tri(base-2,base-1,base+1,base-2,base+1,base);
      }
    }
    const q=rows.at(-1);
    // Close the flared ends, following the trough rather than spanning it.
    q.push(q[12].map((v,i)=>(v+q[11][i])/2));
    for(const [a,b,c,d] of [[0,1,2,3],[0,3,4,12],[12,4,5,13],[13,5,6,11],[6,7,10,11],[7,8,9,10]])
      sheet(q[a],q[b],q[c],q[d],gold);
    const foot=path?path(.93):side?[len-.23,0]:[0,len-.23];
    box(x+foot[0],.014,v+foot[1],side?.128:.57,.24,side?.57:.128,post);
  }
  slide(left,z+.755,false,playFrame[1][3]);
  slide(right+.755,z,true,playFrame[2][2]);
  // A shorter chute bends away from the east tower on the other side.
  slide(right,z-.755,t=>{
    const r=1.5,a=Math.min(Math.PI/2,t*(Math.PI/2+.45)),rest=Math.max(0,t*(Math.PI/2+.45)-Math.PI/2)*r;
    return [r*(1-Math.cos(a))+rest,-r*Math.sin(a),Math.sin(a),-Math.cos(a)];
  },2.4);
  // Low, open access stair on the back of the first platform.
  for(let i=1;i<=7;i++)box(left,i*deck/8-.078,z-2.618+i*.246,1.16,.078,.253,i%2?gold:amber);
  for(const s of [-1,1]){
    const a=left+s*.549;
    for(const h of [-.124,.638])box(a,deck/2+h,z-1.684,.079,.096,2.277,post,0,-.614);
    for(let i=0;i<4;i++)cyl(a,deck*(i+.4)/4-.11,z-2.423+i*.476,.041,.83,post,6);
  }
  for(const footprint of playFrame)W.solid(...footprint);
}

export function makeKindergarten(W){
  // Interlocking half-metre rubber tiles and the round mat under the slides.
  groundFinish(W.patch(west,north,east,south,20,pad,lift),'acrylic',{sharp:true,name:'-pad',extra:`
    {
      vec2 q=groundPoint-vec2(${west.toFixed(3)},${north.toFixed(3)}),w=fwidth(q);
      vec2 size=vec2(${(east-west).toFixed(3)},${(south-north).toFixed(3)});
      float px=max(w.x,w.y);
      bool inner=all(greaterThan(q,vec2(1.39)))&&all(lessThan(q,size-1.39))&&
        length(q-vec2(${(xc-west).toFixed(3)},${(zc-north).toFixed(3)}))>${(R+1.39).toFixed(3)};
      if(inner){
        // Repaint the stepped mat, whose edges would show their texels.
        float r=length((floor((q-${tx})/${tile})+.5)*${tile}+${tx}-vec2(${mat.map(v=>v.toFixed(2))}));
        vec3 paint=r<${rim.toFixed(2)}?vec3(.198,.071,.076):vec3(.238,.509,.686);
        if(r<${halo.toFixed(2)})diffuseColor.rgb=mix(diffuseColor.rgb,paint,.72);
      }
      if(inner){
        vec2 t=(q-1.411)/.5,j=abs(fract(t+.5)-.5)*.5;
        // Short fingers lock each tile into the next.
        float key=.006*sign(sin(q.x*78.5)*sin(q.y*78.5))*resolved(.012,px);
        vec2 cut=vec2(paintLine(j.x+key,.004,w.x),paintLine(j.y+key,.004,w.y));
        diffuseColor.rgb*=(.94+.12*cellHash(floor(t)))*(1.-.42*max(cut.x,cut.y));
      }
    }
  `});
  const y=W.ground(353,-40)+lift;
  kindergartenLink(W);
  blueCourt(W,y);
  awardsWall(W,y);
  frieze(W,y);
  blocks(W,y);
  play(W,y-.013);
  sportsToys(W,lift);
  awardsBay(W,lift);
  return planting(W,y);
}
