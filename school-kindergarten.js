// Eastern court of the lower school. The aerial resolves the bow, blue
// surface, circular pad and equipment footprint. See docs/kindergarten.md.
import {groundFinish} from './school-ground.js';
import {playFrame,westTower as left,eastTower as right,towerZ as z} from './dorm-plan.js';
import {kindergartenLink} from './school-kindergarten-link.js';
import {sportsToys,awardsBay} from './school-kindergarten-sports.js';
const lift=.081,west=343,east=364.4,north=-55,south=-32;
const white='#f3f1e8',stone='#d7d2c8',teal='#28a2ae',steel='#c1cbca',ink='#344d58';
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function kindergartenLift(x,z){
  return x>=west&&x<=east&&z>=north&&z<=south?lift:0;
}

function pad(g,w,d){
  g.fillStyle='#d4c5b2';g.fillRect(0,0,w+1,d+1);
  // Blue square rubber tiles and the yellow border beside the gallery.
  g.fillStyle='#71aec5';g.fillRect(.69,.69,w-1.38,d-1.38);
  g.fillStyle='#edbf61';g.fillRect(1.12,1.12,w-2.24,d-2.24);
  g.fillStyle='#3b8bbb';g.fillRect(1.39,1.39,w-2.78,d-2.78);
  // Circles are in local court metres. A slightly paler edge separates
  // the safety surface from the blue rubber around it.
  for(const [r,c] of [[5.41,'#7196b2'],[5.28,'#804743'],[4.97,'#693e42']]){
    g.fillStyle=c;g.beginPath();g.arc(9.94,12.17,r,0,Math.PI*2);g.fill();
  }
  for(let i=0;i<8;i++){
    g.fillStyle='#1a22300e';
    const e=.87+i*.162;
    g.fillRect(0,0,e,d);g.fillRect(w-e,0,e,d);
    g.fillRect(e,0,w-e*2,e);g.fillRect(e,d-e,w-e*2,e);
  }
  // The yellow line returns around the projecting frame, February 2024.
  g.fillStyle='#edbf61';g.fillRect(7.37,1.12,6.66,.568);
  g.fillStyle='#82bbcf';g.fillRect(7.62,.61,6.16,.89);
  // The small wheels and balls sit just outside the north gallery.
  for(const [x,z,r,h] of [[9.58,1.77,.2,.33],[10.45,1.77,.35,.4],
    [11.29,1.7,.26,.16],[11.87,1.69,.19,.09],[12.57,1.67,.31,.15]]){
    for(let i=1;i<=4;i++){
      g.beginPath();g.ellipse(x,z,r*i/4,h*i/4,0,0,Math.PI*2);
      g.fillStyle='#1124442f';g.fill();
    }
  }
  // The awards gallery stands on the tan strip behind the border.
  g.fillStyle='#3522204f';g.fillRect(9.29,.452,2.82,.852);
  for(const x of [7.044,14.356]){
    g.beginPath();g.ellipse(x,1.26,.336,.31,0,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#deb64d';
  for(let i=0;i<8;i++){
    g.beginPath();g.ellipse(8.39+i*1.5,3.39,.077,.077,0,0,Math.PI*2);g.fill();
  }
  // Soft contact shadows keep the platforms legible in flat light.
  g.fillStyle='#271b273d';
  for(const [x,z,r,h] of [[9.97,11.17,2.97,1.27],[8.42,13.48,.72,1.94],[13.66,11.17,1.75,.72],[8.42,9.49,.82,1.22]]){
    for(let i=1;i<=6;i++){
      g.beginPath();g.ellipse(x,z,r*i/6,h*i/6,0,0,Math.PI*2);
      g.fill();
    }
  }
}

// White square piers, double rails, shaded teal fascias and inset classroom
// windows use the detailing of the adjoining lower elementary courtyard.
function galleries(W,Y){
  const step=3.68;
  function row(x,z,X,Z,count,bow=false,above=false){
    const front=z===north&&Z===north;
    const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L,yaw=Math.atan2(-dz,dx);
    const pitch=L/count,out=bow?.51:1.17;
    const P=(u,y,d)=>[x+dx*u-dz*d,Y+y,z+dz*u+dx*d];
    const box=(u,y,d,w,h,b,c=white,m='plain')=>W.box(m,...P(u,y,d),w,h,b,c,yaw);
    const panel=(u,y,d,w,h,c,m='plain')=>{
      const l=u-w/2,r=u+w/2;
      W.buf(m,x,z).quad(P(l,y,d),P(r,y,d),P(r,y+h,d),P(l,y+h,d),
        [-dz,0,dx],uv,Array.isArray(c)?c:W.lin(c));
    };
    const glass=(u,y,d,w,h,n)=>{
      panel(u,y-.036,d-.021,w+.105,h+.072,ink);
      panel(u,y,d,w,h,[.65,.81,.86],'foyer');
      if(n===5){
        for(const f of [-.25,-.11,.11,.25])panel(u+w*f,y,d+.016,.052,h,steel);
        // Project the two narrow top-hinged panes. The opening direction
        // follows the graduation arcade. The tilt is approximate.
        for(const side of [-1,1]){
          const leaf=(a,b,A,B,col,m='plain')=>{
            const pt=(s,t)=>P(u+w*(side*.18+s),y+h*(.75-.22*t),d+.042+.16*t);
            const length=Math.hypot(.16,.22*h);
            W.buf(m,x,z).quad(pt(a,B),pt(A,B),pt(A,b),pt(a,b),[0,.16/length,.22*h/length],
              uv,typeof col==='string'?W.lin(col):col);
          };
          leaf(-.061,.085,.061,.916,[.55,.69,.78],'foyer');
          for(const a of [-.068,.061])leaf(a,0,a+.007,1,steel);
          for(const b of [0,.916])leaf(-.061,b,.061,b+.085,steel);
        }
      }else for(let k=1;k<n;k++)panel(u+w*(k/n-.5),y,d+.016,.052,h,steel);
      for(const f of front&&y<step?[.25,.5,.75]:[.335,.695])panel(u,y+f*h,d+.025,w,.052,steel);
    };
    // In plan the three-storey bow projects into the west of the yard.
    if(bow){
      const back=(x+X)/2-west;
      box(L/2,-.21,-back/2,L+.09,11.95,back+.119);
      const [a,,b]=P(L/2,0,.17);
      W.solid(a,b,L,.74,yaw);
    }else if(W.compact&&!front){
      // Compact's long wall repeats the neighbouring street windows.
      // Leave the ground-level opening in the south return clear.
      const bottom=above?3.36:-.095;
      panel(L/2,bottom,.045,L,11.55-bottom,white);
    }
    for(let i=0;i<count;i++){
      const u=(i+.5)*pitch,b=bow||above;
      for(let j=above?1:0;j<3;j++){
        // The first ground-floor window gives way to the lawn passage.
        if(front&&!i&&!j)continue;
        const y=step*j,d=bow?.198:.115,w=b?pitch*.713:pitch*.552;
        // The curved wall already closes each bay behind its coloured face.
        if(bow&&j===1)panel(u,y-.15,.1565,pitch-.05,3.75,teal);
        const awards=front&&i===1&&!j;
        if(awards){
          // In both the 2021 awards portrait and 2024 dragon dance,
          // doors flank the same centred five-part window.
          glass(u,y+.846,d,3.586,1.912,5);
          for(const s of [-1,1]){
            const v=u+2.57*s;
            panel(v,y,.07,1.014,2.41,'#b99555');
            panel(v,y+.025,.092,.935,2.341,'#223541');
            panel(v,y+.041,.116,.714,2.295,s<0?'#996d38':'#254b5b');
            panel(v,y+.998,.126,.226,1.106,'#202e36');
          }
          // 2021 awards portrait. A pale landscape to the left, a dark
          // plaque above a switch plate on the right. No legible text.
          panel(u-1.95,1.28,.136,.19,.157,'#9ac4d0');
          panel(u-1.95,1.28,.143,.19,.061,'#709d61');
          panel(u+1.951,1.368,.136,.147,.058,'#243749');
          panel(u+1.951,1.271,.136,.129,.077,white);
          panel(u+1.951,1.28,.142,.068,.043,'#88aabd');
          // Red indicator and pale box left of the brown door, February 2024.
          const v=u-3.323;
          panel(v,2.059,.12,.18,.239,steel);
          panel(v,2.077,.128,.158,.21,white);
          panel(v,2.146,.134,.071,.079,ink);
          panel(v,2.298,.128,.119,.034,ink);
          panel(v,2.332,.134,.097,.092,'#bf3137');
          continue;
        }
        glass(u+(b?0:.43),y+.846,d,w,1.912,b?3:6);
        if(!b){
          const v=u-pitch*.371;
          panel(v,y,.07,1.126,2.65,ink);
          panel(v,y+.05,.092,1.043,2.55,'#24797c');
          panel(v,y+.997,.121,.465,1.295,'#324f54');
          panel(v+.427,y+.844,.127,.055,.326,steel);
        }
        if(!j&&!b&&(!front||i===2)){
          // The 2024 dragon dance shows two rows of pale sheets in the
          // right bay and clear glass at left. Other walls are inferred.
          for(let r=0;r<(front?2:1);r++){
            const h=y+.924+r*.478;
            if(front)panel(u+.43,h+.284,d+.037,w,.053,ink,'metal');
            for(let k=0;k<6;k++){
              const v=u+.43+(k-2.5)*w/6;
              panel(v,h,d+.049,.248,.322,k%2?'#f1ede1':'#d9e6ed','white');
              if(front)panel(v,h+.304,d+.055,.048,.041,steel,'metal');
            }
          }
        }
      }
    }
    for(let i=0;i<=count;i++){
      if(front&&(i===1||i===2)){
        const side=i===1?-1:1;
        const a=L/2+side*2.69;
        box(a,-.145,1.158,.846,7.515,.712);
        box(a,-.112,1.158,.87,.244,.735,stone);
        box(a,7.37,out,.526,3.732,.42);
        W.solid(x+a,z+1.158,.87,.735);
        const X=x+L/2+side*5.542;
        W.cyl('plain',X,Y-.067,z+out,.146,7.367,white,8);
        W.solid(X,z+out,.292,.292);
        continue;
      }
      const u=i===0?.284:i===count?L-.284:i*pitch;
      const w=bow?.336:.526;
      if(!above){
        // Return the last pier to the east jamb, clear of the passage.
        const d=X===east&&Z===south&&i===count?.32:out;
        box(u,-.145,d,w,11.247,.42);
        box(u,-.112,d,w+.059,.267,.477,stone);
        const [a,,b]=P(u,0,d);
        W.solid(a,b,w+.059,.477,yaw);
      }
      if(!bow)box(u,11.146,.67,.207,.274,1.88,stone);
    }
    if(front){
      box(L/2,6.874,1.151,6.226,.49,.704);
      box(L/2,3.286,1.04,8.542,.394,.799);
      box(L/2,3.68,1.04,8.542,.89,.797,teal);
    }
    for(const y of [step,2*step]){
      box(L/2,y-.28,out/2,L,.28,out+.345,stone);
      if(!bow){
        box(L/2,y-.273,out,L,1.125,.217,teal);
        for(const v of [.915,1.086])box(L/2,y+v,out,L,.055,.061,steel,'metal');
        const n=Math.ceil(L/1.58);
        // Both ends of each upright are concealed by the rail and
        // parapet. Retain the four outside faces in the same batch.
        const rails=W.buf('metal',x,z),colour=W.lin(steel);
        for(let i=0;i<n;i++){
          const t=(i+.5)*L/n;
          // Two uprights fall entirely inside the broad awards piers.
          if(front&&y===step&&Math.abs(Math.abs(t-L/2)-2.69)<.423-.024)continue;
          const [a,h,b]=P(t,y+.845,out);
          for(const [u,v] of [[0,1],[1,0],[0,-1],[-1,0]]){
            const pt=(s,k)=>[a+.024*(u+s*v),h+k,b+.024*(v-s*u)];
            rails.quad(pt(-1,0),pt(1,0),pt(1,.263),pt(-1,.263),[u,0,v],uv,colour);
          }
        }
      }
    }
    box(L/2,10.835,out/2,L+.053,.31,out+.534);
    box(L/2,11.54,.151,L+.028,.185,.363,stone);
  }
  row(west,north,east,north,3);
  row(east,north,east,south,3);
  row(360.5,south,west,south,3);
  row(east,south,360.5,south,1,false,true);
  const x=k=>west+1.32*(1-(k/3-1)**2),z=k=>south-23*k/6;
  for(let i=0;i<6;i++)row(x(i),z(i),x(i+1),z(i+1),1,true);
  // Clear the slab nose so it cannot cover the English line from below.
  W.sign(['祈福英语实验幼儿园','CLIFFORD KINDERGARTEN'],353.7,Y+4.123,-53.55,0,4.297,.739,
    {fg:'#fffbea',bg:'#21818b',pixelsPerMetre:71,fill:.83,glow:.32});
}

// Swept slides and folded canopies share the solid colour batch.
function play(W,y){
  const post='#196d72',gold='#ffc83b',amber='#d68320',red='#bf4934',blue='#276ea3';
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
    const radii=[[1.36,2.846],[1.46,2.948],[.776,3.213],[.11,X===left?3.847:3.624]];
    for(let j=0;j<4;j++){
      for(let k=1;k<radii.length;k++){
        const a=radii[k-1],b=radii[k];
        sheet(p(j+1,...a),p(j,...a),p(j,...b),p(j+1,...b),k===1?amber:gold);
      }
      sheet(p(j,1.36,2.846),p(j+1,1.36,2.846),p(j+1,.02,2.846),p(j,.02,2.846),'#c68732');
    }
    cyl(X,radii[3][1]-.047,z,.129,.205,red,8,.062);
  }
  for(let i=0;i<9;i++)box(352.97+(i-4)*.166,deck-.098,z,.158,.098,1.167,'#a76c45');
  function rail(x,v,across,c){
    for(const h of [deck+.06,deck+.887])
      box(x,h,v,across?1.548:.079,.082,across?.079:1.548,c);
    // The uprights meet closed rails, so their end caps are hidden.
    for(let i=-3;i<=3;i++)upright(x+(across?i*.19:0),v+(across?0:i*.19),
      deck+.13,deck+.892,.028,5,c);
  }
  for(const j of [-1,1])rail(352.97,z+j*.592,true,red);
  rail(left-.748,z,false,blue);
  for(const j of [-1,1])rail(right,z+j*.745,true,blue);
  const section=[[-.493,.042],[-.487,.258],[-.395,.315],[-.311,.243],[-.268,.051],
    [0,.017],[.268,.051],[.311,.243],[.395,.315],[.487,.258],[.493,.042],[.368,-.07],[-.368,-.07]];
  function slide(x,v,side,len){
    function row(t){
      const a=len*t,b=deck-(deck-.252)*t*t*(3-2*t);
      return section.map(([u,h])=>{
        const w=u*(1+.138*t**4),H=y+b+h*(1-.434*t**4);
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
    const X=side?x+len-.23:x,V=side?v:v+len-.23;
    box(X,.014,V,side?.128:.57,.24,side?.57:.128,post);
  }
  slide(left,z+.755,false,playFrame[1][3]);
  slide(right+.755,z,true,playFrame[2][2]);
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
      float px=max(w.x,w.y),r=length(q-vec2(9.94,12.17));
      bool inner=all(greaterThan(q,vec2(1.39)))&&all(lessThan(q,size-1.39));
      float rings=abs(r-5.41)<.07||abs(r-5.28)<.07||abs(r-4.97)<.07?1.:0.;
      if(rings>.5){
        // Redraw the three rims, which would otherwise show their texels.
        vec3 mat=vec3(.141,.048,.054);
        mat=mix(mat,vec3(.215,.058,.056),smoothstep(4.97-px*.5,4.97+px*.5,r));
        mat=mix(mat,vec3(.161,.304,.444),smoothstep(5.28-px*.5,5.28+px*.5,r));
        mat=mix(mat,vec3(.044,.258,.497),smoothstep(5.41-px*.5,5.41+px*.5,r));
        diffuseColor.rgb=mat;
      }
      if(inner&&r>5.41){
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
  galleries(W,y);
  play(W,y-.013);
  sportsToys(W,lift);
  awardsBay(W,lift);
}
