// Clifford School gym, inside the vault on 5773. Survey fit, gallery links
// and limits of the reconstruction are in docs/badminton.md.
import {switches,firePoint} from './school-details.js';
import {DoubleSide,MeshLambertMaterial,RepeatWrapping,Vector3} from './lib/three.module.min.js';
import {graduationHall} from './school-hall-film.js';

export const hallViews=[
  [322.8,36.21,-361,302,7,67],
  [310.8,36.06,-380,331,5,70],
  [299.8,36.2,-392.24,178,4,64],
  [282.45,36.13,-376.6,58,7,66],
  [276.25,36.28,-359.3,49,3,66],
  [319.4,36.02,-376.7,269,18,73],
  [299.8,36.05,-382.35,180,3.5,62],
  [308.73,36.107,-358.26,36.87,34,26.5]
];

const X=299.8,Y=34.4,Z=-376.6;
const doorZ=15.17,westGap=[-doorZ-1.1,-doorZ+1.1];
const rows=[-9.5,9.5],courts=[-17,-8.5,0,8.5,17],windows=[-11.65,0,11.65];
const point=(x,h,z)=>[X+x,Y+h,Z+z];
const uv=[[0,0],[0,1],[1,1],[1,0]];
const steel='#6f7577',coal='#353938',silver='#b0b5af',white='#efece3';

// The ground reflections, hanging-light pools, perimeter shadow and floor
// seams stay below 1 MiB, even in the full profile. Court lines are geometry.
function finish(W,w,h,draw){
  const canvas=W.cv(w,h),g=canvas.getContext('2d');
  draw(g,w,h);
  return W.tx(canvas);
}
function floor(g,w,h){
  g.scale(w/50,h/40);g.translate(25,20);
  g.fillStyle='#618f7d';g.fillRect(-25,-20,50,40);
  for(let i=0;i<20;i++){
    g.fillStyle=i%2?'#f5fffa07':'#151c3005';
    g.fillRect(-25,-20+i*2,50,2);
    g.fillStyle='#21292222';g.fillRect(-25,-20+i*2,50,.045);
  }
  const light=(x,z,a,b,tone)=>{
    g.save();g.translate(x,z);g.scale(a,b);
    const c=g.createRadialGradient(0,0,0,0,0,1);
    c.addColorStop(0,tone);c.addColorStop(1,'#0000');
    g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore();
  };
  for(const x of windows){
    light(x,-17,6.9,16,'#e7f8ffac');
    light(x,-17,3.9,8,'#faffff81');
  }
  for(let i=-20;i<24;i+=5)for(let j=-16;j<=16;j+=5.4)light(i,j,4.8,5.4,'#ffffda2b');
  for(const s of [-1,1]){
    const edge=(x,z)=>{
      const c=g.createLinearGradient(x,z,x*.85,z*.85);
      c.addColorStop(0,'#15221897');c.addColorStop(.19,'#15221837');c.addColorStop(1,'#15221800');
      g.fillStyle=c;g.fillRect(-25,-20,50,40);
    };
    edge(s*25,0);edge(0,s*20);
    for(const x of windows)for(const t of [-1,1])
      light(x+t*3.42,s>0?19.09:-19.8,s>0?1.62:1.1,.98,'#192527bb');
    for(const x of courts)for(const z of rows){
      light(x+s*3.5,z,.95,.39,'#040f1485');
      light(x+s*3.5,z,.58,.17,'#050607b8');
    }
  }
  for(const [x,z,w,d] of [[-23.85,-10.99,1.63,2.39],[-19.84,-19.5,2.42,1.05]]){
    light(x,z,w,d,'#120e117a');
    light(x,z,w*.55,d*.64,'#140b19a8');
  }
  for(const x of [-9.83,9.83])light(x,18.966,1.25,1.36,'#052417bb');
  for(const x of [-20.65,-17.55,16.76,19.58])light(x,18.98,1.87,.85,'#0d221b97');
  let n=5773;
  const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  // Irregular drag marks where the rolling standards have been moved.
  for(const x of courts)for(const z of rows)for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      g.save();g.translate(x+3.51*s+.42*rand(),z+3*rand()-1.5);
      g.rotate(rand()-.5);g.fillStyle=i%3?'#292d332a':'#ecefdc39';
      g.fillRect(0,0,.051,.45*rand()+.14);g.restore();
    }
  }
  for(let i=0;i<15000;i++){
    g.fillStyle=i&1?'#13161d10':'#f8fff615';
    g.fillRect(49*rand()-24.5,39*rand()-19.5,.12,.084);
  }
}

function finishes(W){
  const add=(name,options)=>W.mats[name]=new MeshLambertMaterial({vertexColors:true,...options});
  add('gymFloor',{map:finish(W,512,410,floor)});
  add('gymPaint',{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  W.mats.gymWindow=W.frosted(.45);
  add('gymLamp',{emissive:0xfff5e4,emissiveIntensity:1.75});
  const net=finish(W,32,32,g=>{
    g.fillStyle='#fff';g.fillRect(0,0,32,2.6);g.fillRect(0,0,2.6,32);
  });
  net.wrapS=net.wrapT=RepeatWrapping;
  add('gymThread',{map:net,side:DoubleSide,transparent:true,depthWrite:false});
  const tile=finish(W,128,128,(g,w,h)=>{
    g.fillStyle='#fff';g.fillRect(0,0,w,h);
    g.fillStyle='#d9d9d6';g.fillRect(0,0,w,1);g.fillRect(0,0,1,h);
    g.fillRect(0,64,w,1);
    g.fillStyle='#aeadab';
    for(let i=0;i<128;i+=4)for(let j=0;j<128;j+=4)g.fillRect(i+2,j+2,1,1);
  });
  tile.wrapS=tile.wrapT=RepeatWrapping;
  add('gymTile',{map:tile});
}

function fabric(W){
  const box=(x,h,z,w,b,d,col,m='plain')=>W.box(m,...point(x,h,z),w,b,d,col);
  const cyl=(x,h,z,r,b,col,n=8,R=r,m='metal',caps=3)=>W.cyl(m,...point(x,h,z),r,b,col,n,R,caps);
  const bar=(a,b,w,col,h=w,open=false)=>W.beam('metal',new Vector3(...point(...a)),new Vector3(...point(...b)),w,h,col,open);
  const rect=(m,q,n,colour,map=uv,shade)=>W.buf(m,X,Z).quad(...q.map(p=>point(...p)),n,map,W.lin(colour),undefined,shade);
  return {box,cyl,bar,rect};
}

function courtPaint({rect}){
  const pad=(x,z)=>[x,.0015,z];
  rect('gymFloor',[[-25,0,-20],[-25,0,20],[25,0,20],[25,0,-20]],[0,1,0],'#ffffff',[[0,1],[0,0],[1,0],[1,1]]);
  const line=(a,b,c,d,w=.046,col='#fffbdd')=>{
    const k=w/(2*Math.hypot(a-c,b-d)),u=(b-d)*k,v=(c-a)*k;
    rect('gymPaint',[pad(a+u,b+v),pad(c+u,d+v),pad(c-u,d-v),pad(a-u,b-v)],[0,1,0],col);
  };
  const ink='#434968',mark=(...p)=>line(...p,.053,ink);
  const curve=(x,z,r,a=0,b=2*Math.PI)=>{
    const n=Math.ceil((b-a)*r*3.5),pt=t=>[x+r*Math.cos(t),z+r*Math.sin(t)];
    for(let i=0;i<n;i++)mark(...pt(a+(b-a)*i/n),...pt(a+(b-a)*(i+1)/n));
  };
  for(const x of [-11.65,11.65]){
    mark(x-7.5,0,x+7.5,0);curve(x,0,1.8);
    for(const s of [-1,1]){
      mark(x+s*7.5,-14,x+s*7.5,14);
      mark(x-7.5,s*14,x+7.5,s*14);
      mark(x-2.45,s*8.2,x+2.45,s*8.2);
      curve(x,s*8.2,1.8);
      const a=Math.acos(6.6/6.75),b=s>0?Math.PI:0;
      curve(x,s*12.425,6.75,b+a,b+Math.PI-a);
      for(const r of [-1,1]){
        mark(x+2.45*r,s*8.2,x+2.45*r,s*14);
        mark(x+6.6*r,s*(12.425-6.75*Math.sin(a)),x+6.6*r,s*14);
      }
    }
  }
  for(const x of courts)for(const z of rows)for(const s of [-1,1]){
    for(const d of [3.05,2.59])line(x+d*s,z-6.72,x+d*s,z+6.72);
    for(const d of [1.98,5.94,6.7])line(x-3.07,z+d*s,x+3.07,z+d*s);
    line(x,z+1.98*s,x,z+6.7*s);
  }
}

// Portable weighted bases sit outside the doubles lines. The centre of the
// head tape is 26 mm lower than it is at either post.
function wheel(rect,x,z,sign){
  const rim=(i,r,f)=>[x+r*Math.cos(i*Math.PI/5),.087+r*Math.sin(i*Math.PI/5),z+sign*f];
  for(let i=0;i<10;i++){
    const n=(i+.5)*Math.PI/5;
    rect('metal',[rim(i,.086,-.024),rim(i+1,.086,-.024),rim(i+1,.086,.032),rim(i,.086,.032)],
      [Math.cos(n),Math.sin(n),0],'#272b29');
    rect('metal',[rim(i,.086,.032),rim(i+1,.086,.032),rim(i+1,.037,.032),rim(i,.037,.032)],
      [0,0,sign],'#232725');
  }
  // Each flat decagon needs eight triangles, with no collapsed quads
  // at the axle. Reuse the perimeter of the hub and back of the tyre.
  for(const [r,f,col] of [[.037,.032,silver],[.086,-.024,coal]]){
    for(let i=1;i<8;i+=2)rect('metal',[0,i,i+1,i+2].map(k=>rim(k,r,f)),
      [0,0,sign*Math.sign(f)],col);
  }
}

function games({box,cyl,bar,rect}){
  for(const x of courts)for(const z of rows){
    const edge=(i,h=0,v=0)=>[x+(i-4)*3.05/4,1.524+.026*((i-4)/4)**2+h,z+v];
    for(let i=0;i<8;i++){
      rect('gymThread',[edge(i,-.76),edge(i+1,-.76),edge(i+1,-.035),edge(i,-.035)],
        [0,0,1],'#172325',[[0,0],[42,0],[42,40],[0,40]]);
      // Fold the white tape over the cord. The two hems follow the
      // net's sag exactly, including the joints nearest each post.
      const a=edge(i,0,.006),b=edge(i+1,0,.006),c=edge(i+1,0,-.006),d=edge(i,0,-.006);
      rect('plain',[a,b,c,d],[0,1,0],'#fffde7');
      rect('plain',[a,edge(i,-.035,.006),edge(i+1,-.035,.006),b],[0,0,1],'#fffde7');
      rect('plain',[c,edge(i+1,-.035,-.006),edge(i,-.035,-.006),d],[0,0,-1],'#fffde7');
    }
    for(const s of [-1,1]){
      const u=x+3.05*s;
      box(u+.37*s,.024,z,.84,.124,.32,'#30313f','metal');
      box(u+.49*s,.15,z,.402,.081,.277,'#454664','metal');
      box(u+.34*s,.151,z,.65,.026,.28,steel,'metal');
      box(u+.33*s,.093,z,.27,.058,.332,'#485e95');
      for(const o of [-1,1]){
        const t=z+o*.171;
        box(u+.68*s,.08,t,.162,.087,.035,steel,'metal');
        wheel(rect,u+.68*s,t,o);
      }
      // The shaft starts inside the base and ends inside its black collar.
      cyl(u,.145,z,.035,1.43,'#e8aa2c',8,.035,'metal',0);
      cyl(u,.161,z,.049,.208,'#c18e27');
      for(const h of [.75,1.48,1.544])cyl(u,h,z,.044,.037,coal);
      // Cheek plates, cords and tensioning cleat at the head of the post.
      for(const t of [-1,1]){
        box(u+.073*s,.184,z+.106*t,.117,.067,.024,silver,'metal');
        box(u+.09*s,1.264,z+.022*t,.036,.248,.016,coal,'metal');
      }
      bar([u+.01*s,1.538,z],[u+.09*s,1.436,z],.012,white);
      box(u+.073*s,1.425,z,.144,.032,.052,coal,'metal');
      box(u+.073*s,1.19,z,.081,.036,.076,silver,'metal');
      bar([u,.67,z],[u+.61*s,.206,z],.031,'#d39329');
      bar([u+.746*s,.125,z-.12],[u+.746*s,.125,z+.12],.046,steel);
    }
  }
}

// The narrow end walls catch separate pools from the last row of lamps.
// Sample the tint only at panel junctions. No additional texture or lights.
function panels(rect,s){
  const levels=[0,2.33,5.6,8.4,10.5,11.2,12.6,14];
  function tint(z,h){
    const y=Math.exp(-(((h-10.02)/1.46)**2)),near=Math.cos(z*Math.PI/5.38)**4;
    return .75-.2*h/14+(.067+.43*near)*y+.106*Math.max(0,(-z-13)/7);
  }
  for(let i=0;i<40;i++)for(let j=1;j<levels.length;j++){
    const z=i-20,y=levels[j-1],h=levels[j];
    // Cut the continuous tile backing too. It contributes to the
    // walking mask even where the lower wall finish hides it.
    let l=z,r=z+1;
    if(j===1&&s<0&&l<westGap[1]&&r>westGap[0]){
      if(l<westGap[0])r=westGap[0];else l=westGap[1];
      if(l>=r)continue;
    }
    const q=[[l,y],[r,y],[r,h],[l,h]];
    rect('gymTile',q.map(([u,v])=>[s*25,v,u]),[-s,0,0],'#fcf6f3',
      q.map(([u,v])=>[u*.7,v/1.4]),q.map(([u,v])=>tint(u,v)));
  }
}

function pushDoors(box,rect,s,x,u){
  const open=s<0&&u<0;
  const trim='#293d3d',stone='#b2aa9b';
  if(open){
    // Keep a strip of floor under the outer landing so the footprint
    // remains supported when the walk hands over at x = 274.8.
    rect('plain',[[-25.65,-.005,u-1.03],[-25.65,-.005,u+1.03],[-24.9,-.005,u+1.03],
      [-24.9,-.005,u-1.03]],[0,1,0],'#d8d6c9');
    box(-24.91,0,u,.34,.006,2.06,steel,'metal');
    box(-24.8,2.33,u,.4,.24,2.31,stone);
    box(x+.18,2.263,u,.11,.067,2.14,trim);
    for(const i of [-1,1]){
      box(-24.8,0,u+1.09*i,.4,2.33,.13,stone);
      box(x+.18,0,u+1.05*i,.11,2.263,.04,trim);
    }
  }else{
    box(x,0,u,.35,2.57,2.31,stone);
    box(x-.18*s,0,u,.11,2.33,2.14,trim);
  }
  for(const side of [-1,1]){
    // Rotate each assembled leaf a quarter turn into the gym. Both
    // the push rail and glass trim turn away from the clear passage.
    const part=(out,h,w,b,d,c,m='metal',along=0)=>{
      if(open)box(x+.746-along,h,u+side*(1.03+out),d,b,w,c,m);
      else box(x-(.25+out)*s,h,u+side*(.516+along),w,b,d,c,m);
    };
    part(0,0,.1,2.263,.992,'#225553');
    part(.057,1.29,.026,.818,.544,steel);
    part(.079,1.328,.025,.74,.48,'#e4f4ed','gymWindow');
    part(.074,.086,.057,.164,.96,steel);
    part(.1,.948,.111,.049,.917,silver);
    part(.088,1.617,.042,.026,.498,silver);
    for(const h of [.29,1.85])part(.073,h,.048,.133,open?.082:.034,silver,'metal',open?.529:.455);
    if(open){
      // The backs of the vision panels are now visible from the stairs.
      for(const [m,a,b,h,d,c] of [['metal',.978,.272,1.29,.818,steel],
        ['gymWindow',.975,.24,1.328,.74,'#e4f4ed']]){
        const z=u+a*side,l=x+.746-b,r=x+.746+b;
        rect(m,[[l,h,z],[l,h+d,z],[r,h+d,z],[r,h,z]],[0,0,-side],c);
      }
    }
    if(s<0){
      // 08:50.43, pale notices flanking the far west-wall door.
      const z=u+side*1.57;
      const slip=(x,y,r,h,c)=>rect('plain',[[x,y,z-r],[x,y,z+r],[x,y+h,z+r],[x,y+h,z-r]],[1,0,0],c);
      slip(-24.893,1.322,.121,.351,white);
      slip(-24.89,1.606,.097,.038,'#488b92');
      for(let j=0;j<3;j++)slip(-24.89,1.44+j*.046,.082,.012,steel);
    }
  }
}

function equipment({box,cyl,bar}){
  // A bench and equipment bags stay beyond the sidelines by the far exit.
  const indigo='#384468',canvas='#d9dbd3';
  box(-24.06,.424,-10.9,.587,.073,3.017,'#ba9461');
  for(const s of [-1,1]){
    box(-24.06,.374,-10.9+s*1.26,.482,.064,.059,steel,'metal');
    for(const r of [-1,1])box(-24.06+r*.193,.002,-10.9+s*1.26,.036,.384,.034,coal,'metal');
  }
  for(const [z,w,tint] of [[-11.8,.648,indigo],[-10.18,.421,'#383130']]){
    box(-24.06,.497,z,.351,.258,w,tint);
    box(-24.06,.746,z,.289,.044,w-.064,tint);
    box(-23.887,.522,z,.091,.192,w*.7,tint);
    box(-23.837,.668,z,.011,.02,w*.686,canvas);
    for(const s of [-1,1]){
      box(-23.861,.5,z+s*w*.29,.046,.236,.037,'#22242a');
      bar([-23.88,.733,z+s*w*.29],[-24.057,.905,z+s*.081],.022,coal);
    }
    box(-24.057,.888,z,.032,.034,.17,coal);
  }
  for(let i=0;i<4;i++){
    const x=-23.53+i*.125;
    cyl(x,.001,-11.95,.047,.374,i%2?indigo:canvas,7);
    cyl(x,.374,-11.95,.049,.022,coal,7);
    cyl(x,.066,-11.95,.049,.021,'#b69b57',7);
  }
  for(const z of [10.15,-7.18])for(const x of [-13.47,5.12]){
    cyl(x,0,z,.014,.021,'#dfc392',6);
    cyl(x,.02,z,.013,.059,white,9,.033);
    cyl(x,.066,z,.031,.009,'#d5d3c5',9,.033);
  }
}

// At 08:48–50 the wall steps out over seven shaded bays. The six
// piers line up with the shallow jambs already behind the equipment.
function endBays({rect,box}){
  const edges=[-24.9,-15.06,-8.24,-3.41,3.41,8.24,15.06,24.9];
  const half=x=>Math.abs(x)>16?0:Math.abs(x)===3.41?.84:.715;
  const face=(a,b,y,h,z,color,shade)=>rect('gymTile',[[a,y,z],[b,y,z],[b,h,z],[a,h,z]],
    [0,0,-1],color,[[a,y],[b,y],[b,h],[a,h]].map(([u,v])=>[u*.7,v/1.4]),shade);
  for(let i=1;i<edges.length;i++){
    const a=edges[i-1]+half(edges[i-1]),b=edges[i]-half(edges[i]);
    const narrow=b-a<4,front=narrow?19.08:18.83;
    // A warm pool from the pendants behind the flags and a light
    // falloff under the lintels, all baked into the vertex colours.
    const levels=[3.01,5.88,8.57,11.34];
    const light=(x,h)=>.67-.14*((2*x-a-b)/(b-a))**4+
      .49*Math.exp(-((x+1)**2+(h-8.6)**2)/7)-.09*(h>10);
    for(let j=0;j<4;j++)for(let k=1;k<levels.length;k++){
      const u=a+(b-a)*j/4,v=u+(b-a)/4,y=levels[k-1],h=levels[k];
      face(u,v,y,h,front,i===4?'#fbf2db':'#f6f3e9',[light(u,y),light(v,y),light(v,h),light(u,h)]);
    }
    rect('plain',[[a,3.01,front],[b,3.01,front],[b,3.01,19.83],[a,3.01,19.83]],
      [0,-1,0],'#aca694',uv,[1,1,.5,.5]);
    face(a,b,.075,2.14,19.796,'#c4b89d',[.41,.41,.31,.31]);
    face(a,b,2.14,3.01,19.796,'#cec9be',[.34,.34,.18,.18]);
    if(narrow){
      const x=b-.38;
      box(x,.32,19.738,.41,.204,.082,'#136649');
      box(x,.385,19.681,.26,.068,.034,'#75ef92','gymLamp');
    }
    if(i===edges.length-1)break;
    const x=edges[i],w=2*half(x);
    box(x,0,19.147,w,11.347,.846,'#e3ded3');
    box(x,.001,19.138,w+.012,2.135,.849,'#cabc9f');
    box(x,0,19.129,w+.021,.094,.852,'#766b5e');
  }
  for(const s of [-1,1]){
    // Small bracketed wall fittings above the outer recesses.
    const x=s*22.74;
    box(x,3.79,18.81,.195,.274,.067,steel,'metal');
    box(x,3.88,18.694,.084,.058,.224,coal,'metal');
    box(x,3.91,18.586,.138,.154,.306,silver,'metal');
    box(x,3.926,18.424,.109,.115,.029,coal);
    box(s*19.67-.96,2.39,19.69,.58,.241,.116,'#196346');
    box(s*19.67-.96,2.492,19.624,.352,.05,.036,'#8cf0a2','gymLamp');
  }
}

function shell({box,rect}){
  endBays({box,rect});
  // Keep the slim upper windows in line with the three outer window bays.
  for(const s of [-1,1]){
    const z=s*20;
    rect('gymTile',[[-25,0,z],[25,0,z],[25,14,z],[-25,14,z]],
      [0,0,-s],'#ece9e4',[[0,0],[36,0],[36,10],[0,10]],[.66,.66,.53,.53]);
    panels(rect,s);
    rect('plain',[[s*25,0,s*19.93],[-s*25,0,s*19.93],[-s*25,2.14,s*19.93],[s*25,2.14,s*19.93]],[0,0,-s],'#d8cbb1');
    const lengths=s<0?[[-20,westGap[0]],[westGap[1],20]]:[[-20,20]];
    // Keep the inner finish just proud of the landing's 90 mm wall.
    for(const [a,b] of lengths)box(s*24.95,0,(a+b)/2,.1,2.14,b-a,'#d8cbb1');
    for(const [h,b,col] of [[0,.09,'#777067'],[2.14,.047,'#cac5ba']]){
      box(0,h,s*19.935,50,b,.12,col);
      for(const [l,r] of lengths)box(s*24.93,h,(l+r)/2,.12,b,r-l,col);
    }
    if(s<0)for(const x of windows){
      for(const a of [-1,1]){
        box(x+a*3.41,0,z-s*.29,.78,13.8,.62,'#e4e0d9');
        box(x+a*3.41,0,z-s*.31,.82,2.13,.624,'#c6b99d');
        box(x+a*3.41,0,z-s*.314,.828,.091,.633,'#716b60');
      }
      for(const [h,H] of [[.92,2.32],[4.81,2.32],[8.7,2.32],[12.05,1.31]]){
        box(x,h-.095,z+.106,6.14,H+.186,.17,silver,'metal');
        box(x,h,z+.192,5.97,H,.039,'#d3f4fe','gymWindow');
        box(x,h-.12,z+.32,6.13,.12,.49,'#c1bab0');
        // Transoms meet both piers and return into the glass backing.
        function rail(v,w,col){
          const face=(a,d,c,e,n)=>rect('metal',[[x-3.02,a,d],[x+3.02,a,d],[x+3.02,c,e],[x-3.02,c,e]],n,col);
          const b=z+.19,f=z+.272;
          face(v,b,v,f,[0,-1,0]);face(v,f,v+w,f,[0,0,1]);face(v+w,f,v+w,b,[0,1,0]);
        }
        rail(h+H,.061,silver);
        const rails=H>2?[.31,.69]:[.5];
        for(const a of rails)rail(h+a*H,.041,'#83989b');
        // The glass, sill and header close three sides of each upright.
        // Dark joints are visible across the middle rows in the CIS photo.
        for(let j=-3;j<=3;j++){
          const u=x+j*.746,l=u-.02,r=u+.02,f=z+.261,b=z+.211;
          const face=(a,d,c,e,n)=>rect('metal',[[a,h,d],[c,h,e],[c,h+H,e],[a,h+H,d]],n,'#849999');
          face(l,b,l,f,[-1,0,0]);face(l,f,r,f,[0,0,1]);face(r,f,r,b,[1,0,0]);
          for(const a of rails){
            const v=h+a*H+.02,t=z+.275;
            rect('metal',[[u-.052,v-.04,t],[u+.052,v-.04,t],[u+.052,v+.04,t],[u-.052,v+.04,t]],[0,0,1],coal);
          }
        }
      }
    }
    // Flush return around each upper light and the fascia hiding
    // the terminal ends of the lattice over the clerestory.
    box(0,11.34,z-s*.219,50,.62,.38,'#544f50','metal');
    box(0,11.872,z-s*.32,50,.094,.5,steel,'metal');
    for(const b of [-1,1]){
      // Tall narrow side lights, green push doors and green exit boxes.
      const x=s*24.79,u=b*doorZ;
      pushDoors(box,rect,s,x,u);
      box(x-.216*s,2.513,u,.173,.277,.623,'#296c55');
      box(x-.216*s,2.34,u,.078,.087,1.92,silver,'metal');
      box(x-.311*s,2.56,u-.067,.041,.18,.113,white,'gymLamp');
      box(x-.311*s,2.631,u+.075,.041,.043,.14,white,'gymLamp');
      // Dark kick mat, emergency push button, lower guiding light.
      box(x-.88*s,.002,u,1.09,.011,2.13,'#465659');
      box(x-.88*s,.014,u,1.02,.009,2.03,'#39464a');
      box(x+.056*s,2.394,u-1.61*b,.068,.192,.184,'#9c3728');
      box(x+.018*s,2.44,u-1.61*b,.026,.097,.099,'#eb6f52');
      box(x+.013*s,.53,u-2.09*b,.144,.19,.421,'#207559','metal');
      box(x-.063*s,.587,u-2.09*b,.018,.042,.258,'#e5fafa','gymLamp');
      box(x,7.95,b*17.86,.452,3.17,.73,silver);
      box(x-.24*s,8.01,b*17.86,.062,3.05,.583,'#d7f4fe','gymWindow');
      for(let j=1;j<5;j++)box(x-.288*s,8+j*.617,b*17.86,.05,.038,.65,steel,'metal');
    }
    // Paired conduit running up to the end of the high utility rail.
    for(const a of [-.074,.074])box(s*24.77,0,-8+a,.082,12.39,.067,steel,'metal');
    for(let j=0;j<5;j++)box(s*24.767,.8+j*2.62,-8,.1,.043,.29,coal,'metal');
  }
  // Folded tan mats and low equipment bench against the window side.
  for(let i=0;i<3;i++){
    box(-19.9,.046+i*.121,-19.39,3.24,.123,.92,i===1?'#bd9d68':'#d0ae74');
    box(-19.9,.056+i*.121,-18.921,3.24,.021,.026,'#9b7d57');
  }
  for(const s of [-1,1])box(-19.9+s*1.21,0,-19.43,.067,.079,.96,coal,'metal');
}

function trusses({box,cyl,bar,rect}){
  const iron='#393b3d',duct='#636a6f';
  // Longitudinal members run right into the tiled end walls.
  const rail=(x,y,w,h,c)=>bar([x,y+h/2,-20],[x,y+h/2,20],w,c,h,true);
  for(let j=-24;j<=24;j++)rail(j,13.889,.135,.112,'#4b4e50');
  rect('plain',[[-25,14,-20],[25,14,-20],[25,14,20],[-25,14,20]],[0,-1,0],'#686b6d');
  // A double lattice hangs from each vaulted roof seam. Brace each
  // diamond in space as well as along the ceiling plane.
  for(let x=-25;x<=25;x+=5){
    const u=x*.98;
    for(const s of [-1,1]){
      rail(u+s*.26,13.65,.076,.091,steel);
      for(let j=-20;j<20;j+=4)for(const a of [-1,1])
        bar([u,12.19,j+2],[u+s*.26,13.69,j+2+a*2],.061,iron,.061,true);
    }
    rail(u,12.13,.119,.135,iron);
    for(let z=-18;z<19;z+=4)box(u,12.092,z,.2,.23,.212,duct,'metal');
  }
  for(let z=-20;z<=20;z+=2){
    box(0,13.71,z,50,.07,.075,steel,'metal');
    if(z%4){
      box(0,12.154,z,50,.083,.081,iron,'metal');
      for(let x=-24.5;x<24.4;x+=4.9)bar([x,12.2,z],[x+2.45,13.69,z-2],.059,steel);
    }
  }
  for(const x of [-16.9,15.6]){
    box(x,11.359,0,.33,.39,39.89,duct,'metal');
    for(let z=-19;z<=20;z+=3){
      box(x,11.338,z,.369,.421,.064,iron,'metal');
      box(x,11.68,z,.04,2.01,.043,steel,'metal');
      for(let j=0;j<5;j++)box(x,11.346,z-.16+j*.067,.264,.022,.031,coal,'metal');
    }
    for(let j=0;j<4;j++)box(x+.343+j*.086,11.692,0,.053,.102,39.81,steel,'metal');
  }
  // Two broader runs emerge either side of the flags at 08:49.
  for(const x of [-5.76,5.76]){
    box(x,11.06,-.27,.684,.402,38.69,duct,'metal');
    for(let z=-17;z<=18;z+=5){
      box(x,11.044,z,.708,.432,.048,iron,'metal');
      box(x,11.47,z,.041,2.241,.044,steel,'metal');
    }
  }
  for(let x=-20;x<=20;x+=5)for(let j=-3;j<=3;j++){
    const z=j*5.38;
    box(x,11.433,z,.032,2.34,.032,iron,'metal');
    // The socket sits inside the shade. Keep the visible lower lip
    // and luminous disc. All upper faces point away from the courts.
    cyl(x,11.223,z,.097,.243,duct,6,.097,'metal',0);
    cyl(x,11.078,z,.244,.177,'#b9afa4',10,.095,'metal',1);
    cyl(x,11.03,z,.229,.05,'#fffde6',10,.237,'gymLamp',1);
  }
}

export function makeBadminton(W){
  finishes(W);
  const room=fabric(W);
  courtPaint(room);
  shell(room);
  equipment(room);
  trusses(room);
  // By the double doors from the stair. Positions inferred.
  const wall={};
  for(const k of ['box','panel'])wall[k]=(m,x,y,z,...p)=>W[k](m,...point(x,y,z),...p);
  const u=westGap[1]+.62;
  switches(wall,-24.9,u,Math.PI/2,4,{y:1.34});
  firePoint(wall,-24.87,u+1.4,Math.PI/2,{alarm:false});
  games(room);
  graduationHall(W,room);
}
