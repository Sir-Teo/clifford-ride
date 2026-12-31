// Presentation Theater, in Clifford Elementary's Photos Around Campus.
// The school photo looks from the front toward the stepped seating.
// Layout, extent and teaching platform are estimates. See docs/school-theatre.md.
import {DoubleSide} from './lib/three.module.min.js';

export const theatreViews=[
  [-1.379,1.589,2.153,146,-3,49],
  [0,1.55,7.771,0,-3,52],
  [4.643,1.271,2.406,243,-18,51],
  [-.067,1.538,8.115,135,-5,55],
  [.11,2.103,13.641,0,-4,55],
  [-.583,1.568,2.312,304,-12,55]
];
const pi=Math.PI,side=6.205,depth=14.516,height=3.996;
const entry=2.11,gap=.775,head=2.35,apron=1.78;
const cream='#eee7cf',ink='#272a32',brass='#a07545',steel='#aca597';
const desks=[3.152,4.334,5.516,6.698],pairs=[-3.286,-1.074,1.074,3.286];
const tiers=5,start=8.445,tread=.989,rise=.144;
// Descend between the seat banks, then take one of the five clear
// aisles to the strip of tile between the desks and teaching platform.
export function theatreExit(x,z,y){
  const a=Math.abs(x),s=Math.sign(x);
  if(y>.01)return a>.24?[0,13.67]:[0,8.11];
  if(z>7.7&&a>.14&&a<4.28)return [0,8.02];
  if(z>7.65&&a>5.02)return [4.7*s,7.94];
  if(z>2.61)return [a>3.1?s*4.7:a>1?s*2.18:0,2.37];
  if(z<(x<0?1.64:2.04)&&a>5.08)return [5.46*s,2.37];
}
const rect=(g,c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
function wash(g,x,y,w,h,col){
  g.save();g.translate(x,y);g.scale(w,h);
  const l=g.createRadialGradient(0,0,0,0,0,1);
  l.addColorStop(0,col);l.addColorStop(1,'#0000');
  rect(g,l,-1,-1,2,2);g.restore();
}

function surfaces({art,plane,panel,compact},b){
  // Tile seams, footprint shadows, wall grazers and cove lighting all
  // share the room's baked surfaces. No shadow maps or per-lamp draws.
  const size=compact?640:1056;
  art('tiles',size,size,(g,w,h)=>{
    g.scale(w/(2*side),h/depth);g.translate(side,0);
    rect(g,'#9a9f9c',-side,0,2*side,depth);
    for(let j=0;j<17;j++)for(let i=-11;i<11;i++){
      const c=['#bec3bf','#bfc5c3','#b9c0c0'][(j*2+i+12)%3];
      rect(g,c,i*.611+.002,j*.611+.002,.607,.607);
    }
    for(const x of pairs)for(const dx of [-.337,.337])for(const z of desks){
      const u=x+dx;
      for(const [a,r] of [[0,.476],[.493,.351]]){
        wash(g,u,z+a,r+.13,r,'#3c363277');
        for(const k of [-1,1])wash(g,u+k*(a?.149:.241),z+a,.112,.351,'#2521376f');
      }
    }
    for(const d of [-1,1]){
      for(let j=1;j<=6;j++)wash(g,d*5.644,j*1.491,1.6,1.57,'#ffeead48');
      wash(g,d*side,4.372,.576,9.146,'#33261f87');
      wash(g,d*5.817,7.332,.463,.368,'#231a1471');
    }
    wash(g,0,start,10.8,.632,'#211a116e');
    wash(g,0,apron-.05,8.49,.636,'#46322065');
    wash(g,-side,entry,2.41,.98,'#fffbd372');
  });
  plane('tiles',0,0,depth/2,side*2,depth);
  art('slats',compact?256:512,512,(g,w,h)=>{
    g.scale(w/512,h/512);
    rect(g,'#d3a458',0,0,512,512);
    for(let i=0;i<44;i++){
      const x=i*512/44;
      rect(g,i%3?'#a874360d':'#fffeba10',x,0,11,512);
      rect(g,'#935f2b38',x,0,1.7,512);
      rect(g,'#ffdf963e',x+1,0,1.3,512);
      for(let j=0;j<70;j++)rect(g,'#673e267a',x,j*7.53,1.8,3.12);
    }
    wash(g,256,0,298,332,'#fff2aee6');
    wash(g,256,39,104,159,'#ffffbb54');
    rect(g,'#70381f29',0,475,512,37);
  });
  for(const d of [-1,1]){
    // Stand the lining clear of the exterior tile face at world x=342.
    const n=7,w=depth/n,face=d<0?-side+.019:side;
    for(let i=0;i<n;i++){
      // The west entrance straddles two bays. Preserve the spacing of
      // the grooves and the original wash of light above the transom.
      if(d<0&&i<2){
        const cut=(a,b,y)=>{
          const u=i+1-a/w,v=i+1-b/w;
          panel('slats',face,y,(a+b)/2,b-a,height-y,pi/2,'#fff',
            [[v,y/height],[u,y/height],[u,1],[v,1]]);
        };
        if(!i){cut(0,entry-gap,0);cut(entry-gap,w,head)}
        else{cut(w,entry+gap,head);cut(entry+gap,2*w,0)}
      }else panel('slats',face,0,(i+.5)*w,w+.002,height,-d*pi/2);
      if(i%2===1){
        const y=d<0&&i===1?head+.094:0;
        b(d*(side-.046),y,w*i,.092,height-y,.415,'#c79a61');
        for(let j=0;j<7;j++)b(d*(side-.094),y,w*i-.19+.062*j,.017,height-y,.012,'#b58551');
      }
    }
    for(let i=0;i<6;i++){
      const x=side*((i+.5)/3-1);
      panel('slats',x,0,d>0?depth:0,side/3+.002,height,d>0?pi:0);
    }
    const plinth=(a,c)=>b(d*(side-.016),0,(a+c)/2,.036,.098,c-a,steel);
    if(d>0)plinth(0,depth);
    else{
      plinth(0,entry-gap-.09);plinth(entry+gap+.09,depth);
      for(const s of [-1,1]){
        b(-side+.052,0,entry+s*(gap+.045),.104,head,.09,'#79482c');
        b(-side+.106,0,entry+s*(gap+.064),.012,head,.025,'#aa6f43');
      }
      b(-side+.052,head,entry,.104,.094,2*gap+.18,'#79482c');
      b(-side+.106,head+.064,entry,.012,.025,2*gap+.18,'#aa6f43');
    }
  }
  // Plinths at the back rise by one shallow step per row.
  for(let i=0;i<=tiers;i++){
    const y=.019+Math.min(i,tiers-1)*rise,z=start+i*tread,d=i===tiers?depth-z:tread;
    b(0,0,z+d*.5,side*2,y,d,'#969f99');
    b(0,y-.013,z+.018,2*side,.016,.045,'#c4bba4');
    if(i<tiers)for(const t of [-1,1]){
      b(t*3.021,y,z+.574,4.943,.003,.643,'#666c66');
      b(t*.411,y,z+.046,.182,.004,.038,'#f3dd86');
    }
  }
}

// Rounded mouldings share this extrusion. The front and rear caps use
// the same atlas. The backrest leans away from the stage as it rises.
function moulding(W,x,y,z,w,h,d,r,cloth,col,lean=0){
  const {buf,lin,V}=W,desk=cloth==='writing',front=buf(desk?cloth:'upholstery'),rim=buf('plain');
  const face=lin('#ffffff'),edge=lin(col);
  const u=(a,b)=>desk?[.75*(a/w+.5),b/h]:[(cloth==='back'?.252:.749)-a/w*.488,b/h];
  const p=(a,b,t)=>desk?[x+a,y-t,z-b]:[x+a,y+b,z+b*lean+t];
  const corners=[];
  for(let i=0;i<4;i++){
    const a=i===1||i===2?w/2-r:r-w/2,b=i>1?h-r:r;
    for(let j=0;j<3;j++){
      const angle=(i-2)*pi/2+j*pi/4;
      corners.push([a+r*Math.cos(angle),b+r*Math.sin(angle)]);
    }
  }
  for(let i=0;i<12;i++){
    const a=corners[i],b=corners[(i+1)%12];
    const A=p(...a,0),B=p(...b,0),C=p(...b,d),D=p(...a,d);
    const normal=V(...B).sub(V(...A)).cross(V(...D).sub(V(...A))).normalize();
    // The desktop maps its depth downward, reversing the rim winding.
    if(desk)normal.negate();
    rim.quad(A,B,C,D,normal.toArray(),[[0,0],[1,0],[1,1],[0,1]],edge);
  }
  // Share the twelve rounded corners across all ten triangles of each cap.
  for(let t=0;t<2;t++){
    const n=desk?[0,t?-1:1,0]:V(0,lean,-1).normalize().multiplyScalar(t?-1:1).toArray();
    const underside=t&&desk,cap=underside?rim:front,start=cap.nv;
    for(const a of corners)cap.v(...p(...a,t*d),...n,...u(...a),...(underside?edge:face));
    for(let j=1;j<11;j++)cap.tri(start,start+j,start+j+1);
  }
}

function auditorium(W,b){
  const {art,beam,V}=W;
  // Cushioned seats face the front. The folded seat undersides are
  // perforated wood. Neighbouring seats share a single arm and standard.
  art('upholstery',512,256,(g,w,h)=>{
    rect(g,'#275288',0,0,256,h);
    for(let i=1;i<4;i++){
      rect(g,'#1d4674',i*64-1,23,2,233);
      rect(g,'#5273a7',i*64+1,23,2,233);
    }
    wash(g,138,186,219,172,'#5399cc74');
    const fade=g.createLinearGradient(0,0,0,95);
    fade.addColorStop(0,'#7596bf');fade.addColorStop(.48,'#38629c');fade.addColorStop(1,'#21426f');
    rect(g,fade,0,0,256,89);
    rect(g,'#232c3a',65,0,126,89);
    rect(g,'#515665',65,0,126,7);
    // The front row has a curved blue lip above the brown perforated
    // insert. Paint the rounded reveals on the existing seat atlas.
    rect(g,'#254473',256,0,256,h);
    for(const [y,c] of [[8,'#a37053'],[13,'#774a37']]){
      g.beginPath();g.moveTo(268,h);g.lineTo(268,y+20);
      g.quadraticCurveTo(384,y-18,500,y+20);
      g.lineTo(500,h);g.fillStyle=c;g.fill();
    }
    for(let j=0;j<13;j++)for(let i=0;i<13;i++){
      const x=288+16*i,y=40+j*16;
      g.beginPath();g.arc(x,y,3.2,0,2*pi);g.fillStyle='#45251f';g.fill();
    }
  });
  for(let row=0;row<tiers;row++){
    const y=.024+rise*row,z=start+row*tread+.541;
    for(const d of [-1,1]){
      for(let i=0;i<=9;i++){
        const x=d*(.581+.542*i);
        // The arm and foot hide both ends of each standard. Adjacent
        // standards also enclose the ends of the folding-seat pivot.
        beam('metal',V(x,y,z),V(x,y+.638,z),.043,.212,'#1d2530',true);
        b(x,y,z,.083,.024,.337,ink);
        b(x,y+.609,z-.04,.077,.063,.434,'#6e4b41');
        if(i===9)break;
        const u=x+.271*d;
        beam('plain',V(u-.2635,y+.3585,z-.002),V(u+.2635,y+.3585,z-.002),.081,.069,ink,true);
        moulding(W,u,y+.299,z+.015,.482,.743,.146,.057,'back','#254473',.148);
        moulding(W,u,y+.191,z-.142,.461,.424,.127,.041,'base','#23416a',-.086);
      }
    }
  }
}

function furniture(W,b){
  const {art,beam,V,panel,mats,compact}=W;
  const lower='#83a7d0',upper='#a3bfe3',leg='#efe3c5';
  // Butterfly-shaped chair backs have a punched centre slot and small
  // finger holes in each wing. Cut out both faces from one tiny material.
  art('chair',256,208,(g,w,h)=>{
    for(let i=0;i<2;i++){
      g.save();g.translate(128,0);g.scale(i?1:-1,1);
      const l=g.createLinearGradient(0,0,0,h);
      l.addColorStop(0,'#cddff3');l.addColorStop(.26,upper);l.addColorStop(1,'#6896c9');
      g.beginPath();g.moveTo(3,172);g.lineTo(3,49);g.bezierCurveTo(3,-14,124,-11,124,56);
      g.lineTo(124,165);g.bezierCurveTo(124,224,10,211,3,172);
      g.fillStyle=l;g.fill();g.clip();
      for(let j=0;j<4;j++){
        rect(g,'#567aae',0,56+33*j,126,4);
        rect(g,'#accfef',0,60+33*j,126,3);
      }
      // Raised curls around the finger holes on the two wings. Leave
      // the blue centre bridge pierced between the ribs.
      for(const [dy,col] of [[5,'#688abb'],[0,'#d4e6fa']]){
        g.strokeStyle=col;g.lineWidth=8;g.beginPath();g.moveTo(4,43+dy);
        g.bezierCurveTo(33,dy,91,3+dy,87,35+dy);g.stroke();
      }
      g.globalCompositeOperation='destination-out';
      g.beginPath();g.arc(73,33,10,0,2*pi);g.fill();
      g.restore();
    }
    for(const y of [55,83,110,155])rect(g,upper,121,y,14,15);
  });
  mats.chair.side=DoubleSide;mats.chair.alphaTest=.55;
  // Reserve one quarter of the existing atlas for the chair seat. Six
  // narrow raised ribs now work on compact too, with no extra material.
  art('writing',320,192,(g,w,h)=>{
    g.save();g.scale(.75,1);
    rect(g,upper,0,0,w,h);rect(g,'#7198c5',7,6,306,177);rect(g,'#c2d6ec',8,8,305,175);
    rect(g,'#a9c3e1',10,8,301,172);
    rect(g,'#7c9ec3',35,12,249,8);rect(g,'#c1daf5',35,20,249,3);
    g.restore();rect(g,lower,240,0,80,h);
    for(let i=0;i<6;i++){
      rect(g,'#7198bf',244,25+i*26,72,7);
      rect(g,'#b7ceea',244,27+i*26,72,4);
    }
  });
  for(const x0 of pairs)for(const dx of [-.337,.337])for(const z of desks){
    const x=x0+dx,t=z+.489;
    moulding(W,x,.694,z+.233,.658,.466,.044,.03,'writing',upper);
    b(x,.522,z,.607,.126,.411,lower);
    b(x,.542,z+.21,.535,.081,.011,'#466691');
    // Low cream stretchers join the two uprights on both frames in
    // the school's photo. The posts and feet conceal the beam ends.
    beam('plain',V(x-.239,.12,z),V(x+.239,.12,z),.037,.033,leg,true);
    beam('plain',V(x-.152,.112,t),V(x+.152,.112,t),.032,.03,leg,true);
    for(const s of [-1,1]){
      const a=x+s*.239;
      beam('metal',V(a,.018,z),V(a,.532,z),.044,.054,leg,true);
      beam('plain',V(a,.027,z-.214),V(a,.027,z+.214),.061,.036,leg,true);
      b(a,.483,z,.041,.046,.341,leg);
      b(x+s*.309,.556,z+.117,.032,.051,.061,leg);
      for(const v of [-1,1])b(a,0,z+v*.214,.064,.046,.046,'#819ab9');
      const u=x+s*.152;
      beam('plain',V(u,.01,t),V(u,.368,t),.04,.049,leg,true);
      b(x+s*.152,.008,t,.047,.039,.371,leg);
      if(!compact){
        b(a,.203,z,.047,.09,.057,'#decfae');
        b(a+s*.038,.251,z,.044,.021,.023,'#7294ae');
        b(a+s*.068,.239,z,.019,.045,.046,'#608399');
      }
    }
    b(x,.336,t,.391,.044,.353,lower);
    b(x,.352,t+.159,.111,.147,.052,lower);
    W.plane('writing',x,.381,t,.388,.349,'#ffffff',[[.754,0],[1,0],[1,1],[.754,1]]);
    panel('chair',x,.439,t+.179,.396,.312);
  }
}

function rigging(W,b){
  const {box,cyl,beam,V,art,panel}=W;
  b(0,height,depth*.5,2*side,.04,depth,cream);
  // One bay of recessed lights. Repeat the existing cove artwork
  // instead of constructing two capped cylinders for each downlight.
  const span=depth/7;
  art('cove',128,128,(g,w,h)=>{
    const c=g.createLinearGradient(0,0,0,h);
    for(const [n,tone] of [[0,'#fffde7'],[.115,'#f1dcae'],[.31,'#beb397'],[.69,'#beb397'],[.885,'#f1dcae'],[1,'#fffde7']])c.addColorStop(n,tone);
    rect(g,c,0,0,w,h);
    g.scale(w/1.572,h/span);
    for(const [r,col] of [[.142,'#968b7740'],[.116,'#ad9d86'],[.108,cream],[.094,'#fffef0']]){
      g.beginPath();g.arc(.786,span-.951,r,0,2*pi);g.fillStyle=col;g.fill();
    }
  },true);
  // Recessed ceiling trays with thin parallel strips of warm cove light.
  for(let i=0;i<=7;i++){
    const z=i*depth/7;
    b(0,height-.114,z,side*2,.116,.216,'#efe5d1');
    for(const d of [-1,1])box('glow',0,height-.117,z+d*.109,side*2,.079,.082,'#fffee3');
    if(i===7)break;
    for(let j=0;j<8;j++){
      const l=Math.max(-side,(j-4)*1.572),r=Math.min(side,(j-3)*1.572),y=height-.003;
      W.buf('cove').quad([l,y,z],[r,y,z],[r,y,z+span],[l,y,z+span],[0,-1,0],
        [[0,0],[1,0],[1,1],[0,1]],W.lin('#fff'));
    }
  }
  for(const d of [-1,1]){
    b(5.294*d,height-.132,depth*.5,.266,.145,depth,cream);
    box('glow',5.16*d,height-.133,depth*.5,.07,.049,depth,'#fff8ca');
  }
  // Two banks of stage lamps. Short suspension rods, tilting heads and
  // four black barn doors enclose each lens.
  art('lens',96,96,(g,w,h)=>{
    rect(g,'#28262b',0,0,w,h);
    g.fillStyle='#4b4842';g.beginPath();g.arc(48,48,41,0,2*pi);g.fill();
    wash(g,43,42,37,37,'#ffeab571');
    for(let j=0;j<5;j++)for(let i=0;i<5;i++)if((i-2)**2+(j-2)**2<7){
      g.fillStyle='#e0cc9747';g.beginPath();g.arc(22+13*i,22+13*j,4,0,2*pi);g.fill();
    }
  },true);
  for(const z of [2.44,6.157]){
    b(0,3.812,z,8.621,.055,.059,ink);
    for(const d of [-1,1])for(const x of [1.712,4.112])b(x*d,3.796,z,.032,.211,.034,ink);
    for(let j=0;j<8;j++){
      const x=(j-3.5)*1.109,y=3.443;
      b(x,y+.223,z,.046,.161,.056,ink);
      box('metal',x,y,z,.263,.248,.351,ink,0,-.158);
      panel('lens',x,y+.012,z-.196,.233,.233,pi);
      for(const d of [-1,1]){
        box('metal',x+d*.154,y,z-.245,.017,.237,.139,ink,-.406*d);
        box('metal',x,y+.118+d*.155,z-.241,.228,.019,.138,ink,0,d*.544);
      }
    }
  }
  for(const x of [-3.406,3.406]){
    b(x,3.581,4.331,.019,.419,.021,ink);
    box('metal',x,3.575,4.279,.048,.045,.214,ink,0,-.317);
    const loop=t=>V(x-.145*Math.sin(pi*t),3.953-.36*t,4.331-.115*t);
    for(let i=0;i<6;i++)beam('plain',loop(i/6),loop((i+1)/6),.007,.007,ink,true);
  }
  for(const d of [-1,1]){
    const x=.197*d;
    b(x,3.193,11.768,.028,.804,.037,cream);
    b(x,3.206,11.768,.044,.355,.048,cream);
    b(x,3.172,11.766,.189,.077,.161,cream);
    cyl('metal',x,3.011,11.771,.071,.159,ink,9);
    beam('metal',V(x,3.046,11.77),V(x,3.034,11.625),.1,.083,ink);
    b(x,3.012,11.621,.062,.047,.024,'#5b6a77');
    box('glow',x+.033,3.065,11.624,.009,.008,.009,'#8ee899');
  }
}

function walls(W,b){
  const {art,panel,cyl,box,beam,V}=W;
  art('grille',193,512,(g,w,h)=>{
    rect(g,'#775836',0,0,w,h);
    for(let i=0;i<31;i++){
      rect(g,'#a07d4a',0,127+i*12.6,w,8);
      rect(g,'#dfbc7c',0,127+i*12.6,w,3);
    }
    rect(g,'#574734',0,0,w,118);
    for(let i=0;i<53;i++)rect(g,'#b5925b',i*3.66,0,1.47,119);
    for(let i=0;i<19;i++)rect(g,'#c9a45d77',0,5+i*6,w,2);
  });
  art('speaker',128,192,(g,w,h)=>{
    rect(g,'#242527',0,0,w,h);
    for(const [y,r] of [[46,27],[117,46]])wash(g,64,y,r,r,'#77766b64');
    for(let j=0;j<54;j++)for(let i=0;i<33;i++)rect(g,'#101419a8',i*4,j*3.5,2,1.6);
    rect(g,'#5c5e55',57,172,14,8);
  });
  for(const d of [-1,1]){
    for(const z of [4.955,10.609]){
      const n=side-.053;
      b(d*n,.38,z,.11,2.238,.863,'#b58a4c');
      panel('grille',d*(n-.057),.424,z,.78,2.143,-d*pi/2);
      b(d*(n-.074),2.691,z,.241,.594,.379,ink);
      panel('speaker',d*(n-.199),2.716,z,.342,.542,-d*pi/2);
      b(d*(n-.024),.936,z-.762,.074,.183,.14,cream);
      b(d*(n-.062),.977,z-.762,.018,.091,.096,steel);
    }
    // Twin emergency lights near the front speaker.
    b(d*6.129,2.447,3.171,.164,.129,.336,cream);
    for(const u of [-1,1]){
      b(d*6.117,2.548,3.171+u*.089,.027,.073,.037,steel);
      b(d*6.077,2.609,3.171+u*.089,.116,.084,.117,'#ecdfaa',.321*u);
    }
    // A climbing plant on a central stake.
    const x=d*5.817,z=7.332;
    cyl('plain',x,.003,z,.131,.24,cream,12,.169);
    cyl('plain',x,.213,z,.178,.041,'#f2debc',12);
    cyl('plain',x,.251,z,.162,.016,brass,12);
    b(x,.139,z,.044,1.372,.044,'#64533a');
    for(let i=0;i<31;i++){
      const a=2.414*i,y=.331+.036*i,s=Math.sin(a),c=Math.cos(a);
      const radius=.201+.072*Math.cos(i*5.31),col=W.lin(['#416027','#5e8237','#86a84d'][i%3]);
      const p=(r,h,l=0)=>V(x+r*s+l*c,y+h,z+r*c-l*s);
      beam('plain',p(0,0),p(radius-.041,.111),.012,.01,'#5d6936',true);
      const shape=[[radius-.107,.064,.021],[radius,.13,.123],[radius+.104,.11,.088],[radius+.155,-.031,.003]];
      const at=(i,d=0)=>{
        const [r,h,w]=shape[i];
        return p(r,h-.035*Math.abs(d),w*d).toArray();
      };
      for(const k of [-1,1])for(let j=0;j<3;j++){
        const q=[at(j),at(j,k),at(j+1,k),at(j+1)];
        const u=V(...q[1]).sub(V(...q[0])),v=V(...q[3]).sub(V(...q[0]));
        const n=u.cross(v).normalize(),uv=[[0,0],[1,0],[1,1],[0,1]];
        W.buf('plain').quad(...q,n.toArray(),uv,col);
        W.buf('plain').quad(...q,n.negate().toArray(),uv,col);
      }
    }
  }
  // Rear dark observation window, mullions, partially open drapes.
  art('booth',384,192,(g,w,h)=>{
    rect(g,'#383528',0,0,w,h);
    rect(g,'#292823',107,41,123,141);rect(g,'#65665c49',6,0,98,h);
    rect(g,'#515526',6,173,365,10);
    for(let j=0;j<4;j++)rect(g,'#383833',81+27*j,139,21,36);
    wash(g,76,0,232,118,'#f1e4aa36');
  });
  const rear=depth-.091;
  b(4.29,1.321,rear,2.653,1.991,.119,steel);
  panel('booth',4.29,1.383,rear-.065,2.514,1.867,pi);
  b(4.29,1.307,rear-.069,2.71,.061,.207,brass);
  b(1.973,.595,rear,1.015,2.169,.14,'#79482c');
  b(1.973,.61,rear-.085,.902,2.041,.054,'#985e38');
  box('metal',1.675,1.554,rear-.123,.17,.041,.07,steel);
  art('garden',256,256,(g,w,h)=>{
    const c=g.createLinearGradient(0,0,0,h);
    c.addColorStop(0,'#706e6c');c.addColorStop(.39,'#757474');c.addColorStop(1,'#294632');
    rect(g,c,0,0,w,h);
    for(let i=0;i<11;i++){
      g.save();g.translate(i*53%304-16,149+31*i%112);g.scale(i%3?1:-1,1);
      for(let j=0;j<18;j++){
        const x=j*5,y=-x+x*x*.006,d=j%2?1:-1;
        g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+19*d,y-21,x+46*d,y-14);
        g.quadraticCurveTo(x+19*d,y-9,x+3,y);g.fillStyle=['#2b4931','#59724b','#3a5c3b'][i%3];g.fill();
      }
      g.restore();
    }
  },true);
  b(-.347,1.294,rear,2.423,2.266,.163,steel);
  panel('garden',-.347,1.318,rear-.087,2.335,2.181,pi);
  for(const y of [2.102,2.827])b(-.347,y,rear-.1,2.396,.066,.076,steel);
  b(-.396,1.311,rear-.1,.063,2.178,.076,steel);
  // As seen from the audience, the middle sash on the left tips open.
  // Leave a glimpse of the palm fronds beneath its grey sun screen.
  b(-.966,2.169,rear-.119,1.071,.652,.034,'#716b71');
  box('metal',.218,2.274,rear-.221,1.15,.547,.042,'#716b71',0,.355);
  b(.218,2.255,rear-.316,1.164,.044,.046,'#4a4942');
  for(const d of [-1,1]){
    const x=.218+.554*d;
    beam('metal',V(x,2.824,rear-.12),V(x,2.278,rear-.316),.039,.039,steel);
    beam('metal',V(x,2.174,rear-.12),V(x,2.278,rear-.316),.019,.022,ink);
  }
  for(const [x,n] of [[.938,5],[-6.161,46]])for(let j=0;j<n;j++){
    const z=rear-.193+.05*Math.cos(j*2.4);
    b(x+.104*j,.616,z,.154,3.184,.096,['#7e5438','#a57b5a','#bc9062','#946844'][j%4],.39*Math.sin(j*1.704));
  }
}

// The gallery doesn't show the teaching wall. Keep a modest, shallow
// platform and make one original science slide for all three monitors.
function platform({art,panel,box,cyl,V,beam},b){
  art('lesson',672,378,(g,w,h)=>{
    const c=g.createLinearGradient(0,0,w,0);
    c.addColorStop(0,'#17334c');c.addColorStop(1,'#275876');rect(g,c,0,0,w,h);
    g.fillStyle='#f8eebd';g.font='bold 46px sans-serif';g.fillText('光与影',38,86);
    g.font='bold 24px sans-serif';g.fillText('Light and shadow',42,129);
    rect(g,'#e3bf6d',42,163,72,4);
    rect(g,'#b68253',302,284,304,7);
    g.fillStyle='#ffde944a';g.beginPath();g.moveTo(144,208);g.lineTo(532,37);g.lineTo(532,302);g.fill();
    g.fillStyle='#f6de98';g.beginPath();g.arc(144,208,28,0,2*pi);g.fill();
    rect(g,'#ebc17d',102,198,22,29);rect(g,'#ab6d44',26,187,83,48);
    rect(g,'#fff3cb',529,38,37,252);
    g.fillStyle='#17334c';g.beginPath();g.moveTo(336,272);g.lineTo(531,280);g.lineTo(531,111);g.lineTo(336,161);g.fill();
    g.fillStyle='#58aaa5';g.beginPath();g.arc(344,223,59,0,2*pi);g.fill();
    g.fillStyle='#81c7bc';g.beginPath();g.arc(327,199,18,0,2*pi);g.fill();
    rect(g,'#a6e1ce',31,343,611,3);
  },true);
  b(0,0,apron/2,9.79,.142,apron,brass);
  b(0,.131,apron/2,9.817,.031,apron,'#b78b5d');
  for(let i=0;i<11;i++)b(0,.158,(i+.5)*apron/11,9.802,.012,apron/11-.003,i%3?'#ce9e6e':'#d1a674');
  b(0,.854,.176,8.88,2.294,.194,'#5d5650');
  b(0,.917,.251,8.778,2.164,.101,'#28524f');
  b(0,.814,.31,8.793,.072,.132,steel);
  b(0,.852,.37,3.979,2.284,.158,ink);
  panel('lesson',0,.915,.456,3.839,2.159);
  for(const d of [-1,1]){
    const x=5.849*d,z=7.871;
    b(x,3.157,z,.045,.847,.045,ink);
    b(x,2.471,z,.1,.82,1.401,ink);
    panel('lesson',x-d*.056,2.514,z,1.32,.742,-d*pi/2);
  }
  const x=-2.71,z=1.207;
  b(x,.17,z,1.043,.064,.595,'#694331');
  b(x,.228,z,.924,.779,.518,'#aa7041');
  b(x,.974,z,1.064,.077,.645,'#6d4534');
  for(let i=0;i<12;i++)b(x-.386+i*.069,.291,z+.269,.036,.637,.027,'#c18c54');
  cyl('metal',x-.401,1.049,z,.048,.044,ink,10);
  beam('metal',V(x-.401,1.074,z),V(x-.37,1.282,z+.017),.018,.018,ink);
  beam('metal',V(x-.37,1.282,z+.017),V(x-.214,1.361,z-.07),.024,.024,ink);
  box('metal',x-.218,1.342,z-.071,.076,.041,.042,ink);
  b(x+.147,1.053,z,.303,.011,.225,cream,.034);
}

export function makeTheatreRoom(W){
  const b=(...data)=>W.box('plain',...data);
  surfaces(W,b);
  auditorium(W,b);
  furniture(W,b);
  rigging(W,b);
  walls(W,b);
  platform(W,b);
}
