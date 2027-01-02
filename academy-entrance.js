// Main Clifford School entrance on 学院路. Cameras and placement notes
// in docs/academy-entrance.md. Local x looks into the school, +z is south.
import {Vector3} from './lib/three.module.min.js';
import {at as roadAt,roadCell} from './road-surface.js';
import {walkAxis,gateLanding,piers as columns,gate,beds as plan,drivePier} from './academy-entrance-plan.js';
import {schoolBorder,schoolPalms,noseBed,topiary} from './xueyuan-planting.js';
import {driveGates} from './academy-drive-gates.js';

// The gate is drawn around this centre and then set down by `placed`.
const x=0,z=0,piers=columns.map(u=>u/gate.k),white='#f0efea',edge='#cccac3',trim='#e6e3d9',dark='#343435';
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
const both=[-1,1];
// Lane centres at the gate piers, north and south.
const roadZ={'-1':-175.6,1:-130.84};
// End blocks beyond `end`, half the width of the open triangle, and the
// foot and drop of the sloping beam.
const end=15,out=.42,open=7.95,bend=13.44,drop=4.2;

// Original book and ribbon drawing. The film resolves the blue loops,
// fanned leaves and scalloped rim, but not the small print on the ribbon.
function roundel(g,w,h){
  g.scale(w/120,h/120);
  const blue='#1e407b',gold='#ecc265';
  const disc=(x,y,r,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
  };
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    for(const [r,c] of [[17,blue],[15.5,gold]])disc(60+39*Math.cos(a),58+39*Math.sin(a),r,c);
  }
  for(const [r,c] of [[54,blue],[52,gold],[51,blue],[39,gold],[37,blue],[35,'#f9e9b9']])
    disc(60,58,r,c);
  g.fillStyle=gold;g.font='bold 10px Georgia,serif';
  const title='CLIFFORD SCHOOL';
  for(let i=0;i<title.length;i++){
    g.save();g.translate(60,58);g.rotate((i-7)*.282);g.fillText(title[i],0,-45,10);g.restore();
  }
  g.lineWidth=4;
  for(const s of both){
    g.save();g.translate(60,58);g.scale(s,1);
    g.strokeStyle=blue;g.beginPath();g.moveTo(5,-6);g.lineTo(5,-18);
    g.bezierCurveTo(5,-28,18,-28,16,-16);g.stroke();
    for(let i=0;i<4;i++){
      g.lineWidth=2.8;g.beginPath();g.moveTo(0,10);
      g.quadraticCurveTo(11,-6+i*4,19+i*4,-14+i*7);g.stroke();
    }
    g.lineWidth=4;g.beginPath();g.moveTo(4,11);g.lineTo(4,19);
    g.bezierCurveTo(4,29,18,27,16,16);g.stroke();g.restore();
  }
  g.lineWidth=1.5;g.beginPath();g.moveTo(3,94);g.quadraticCurveTo(60,77,117,94);
  g.lineTo(113,100);g.lineTo(117,107);g.quadraticCurveTo(60,91,3,107);
  g.lineTo(7,100);g.closePath();g.fillStyle=gold;g.fill();g.stroke();
}

// The names are raised, narrow serif letters. Fit the actual ink bounds
// so different desktop and phone fonts occupy the same strip of stone.
function lettering(text){
  return (g,w,h)=>{
    g.clearRect(0,0,w,h);
    g.font='600 100px "Times New Roman","Songti SC",serif';
    g.textBaseline='alphabetic';
    const m=g.measureText(text),top=m.actualBoundingBoxAscent||77,bottom=m.actualBoundingBoxDescent||3;
    g.translate(w/2,h/2);g.scale(w*.957/(m.width||830),h*.79/(top+bottom));
    for(const [d,c] of [[1.3,'#4b4848'],[0,'#1b1d26']]){
      g.fillStyle=c;g.fillText(text,d,(top-bottom)/2+d);
    }
  };
}

// The red cloth under the names in May 2017 congratulates a pupil on an
// early place at 北京大学. The name on it is left out.
function banner(g,w,h){
  g.fillStyle='#c9241f';g.fillRect(0,0,w,h);
  g.fillStyle='#f3c934';g.textAlign='center';g.textBaseline='middle';
  for(const [text,size,y,wide] of [['热烈祝贺我校同学被北京大学提前录取！',.5,.36,.8],
    ['Congratulations to Our School Student on Admission to Beijing University!',.23,.79,.9]]){
    g.font=`700 ${size*h}px "PingFang SC","Noto Sans SC",sans-serif`;
    const k=w*wide/(g.measureText(text).width||w);
    g.save();g.translate(w/2,y*h);g.scale(k,1);g.fillText(text,0,0);g.restore();
  }
}

// Scale the drawing to the width measured in the circles.
function placed(W){
  const {x:X,z:Z,k}=gate,b=W.ground(X,Z);
  const px=u=>X+u*k,py=y=>b+(y-b)*k,pz=v=>Z+v*k,P=([u,y,v])=>[px(u),py(y),pz(v)];
  return {...W,ground:(u,v)=>b+(W.ground(px(u),pz(v))-b)/k,
    box:(m,u,y,v,w,h,d,...r)=>W.box(m,px(u),py(y),pz(v),w*k,h*k,d*k,...r),
    cyl:(m,u,y,v,r,h,c,n,t)=>W.cyl(m,px(u),py(y),pz(v),r*k,h*k,c,n,...t==null?[]:[t*k]),
    solid:(u,v,w,d)=>W.solid(px(u),pz(v),w*k,d*k),
    sign:(t,u,y,v,a,w,h,o)=>W.sign(t,px(u),py(y),pz(v),a,w*k,h*k,o),
    buf:(m,u,v)=>{const B=W.buf(m,px(u),pz(v));return {quad:(a,b,c,d,...r)=>B.quad(P(a),P(b),P(c),P(d),...r)}}};
}

function portico({box,cyl,solid,ground,sign,buf,lin}){
  const h=ground(x,z)+.39;
  // Pairs of round columns at the two returns and on each side of the
  // pedestrian entrance. Keep their capitals on a common horizontal line.
  for(const dir of both)for(const u of piers)for(const d of [-1.13,1.13]){
    // The end blocks stand a little forward of the rest of the front.
    const X=x+d-(d<0&&u>end?out:0),Z=z+dir*u,Y=ground(X,Z);
    // Slender round shafts and a plain square head beneath the name.
    cyl('white',X,Y-.086,Z,.232,h+4.398-Y,white,12);
    box('white',X,h+4.296,Z,.508,.173,.497,trim);
    solid(X,Z,.464,.464);
  }
  for(const [w,H,y,d,c] of [[3.3,.63,4.46,39.1,edge],[3.89,.186,5.08,40.66,white],
    [3.38,1.142,5.261,39.6,white],[3.671,.16,5.305,40.06,trim]])
    box('white',x,h+y,z,w,H,d,c);
  // The close graduation photograph resolves a pale ceiling between
  // two deeper beams, with a transverse seam above each pair of columns.
  for(const s of both){
    box('white',x+s*1.132,h+4.291,z,.49,.182,38.92,'#e0ded9');
    for(const u of piers){
      box('white',x,h+4.339,z+s*u,2.136,.123,.136,trim);
      for(const t of both)box('white',x+1.299*t-(t<0&&u>end?out:0),h+4.287,z+s*u,.713,.79,.489,white);
    }
  }
  const wall=buf('white',x,z),side=lin(white);
  // Shallow panel joints along the underside of each lintel, visible
  // from both sides of the gate. Lift them a little, as white paint is.
  const soffit=(X,Y,Z,w,d,col)=>{
    const p=(u,v)=>[X+u*w/2,h+Y,Z+v*d/2];
    wall.quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),[0,-1,0],uv,col);
  };
  for(const s of both)for(let j=-16;j<16;j++)
    soffit(x+s*1.132,4.288,z+(j+.5)*1.0175,.488,1.004,[1.28,1.29,1.34]);
  for(let j=-2;j<=2;j++)soffit(x,4.435,z+4.277*j,1.794,4.246,[1.46,1.44,1.44]);
  const ridge=(dir,w,H,a,c)=>{
    // At 00:01.83 and 00:02.33 a second fine shadow follows both slopes
    // halfway up the white face. Estimate a narrow reveal below the lip.
    const p=(u,s,t)=>[x+s*w/2,h+11.442+a-drop*u+t*H/2,z+dir*u*bend];
    const col=lin(c),cap=a>.5;
    for(const s of both){
      const l=s===dir?1:0,r=1-l;
      const band=(lo,hi,k)=>wall.quad(p(l,s,lo),p(r,s,lo),p(r,s,hi),p(l,s,hi),
        [s,0,0],uv,col,undefined,[1,1,k,k]);
      if(a===0){
        band(-1,0,.6);
        band(0,1,.74);
      }else band(-1,1,cap?1:.8);
      // Only the outer cap has an exposed top and ends. The two
      // inner courses run into the projecting returns at either side.
      if(s<0||cap)wall.quad(p(r,-1,s),p(l,-1,s),p(l,1,s),p(r,1,s),[0,s*.966,s*dir*.26],uv,
        s<0?[1.28,1.28,1.34]:col);
    }
    if(cap)wall.quad(p(1,-dir,-1),p(1,dir,-1),p(1,dir,1),p(1,-dir,1),[0,0,dir],uv,col);
  };
  const lamp=(X,Z,high)=>{
    const y=h+high;
    // Pale mounting rim, dark gasket and rounded lens under the eave.
    const p=(i,r,d)=>[X+r*Math.cos(i*Math.PI/4),y-d,Z+r*Math.sin(i*Math.PI/4)];
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
      wall.quad(p(i,.144,0),p(i+1,.144,0),p(i+1,.14,.04),p(i,.14,.04),[c,0,s],uv,lin('#d8d2c9'));
      wall.quad(p(i,.14,.04),p(i+1,.14,.04),p(i+1,.111,.063),p(i,.111,.063),[c*.6,-.8,s*.6],uv,lin(dark));
      wall.quad(p(i,.111,.063),p(i+1,.111,.063),p(i+1,.052,.116),p(i,.052,.116),
        [c*.67,-.74,s*.67],uv,lin('#c6bb9f'));
      if(!(i%2))wall.quad([X,y-.116,Z],p(i,.052,.116),p(i+1,.052,.116),p(i+2,.052,.116),[0,-1,0],uv,lin('#fff4ca'));
    }
  };
  for(const dir of both){
    box('white',x,h+6.36,z+dir*(19.8+open)/2,3.23,1.18,19.8-open,trim);
    box('white',x,h+7.508,z+dir*(20.13+bend)/2,3.58,.217,20.13-bend,edge);
    box('white',x,h+7.712,z+dir*(20.5+bend)/2,3.966,.194,20.5-bend,white);
    // Open triangle above the names, with three projecting courses.
    ridge(dir,3.21,.79,0,white);
    ridge(dir,3.59,.19,.49,edge);
    ridge(dir,3.94,.19,.68,white);
    // The white cheeks reach the soffit of the sloping beam. A fitted
    // wedge closes the former daylight seam over both projecting ends.
    const point=(u,d,high)=>[x+d,h+(high?11.15-drop*u/bend:6.35),z+dir*u];
    for(const s of both)wall.quad(point(open,s*1.604,0),point(16.13,s*1.604,0),
      point(16.13,s*1.604,1),point(open,s*1.604,1),[s,0,0],uv,side);
    wall.quad(point(open,-1.604,0),point(open,1.604,0),point(open,1.604,1),
      point(open,-1.604,1),[0,0,-dir],uv,lin(trim));
    // Corner returns, two dark openings and a short row of downlights
    // on the outer edge of the fascia in the closer May 2017 views.
    box('white',x-out/2,h+5.255,z+dir*17.56,3.71+out,.756,5.12,white);
    box('white',x-out/2,h+5.05,z+dir*17.56,4.058+out,.19,5.56,trim);
    box('white',x-1.53,h+4.46,z+dir*17.38,out+.3,.63,4.5,edge);
    for(const u of [14.6,19.8]){
      box('metal',x-1.669,h+6.88,z+dir*u,.138,.156,.18,'#736f68');
      box('metal',x-1.748,h+6.897,z+dir*u,.097,.137,.153,'#26282a');
    }
    for(const u of (dir<0?[0,...piers]:piers)){
      const X=x-(u<end?1.811:1.874+out),Z=z+dir*u;
      lamp(X,Z,u<end?5.08:5.05);
    }
    const yaw=dir*Math.PI/2,X=x+dir*1.778;
    const opts=t=>({draw:lettering(t),glow:.05,pixelsPerMetre:94});
    box('white',x+dir*1.71,h+5.47,z,.085,1.118,16.9,white);
    for(const [text,k,w,H] of [['祈福英语实验学校',1,6.8,1.02],['CLIFFORD SCHOOL',-1,6.9,.9]])
      sign(text,X,h+6.0,z+k*dir*4.66,yaw,w,H,opts(text));
    sign('',X,h+6.28,z,yaw,1.75,1.75,{draw:roundel,pixelsPerMetre:97,glow:.19});
    if(dir<0)sign('',X-.14,h+4.56,z+.3,yaw,15.4,.98,{draw:banner,bg:'#c9241f',pixelsPerMetre:64,glow:.05});
  }
}

// Gatehouse with paired columns towards the street and the drive, a tall
// window to the street and a door to the drive.
function lodge({box,ground,solid,cyl,beam},X,Z,width,depth){
  const y=ground(X,Z),dir=Z<gate.z?1:-1,w=width/2,d=depth/2;
  box('white',X,y-.5,Z,width-.5,3.96,depth-.5,white);
  box('plain',X,y-.5,Z,width-.06,.64,depth-.06,'#c2bcb0');
  for(const [u,v] of [[-w,-d],[-w,-d+.78],[-w,d-.78],[-w,d],[w-.78,dir*d],[w,dir*d],[w,-dir*d]])
    cyl('white',X+u-.22*Math.sign(u),y+.1,Z+v-.22*Math.sign(v)*(Math.abs(v)===d),.22,3.32,white,10);
  box('white',X,y+3.38,Z,width,.52,depth,trim);
  box('white',X,y+3.9,Z,width+.5,.1,depth+.5,edge);
  box('white',X,y+4,Z,width+.9,.24,depth+.9,white);
  box('white',X,y+4.24,Z,width+.5,.3,depth+.5,trim);
  // Window to the street and a second one to the yard.
  for(const s of both){
    const u=X+s*(w-.24);
    box('glass',u,y+1.05,Z,.06,1.72,1.5,[.55,.66,.7]);
    box('white',u,y+.93,Z,.2,.11,1.72,trim);
    for(const v of [-.75,0,.75])box('metal',u,y+1.05,Z+v,.09,1.72,.05,'#5d6a6a');
    for(const h of [1.05,2.2,2.72])box('metal',u,y+h,Z,.09,.05,1.5,'#5d6a6a');
  }
  const v=Z+dir*(d-.24);
  box('glass',X-.35,y+.14,v,1.02,2.52,.06,[.4,.47,.5]);
  for(const u of [-.86,-.35,.16])box('metal',X+u,y+.14,v,.05,2.52,.09,'#eef0ec');
  for(const h of [2.05,2.62])box('metal',X-.35,y+h,v,1.06,.05,.09,'#eef0ec');
  if(dir<0){
    // Thin dark awning on two stays over the south door.
    box('metal',X-.1,y+2.82,Z+dir*(d+.5),2.5,.05,1.2,'#59635f');
    for(const u of [-1.1,.9])beam('metal',new Vector3(X+u,y+3.55,Z+dir*d),new Vector3(X+u,y+2.86,Z+dir*(d+1)),.03,.03,'#59635f');
  }
  solid(X,Z,width,depth);
}

// Keep the leaves retracted beside both driveways. The middle opening
// continues across the drop-off lawn to the administration entrance.
function ironwork({ground,box,solid,buf,lin}){
  // Eight pale ovals stand out against the black iron in the 2026
  // newspaper photograph. The subjects are too small to read. Use a
  // simple open book, built into the same metal batch as the pickets.
  const face=x-1.13,plate=buf('metal',face,z);
  const colors=['#7b776a','#e6e5d5','#fcf9ec','#39606d','#759e93'].map(c=>lin(c));
  function oval(face,Z){
    const Y=ground(face,Z)+1.21;
    for(const s of both){
      const p=(u,v,d)=>[face+s*d,Y+v,Z-s*u];
      const q=(a,b,c,d,i)=>plate.quad(a,b,c,d,[s,0,0],uv,colors[i]);
      const pt=(i,r)=>p(.603*r*Math.cos(i*Math.PI/8),.395*r*Math.sin(i*Math.PI/8),.059);
      for(let i=0;i<16;i++){
        q(pt(i,.925),pt(i,1),pt(i+1,1),pt(i+1,.925),0);
        if(!(i%2))q(p(0,0,.059),pt(i,.925),pt(i+1,.925),pt(i+2,.925),1);
      }
      q(p(-.179,-.229,.068),p(.179,-.229,.068),p(.179,.232,.068),p(-.179,.232,.068),3);
      for(const sign of both){
        const a=.018*sign,b=.137*sign;
        q(p(a,-.145,.076),p(b,-.08,.076),p(b,.091,.076),p(a,.044,.076),2);
        q(p(a,.111,.076),p(b,.146,.076),p(b,.184,.076),p(a,.149,.076),4);
      }
    }
  }
  // Crosses and centre bosses occupy alternating squares of the upper
  // band on the fixed frames and on the leaves facing into the walk.
  const iron=lin(dark);
  function cross(p,folded){
    for(const s of both){
      const n=folded?[0,0,s]:[s,0,0];
      for(const d of both)plate.quad(p(s,-1,-d-.13),p(s,-1,-d+.13),p(s,1,d+.13),p(s,1,d-.13),n,uv,iron);
      plate.quad(p(s,-.32,-.29),p(s,-.32,.29),p(s,.32,.29),p(s,.32,-.29),n,uv,iron);
    }
  }
  function rail(X,a,b,paired,plain){
    const n=Math.ceil((b-a)/.241),g=ground(X,(a+b)/2);
    const fixed=!plain;
    for(let j=0;j<=n;j++){
      const end=j===0||j===n;
      // The paired frames supply their own uprights at the centre joint.
      if(paired&&2*j===n)continue;
      const Z=a+j*(b-a)/n,t=end?.086:.032;
      const foot=fixed?(end?.39:.534):.084;
      box('metal',X,g+foot,Z,t,2.008-foot,t,dark);
    }
    // A strip of daylight separates the raised lower frame from the
    // white ledge. The second, finer rail runs above it, clear of the sill.
    for(const h of [.534,1.689,1.941])box('metal',X,g+h,(a+b)/2,.069,.067,b-a,dark);
    if(fixed)box('metal',X,g+.765,(a+b)/2,.042,.031,b-a,dark);
    else box('metal',X,g+.139,(a+b)/2,.069,.067,b-a,dark);
    if(fixed){
      const w=(b-a)/n,Y=g+1.847;
      for(let j=1;j<n;j+=2){
        const Z=a+(j+.5)*w;
        cross((s,t,u)=>[X+.019*s,Y+.111*t,Z+u*w*.5],false);
      }
    }
    solid(X,(a+b)/2,.08,b-a);
  }
  for(const dir of both){
    const span=(X,a,b,...kind)=>rail(X,Math.min(z+dir*a,z+dir*b),Math.max(z+dir*a,z+dir*b),...kind);
    // Each fixed panel seats between round columns on a low masonry sill.
    // The two wider bays are each split into two frames in the front photo.
    for(let i=0;i<piers.length-1;i++){
      if(i===3)continue;
      const a=piers[i]+.2,b=piers[i+1]-.2,d=b-a,X=i<3?face:face-out;
      const Z=z+dir*(a+b)/2,Y=ground(X,Z);
      span(X,a,b,i<2);
      box('white',X,Y-.085,Z,.265,.409,d,trim);
      box('plain',X,Y+.318,Z,.311,.049,d,'#b4aa99');
      box('white',X,Y+.367,Z,.286,.046,d,white);
      if(i<2){
        for(const k of both)box('metal',X,Y+.39,Z+k*.052,.089,1.62,.053,dark);
        for(const k of both)oval(X,Z+k*d*.25);
      }else if(d>1.5)oval(X,Z);
    }
    // A plain length of fence closes the gap to the pier of the drive.
    span(face-out,piers.at(-1)+.2,(-gate.z+roadZ[dir]-drivePier.side*dir)*dir/gate.k-.2,false,true);

    // Fold both leaves into the court. Their top rails rise from the
    // hinge to the meeting stile above the sloping tiled landing.
    const hinge=z+dir*3.71,[A,B]=[257.42,gateLanding.end].map(v=>(v-gate.x)/gate.k);
    const y=ground(A,hinge)+.122,rise=ground(B,hinge)+.122-y,L=B-A;
    for(let j=0;j<=16;j++){
      const t=j/16,w=j%8?.034:.069;
      box('metal',A+t*L,y+.086+t*rise,hinge,w,1.883+.429*t,w,dark);
      if(j%2)cross((s,v,u)=>{
        const a=(j+.5+.5*u)/16;
        return [A+a*L,y+1.816+a*rise+.109*v,hinge+.019*s];
      },true);
    }
    for(const [h,d] of [[.106,rise],[1.689,rise],[1.942,rise],[1.942,rise+.429]]){
      box('metal',(A+B)/2,y+h+d/2-.028,hinge,Math.hypot(d,L)+.044,.056,.064,dark,0,0,Math.atan2(d,L));
    }
    for(const h of [.32,1.72]){
      box('metal',A,y+h,hinge+dir*.117,.121,.084,.277,'#55524c');
      box('metal',A,y+h-.052,hinge,.068,.184,.074,dark);
    }
    solid((A+B)/2,hinge,L+.072,.082);
  }
}

function beds(W){
  const {ground,solid,cyl}=W;
  for(const dir of both){
    schoolBorder(W,gate.z,dir);
    const at=u=>gate.z+dir*u,{ball,pot}=plan[dir];
    for(const [d,X,potted] of [[pot,254.1,true],[ball,252.6,false]]){
      const Z=at(d),Y=ground(X,Z);
      if(potted){
        cyl('plain',X,Y-.042,Z,.398,.155,'#644632',12);
        cyl('plain',X,Y+.111,Z,.398,.472,'#9e603d',12,.504);
        cyl('plain',X,Y+.534,Z,.544,.092,'#b97752',12);
        cyl('plain',X,Y+.621,Z,.493,.013,'#503e2b',12);
      }
      cyl('plain',X,Y-.085,Z,.116,potted?1.387:.7,'#584c38',8);
      topiary(W,X,Y+(potted?1.583:1.05),Z,.9,potted);
      solid(X,Z,potted?1:.37,potted?1:.37);
    }
  }
}

// Small number marker and bin beside the northern gate. On the other
// arm, move the striped cones to the margins of the marked box.
function furniture({ground,box,cyl,solid,sign,buf,lin},booths){
  const X=249.3,Z=-179.9,Y=ground(X,Z);
  cyl('metal',X,Y-.19,Z,.031,1.67,'#82908e',7);
  box('metal',X,Y+1.058,Z,.071,.449,.786,'#aec1bd');
  sign('2号门',X-.039,Y+1.292,Z,-Math.PI/2,.734,.404,{bg:'#17615d',fg:'#ecefe9',gateNotice:true,glow:.07,fill:.62});
  solid(X,Z,.086,.09);
  box('plain',X-.653,Y-.06,Z-.65,.532,.884,.503,'#383e42');
  box('plain',X-.653,Y+.821,Z-.65,.613,.084,.557,'#242d31');
  solid(X-.653,Z-.65,.55,.53);
  const B=buf('kerb',252,-131),red=lin('#a23432'),silver=lin('#e2ddcb'),rubber=lin('#212528');
  for(const dir of both){
    const X=252.6,Z=roadZ[1]+dir*3.15,Y=ground(X,Z);
    box('plain',X,Y-.026,Z,.35,.115,.35,'#25282a');
    solid(X,Z,.336,.336);
    for(let j=0;j<8;j++){
      const p=(k,i)=>{
        const a=i*Math.PI/4;
        const h=.088+.089*k+(k&&k<7?.046*Math.sin(a):0),r=.18-.211*h;
        return [X+r*Math.cos(a),Y+h,Z+r*Math.sin(a)];
      };
      const a=(j+.5)*Math.PI/4;
      for(let k=0;k<7;k++)
        B.quad(p(k,j),p(k+1,j),p(k+1,j+1),p(k,j+1),[.978*Math.cos(a),.207,.978*Math.sin(a)],uv,
          k===0||k===6?rubber:k%2?red:silver);
    }
  }
}

function pavement(W){
  const {buf,lin,ground,compact=false}=W;
  // Pick up the courtyard's warm border and the cooler pavement colour
  // at the public end. Close the exposed sides of the path through the lawn.
  const {x,z}=gate,paving=buf('pave',x,z),grey=lin('#c7d1df'),sand=lin('#e4e6df'),rim=lin('#baa482');
  const grass=buf('westPaver',x,z),moss=lin('#99986d'),wear=lin('#b2a48c');
  const courses=[-1.74,-1.625,-1.417,-.945,-.472,0,.472,.945,1.417,1.625,1.74];
  // Break the strips where the grade changes at x 254.
  const first=14,stops=[[246.8,254,11],[254,gateLanding.x,3],[gateLanding.x,gateLanding.end,8]]
    .flatMap(([a,b,n])=>Array.from({length:n},(_,i)=>a+(b-a)*i/n)).concat(gateLanding.end);
  for(let i=0;i<stops.length-1;i++){
    const a=stops[i],b=stops[i+1],outer=i<first;
    const P=(x,d,h=.122)=>{
      const v=outer?walkAxis(x)+d:z+gateLanding.half*d/1.74;
      return [x,ground(x,v)+h,v];
    };
    for(let j=0;j<courses.length-1;j++){
      const d=courses[j],D=courses[j+1];
      // Worn open pavers between the street and the light tiles at the
      // threshold. Preserve both heights at the join on the sloping walk.
      const C=outer?(j<3||j>6?moss:wear):j===0||j===9||i===first?rim:j===1||j===8?sand:grey;
      const c=C.map(t=>t*(.926+.042*Math.cos(18.7*j+7*i)));
      const k=outer?1.45:.54;
      (outer?grass:paving).quad(P(a,d),P(b,d),P(b,D),P(a,D),up,
        [[a*k,d*k],[b*k,d*k],[b*k,D*k],[a*k,D*k]],c);
    }
    for(const dir of both){
      const d=dir*1.74;
      if(i===first){
        const point=h=>[a,ground(a,walkAxis(a)+d)+h,walkAxis(a)+d];
        paving.quad(point(-.037),point(.122),P(a,d),P(a,d,-.037),[-1,0,0],uv,rim);
      }
      paving.quad(P(a,d,-.037),P(b,d,-.037),P(b,d),P(a,d),[0,0,dir],uv,rim);
    }
  }
  // The northern box is much fainter. Both sit on the straight ends of
  // road 409, between the gate track and the main road.
  const r=W.roads[409];
  boxGrid(9,2.2,'#dab35c');
  boxGrid(r.len-9,2.14,'#cda963');
  function boxGrid(midpoint,radius,tint){
    const paint=buf('kerb',248,-131),yellow=lin(tint);
    const P=(d,v)=>{
      const mid=Math.floor(d/3)*3+1.5;
      const at=(u,v)=>{
        const [X,Z,a,b]=roadAt(r,mid+u);
        return [X-b*v,Z+a*v];
      };
      return roadCell(at,r.w,(X,Z)=>ground(X,Z)+.13,compact)(d-mid,v,.015);
    };
    const line=(a,b,c,d)=>{
      const h=Math.hypot(a-c,b-d),U=.048*(d-b)/h,V=.048*(a-c)/h;
      const n=Math.ceil(h/.64);
      for(let j=0;j<n;j++){
        const q=(i,s)=>P(a+(c-a)*i/n+s*U,b+(d-b)*i/n+s*V);
        paint.quad(q(j,-1),q(j,1),q(j+1,1),q(j+1,-1),up,uv,yellow);
      }
    };
    const start=midpoint-radius,end=midpoint+radius;
    for(const sign of both){
      line(midpoint+radius*sign,-radius,midpoint+radius*sign,radius);
      line(start,radius*sign,end,radius*sign);
      for(let i=-3;i<=3;i++){
        const k=i*radius/2;
        line(start+Math.max(k,0),sign*(-radius+Math.max(-k,0)),
          end+Math.min(k,0),sign*(radius-Math.max(k,0)));
      }
    }
  }
}

export function academyEntrance(W,booths){
  if(!W.D?.academy||W.roads[409]?.w!==5.5)return;
  const drawn=placed(W);
  portico(drawn);
  for(const Z of [booths.north,booths.south])lodge(W,booths.x,Z,booths.width,booths.depth);
  ironwork(drawn);
  driveGates(W);
  beds(W);
  schoolPalms(W);
  noseBed(W);
  furniture(W,booths);
  pavement(W);
}
