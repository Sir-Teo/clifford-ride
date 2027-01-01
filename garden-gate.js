import * as T from './lib/three.module.min.js';

// One repeat covers a pier face. Mipmaps keep the 22 mm mosaic grout from
// sparkling at riding distance. A few tiles differ in hue and glazing.
function pierTiles(globe,left,right){
  const count=20,step=12,n=count*step,data=new Uint8Array(n*n*4);
  let seed=18;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<count;i++)for(let j=0;j<count;j++){
    const light=235+16*rnd()-44*rnd()**10,buff=4+10*rnd();
    const pit=rnd()<.035;
    for(let u=0;u<step;u++)for(let v=0;v<step;v++){
      const a=((j*step+v)*n+i*step+u)*4;
      const wear=pit&&u<3+5*rnd()&&v<3+5*rnd()?43+41*rnd():0;
      const tone=(!u||!v?154:u===1||v===1?light-17:light)+5*rnd()-wear;
      data[a]=tone;
      data[a+1]=tone-2;
      data[a+2]=tone-buff;
      data[a+3]=255;
    }
  }
  const map=new T.DataTexture(data,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.anisotropy=4;
  map.colorSpace=T.SRGBColorSpace;
  map.needsUpdate=true;
  const tile=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.58});
  // The two frosted globes share one time control. Only this tiled finish
  // receives their spill, which fades out before the unlit return post.
  tile.onBeforeCompile=s=>{
    s.uniforms.globeLevel={get value(){return globe.emissiveIntensity}};
    s.uniforms.leftGlobe={value:new T.Vector3(...left)};
    s.uniforms.rightGlobe={value:new T.Vector3(...right)};
    s.vertexShader='varying vec3 pierPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npierPoint=position;');
    s.fragmentShader='varying vec3 pierPoint; uniform vec3 leftGlobe,rightGlobe; uniform float globeLevel;\n'+
      s.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        {
          vec3 a=leftGlobe-pierPoint,b=rightGlobe-pierPoint;
          float r2=min(dot(a,a),dot(b,b));
          float spill=.021*(1.-smoothstep(1.1,3.,r2))/(r2+.09);
          // The stepped cap casts a narrow shadow onto the shaft.
          float lip=smoothstep(.275,.29,a.y)*(1.-smoothstep(.29,.41,a.y));
          // Splash at the foot and narrow mineral streaks below the cap.
          // Vary their length across the face, keeping the globe colour.
          float stain=.5+.24*sin(dot(a.xz,vec2(42.,31.)))+.23*cos(dot(a.xz,vec2(101.,94.)));
          float foot=smoothstep(1.34,1.73,a.y);
          float drip=exp(-abs(a.y-.31)*6.);
          diffuseColor.rgb*=1.-(.33*foot+.53*drip)*stain;
          totalEmissiveRadiance+=vec3(1.,.53,.21)*diffuseColor.rgb*globeLevel*spill*(1.-.59*lip);
        }
      `);
  };
  tile.customProgramCacheKey=()=>'garden-gate-pier';
  return tile;
}

// Local coordinates are left, up and towards the street, viewed from the yard.
// Merge curved work into the same material batches as the straight rails.
export function gardenGate({x,z,dx,dz,width=9.4,ground,box,buf,lin,night,mats,walls}){
  const at=(u,d)=>[x+dx*u-dz*d,z+dz*u+dx*d];
  const y=Math.max(...[-1.7,0,1.7].map(u=>ground(...at(u,0))));
  const yaw=Math.atan2(-dz,dx);
  const black='#222126',iron='#363338',gold='#deb06a',brass='#b17a41';
  const block=(u,h,d,w,H,D,c,m='metal',tilt=0)=>{
    const [X,Z]=at(u,d);
    box(m,X,y+h,Z,w,H,D,c,yaw,0,tilt);
  };
  function mesh(g,c,m='metal'){
    const {position:p,normal:n}=g.attributes,b=buf(m,x,z),offset=b.nv,rgb=lin(c);
    const castEdge=c===black||c===iron;
    for(let i=0;i<p.count;i++){
      const [X,Z]=at(p.getX(i),p.getZ(i)),a=n.getX(i),d=n.getZ(i);
      // Exposed arrises of the scrollwork wear to a brighter graphite,
      // especially over the black backing. Keep the recesses in shadow.
      const worn=castEdge&&Math.abs(p.getX(i))<1.7?
        .195*Math.max(0,.82*d+.38*n.getY(i)-.42*a)**2:0;
      b.v(X,y+p.getY(i),Z,dx*a-dz*d,n.getY(i),dz*a+dx*d,0,0,
        rgb[0]+worn,rgb[1]+worn,rgb[2]+worn);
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
  // Taper the ends of a raised, cast leaf. Transport the cross section
  // along the curve rather than flattening it into the plane of the gate.
  function cast(path,r,c){
    const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    const g=new T.TubeGeometry(line,10,r,7),p=g.attributes.position;
    for(let j=0;j<=10;j++){
      const centre=line.getPointAt(j/10),v=new T.Vector3(),k=.04+.96*Math.sin(pi*j/10)**.58;
      for(let n=j*8;n<(j+1)*8;n++){
        v.fromBufferAttribute(p,n).lerp(centre,1-k);
        p.setXYZ(n,v.x,v.y,v.z);
      }
    }
    g.computeVertexNormals();
    mesh(g,c);
  }
  function ring(u,h,d,r,t,c){
    mesh(new T.TorusGeometry(r,t,5,18).translate(u,h,d),c);
  }
  function flower(u,h,d,r){
    for(let i=0;i<5;i++){
      const a=2*i*pi/5;
      mesh(new T.SphereGeometry(1,8,5).scale(.437*r,.55*r,.27*r).rotateZ(a)
        .translate(u-.54*r*Math.sin(a),h+.54*r*Math.cos(a),d),i%2?gold:'#e6a648');
    }
    mesh(new T.SphereGeometry(.38*r,8,5).translate(u,h,d),'#ffd781');
  }
  // Decreasing radius volutes left and right of a picket.
  function curl(u,h,d,side,up,r,t,c){
    const pts=[];
    for(let j=0;j<=14;j++){
      const a=2.64*pi*j/14,R=r*(1-.89*j/14);
      pts.push([u+side*(r-R*Math.cos(a)),h+up*(R*Math.sin(a)+r*1.38),d]);
    }
    tube([[u,h,d],...pts],t,c,16);
  }
  if(!mats.gateGlobe){
    // Use the opal vertex tints by day. A yellow base colour used to
    // override the glass on every garden lamp, even before dusk.
    mats.gateGlobe=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,emissive:0xffbd5b,emissiveIntensity:0});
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
  const point=(u,h,d)=>{
    const [X,Z]=at(u,d);
    return [X,y+h,Z];
  };
  const pierOffset=1.935,globeHeight=1.757;
  mats.gateTile??=pierTiles(mats.gateGlobe,point(-pierOffset,globeHeight,0),point(pierOffset,globeHeight,0));
  function course(u,base,height,size,tint){
    const half=size*.5+.003;
    const b=buf('gateTile',x,z),w=Math.round(size/.023)/20,h=Math.round(height/.023)/20;
    const uv=[[0,0],[w,0],[w,h],[0,h]];
    for(const [a,d] of [[0,1],[1,0],[0,-1],[-1,0]]){
      const corner=(s,t)=>point(u+(a+s*d)*half,base+t,(d-s*a)*half);
      b.quad(corner(-1,0),corner(1,0),corner(1,height),corner(-1,height),
        [dx*a-dz*d,0,dz*a+dx*d],uv,lin(tint),undefined,base<.1?[.61,.66,.88,.86]:[.77,.82,1,.98]);
    }
  }
  function pier(p){
    const low=ground(...at(p,0))-y-.16;
    block(p,low,0,.46,1.452-low,.46,'#c6c2b7','plain');
    course(p,.03,1.422,.46,'#fffcf5');
    // At 2.59–3.76 s four fine square courses run across the broad
    // overhang, with a darker recessed band immediately below it.
    block(p,1.452,0,.492,.045,.492,'#a19c90','plain');
    block(p,1.497,0,.586,.015,.586,'#938e85','plain');
    block(p,1.512,0,.666,.085,.666,'#ecebe7','plain');
    course(p,1.452,.045,.492,'#cac4ba');
    course(p,1.512,.085,.666,'#f2f0ea');
    lathe(p,1.597,0,[[.078,0],[.08,.012],[.066,.016],[.059,.034]],brass);
    mesh(new T.SphereGeometry(.143,26,18).translate(p,globeHeight,0),'#fff5c7','gateGlobe');
  }
  for(const p of [-pierOffset,pierOffset])pier(p);

  // Left-hand utility cabinet, escutcheon and water service valve.
  block(-1.935,.402,.238,.342,.784,.012,'#594d42');
  block(-1.935,.41,.246,.327,.768,.012,'#b8a793');
  // The street view shows a much warmer, streaked cabinet inset in the
  // cold white tile. Leave both the folded frame and latch proud of it.
  const cover=buf('white',x,z),enamel=lin('#d0a77b');
  const patina=i=>.81+.07*Math.cos(i*1.97)+.12*Math.sin(i*.63);
  for(let i=0;i<16;i++){
    const a=-2.087+.019*i,b=a+.019;
    const l=patina(i),r=patina(i+1);
    cover.quad(point(a,.444,.2526),point(b,.444,.2526),point(b,1.17,.2526),point(a,1.17,.2526),
      [-dz,0,dx],[[0,0],[1,0],[1,1],[0,1]],enamel,undefined,[l*.53,r*.53,r,l]);
  }
  // Folded edges and a fine drain slot below the cabinet front.
  for(const a of [-1,1])block(-1.935+a*.157,.415,.252,.009,.75,.004,'#887565');
  block(-1.935,1.173,.253,.33,.012,.033,'#cbb49b');
  block(-1.935,.432,.253,.291,.011,.003,'#6f6055');
  block(-1.806,1.099,.254,.042,.056,.006,'#ebe4ce','plain');
  for(const h of [.481,1.02])block(-2.099,h,.249,.012,.084,.015,iron);
  ring(-1.799,1.032,.256,.012,.005,black);
  const pipe=-2.229;
  tube([[pipe,.28,.139],[pipe,.86,.139],[pipe,.921,.139],[-2.196,.942,.139],[-2.15,.942,.139]],
    .015,'#aca595',12);
  lathe(pipe,.557,.139,[[.028,0],[.037,.012],[.037,.114],[.028,.13],[.021,.13],[.021,.159]],'#aaa795');
  for(const h of [.54,.704,.79,.86])lathe(pipe,h,.139,[[.028,0],[.028,.018]],'#75766d');
  ring(pipe,.808,.18,.034,.006,'#7c5436');
  block(pipe,.8,.166,.062,.012,.046,'#706558');

  // The small enamel plate sits below a hooded letter slot on the right.
  block(2.006,.92,.238,.199,.17,.012,'#847967');
  block(1.976,1.091,.238,.25,.121,.012,'#b4a89c');
  block(1.976,1.179,.248,.21,.022,.012,'#292329');
  block(1.976,1.202,.259,.26,.012,.051,'#d1c9b8');
  block(1.832,1.124,.255,.069,.122,.044,'#beb49e');
  block(1.832,1.158,.283,.036,.046,.012,iron);
  block(1.832,1.242,.242,.052,.074,.022,black);
  ring(1.832,1.267,.254,.011,.004,'#b6a67c');
  block(1.859,1.365,.242,.153,.056,.021,'#614634');
  for(const s of [-1,1]){
    mesh(new T.SphereGeometry(.022,10,6).scale(1,1,.48)
      .translate(1.859+s*.073,1.393,.242),'#614634');
    block(1.859,1.392+s*.026,.254,.149,.004,.006,'#ad8955');
  }

  // Red-brown vertical boards behind the diamond ironwork end at the
  // narrower tiled return pier, just inside the existing wall collider.
  const end=width/2-.391,start=2.166,span=end-.113-start;
  block(-end,.25,0,.216,1.174,.216,'#dad7c9','plain');
  course(-end,.39,1.034,.216,'#ebe9df');
  block(-end,1.424,0,.264,.061,.264,'#d8d3c6','plain');
  course(-end,1.424,.061,.264,'#d3c9ba');
  const boards=['#87594c','#8b5241','#81463d','#946054','#753f34'];
  block(-(start+span/2),.389,-.032,span,1.01,.024,'#432927','plain');
  // The first second shows uneven vertical red-brown boards behind the
  // ironwork. Taper the drip below the capping and leave pale grain in
  // the sun. Keep these narrow strips in the existing wall batch.
  const grain=buf('plain',x,z),frontNormal=[-dz,0,dx];
  function board(u,w,i,d,base){
    const c=boards[(i+2*(i%3))%5],rise=1.4-base;
    const streak=(l,r,h,H,z,C,light)=>{
      const a=u+w*l,b=u+w*r;
      grain.quad(point(a,h,z),point(b,h,z),point(b,H,z),point(a,H,z),frontNormal,
        [[a,h],[b,h],[b,H],[a,H]],lin(C),undefined,light);
    };
    block(u,base,d-.016,w,rise,.032,c,'plain');
    const t=1.28-.18*Math.cos(i*2.1)**6;
    streak(-.5,.5,base,t,d+.003,c,[.35,.51,.97,.88]);
    streak(-.5,.5,t,1.381,d+.003,c,[.88,.97,.57,.49]);
    streak(-.46,-.39,base+.01,1.37,d+.005,'#955e47',[.34,.45,.78,.71]);
    streak(.16,.26,1.17-.47*Math.sin(i)**2,1.38,d+.006,'#51352d',[1.12,1.1,.69,.76]);
    for(const h of [.844,1.273])
      block(u,h,d+.009,.011,.014,.006,'#8f775e');
  }
  for(let i=0;i<22;i++)board(-(start+(i+.5)*span/22),span/22-.005,i,.008,.39);
  block(-(start+span/2),1.381,-.012,span,.069,.082,'#704137','plain');
  for(const h of [.442,.84,1.066,1.28])block(-(start+span/2),h,.051,span,.014,.016,'#432f2c');
  for(let j=0;j<4;j++){
    const a=-(start+(j+.5)*span/4);
    for(const dir of [-1,1]){
      block(a+dir*.149,.445,.054,.012,.833,.014,'#402f2f');
      block(a+dir*.203,.445,.054,.018,.896,.017,iron);
      for(const r of [1,.56]){
        tube([[a,1.06-.214*r,.078],[a+dir*.133*r,1.06,.078],
          [a,1.06+.214*r,.078]],.011,black);
      }
    }
    block(a,.46,.066,.019,.377,.02,black);
  }

  // Through the shade beside the address pier the return changes
  // to slender pickets over a low plinth. Keep the gaps open to the
  // planting behind, especially at the height of a rider's eyes.
  const right=width/2-start;
  for(let i=0;i<28;i++){
    const u=start+(i+.5)*right/28;
    block(u,.41,-.036,.074,.963,.023,boards[(i+1)%5],'plain');
    block(u,.426,.057,.014,.946,.017,black);
  }
  for(const h of [.475,1.176,1.358])block(start+right/2,h,.057,right,.018,.022,iron);
  for(const u of [start+.06,start+right*.5,start+right-.06])block(u,.4,.066,.033,1.017,.034,black);

  // A second stretch of timber continues beyond the narrow tiled
  // pier. Its return is visible behind the green signpost.
  // The street photograph places the narrow post inside the return.
  // Keep the outer wall endpoint and collision at the earlier position.
  const last=end+.118,tail=1.547;
  for(let i=0;i<15;i++){
    const u=-last-(i+.5)*tail/15;
    board(u,tail/15-.003,i,.002,.18);
    if(!(i%2))block(u,.38,.03,.023,.961,.018,black);
  }
  for(const h of [.442,.84,1.066,1.28])
    block(-last-tail/2,h,.05,tail,.019,.018,black);
  block(-last-tail/2,1.381,-.012,tail,.069,.082,'#724438','plain');
  block(-last-tail-.073,.11,0,.17,1.31,.19,'#dad7c9','plain');
  block(-last-tail-.073,1.42,0,.208,.065,.231,'#d5caba','plain');

  // Clear the higher apron while leaving the arch and crest in place.
  const crown=u=>1.53+.19*Math.cos(pi*(u-.045)/1.61);
  // The two newer views show a screen behind the scrollwork. Leave the
  // rosette gallery above it open. Form each leaf separately so that the
  // meeting seam, hinges and the small clearance under the gate are real.
  function screen(side){
    // Behind the raised iron the opaque surface is very dark, with a
    // narrow occlusion trough at each spindle along the street face.
    const b=buf('metal',x,z),front=lin('#08070a'),rear=lin('#282529');
    const uv=[[0,0],[1,0],[1,1],[0,1]];
    const sections=[.018,.1];
    for(let i=0;i<7;i++){
      const u=.239+i*.207;
      sections.push(u-.048,u,u+.048);
    }
    sections.push(1.658);
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],e=sections[i];
      const pt=(u,v,h)=>point(side*u,h,v);
      const ha=crown(a)-.181,he=crown(e)-.181;
      for(const d of [-.026,-.014]){
        const k=d<-.02?-1:1;
        const tone=j=>k>0&&j%3===0?.27:.94+.06*Math.sin(j*1.91);
        const l=tone(i-1),r=tone(i);
        b.quad(pt(a,d,.162),pt(e,d,.162),pt(e,d,he),pt(a,d,ha),[-dz*k,0,dx*k],
          uv,k>0?front:rear,undefined,[.57*l,.57*r,r,l]);
      }
    }
  }
  function leaf(side){
    screen(side);
    for(const u of [.041,1.654])
      block(side*u,.138,0,.052,crown(u)-.105,.056,black);
    for(const h of [.15,.409])block(side*.85,h,0,1.63,.041,.046,black);
    for(const h of [.252,1.047]){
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

    // Five fluted gilt roses in the upper and lower band of each door.
    for(let i=0;i<5;i++){
      const a=.226+i*.317,u=side*a;
      for(const h of [.3,crown(a)-.09]){
        const r=h===.3?.104:.077;
        ring(u,h,.003,r,.011,black);
        for(const s of [-1,1]){
          tube([[u+s*r*.75,h-r*.65,.008],[u,h,.013],[u+s*r*.75,h+r*.65,.008]],.008,iron,5);
        }
        flower(u,h,.025,h===.3?.04:.044);
      }
      if(i<4)block(side*(a+.159),.183,0,.016,.229,.017,iron);
    }
    for(let i=0;i<7;i++){
      const a=.239+i*.207,u=side*a,h=crown(a)-.182;
      block(u,.43,0,.026,h-.415,.026,'#535457');
      for(const s of [-1,1]){
        // Mirror the little split leaves on each spindle. The longer
        // drop curls fan out halfway down, with a pinch at the waist.
        const mid=.777+.025*(i%2);
        for(const dir of [-1,1]){
          const k=mid+dir*.015,e=mid+dir*(dir===1?.181:.114);
          tube([[u,k,.012],[u+s*.051,(k+e)/2,.012],[u+s*.062,e,.012]],.008,black,6);
          curl(u+s*.062,e,.012,-s,dir,.034,.008,black);
        }
        curl(u,.445,.011,s,1,.046,.008,black);
        cast([[u,mid-.03,.021],[u+s*.016,mid,.023],[u+s*.029,mid+.043,.02]],.009,iron);
      }
      for(const H of [.519,.745,h-.062])
        lathe(u,H,0,[[.016,0],[.02,.006],[.021,.016],[.014,.023]],iron,'metal',1,8);
      if(i%2===1){
        // Every other bar carries a twisted edge below the gallery.
        const twist=Array.from({length:31},(_,j)=>[u+.014*Math.sin(j*1.1),
          1.046+(h-1.081)*j/30,.011+.008*Math.cos(j*1.1)]);
        tube(twist,.005,iron);
      }
    }

    // The ornamented centre stile is much heavier than the other spindles.
    for(let i=0;i<4;i++){
      const h=.54+i*.275;
      for(const sign of [-1,1]){
        curl(side*.085,h,.017,side,sign,.077,.011,black);
        curl(side*.218,h,.021,-side,sign,.044,.009,iron);
        if(i===1||i===3){
          for(const d of [-1,1])
            cast([[side*.076,h,.027],[side*.095,h+(.022+.008*d)*sign,.035],
              [side*.126,h+(.039+.008*d)*sign,.033],[side*.143,h+.063*sign,.025]],.011,gold);
        }
      }
    }
  }

  // A pierced palmette at the peak. Its flutes return to the foot;
  // the ribs shorten and turn out as they approach the shoulders.
  function crest(side){
    const rib=(path,r,c=gold,n=14)=>tube(path.map(([a,h])=>[side*a,h,0]),r,c,n);
    rib([[.011,1.729],[.012,1.902],[.008,1.938],[.002,1.951]],.011,gold,11);
    for(let j=0;j<4;j++){
      const a=.042+j*.03,h=1.934-.041*j;
      rib([[.022,1.737],[a*.55,1.772],[a,h-.036],[a-.007,h-.007],[a-.021,h-.009],
        [.018,1.78]],.009,j%2?'#ebac4c':gold,20);
    }
    rib([[.024,1.738],[.059,1.777],[.088,1.77],[.09,1.746],[.067,1.749]],.01);
    // A scroll turns back into the rise of the arch. Its returning tail
    // meets the rail and the small counter-scroll carries a cast leaf.
    for(let j=0;j<4;j++){
      const x=.131+j*.372,k=[.91,1,.8,.65][j];
      const relative=([u,h])=>[x+u,crown(x+u)+.016+h*k];
      const scroll=(path,r,c=gold,n=16)=>rib(path.map(relative),r,c,n);
      scroll([[-.012,.064],[.053,.032],[.14,.064],[.181,.134],[.217,.171],
        [.271,.169],[.309,.124],[.298,.079],[.262,.069],[.244,.098],[.266,.116]],.008,gold,32);
      scroll([[.179,.127],[.173,.05],[.214,.009],[.284,.006],[.338,.061],[.379,.064]],.008);
      scroll([[.194,.027],[.158,.016],[.128,.035],[.134,.063]],.007,'#e7ac51',11);
      scroll([[.309,.118],[.345,.14],[.339,.19],[.308,.204],[.291,.183],[.304,.169]],.006,gold,15);
      scroll([[.064,.033],[.076,.004],[.101,.003],[.112,.042]],.007);
      for(const s of [-1,1]){
        cast([[.186,.14],[.209+s*.008,.169],[.228+s*.015,.198],[.253,.198]].map(p=>{
          const [u,h]=relative(p);
          return [side*u,h,s*.008];
        }),.012,gold);
      }
      mesh(new T.SphereGeometry(.012,9,6).translate(side*(x+.266),relative([.266,.116])[1],0),gold);
      if(j===3)scroll([[.379,.064],[.4,.052],[.415,.033],[.408,.009]],.009);
    }
  }
  function pull(side){
    // The two sculpted pulls stand forward of the lock. Flared ends
    // sweep out from the solid brass grip into separate curling leaves.
    const u=side*.148;
    const stroke=([a,h,d])=>[u+side*a,h,d];
    tube([[.018,.916,.022],[.007,.963,.093],[-.006,1.035,.119],
      [.004,1.114,.109],[.021,1.16,.035]].map(stroke),.024,'#ffbf53',15);
    for(const up of [-1,1]){
      const h=1.035+.105*up;
      mesh(new T.SphereGeometry(.034,12,8).scale(.96,1.4,.75).translate(u,h,.047),brass);
      for(const s of [-1,1]){
        cast([[-.007,h-.063*up,.114],[.012*s,h,.116],[.01+s*.04,h+.02*up,.089],
          [.01+s*.036,h+.046*up,.056]].map(stroke),.018,gold);
        cast([[0,h-.075*up,.123],[s*.013,h,.125],[s*.029,h+.041*up,.101],
          [s*.019,h+.053*up,.09]].map(stroke),.009,'#ffdc84');
      }
      cast([[0,h-.04*up,.131],[.005,h+.025*up,.114],[0,h+.06*up,.049]].map(stroke),.018,gold);
    }
  }
  for(const s of [-1,1]){
    leaf(s);
    crest(s);
    pull(s);
  }
  cast([[0,1.87,0],[0,1.937,0],[0,1.977,0]],.018,gold);
  // Narrow overlap strip behind the pair of meeting stiles.
  block(0,.144,-.015,.046,1.571,.017,'#17161a');
  block(0,1.537,-.012,.033,.197,.018,iron);
  ring(.084,.994,.039,.026,.007,'#bbb193');
  mesh(new T.SphereGeometry(.019,10,6).translate(.084,.994,.04),iron);
  block(.301,1.092,.023,.083,.13,.017,'#696363');
  block(.301,1.103,.033,.071,.078,.01,'#595457');
  for(let j=0;j<5;j++)block(.301,1.111+.011*j,.039,.055,.004,.003,'#807a71');
  mesh(new T.SphereGeometry(.007,8,5).translate(.301,1.201,.036),'#a69a87');


  // Slide bolt, striker and inspection label on the courtyard face.
  block(.105,1.033,-.044,.192,.098,.041,'#9d9685');
  block(-.05,1.042,-.047,.071,.084,.046,'#675c49');
  block(.048,1.069,-.069,.227,.025,.017,'#d0bf9e');
  block(.123,1.093,-.079,.019,.042,.025,'#57534a');
  for(const u of [-.064,.177])for(const h of [1.055,1.105]){
    mesh(new T.SphereGeometry(.006,8,4).translate(u,h,-.071),'#c3b7a7');
  }
  tube([[.119,1.109,-.076],[.119,1.114,-.115],[.153,1.122,-.121]],.011,'#77674b',7);
  block(.355,1.027,-.03,.103,.109,.005,'#efece3','white');
  for(const h of [1.07,1.086,1.103])
    block(.355,h,-.034,.076,.004,.003,'#99938a');
  // The backing is plain on the garden face apart from some abrasion
  // near the foot of the bolted leaf, concentrated at the meeting edge.
  const panel=buf('metal',x,z);
  for(let i=0;i<93;i++){
    const u=.081+1.49*((i*83%97)/97)**2;
    const h=.192+.142*((i*37%99)/99)**2;
    const w=.004+.018*((i*21%41)/41);
    const path=[[u-w,h],[u-.33*w,h+.005],[u+w,h+.002],[u+.56*w,h-.004]];
    panel.quad(...path.map(([a,b])=>point(a,b,-.0275)),[dz,0,-dx],[[0,0],[1,0],[1,1],[0,1]],
      lin(i%4?'#4f4340':'#5f514a'));
  }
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
  walls.push([...at(-2.17,0),...at(2.17,0)],[...at(2.16,-.514),...at(1.73,-.514)],
    [...at(-width/2-.002,0),...at(-last-tail-.073,0)]);
}
