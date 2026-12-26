import * as T from './lib/three.module.min.js';

// Local coordinates are left, up and towards the street, viewed from the yard.
// Merge curved work into the same material batches as the straight rails.
export function gardenGate({x,z,dx,dz,ground,box,buf,lin,night,mats,walls}){
  const at=(u,d)=>[x+dx*u-dz*d,z+dz*u+dx*d];
  const y=Math.max(...[-1.7,0,1.7].map(u=>ground(...at(u,0))));
  const yaw=Math.atan2(-dz,dx);
  const black='#242329',iron='#373439',gold='#e5ad4d',brass='#b67b32';
  const block=(u,h,d,w,H,D,c,m='metal',tilt=0)=>{
    const [X,Z]=at(u,d);
    box(m,X,y+h,Z,w,H,D,c,yaw,0,tilt);
  };
  function mesh(g,c,m='metal'){
    const {position:p,normal:n}=g.attributes,b=buf(m,x,z),offset=b.nv,rgb=lin(c);
    for(let i=0;i<p.count;i++){
      const [X,Z]=at(p.getX(i),p.getZ(i)),a=n.getX(i),d=n.getZ(i);
      b.v(X,y+p.getY(i),Z,dx*a-dz*d,n.getY(i),dz*a+dx*d,0,0,...rgb);
    }
    const idx=g.index.array;
    for(let i=0;i<idx.length;i+=3)b.tri(offset+idx[i],offset+idx[i+1],offset+idx[i+2]);
    g.dispose();
  }
  function tube(points,r,c,steps=points.length-1){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    mesh(new T.TubeGeometry(curve,steps,r,6),c);
  }
  function lathe(u,h,d,profile,c,m='metal',squash=1,n=12){
    const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);
    mesh(g.scale(1,1,squash).translate(u,h,d),c,m);
  }
  const pi=Math.PI;
  function ring(u,h,d,r,t,c){
    mesh(new T.TorusGeometry(r,t,5,18).translate(u,h,d),c);
  }
  function flower(u,h,d,r){
    for(let i=0;i<6;i++){
      const a=i*pi/3;
      mesh(new T.SphereGeometry(1,6,4).scale(.31*r,.58*r,.21*r).rotateZ(a)
        .translate(u-.54*r*Math.sin(a),h+.54*r*Math.cos(a),d),i%2?gold:brass);
    }
    mesh(new T.SphereGeometry(.38*r,8,5).translate(u,h,d),'#ffd781');
  }
  // Decreasing radius volutes left and right of a picket.
  function curl(u,h,d,side,up,r,t,c){
    const pts=[];
    for(let j=0;j<=23;j++){
      const a=2.64*pi*j/23,R=r*(1-.89*j/23);
      pts.push([u+side*(r-R*Math.cos(a)),h+up*(R*Math.sin(a)+r*1.38),d]);
    }
    tube([[u,h,d],...pts],t,c,28);
  }
  if(!mats.gateGlobe){
    mats.gateGlobe=new T.MeshStandardMaterial({color:0xffe7ae,roughness:.34,emissive:0xffbd5b,emissiveIntensity:0});
    night.push([mats.gateGlobe,2.8,0]);
  }
  // Stone between the 61 mm tiled court and 123 mm outside apron.
  // A small bevel on both shoulders catches the light from the balcony.
  const sill=buf('plain',x,z);
  const section=[[-.24,.06],[-.22,.069],[-.075,.122],[-.067,.128],[.079,.128],[.102,.122]];
  const edge=(u,[v,h])=>{
    const [X,Z]=at(u,v);
    return [X,ground(X,Z)+h,Z];
  };
  for(let i=1;i<section.length;i++){
    const a=section[i-1],b=section[i],slope=(b[1]-a[1])/(b[0]-a[0]),n=Math.hypot(slope,1);
    const uv=[[0,0],[0,.11],[1.4,.11],[1.4,0]];
    sill.quad(edge(-1.71,a),edge(-1.71,b),edge(1.71,b),edge(1.71,a),
      [dz*slope/n,1/n,-dx*slope/n],uv,lin(i===3?'#e2cfb5':i===5?'#9a8976':'#c2af97'));
  }
  // Clear the higher apron while leaving the arch and crest in place.
  const lift=.065;
  const crown=u=>1.53+.19*Math.cos(pi*(u-.045)/1.61);
  for(const side of [-1,1]){
    const p=side*1.935;
    const low=ground(...at(p,0))-y-.16;
    block(p,low,0,.46,1.48-low,.46,'#c6c2b7','plain');
    // Small vitreous tiles with narrow recessed joints on the exposed faces.
    for(let j=0;j<17;j++){
      const h=1.48-(j+1)*.095;
      for(let i=-2;i<=2;i++){
        const c=['#f1f0e9','#efede5','#e9e8e3','#e6e5dd'][(i*i+3*j+i*j+40)%4];
        block(p+i*.094,h,0,.091,.092,.47,c,'white');
        block(p-side*.232,h,i*.094,.006,.092,.091,c,'white');
      }
    }
    block(p,1.48,0,.508,.052,.508,'#dcd7c9','white');
    block(p,1.532,0,.544,.065,.544,'#f6f3e8','white');
    lathe(p,1.597,0,[[.107,0],[.107,.026],[.074,.042],[.071,.089],[.098,.09]],black);
    mesh(new T.SphereGeometry(.143,24,16).translate(p,1.793,0),'#fff5c7','gateGlobe');

    for(const u of [.041,1.654])
      block(side*u,.073+lift,0,.052,crown(u)-.04-lift,.056,black);
    for(const h of [.085,.344])block(side*.85,h+lift,0,1.63,.041,.046,black);
    for(const h of [.187+lift,1.047]){
      block(side*1.671,h,0,.11,.076,.054,iron);
      lathe(side*1.661,h-.026,0,[[.037,0],[.037,.129],[0,.129]],black);
    }
    for(const v of [0,-.182]){
      const pts=Array.from({length:26},(_,i)=>{
        const a=.037+1.62*i/25;
        return [side*a,crown(a)+v,0];
      });
      tube(pts,.022,black);
    }
    // Lower hoop course and gilded studs on both faces.
    for(let i=0;i<5;i++){
      const a=.207+i*.32;
      ring(side*a,.236+lift,0,.108,.012,black);
      for(const s of [-1,1])flower(side*(a+s*.111),.236+lift,0,.035);
      if(i<4){
        block(side*(a+.16),.118+lift,0,.016,.229,.017,iron);
        block(side*(a+.16),.226+lift,0,.111,.014,.014,iron);
      }
    }
    for(let i=0;i<7;i++){
      const a=.24+i*.203,u=side*a,h=crown(a)-.18;
      block(u,.365+lift,0,.026,h-.352-lift,.026,black);
      for(const s of [-1,1]){
        curl(u,.388+lift,0,s,1,.053,.008,iron);
        curl(u,h-.02,0,s,-1,.054,.008,iron);
        curl(u,.78,s*.012,s,s,.058,.008,black);
      }
      for(const H of [.55+lift,.76,h-.2])
        lathe(u,H,0,[[.016,0],[.024,.006],[.024,.016],[.016,.023]],H===.76?gold:iron,'metal',1,8);
      ring(u,h+.089,0,.078,.011,black);
      flower(u,h+.09,0,.051);
      for(const s of [-1,1])
        tube([[u+s*.069,h+.045,0],[u,h+.09,0],[u+s*.066,h+.132,0]],.006,brass,6);
    }
    // Raised gilded crest follows the falling shoulder of each leaf.
    for(let j=0;j<4;j++){
      const a=.204+j*.394,h=crown(a),u=side*a;
      for(const s of [-1,1]){
        const r=.096-.009*j;
        curl(u,h,0,s,1,r,.009,gold);
        tube([[u,h+.003,0],[u+s*.062,h+.048,0],[u+s*.141,crown(a+side*s*.141)+.022,0]],.009,brass,9);
      }
      flower(u,h+.051,-.007,.041);
    }
    for(let j=0;j<7;j++){
      const a=j*pi/14;
      tube([[side*.04,1.719,0],[side*(.04+.078*Math.sin(a)),1.79+.026*Math.cos(a),0],
        [side*(.04+.144*Math.sin(a)),1.807+.145*Math.cos(a),0]],.012,j%2?brass:gold,9);
    }
    flower(side*.055,1.773,-.013,.061);
    // Backplates and accessible pulls on both sides.
    for(const s of [-1,1]){
      const u=side*.058;
      block(u,.794,s*.034,.071,.256,.015,brass);
      tube([[u,.828,s*.036],[u,.851,s*.099],[u,.99,s*.099],[u,1.015,s*.036]],.015,gold,16);
    }
  }
  // The balcony photograph shows a small red tie on the centre stile.
  // A folded cloth loop hangs from the upper hoop above the handles.
  const knot=-.082;
  function ribbon(path,w,colour){
    const spine=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)));
    const strip=new T.TubeGeometry(spine,14,w,6);
    // Compress the cord across the gate for a soft, flattened ribbon.
    strip.scale(1,1,.48).translate(knot,1.47,-.055);
    mesh(strip,colour,'plain');
  }
  ribbon([[.02,.018,.04],[.031,.123,.012],[0,.158,.034],[-.018,.12,.023],[0,0,0]],.012,'#bc1d27');
  for(const side of [-1,1]){
    const turn=side*.088;
    ribbon([[0,0,0],[turn,.066,-.02],[turn*1.26,.006,.001],[turn*.7,-.022,.009],[0,0,-.02]],
      .023,side<0?'#e12742':'#b7122a');
    ribbon([[0,0,0],[turn*.67,-.086,.012],[turn*.44,-.17,-.024],
      [turn*.72,side<0?-.267:-.217,-.086]],.021,'#d91937');
  }
  mesh(new T.SphereGeometry(.039,10,6).scale(.86,1,.77).translate(knot,1.474,-.08),'#eb2e45','plain');

  // Oval ceramic washbasin, trap, drain grate and swan neck tap.
  const u=1.935;
  block(u,.665,-.284,.41,.194,.1,'#ecebe2','white');
  lathe(u,.65,-.459,[[.029,0],[.099,.023],[.203,.087],[.243,.162],[.243,.19],
    [.232,.195],[.211,.19],[.184,.124],[.133,.077],[.03,.051]],'#faf9f2','white',.75,36);
  lathe(u,.7,-.459,[[.035,0],[0,.004]],iron);
  for(let i=-1;i<=1;i++)block(u+i*.013,.705,-.459,.004,.004,.046,'#c4c5ba');
  tube([[u,.692,-.459],[u,.454,-.459],[u,.424,-.386],[u,.512,-.32],[u,.512,-.216]],.022,'#c2c2b7',20);
  tube([[u,.885,-.216],[u,.918,-.33],[u,.945,-.404],[u,.91,-.453]],.015,'#caccca',18);
  block(u,.929,-.316,.098,.018,.019,'#e9e8e1');
  walls.push([...at(-2.17,0),...at(2.17,0)],[...at(2.16,-.514),...at(1.73,-.514)]);
}
