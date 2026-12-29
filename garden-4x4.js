// 享界 G9, looking down +Z. The origin lies on the contact plane midway
// between the front bumper and the back of the round storage case.
// Envelope and wheelbase: https://hima.auto/xiangjie/g9/configuration/
// 22" tyre: https://www.autohome.com.cn/config/spec/78750.html
import * as T from './lib/three.module.min.js';
import {plateCaps} from './rear-trim.js';

const pi=Math.PI,turn=2*pi,sides=[-1,1],axles=[-1.418,1.742],track=.873;
const R=.2794+.285*.45; // 285/45 R22
const vec=p=>new T.Vector3(...p);
const steps=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const mix=(a,b,t)=>a+(b-a)*t;

// Polished wheel faces have six broad spokes, each split by a thin
// recessed line. The windows between them open straight onto the brake.
function roadWheel({add,patch,box},s,z){
  const centre=s*track;
  const spin=(key,profile,count=48)=>{
    const shape=profile.map(([r,d])=>new T.Vector2(r,d));
    add(new T.LatheGeometry(shape,count).rotateZ(-s*pi/2).translate(centre,R,z),key);
  };
  const hub=(key,r,len,d,n=32)=>add(new T.CylinderGeometry(r,r,len,n)
    .rotateZ(pi/2).translate(centre+s*d,R,z),key);
  spin('rubber',[[.27,-.118],[.326,-.1425],[.377,-.133],[.397,-.122],[R,-.103],
    [R,-.06],[R-.01,-.057],[R-.01,-.051],[R,-.048],[R,.048],[R-.01,.051],
    [R-.01,.057],[R,.06],[R,.103],[.401,.116],[.378,.134],[.354,.1425],
    [.316,.1425],[.303,.138],[.298,.139],[.28,.128],[.27,-.118]]);
  // Lateral cuts around the shoulder stop short of the contact patch.
  for(let i=0;i<64;i++){
    const a=turn*i/64;
    const edge=b=>[[.402,.115,.022],[.392,.126,.018],[.376,.136,0]]
      .map(([r,d,offset])=>[centre+s*d,R+r*Math.cos(b+offset),z+r*Math.sin(b+offset)]);
    patch('dark',[edge(a),edge(a+.014)],s<0);
  }
  // The visible sidewall has two thin raised ribs outside the rim.
  for(const a of [.311,.344])spin('rubber',[[a-.004,.14],[a-.001,.144],
    [a+.001,.144],[a+.004,.14]]);
  spin('dark',[[.265,-.092],[.265,.122],[.286,.126]]);
  spin('chrome',[[.269,.124],[.279,.134],[.284,.134],[.294,.117]]);
  // The brake sits well behind the lips of the six slots. The recess
  // is in shade even when a shaft of sunlight reaches the wheel face.
  spin('dark',[[.262,.049],[.262,.114],[.268,.116],[.266,.046]]);
  hub('brake',.222,.023,.062);
  hub('black',.126,.01,.082,24);
  box('caliper',s*.957,R+.015,z-.185,.055,.171,.072);
  for(let k=0;k<6;k++){
    const phase=pi/2+k*pi/3+(z>0?.15:.014);
    const p=(a,r,d)=>[centre+s*d,R+r*Math.cos(phase+a),z+r*Math.sin(phase+a)];
    for(const t of sides){
      const a=t*pi/6;
      const rim=[p(a,.057,.142),p(a,.173,.139),p(a*.55,.212,.137),p(a*.39,.277,.131)];
      const slit=[p(0,.057,.142),p(t*.014,.173,.139),p(t*.014,.212,.137),p(t*.013,.277,.133)];
      patch('alloy',[slit,rim],s*t<0);
      const lip=rim.slice(1);
      const bevel=lip.map(v=>[v[0]-s*.004,v[1],v[2]]);
      patch('chrome',[lip,bevel]);
      patch('dark',[slit,slit.map(v=>[v[0]-s*.023,v[1],v[2]])]);
      patch('alloy',[bevel,lip.map(v=>[v[0]-s*.018,v[1],v[2]])]);
    }
  }
  spin('alloy',[[.079,.114],[.076,.141],[.044,.15],[.029,.15]],24);
  hub('dark',.032,.022,.139,24);
  hub('chrome',.013,.004,.151,12);
}

export function garden4x4(add){
  function box(key,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    add(new T.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),key);
  }
  const up=new T.Vector3(0,1,0);
  function line(key,points,r,count=6){
    for(let i=1;i<points.length;i++){
      const p=vec(points[i-1]),q=vec(points[i]),v=q.clone().sub(p);
      const m=p.lerp(q,.5);
      const rod=new T.CylinderGeometry(r,r,v.length(),count,1,true);
      add(rod.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()))
        .translate(m.x,m.y,m.z),key);
    }
  }
  // A grid is one uninterrupted reflection. Start a new one at a crease,
  // e.g. the tops of the wheel arches and the lower edge of the glass.
  function patch(key,rows,flip=false){
    const geo=new T.BufferGeometry(),idx=[],n=rows[0].length;
    geo.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));
    for(let j=1;j<rows.length;j++)for(let i=1;i<n;i++){
      const a=(j-1)*n+i-1;
      idx.push(a,a+1,a+n,a+n,a+1,a+n+1);
    }
    geo.setIndex(flip?idx.reverse():idx);
    geo.computeVertexNormals();
    add(geo,key);
  }
  // Cross the centre line in one indexed patch. The hood, roof and
  // windscreens then share normals across the mirror plane.
  function full(key,half,flip=false){
    patch(key,half.map(row=>[...row,...row.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])]),flip);
  }
  // Rounded rectangles, including a rolled edge on the bumper and lamp
  // bezels. Lens centres and the plate mounting plane remain flat.
  function panel(key,x,y,z,w,h,r,depth,sign){
    const rows=[];
    const contour=(inset,d)=>{
      const loop=[];
      for(let i=0;i<4;i++){
        const u=i===0||i===3?1:-1,v=i<2?1:-1;
        for(let j=0;j<=4;j++){
          const a=(i+j/4)*pi/2;
          loop.push([x+u*(w/2-r)+(r-inset)*Math.cos(a),
            y+v*(h/2-r)+(r-inset)*Math.sin(a),z+sign*d]);
        }
      }
      return [...loop,loop[0]];
    };
    const bevel=Math.min(r*.55,depth*.5);
    rows.push(contour(0,-depth),contour(0,-bevel),contour(bevel,0));
    patch(key,rows,sign<0);
    const pos=[],face=rows[2];
    if(sign<0)face.reverse();
    for(let i=1;i<face.length;i++)pos.push(x,y,z,...face[i-1],...face[i]);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.computeVertexNormals();
    add(g,key);
  }

  // The arched opening is cut out of the body. Its return shades the
  // tyre top and continues into a narrow black liner behind the steel.
  const stations=[-2.425,-2.405,-2.357,-2.28,-2.171,-2.016,-.79,-.35,0,
    .56,.95,1.129,2.316,2.418,2.532,2.579,2.613,2.63];
  for(const a of axles)stations.push(a-.486,...steps(24,t=>a-.48*Math.cos(t*pi)),a+.486);
  stations.sort((a,b)=>a-b);
  const distance=z=>Math.min(...axles.map(a=>Math.abs(a-z)));
  const width=z=>.963+.062*Math.exp(-(distance(z)**2)/.422)
    -.025*Math.max(0,1-(z+2.425)/.184)**2-.118*Math.max(0,1-(2.63-z)/.251)**2;
  const hood=z=>1.302-.034*Math.max(0,z-1.3)-.042*Math.max(0,z-2.38)*4;
  const profile=z=>{
    const d=distance(z),w=width(z),h=hood(z);
    const low=d<=.480001?R+Math.sqrt(Math.max(0,.48**2-d*d)):.32;
    const band=Math.max(.545,low+.035);
    // Carry the waist out to the tail lamps, turning the last few
    // centimetres gently into the recess for their trim.
    const shoulder=w+.035*Math.max(0,1-(z+2.425)/.173);
    return [[.668,low],[w-.054,low],[w-.011,low+.018],[w,band],[w-.004,band+.047],
      [shoulder+.001,mix(band,1.15,.47)],[shoulder-.008,mix(band,1.15,.79)],
      [shoulder-.026,Math.min(1.136,h-.106)],[shoulder-.043,Math.min(1.191,h-.079)],
      [w-.057,h-.043],[w-.076,h-.015],[w-.116,h],[w-.223,h+.004],
      [w*.723,h+.004],[w*.596,h+.02],[w*.413,h+.024],[0,h+.027]];
  };
  box('dark',0,.575,.036,1.387,.614,4.679);
  for(const s of sides){
    const rows=stations.map(z=>profile(z).map(([w,h])=>[s*w,h,z]));
    patch('dark',rows.map(r=>r.slice(0,4)),s<0);
    if(s>0)full('paint',rows.map(r=>r.slice(3)));
    for(const i of [0,rows.length-1]){
      const row=rows[i];
      const inner=row.slice(2,-1).map(([,h,z])=>[0,h,z]);
      patch('paint',[row.slice(2,-1),inner],s*row[0][2]<0);
      const a=row.at(-2),b=row.at(-1),c=inner.at(-1);
      const cap=new T.BufferGeometry();
      const end=s*a[2]>0?[a,b,c]:[a,c,b];
      cap.setAttribute('position',new T.Float32BufferAttribute(end.flat(),3));
      cap.computeVertexNormals();add(cap,'paint');
    }
    for(const axle of axles){
      const arch=(r,x)=>steps(24,t=>{
        const z=axle-r*Math.cos(pi*t);
        return [s*(width(z)+x),R+r*Math.sin(pi*t),z];
      });
      patch('black',[arch(.469,-.022),arch(.48,.002),arch(.494,.004)],s>0);
      patch('paint',[arch(.494,.004),arch(.523,.002),arch(.557,-.008)],s>0);
      box('dark',s*.866,.307,axle-.455,.247,.226,.042,-.13);
      add.wheels?.(true);
      roadWheel({add,patch,box},s,axle);
      add.wheels?.(false);
    }
    // Brushed-metal cladding below the doors, divided at the B pillar.
    box('black',s*.885,.332,.162,.146,.176,2.19);
    box('chrome',s*.943,.266,.162,.019,.018,2.19);
    for(const [a,b] of [[-.879,.009],[.016,1.181]]){
      const rock=steps(8,t=>{
        const z=mix(a,b,t),w=width(z)+.014,v=1.5*Math.max(0,Math.abs(z-.15)-.985);
        return [[-.026,.536],[.001,.528],[.005,.482],[.002,.473],
          [.005,.461],[.009,.404+v*.3],[.003,.387+v*.3],[-.022,.381+v*.3]]
          .map(([d,h])=>[s*(w-.002+d),h,z]);
      });
      patch('caliper',rock,s>0);
    }
    for(const z of [-.993,.012,1.191]){
      const w=width(z);
      line('black',[[s*(w+.004),z<0?.724:.548,z],[s*(w+.002),.887,z],[s*(w-.005),1.004,z],
        [s*(w-.03),1.135,z],[s*(w-.039),1.189,z],[s*(w-.07),1.292,z]],.0035,5);
    }
    for(const z of [-.783,.237]){
      patch('black',steps(10,t=>{
        const u=z-.116+t*.232,d=width(u),r=.031-.015*(t*2-1)**8;
        return [[s*(d-.023),1.083,u],[s*(d-.008),1.119+r,u],[s*(d-.028),1.119+r,u]];
      }),s<0);
      patch('chrome',steps(10,t=>{
        const u=z-.109+t*.218,d=width(u)-.005,v=.019-.01*(t*2-1)**8;
        return [[s*(d-.016),1.11,u],[s*d,1.114,u],[s*(d+.004),1.127,u],
          [s*d,1.13+v,u],[s*(d-.024),1.13+v,u]];
      }),s<0);
    }
    box('black',s*.986,1.091,1.394,.034,.098,.184);
    box('chrome',s*1.005,1.123,1.394,.012,.018,.19);
    box('lamp',s*1.005,1.094,1.396,.01,.012,.147);
  }

  // Continuous dark upper body with side panes divided by a narrow
  // centre mullion and a much broader satin pillar at the rear.
  for(const s of sides){
    const side=(z,h,d=0)=>[s*(.927-.222*(h-1.265)-.035*(h-1.565)**2+d),h,z];
    const table=[[-2.331,-2.238,'black'],[-2.264,-2.178,'glass'],[-1.895,-1.748,'alloy'],
      [-1.693,-1.546,'glass'],[-.332,-.34,'black'],[-.279,-.287,'glass'],
      [-.078,-.089,'black'],[.049,.033,'glass'],[1.23,.631,'black'],[1.386,.711]];
    const pane=([a,b],t,d=0)=>side(mix(a,b,t),1.302+.5*t,d);
    for(let i=0;i<table.length-1;i++){
      const a=table[i],b=table[i+1];
      const d=a[2]==='alloy'?.013:0;
      patch(a[2],steps(6,t=>{
        const left=pane(a,t),right=pane(b,t);
        const inlay=(u,offset)=>[mix(left[0],right[0],u)+s*(offset+d),left[1],mix(left[2],right[2],u)];
        return [left,inlay(.063,.004),inlay(.34,.005),inlay(.72,.005),inlay(.938,.004),right];
      }),s>0);
    }
    // Bright rolled edge on the satin rear post. The rain shields
    // sit proud of the glazing, with one short clip per section.
    for(const index of [2,3])line('chrome',steps(8,t=>pane(table[index],t,.009)),.005);
    for(const [a,b] of [[-1.405,-.33],[-.311,.637]]){
      line('black',[[a,.009],[a+.041,.016],[b-.047,.016],[b,.009]]
        .map(([z,d])=>side(z,1.763,d)),.023);
      line('caliper',[[a+.02,.02],[b-.018,.02]].map(([z,d])=>side(z,1.777,d)),.005);
    }
    patch('caliper',[[side(-1.315,1.66,.008),side(-1.216,1.66,.008)],
      [side(-1.315,1.711,.008),side(-1.216,1.711,.008)]],s<0);
    const edge=table.map(t=>[side(t[0],1.302),side(t[0],1.265,-.007),side(t[0],1.208,-.035)]);
    patch('paint',edge,s>0);
    line('chrome',table.slice(2).map(t=>pane(t,0,.005)),.008);
    const end=(a)=>steps(6,t=>{
      const [x,h,z]=pane(a,t),f=z>0?1:-1;
      const width=Math.abs(x);
      return [[x,h,z],[x-s*.037,h,z+.048*f],[x-s*.105,h,z+.069*f],
        ...steps(5,u=>[s*(width-.12)*(1-u),h,z+(.074+.062*u*(2-u))*f])];
    });
    for(const a of [table[0],table.at(-1)]){
      const cap=end(a);
      patch('black',cap.map(b=>b.slice(0,3)),s*a[0]>0);
      if(s>0)full('glass',cap.map(b=>b.slice(2)),a[0]>0);
      if(s>0)full('paint',[cap[0],cap[0].map(([x,y,z])=>[x*.98,y-.114,z+(z>0?-.013:.029)])],a[0]<0);
    }
    // The curved top of the screen meets the roof's rolled leading lip.
    if(s>0){
      const top=end(table.at(-1)).at(-1);
      full('black',[top.map(([x,h,z])=>[x,h-.002,z+.003]),
        top.map(([x,h,z])=>[x*.985,h+.03,z-.014]),top.map(([x,h,z])=>[x*.94,h+.03,z-.074])],true);
    }
    // Wing mirror blades with pigmented caps, smoked lower halves and
    // a narrow repeater at the outer corner.
    line('black',[[s*.917,1.248,1.08],[s*.983,1.318,1.048],[s*1.009,1.374,1.03]],.035,8);
    add(new T.SphereGeometry(1,16,10).scale(.094,.075,.137).translate(s*.986,1.392,1.03),'paint');
    add(new T.SphereGeometry(1,16,6).scale(.092,.047,.134).translate(s*.985,1.362,1.029),'black');
    box('lamp',s*1.077,1.381,1.036,.009,.012,.076);
    box('alloy',s*.986,1.388,.913,.074,.061,.015);

    const roof=[[-2.392,.746,1.841],[-2.301,.816,1.858],[-2.17,.829,1.865],
      [-1.516,.829,1.874],[.293,.829,1.874],[.679,.828,1.866],[.776,.767,1.848],[.846,.694,1.811]];
    if(s>0)full('black',roof.map(([z,w,h])=>[[s*(w-.022),1.75,z],[s*w,1.798,z],[s*w,1.823,z],
      [s*(w-.012),h-.016,z],[s*(w-.044),h,z],[s*w*.61,h+.011,z],[0,h+.014,z]]));
    line('black',[[s*.676,1.844,-2.246],[s*.676,1.885,-2.12],[s*.676,1.89,.421],
      [s*.676,1.864,.573]],.013,8);
    line('alloy',[[s*.678,1.881,-2.07],[s*.678,1.888,.401]],.005);
    // The side roof strip continues across the slanted rear pillar.
    patch('black',roof.slice(1,6).map(([z,w,h])=>[[s*(w+.001),1.792,z],
      [s*(w+.003),1.814,z],[s*(w-.009),h-.018,z]]),s<0);
  }
  panel('black',0,1.867,.803,.319,.079,.029,.186,1);
  panel('glass',0,1.872,.805,.184,.043,.018,.013,1);
  panel('black',0,1.784,-2.469,1.556,.069,.031,.171,-1);
  box('red',0,1.782,-2.47,.445,.021,.009);

  // Parked wipers sit on the low part of the curved windscreen. Use
  // the same rake and crown as the glass so tips clear its surface.
  function blade(x,t){
    const y=1.302+.5*t,w=.927-.222*(y-1.265)-.035*(y-1.565)**2-.12;
    return [x,y,mix(1.386,.711,t)+.15-.062*(x/w)**2];
  }
  for(const s of sides){
    line('black',steps(6,t=>blade(s*(.035+t*.647),.074-.044*t)),.011);
    line('dark',[blade(s*.172,.012),blade(s*.385,.051)],.012);
  }
  panel('black',0,1.742,.94,.182,.039,.018,.056,1);

  // A silver brow spans both pairs of projector lamps. The upper ring
  // disappears behind it. At the rear the two complete rings are smaller.
  const ring=(key,x,y,z,r,t)=>add(new T.TorusGeometry(r,t,6,28).translate(x,y,z),key);
  panel('paint',0,.951,2.642,1.233,.461,.038,.081,1);
  panel('alloy',0,.497,2.658,1.661,.259,.057,.161,1);
  panel('alloy',0,.372,2.652,1.076,.208,.041,.137,1);
  panel('alloy',0,.47,-2.492,1.824,.294,.067,.137,-1);
  for(const s of sides){
    const x=s*.731;
    panel('alloy',x,.9,2.641,.263,.495,.035,.104,1);
    panel('glass',x,.9,2.645,.239,.464,.029,.023,1);
    for(const h of [.827,1.057]){
      const rad=h>1?.092:.069;
      ring('chrome',x,h,2.651,rad+.011,.008);
      ring('lamp',x,h,2.656,rad,.01);
      ring('dark',x,h,2.651,.044,.008);
      panel('lamp',x,h,2.661,.062,.035,.013,.019,1);
    }
    const X=s*.836;
    panel('chrome',X,.946,-2.436,.211,.452,.028,.066,-1);
    panel('black',X,.946,-2.441,.193,.428,.021,.021,-1);
    for(const h of [.843,1.055]){
      ring('caliper',X,h,-2.448,.074,.009);
      ring('chrome',X,h,-2.453,.065,.006);
      ring('red',X,h,-2.454,.055,.006);
      ring('black',X,h,-2.453,.047,.005);
      ring('chrome',X,h,-2.455,.038,.002);
      for(const a of [-1,1])panel('caliper',X+a*.032,h,-2.455,.005,.027,.002,.008,-1);
      panel('lamp',X,h,-2.457,.059,.034,.009,.02,-1);
    }
    panel('red',s*.611,.508,-2.496,.361,.041,.014,.013,-1);
    ring('dark',s*.791,.396,-2.495,.009,.002);
    line('black',[[s*.712,.631,-2.429],[s*.712,1.18,-2.429],[s*.712,1.283,-2.422]],.004);
  }
  panel('chrome',0,1.144,2.669,1.741,.051,.019,.099,1);
  panel('lamp',0,1.147,2.671,1.691,.025,.009,.013,1);
  for(const h of [.386,.69]){
    panel('black',0,h,2.664,.845,.106,.013,.045,1);
    for(let j=-1;j<=1;j++)box('caliper',0,h+j*.031,2.667,.81,.008,.009);
  }
  for(const s of sides){
    line('chrome',[[0,.899,2.653],[s*.037,.939,2.653],[s*.037,1.008,2.653],[0,1.048,2.653]],.006);
    line('chrome',[[s*.036,.972,2.656],[0,.98,2.656]],.004);
  }
  line('chrome',[[0,.98,2.656],[0,1.032,2.656]],.004);
  panel('black',0,.542,2.679,.501,.176,.018,.029,1);
  panel('greenPlate',0,.542,2.6885,.466,.142,.009,.014,1);
  panel('black',0,.463,-2.503,.501,.173,.014,.023,-1);
  panel('greenPlate',0,.463,-2.513,.466,.143,.009,.019,-1);
  plateCaps(add,.463,-2.513);
  panel('black',0,.592,-2.502,.141,.046,.018,.028,-1);
  ring('caliper',0,.593,-2.505,.014,.003);
  panel('dark',0,.306,-2.478,1.702,.062,.026,.152,-1);
  for(let k=-3;k<=3;k++)box('alloy',k*.128,.299,-2.477,.036,.027,.017);
  panel('black',0,1.116,-2.431,1.445,.096,.019,.032,-1);
  panel('dark',.583,.909,-2.438,.072,.191,.021,.024,-1);
  panel('black',.583,.91,-2.441,.061,.172,.017,.008,-1);
  panel('caliper',.584,.99,-2.446,.041,.013,.004,.009,-1);
  // The upper tailgate line continues into the rear quarter light.
  for(const s of sides){
    line('black',[[s*.706,1.16,-2.442],[s*.699,1.256,-2.46],
      [s*.678,1.336,-2.464],[s*.592,1.696,-2.409]],.004);
    for(const x of [.475,.569,.66])
      panel('caliper',s*x,1.116,-2.435,.003,.081,.001,.007,-1);
  }

  // Tailgate case. The lid rises past the bottom of the window. A satin
  // transverse strip follows its face and carries raised metal letters.
  function cover(key,curve){
    add(new T.LatheGeometry(curve.map(([r,d])=>new T.Vector2(r,d)),56)
      .rotateX(-pi/2).translate(0,1.067,0),key);
  }
  cover('black',[[.024,2.319],[.298,2.323],[.372,2.367],[.394,2.427],
    [.397,2.567],[.391,2.603],[.373,2.624],[.304,2.645]]);
  cover('paint',[[.391,2.607],[.383,2.63],[.356,2.652],[.294,2.665],[.198,2.674],[.063,2.68],[0,2.68]]);
  const bandX=steps(26,t=>(t-.5)*.771);
  patch('alloy',bandX.map(x=>[[1.011,.007],[1.017,0],[1.117,0],[1.124,.007]]
    .map(([h,d])=>[x,h,-2.684+.036*(x/.386)**4+d])));
  // The same small maker's mark is embedded in the side quarter light.
  const mark={
    S:[[[1,1],[.22,1],[0,.78],[.21,.56],[.83,.44],[1,.22],[.8,0],[0,0]]],
    T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],
    E:[[[1,1],[0,1],[0,0],[1,0]],[[0,.5],[.83,.5]]],
    L:[[[0,1],[0,0],[1,0]]],
    A:[[[0,0],[.5,1],[1,0]]],
    O:[[[.26,1],[.74,1],[1,.75],[1,.25],[.74,0],[.26,0],[0,.25],[0,.75],[.26,1]]]
  };
  const emblem=(project,size)=>{
    for(const [i,letter] of Array.from('STELATO').entries())for(const stroke of mark[letter])
      line('chrome',stroke.map(([x,y])=>project((i-3+(x-.5)*.563)/6.563,y-.5)),size,4);
  };
  emblem((u,v)=>[u*-.558,1.066+v*.031,-2.686+.036*(u*.558/.386)**4],.0024);
  for(const s of sides)emblem((u,v)=>{
    const h=1.367+v*.021;
    return [s*(.935-.222*(h-1.265)),h,-2.047-s*u*.26];
  },.0018);
}
