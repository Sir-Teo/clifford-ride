// Planted courtyard in Clifford's bilingual school facilities gallery.
// This view has its own local axes. The gallery does not date the planting,
// and the contemporary sports deck remains on the outdoor campus map.
import {DoubleSide,RepeatWrapping} from './lib/three.module.min.js';
import {yardWindows} from './school-yard-windows.js';

export const gardenViews=[
  [-4.38,1.2,10.44,31,9,54],
  [4.66,6.89,-9.78,202,-31,51],
  [.26,1.56,2.61,344,6,63],
  [4.72,1.51,7.84,303,6,61],
  [.21,1.67,-8.13,175,3,65],
  [-6.14,5.22,10.67,35,-12,62]
];

const pi=Math.PI,ivory='#efece4',shadow='#bfc1bb',sash='#939c99';
const unit=[[0,0],[1,0],[1,1],[0,1]];
const beds=[
  // centre, radii, bow, skew, crown height
  [-2.63,3.87,1.41,2.79,-.95,-.8,9.22],
  [2.72,-.93,1.48,1.99,.11,.77,7.61],
  [-2.93,-5.54,1.51,2.12,-.25,.69,8.54]
];
function finishes({art,mats},r){
  // All repeated textures are drawn once for this scene and discarded on exit.
  function repeat(name,n,paint){
    art(name,n,n,paint);
    const tex=mats[name].map;
    tex.wrapS=tex.wrapT=RepeatWrapping;
  }
  repeat('gardenStone',192,g=>{
    g.fillStyle='#988470';g.fillRect(0,0,192,192);
    for(let i=0;i<12;i++)for(let j=0;j<12;j++){
      g.fillStyle=['#dbbd9e','#d8b79a','#d9bfa7','#e1c7aa'][r()*4|0];
      g.fillRect(i*16,j*16,15.2,15.2);
      g.fillStyle='#fff5e550';g.fillRect(i*16,j*16,15.2,1.1);
    }
  });
  repeat('gardenGrass',224,g=>{
    g.fillStyle='#324229';g.fillRect(0,0,224,224);
    for(let j=0;j<9500;j++){
      const x=r()*224,y=r()*224;
      g.fillStyle=['#416334','#57783a','#739349','#1f3524','#648242'][r()*5|0];
      g.beginPath();g.ellipse(x,y,1+r()*1.2,2+r()*2,r()*pi,0,2*pi);g.fill();
    }
  });
  art('gardenLeaf',256,256,g=>{
    // A fishbone arrangement of small paired leaflets on each side of a
    // pinna. Each branch carries several tilted copies with different tints.
    const line=(x,y,a,b,w)=>{
      g.strokeStyle='#88834e';g.lineWidth=w;
      g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();
    };
    line(127,256,129,18,2.46);
    for(let j=0;j<9;j++)for(const s of [-1,1]){
      const x=128,v=228-23*j,y=v+s*3*r();
      const a=x+s*(107-73*(j/9)**3)*(1-.17*r()),b=y-32-r()*19;
      line(x,y,a,b,1.62);
      for(let k=1;k<=10;k++)for(const h of [-1,1]){
        const u=k/10;
        const X=x+(a-x)*u+h*s*3,Z=y+(b-y)*u+h*5;
        g.fillStyle=['#86af51','#709d3c','#6c9540','#98b550','#b3c96a'][r()*5|0];
        g.beginPath();g.ellipse(X,Z,3+r()*2,7+r()*3,s*h*.64+s*.31,0,2*pi);g.fill();
      }
    }
  });
  mats.gardenLeaf.alphaTest=.37;
  mats.gardenLeaf.side=DoubleSide;
  mats.gardenLeaf.alphaToCoverage=true;
  art('gardenGlass',128,128,g=>{
    const c=g.createLinearGradient(0,0,51,128);
    c.addColorStop(0,'#8a9fa4');c.addColorStop(.52,'#597275');
    c.addColorStop(.536,'#476368');c.addColorStop(1,'#31494c');
    g.fillStyle=c;g.fillRect(0,0,128,128);
    g.fillStyle='#dde9d520';g.beginPath();g.moveTo(0,0);g.lineTo(112,0);g.lineTo(37,128);g.lineTo(0,128);g.fill();
  });
  art('frost',128,128,g=>{
    g.fillStyle='#bfd1cc';g.fillRect(0,0,128,128);
    for(let i=0;i<1700;i++){
      g.fillStyle=i%2?'#7d90493b':'#eee7c444';
      g.fillRect(r()*128,r()*128,r()*4,2);
    }
  });
  Object.assign(mats.frost,{transparent:true,opacity:.64,depthWrite:false,side:DoubleSide});
}

function gardenKit(W,r){
  const {buf,lin}=W;
  const q=(m,p,n,col,uv=unit,shade)=>buf(m).quad(...p,n,uv,lin(col),undefined,shade);
  // Truncated cylinders in the same batch as all the twigs. The route
  // inside each crown is branched, so no two crowns share a silhouette.
  function stem(a,b,r1,r2,col='#695443',n=5){
    const dir=b.clone().sub(a).normalize(),right=W.V(1,0,0).cross(dir).normalize();
    const up=dir.clone().cross(right);
    const vec=u=>right.clone().multiplyScalar(Math.cos(u)).addScaledVector(up,Math.sin(u));
    const p=(x,u,radius)=>x.clone().addScaledVector(vec(u),radius).toArray();
    for(let i=0;i<n;i++){
      const t=i*2*pi/n,h=t+2*pi/n;
      q('plain',[p(a,t,r1),p(a,h,r1),p(b,h,r2),p(b,t,r2)],
        vec((t+h)/2).toArray(),col,unit,[.68,.64,1,.93]);
    }
  }
  function fern(p,a,length,width,slope,tint){
    const s=Math.sin(a),c=Math.cos(a),rise=1/Math.hypot(1,slope);
    const point=(l,w)=>[p.x+l*c-w*s,p.y+l*slope,p.z+l*s+w*c];
    q('gardenLeaf',[point(0,-width),point(0,width),point(length,width),point(length,-width)],
      [-slope*c*rise,rise,-slope*s*rise],tint,unit,[.57,.58,1,1]);
  }
  function tree(x,z,h){
    const root=W.V(x,.33,z),lean=x<0?.216:-.196;
    const split=W.V(x+lean,h*.39,z+r()*.37);
    const knee=W.V(x+lean*.25,h*.253,z-.09);
    const middle=W.V(x+lean*.88,h*.627,z+.3);
    const top=W.V(x+lean*1.93,h*.861,z+.22);
    // Let adjacent rings overlap at the bend, including the sunlit side.
    stem(root,knee.clone().lerp(root,-.016),.139,.109,'#67513e',9);
    stem(knee,split.clone().lerp(knee,-.029),.111,.089,'#735943',8);
    stem(split,middle.clone().lerp(split,-.016),.091,.061,'#6b5140',7);
    stem(middle,top,.063,.032,'#6b5140',6);
    for(let i=0;i<9;i++){
      const a=i*2.39+r()*.49,rise=h*(.466+.44*i/9),radius=1.87+r()*1.17;
      const start=i<5?split.clone().lerp(middle,.2*i):middle.clone().lerp(top,.235*(i-5));
      const y=h*(.412+.43*i/9);
      const p=W.V(start.x+.73*Math.cos(a),y,start.z+.73*Math.sin(a));
      const tip=W.V(x+radius*Math.cos(a),rise,z+radius*Math.sin(a));
      stem(start,p,.049,.027);
      stem(p,tip,.03,.016);
      for(let j=0;j<5;j++){
        const b=a+(j%2?1:-1)*(.32+r()*1.05);
        const start=p.clone().lerp(tip,.27+.174*j);
        const end=W.V(start.x+.83*Math.cos(b),start.y+.28+r()*.54,start.z+.83*Math.sin(b));
        stem(start,end,.023,.009,'#61553f',3);
        for(let k=0;k<11;k++){
          const w=end.clone().lerp(start,r()*.69);
          fern(w,b+pi*k/5+r()*.33,.67+.72*r(),.31+r()*.22,.06+r()*.72-.46,
            ['#cbce9f','#abc18e','#d5dea8','#b7cf90'][k%4]);
        }
      }
    }
  }
  return {q,tree,fern};
}

// Smoothly widen the central paving at the classroom and gallery doors.
function paths({buf,lin}){
  const light=(x,z)=>{
    let v=.83+.06*Math.sin(.66*z-.56*x)+.058*Math.cos(x-1.72*z);
    for(const [u,t] of beds){
      const d=Math.hypot(x-u,z-t);
      const canopy=Math.max(0,1-Math.hypot(x-u+1,z-t+.65)/5.5);
      v-=canopy*(.64+.12*Math.cos(x*3.5+z*2.4));
      v-=.43*Math.max(0,1-d/2.7);
    }
    v-=.28*Math.max(0,(Math.abs(x)-6)/3);
    v-=.41*Math.max(0,1-(z+12)*.61)*Math.max(0,1-Math.max(0,Math.abs(x)-2.3));
    v+=.22*Math.max(0,1-Math.abs(z-6.2)*.47-Math.abs(x-1)*.13);
    return Math.min(1,Math.max(.147,v+.018*Math.sin(x*13+z*10)));
  };
  // Adjacent tiles use the same vertices and dappled shade. Duplicate
  // just the two seams where turf gives way to the tiled path.
  const grass=lin('#a5b6a6'),stone=lin('#fffbef'),edge=lin('#907967');
  for(let j=0;j<=48;j++){
    const z=j*.5-12,d=Math.max(0,(Math.abs(z)-6.7)/5.3);
    const spread=1.93+.21*Math.cos(z*.79)+d*d*6.95;
    const mid=.51*Math.sin(z*.593+.84);
    const a=[-9,Math.max(-8.98,mid-spread),Math.min(8.98,mid+spread),9];
    for(let k=0;k<3;k++){
      const path=k===1,pitch=path?1.42:2.3;
      const b=buf(path?'gardenStone':'gardenGrass'),col=path?stone:grass;
      for(let i=0;i<=12;i++){
        const x=a[k]+(a[k+1]-a[k])*i/12,f=light(x,z);
        const v=b.v(x,0,z,0,1,0,x/pitch,z/pitch,col[0]*f,col[1]*f,col[2]*f);
        if(j&&i){
          const t=v-(path?13:26);
          b.tri(t-1,v-1,v,t-1,v,t);
        }
      }
      if(k<2){
        const b=buf('plain'),x=a[k+1],t=b.nv;
        for(const u of [-.032,.032])b.v(x+u,.009,z,0,1,0,0,0,...edge);
        if(j)b.tri(t-4,t,t+1,t-4,t+1,t-3);
      }
    }
  }
}

function planting(W,kit,r){
  const {q,tree,fern}=kit;
  for(const [x,z,rx,rz,bow,skew,h] of beds){
    // A bowed planter, raised rim, dark soil, then a curved lip for
    // sitting on the path side. Follow each segment's tangent for the tiles.
    const point=(a,e,y)=>{
      const c=Math.cos(a),s=Math.sin(a);
      // Round the ends of the projecting seat back into the planter.
      if(e>0)e*=Math.min(1,Math.max(.12,(Math.abs(c)-.55)*4.5));
      return [x+c*(rx+e)*(1+.1*c-(h>9?.29:0)*Math.exp(-s*s*16))+s*skew+bow*(s*s-.45),y,z+s*(rz+e)];
    };
    const n=48;
    // Index the soil as one fan. Only the rim needs separate tile seams.
    const soil=W.buf('plain'),earth=W.lin('#443528');
    const vertex=p=>soil.v(...p,0,1,0,0,0,...earth);
    const centre=vertex([x,.399,z]);
    for(let j=0;j<n;j++)vertex(point(2*pi*j/n,-.129,.399));
    let distance=0;
    for(let j=0;j<n;j++){
      const a=2*pi*j/n,b=2*pi*(j+1)/n;
      const [u,,v]=point(a,0,0),[U,,V]=point(b,0,0),L=Math.hypot(U-u,V-v);
      const normal=[(V-v)/L,0,(u-U)/L];
      const tile=(e,y,Y,col,dir=1)=>{
        const l=distance/1.145,r=(distance+L)/1.145;
        q('gardenStone',[point(a,e,y),point(b,e,y),point(b,e,Y),point(a,e,Y)],
          normal.map(v=>dir*v),col,[[l,y],[r,y],[r,Y],[l,Y]],[.65,.65,1,1]);
      };
      const rim=(e,E,y,col)=>{
        const p=[point(a,e,y),point(b,e,y),point(b,E,y),point(a,E,y)];
        q('gardenStone',p,[0,1,0],col,p.map(([x,,z])=>[x/1.14,z/1.14]));
      };
      tile(0,0,.51,'#d3b8a4');
      tile(-.135,.39,.51,'#ae876a',-1);
      rim(0,-.135,.51,'#e8ceb7');
      soil.tri(centre,centre+1+(j+1)%n,centre+1+j);
      const side=x>0?-1:1;
      if(Math.cos((a+b)/2)*side>.608){
        rim(0,.34,.421,'#e2c7ae');
        tile(.34,.293,.421,'#be9e81');
        q('plain',[point(a,.34,.293),point(b,.34,.293),point(b,0,.293),point(a,0,.293)],
          [0,-1,0],'#865f41');
        for(const [t,dir] of [[a,-1],[b,1]]){
          if(Math.cos(t+dir*pi/n)*side>.608)continue;
          q('plain',[point(t,0,.293),point(t,.34,.293),point(t,.34,.421),point(t,0,.421)],
            [-Math.sin(t)*dir,0,Math.cos(t)*dir],'#9d7355');
        }
      }
      distance+=L;
    }
    // Low glossy shrubs spread over the soil beneath the tree.
    for(let j=0;j<68;j++){
      const a=r()*2*pi,f=Math.sqrt(r())*.85;
      const [u,,v]=point(a,-.11,0);
      const p=W.V(x+f*(u-x),.39,z+f*(v-z));
      for(let k=0;k<5;k++){
        const len=.18+r()*.23;
        fern(p,2*pi*k/5+r()*.7,len,.18+r()*.14,.4+r()*.62,
          ['#a1aa8c','#637c6f','#85936b'][j%3]);
      }
    }
    tree(x,z,h);
  }
  // The two lines draw together beside the bowed seat, then split
  // across the turf. Sink the strip edges and both ends into the lawn.
  const turf=W.buf('plain'),edge=W.lin('#343728'),ridge=W.lin('#767e74');
  // One line disappears beneath the bay hedge. The longer one runs
  // back towards the smaller bed by the gallery.
  for(const [end,bay] of [[17,true],[30,false]])for(let i=0;i<=end;i++){
    const t=pi*i/20,z=8.26-.387*i,u=Math.max(0,(i-15)/15);
    const x=bay?-5.31+.63*Math.sin(t)
      :-4.17-.32*Math.sin(2*t)-.37*Math.sin(pi*u)+1.22*u*u;
    for(let j=-1;j<=1;j++){
      const top=!j&&i>0&&i<end;
      const k=turf.v(x+j*.016,top?.023:-.002,z,j*.8,j?.6:1,0,0,0,...(j?edge:ridge));
      if(i&&j>-1)turf.tri(k-4,k-3,k,k-4,k,k-1);
    }
  }
  for(const [x,z] of [[-5.64,7.6],[-5.83,-5.91],[4.97,4.14],[4.18,-6.24]]){
    W.cyl('metal',x,0,z,.073,.253,'#232f28',8,.073,2);
    W.cyl('glow',x,.253,z,.058,.034,'#ddd9c2',8,.058,0);
    W.cyl('metal',x,.287,z,.091,.027,'#414641',8,.074);
  }
}

function architecture(W,{q,fern},r){
  const {box,cyl,panel}=W,H=3.54;
  for(const [x,z,yaw,length] of [[0,-12,0,18],[0,12,pi,18],[-9,0,pi/2,24],[9,0,-pi/2,24]]){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const p=(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d];
    const block=(u,y,d,w,h,depth,col,m='plain')=>box(m,...p(u,y,d),w,h,depth,col,yaw);
    const wall=(u,y,d,w,h,col,m='plain')=>panel(m,...p(u,y,d),w,h,yaw,col);
    const glass=(u,y,d,w,h)=>{
      const a=u-w/2,b=u+w/2;
      if(!W.classroomPane([p(a,y,d),p(b,y,d),p(b,y+h,d),p(a,y+h,d)],[s,0,c]))wall(u,y,d,w,h,'#eee9df','gardenGlass');
    };
    const window=(u,y,d,width,tall,k)=>{
      // In the covered-corner photograph three pale lights adjoin
      // three dark ones beneath a narrow rail, above the right hedge.
      if(x===9&&u===3&&y<H){
        wall(u-width/4,y,d,width/2,tall,'#a2a79f');
        glass(u+width/4,y,d,width/2,tall);
        wall(u+width/4,y+tall-.154,d+.028,width/2,.041,sash);
      }else glass(u,y,d,width,tall);
      for(let j=0;j<=k;j++)wall(u+width*(j/k-.5),y,d+.022,.054,tall,sash);
      for(const a of [0,1])wall(u,y+a*tall,d+.028,width+.081,.052,sash);
      if(y<H)block(u,y-.089,d+.052,width+.14,.089,.153,shadow);
      else wall(u,y-.076,d+.035,width+.14,.076,shadow);
    };
    // A dark door behind each gallery. The far side of the court is
    // in shade, with a second bank of high windows above the parapet.
    const door=(u,y,d)=>{
      if(y>0)wall(u,y,d,1.23,2.38,'#bcb8ae');
      else block(u,y,d,1.23,2.38,.124,'#bcb8ae');
      wall(u,y,d+.078,1.082,2.283,'#1f4945');
      wall(u+.12,y+1.14,d+.102,.39,.85,'#ceebea','gardenGlass');
      if(!y)block(u-.34,y+.926,d+.138,.187,.051,.081,sash,'metal');
      wall(u+.861,y+2.17,d+.08,.215,.225,'#35413f');
    };
    const n=length/6;
    for(let i=0;i<6;i++){
      const y=H*i,h=i>0?1.07:H;
      if(!i&&z<0){
        // The path ends at an open, shaded bay in the facilities photo.
        const lintel=2.46;
        for(const side of [-1,1]){
          block(side*4.94,0,-.094,8.12,H,.188,'#dfded8');
          wall(side*1.48,0,.006,1.2,3.02,'#a9a9a0');
          block(side*2.08,0,.201,.46,3.034,.413,ivory);
          block(side*2.08,0,.203,.474,.136,.429,'#8c8e83');
          block(side*.915,0,.014,.07,lintel,.023,'#354845');
          // Fanlights and narrow sidelights flanking the two clear leaves.
          wall(side*1.133,.032,.015,.375,2.432,'#294441');
          for(const y of [.85,1.657])
            wall(side*1.133,y,.022,.298,.739,'#bdc9b8','gardenGlass');
          wall(side*1.133,.15,.023,.288,.591,'#385753');
        }
        block(0,lintel,-.094,1.76,H-lintel,.188,'#dfded8');
        block(0,lintel,.016,2.643,.53,.024,'#354845');
        for(let j=-2;j<=2;j++)wall(j*.517,2.526,.031,.463,.396,'#b6c3b2','gardenGlass');
        block(0,3.01,.214,5.42,.46,.447,'#eae9e1');
        block(0,2.972,.297,5.46,.04,.272,'#9da198');
      }else block(0,y,-.094,length,h,.188,i===0?'#dfded8':i<3?'#efede7':'#fffdf8');
      block(0,y+h-.078,0,length,.085,.255,ivory);
      block(0,y+H-.21,-1.11,length+(z===0?4.46:0),.21,2.269,shadow);
      if(i>0)block(0,y,-2.23,length+4.48,H,.17,'#bcb8ae');
      for(let k=0;k<n;k++){
        const u=(k+.5)*6-length/2;
        if(i===0){
          if(z<0&&k===1)continue;
          if(z>0&&k!==1)door(u,y,.076);
          else if(z===0&&x<0&&Math.abs(u)<5)continue;
          else window(u,y+2.036,.019,3.976,.726,6);
        }else{
          window(u+.591,y+1.961,-2.099,3.39,.709,5);
          door(u-1.97,y,-2.106);
        }
      }
      if(i>0){
        for(const e of [-1,1])block(e*(length/2-.116),y,-.122,.247,H,.25,ivory);
        for(let j=0;j<n;j++)block((j+.5)*6-length/2,y+H-.247,-.93,1.711,.042,.169,'#ede9d8','glow');
      }
    }
    // Clipped low hedge, varied cut edge and small leaf sprays.
    if(z===0)for(let j=-9;j<=9;j++){
      if(x<0&&Math.abs(j)<3.51)continue;
      const h=.66+r()*.22;
      block(j,.07,.51,1.036,h-.055,.664,'#afd194','gardenGrass');
      // Only the bottom seven centimetres show under the hedge.
      for(let k=-1;k<2;k++)cyl('plain',...p(j+k*.318,0,.535),.029,.08,'#483e2f',3,.029,0);
      for(let k=0;k<9;k++){
        const b=W.V(...p(j+r()-.49,h-.075,.46));
        fern(b,yaw+pi*r(),.332,.21,.25+r()*.17,'#abc89c');
      }
    }
  }

  // The centre row on the round bay has several outward-tilting vents.
  const bay=(t,h,r=3.52)=>[-8.98+r*Math.cos(t),h,.4+r*Math.sin(t)];
  // Unrolled, the bay is two broad rooms on each storey. The facets share
  // curtains in groups, like the straight windows across the court.
  const pane=(a,b,h,k)=>{
    const s=t=>(pi/2-t)*3.52,u=(a+b)/2,half=s(u)>5.53?1:0,left=half*5.53;
    const l=s(b)-left,r=s(a)-left,w=5.53/3,y=3.02-1.879;
    return W.classroomPane([bay(b,h),bay(a,h),bay(a,h+1.879),bay(b,h+1.879)],[Math.cos(u),0,Math.sin(u)],
      {width:5.53,l:Math.floor((l+r)/2/w)*w,w,seed:917+half*613+k*271+(!k||(half+k)%2?4096:0),
        uv:[[l,y],[r,y],[r,3.02],[l,3.02]]});
  };
  // Consecutive roof wedges share the centre and arc vertices.
  const roof=W.buf('plain'),paint=W.lin(ivory);
  const vertex=p=>roof.v(...p,0,1,0,0,0,...paint);
  const centre=vertex([-8.98,11.91,.4]);
  let last=vertex(bay(-pi/2,11.91));
  for(let j=0;j<22;j++){
    const a=pi*(j/22-.5),b=pi*((j+1)/22-.5),u=(a+b)/2;
    const n=[Math.cos(u),0,Math.sin(u)];
    const face=(y,h,col,m='plain',r=3.52)=>{
      q(m,[bay(a,y,r),bay(b,y,r),bay(b,y+h,r),bay(a,y+h,r)],n,col,unit,[.73,.74,1,1]);
    };
    face(0,1.29,'#eeece8');
    for(let k=0;k<3;k++){
      const h=1.29+H*k;
      const open=(j===6||j===7||j===12||j===15)&&k<2;
      if(open){
        // The lifted sash reveals a dark gap above the fixed light.
        // Split at both rails so no second reflection fills the opening.
        face(h,.64,'#e7e4d8','gardenGlass');
        face(h+.64,.8,'#1d2b2c');
        face(h+1.44,.439,'#e7e4d8','gardenGlass');
        q('metal',[bay(a,h+.665),bay(b,h+.665),bay(b,h+.665,3.608),bay(a,h+.665,3.608)],
          [0,1,0],sash);
      }else if(!pane(a,b,h,k))face(h,1.879,'#e7e4d8','gardenGlass');
      face(h+1.879,H-1.879,ivory);
      face(h+.616,.055,sash,'metal',3.56);
      face(h+1.41,.055,sash,'metal',3.56);
      face(h-.018,.089,shadow,'metal',3.56);
      // Square-edged mullions follow the bay. Rotate the open beam
      // ends vertically and bury them in the sill and header.
      box('metal',...bay(a,h+.91,3.548),.09,.068,1.893,sash,-a,pi/2,0,true);
      if(open){
        const left=W.V(...bay(a,h+.712,3.84)),right=W.V(...bay(b,h+.712,3.84));
        const top=W.V(...bay(a,h+1.422,3.57)),end=W.V(...bay(b,h+1.422,3.57));
        const pane=[left,right,end,top].map(p=>p.toArray()),normal=[n[0]*.935,.355,n[2]*.935];
        q('gardenGlass',pane,normal,'#fdffec');
        q('gardenGlass',pane,normal.map(v=>-v),'#abbab4');
        for(const [l,r] of [[top,left],[left,right],[right,end]])
          W.beam('metal',l,r,.052,.052,sash,l!==left);
      }
    }
    const next=vertex(bay(b,11.91));
    roof.tri(centre,next,last);
    last=next;
    face(0,.63,'#9cb081','gardenGrass',4.18);
    q('gardenGrass',[bay(a,.63),bay(b,.63),bay(b,.63,4.18),bay(a,.63,4.18)],[0,1,0],'#b2cc81');
    for(let i=0;i<9;i++){
      const t=a+(b-a)*r();
      fern(W.V(...bay(t,.489,3.88+r()*.23)),t+.9*r()-.45,.284+r()*.149,.21,.37+r()*.57,'#96bd86');
    }
  }

  // The covered corner photo shows pale mounts, red shapes and a warm
  // dado. Repeat the visible pair on the far side of the entrance.
  for(const u of [-6,6]){
    panel('plain',u,0,-11.987,5.99,.71,0,'#967962');
    for(const s of [-1,1]){
      const x=u+s*1.264;
      box('plain',x,1.133,-11.96,.563,.622,.066,'#60483b');
      panel('plain',x,1.185,-11.916,.461,.518,0,'#ecd9bd');
      panel('plain',x,1.253,-11.91,.329,.375,0,s<0?'#a55f4b':'#bd7967');
      panel('plain',x+s*.064,1.398,-11.905,.152,s<0?.138:.218,0,'#ddb296');
    }
  }
  // Shallow pitch on the translucent canopy over the corner of the walk.
  for(let i=0;i<8;i++){
    const x=1+i;
    box('metal',x,3.22,9.41,.073,.134,5.19,'#646c6a',0,-.061);
    if(i===7)continue;
    const p=(x,z)=>[x,3.303+.061*(z-9.41),z];
    q('frost',[p(x,6.84),p(x,12),p(x+1,12),p(x+1,6.84)],[0,.998,-.061],'#e0ecea');
  }
  for(const z of [6.84,9.41,11.96])box('metal',4.5,3.158+.061*(z-9.41),z,7.06,.138,.108,'#737a76');
  for(const x of [1.04,7.98])cyl('metal',x,0,6.84,.068,3.12,'#737b78',12,.068,2);
}

export function makeSchoolGarden(W){
  W.openSky();
  W={...W,classroomPane:yardWindows(W,'rooms',.38)};
  let seed=539;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  finishes(W,random);
  const kit=gardenKit(W,random);
  paths(W);
  architecture(W,kit,random);
  planting(W,kit,random);
}

// The benches leave a continuous opening between the staggered beds.
// At either end of the court clear the posts before crossing the paving.
export function gardenExit(x,z){
  const u=Math.abs(x);
  if(z< -11.16&&u>.55)return [x,-10.31];
  if(x>=-.045&&x<.47||z<1.1&&u<.44)return;
  if(z< -9.64&&z> -10.1&&x>7.7)return [x,-10.54];
  if(z< -8.12)return [0,z];
  if(z>10.48)return [x,9.88];
  if(z>7.23){
    if(x< -5.64&&z<8.1)return [x,z>7.6?8.6:6.96];
    return [0,z];
  }
  if(z>6.43&&x>1.04)return [x,z>6.84?7.62:5.87];
  if(z>3.66&&z<4.6&&x>4.97)return [x,z>4.14?5:3.35];
  // Follow the grass around the back of the long bed by the curved bay.
  if(z>.85&&x< -2.18){
    if(z>6.24&&x> -3.91)return [x,7.45];
    if(z>3.57)return x< -5.02||x> -4.64?[-4.82,z]:[x,3.21];
    return x< -4.14||x> -3.86?[-4,z]:[x,.26];
  }
  if(z< -3.17&&x< -2.45){
    if(z< -7.21)return [x,-8.58];
    if(x< -5.83&&z< -4.18)return x> -6.39?[-6.64,z]:[x,-8.58];
    return x< -5.37||x> -4.92?[-5.12,z]:[x,-8.58];
  }
  if(z<1.41&&z> -3.22&&x>(z> -1?3.52:2.2)||z< -5.76&&x>4.18)
    return x<5.24?[5.58,z]:[x,-8.52];
  return [0,z];
}
