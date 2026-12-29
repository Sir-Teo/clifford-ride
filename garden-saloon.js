import * as T from './lib/three.module.min.js';
import {plateCaps} from './rear-trim.js';

// White fastback on the apron. The pan shows the rear screen, smoked
// light bar, narrow boot lip and paired exhausts. Nose and sides estimated.
export function gardenSaloon(add){
  const pi=Math.PI;
  function box(finish,x,y,z,w,h,d,turn=0){
    add(new T.BoxGeometry(w,h,d).rotateY(turn).translate(x,y,z),finish);
  }
  function patch(finish,rows){
    const g=new T.BufferGeometry(),indices=[],n=rows[0].length;
    for(let i=1;i<rows.length;i++)for(let j=1;j<n;j++){
      const k=(i-1)*n+j-1;
      indices.push(k,k+n,k+1,k+1,k+n,k+n+1);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));
    g.setIndex(indices);
    g.computeVertexNormals();
    add(g,finish);
  }
  function tube(finish,path,r){
    for(let i=1;i<path.length;i++){
      const a=new T.Vector3(...path[i-1]),b=new T.Vector3(...path[i]);
      const dir=b.clone().sub(a),m=a.lerp(b,.5);
      add(new T.CylinderGeometry(r,r,dir.length(),6,1,true)
        .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
        .translate(m.x,m.y,m.z),finish);
    }
  }
  // Longitudinal stations give the half width, belt line and crown.
  const stations=[
    [-2.37,.733,.903,.934],[-2.31,.815,.939,.957],[-2.12,.88,.949,.969],
    [-1.93,.903,.959,.992],[-1.58,.914,.966,1.144],[-.9,.92,.976,1.398],
    [-.59,.922,.97,1.447],[-.22,.923,.963,1.462],[.24,.923,.95,1.449],
    [.51,.921,.941,1.417],[1.28,.917,.876,.961],[1.53,.91,.848,.903],
    [2.04,.87,.772,.819],[2.27,.819,.717,.759],[2.37,.697,.658,.697]
  ];
  const axles=[-1.415,1.415];
  const lower=z=>{
    const d=Math.min(...axles.map(a=>Math.abs(a-z)));
    return d<.38?.343+Math.sqrt(.38**2-d*d):.21;
  };
  for(const s of [-1,1]){
    const shell=[],cabin=[];
    for(const [i,[z,w,b,h]] of stations.entries()){
      const t=h-b,edge=w-.06-.30*t;
      cabin.push([[s*w,b,z],[s*(edge+.044),h-.16*t,z],[s*edge,h-.047*t,z],[s*.68*edge,h-.009,z],[0,h,z]]);
      if(i===0)continue;
      const [Z,W,B]=stations[i-1],n=Math.ceil((z-Z)/.045);
      for(let j=1;j<=n;j++){
        const a=Z+(z-Z)*j/n,r=s*(W+(w-W)*j/n),y=B+(b-B)*j/n;
        const low=lower(a);
        shell.push([[r*.94,low,a],[r*.99,low+.046,a],[r*1.009,y-.141,a],[r,y,a]]);
      }
    }
    patch('paint',shell);
    const band=(a,b)=>cabin.slice(a,b+1);
    patch('paint',band(0,3));patch('paint',band(10,14));
    const screens=band(3,10);
    patch('glass',screens.map(row=>row.slice(0,2)));
    patch('paint',screens.map(row=>row.slice(1,3)));
    patch('glass',band(3,6).map(row=>row.slice(2)));
    patch('paint',band(6,9).map(row=>row.slice(2)));
    patch('glass',band(9,10).map(row=>row.slice(2)));
    box('black',s*.841,1.165,-.337,.046,.416,.081);
    box('black',s*.921,1.01,.882,.193,.035,.052);
    add(new T.SphereGeometry(1,16,10).scale(.108,.06,.074).translate(s*.959,1.056,.868),'paint');
    for(const z of [-.99,.09])box('chrome',s*.929,.879,z,.022,.028,.164);
    // The smoke-tinted light bar pinches at each side of the hatch,
    // then turns around the wing above the bumper. The hatch shut line
    // has a rounded lower corner and runs under both badge groups.
    const contour=[[0,-2.379],[.19,-2.379],[.39,-2.379],[.521,-2.377],
      [.595,-2.371],[.706,-2.365],[.766,-2.349],[.804,-2.31],[.866,-2.153]];
    const strip=(finish,start,end,section)=>patch(finish,
      contour.slice(start,end).map(([u,z])=>section(u).map(([h,y])=>[u*s,h,z+y])));
    const wave=u=>.048*Math.exp(-(((u-.55)/.148)**2));
    strip('paint',0,9,u=>[[.213,.032],[.281,-.003],[.313,-.012],[.341,-.011],
      [.382,-.001],[.513,.002],[.719,.002],[.798,.004],[.9,.008],
      [.926,.014],[.936,.029],[.946,.073]]);
    strip('black',0,9,u=>[[.77+wave(u),-.003],[.778+wave(u),-.017],[.81+wave(u)*.6,-.021],
      [.869,-.021],[.887,-.014],[.893,-.004]]);
    strip('dark',1,9,u=>[[.799+wave(u)*.63,-.022],[.822+wave(u)*.56,-.023]]);
    strip('red',4,9,u=>[[.83+wave(u)*.51,-.023],[.84+wave(u)*.51,-.023]]);
    strip('black',0,9,u=>[[.123,.059],[.174,-.006],[.24,-.012],[.258,.004],[.281,.012]]);
    strip('chrome',0,8,u=>[[.244,.0],[.252,-.002]]);
    tube('caliper',[[s*.568,.82,-2.382],[s*.548,.53,-2.38],[s*.536,.495,-2.38],
      [s*.504,.478,-2.38],[s*.477,.473,-2.38],[0,.473,-2.38]],.0031);
    for(const [u,h,n] of [[.389,.517,6],[.463,.715,3]]){
      for(let i=0;i<n;i++){
        const x=s*(u+i*.022-.011*(n-1));
        box('caliper',x,h,-2.381,.016,.019,.005);
        box('chrome',x,h+.006,-2.384,.016,.005,.004);
      }
    }
    for(let i=0;i<5;i++)
      box('brake',s*(.632+.021*i),.85,-2.389+i*.001,.009,.024,.004);
    box('lamp',s*.638,.645,2.319,.328,.086,.07,s*.32);
    for(const x of [.534,.644]){
      const oval=(g,key)=>add(g.scale(1.08,.81,1).translate(s*x,.178,-2.424),key);
      oval(new T.CylinderGeometry(.05,.05,.157,24).rotateX(pi/2).translate(0,0,.079),'chrome');
      oval(new T.TorusGeometry(.049,.003,6,24),'alloy');
      oval(new T.CircleGeometry(.046,24),'black');
    }
    for(const [i,z] of [-1.68,-.337,.983].entries()){
      const w=i===1?.929:.919;
      tube('caliper',[[s*(w-.009),.935,z],[s*w,.82,z],
        [s*w,.675,z-.012],[s*(w-.021),i?.31:.679,z-.085]],.003);
    }
    for(const z of axles){
      add.wheels?.(true);
      const x=.79*s;
      const profile=[[.229,-.11],[.316,-.11],[.338,-.091],[.338,.091],[.316,.11],[.229,.11],[.229,-.11]];
      add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40)
        .rotateZ(pi/2).translate(x,.338,z),'rubber');
      const disc=(key,r,d,offset)=>add(new T.CylinderGeometry(r,r,d,28)
        .rotateZ(pi/2).translate(x+s*offset,.338,z),key);
      disc('brake',.227,.12,.021);disc('alloy',.06,.04,.103);
      box('caliper',s*.882,.338,z-.156,.021,.143,.054);
      add(new T.TorusGeometry(.222,.014,6,32).rotateY(pi/2).translate(s*.899,.338,z),'alloy');
      for(let i=0;i<10;i++){
        add(new T.BoxGeometry(.022,.187,.029).translate(0,.13,0)
          .rotateX(i*pi/5).translate(s*.898,.338,z),'alloy');
      }
      add.wheels?.(false);
    }
  }
  box('black',0,.255,0,1.48,.111,4.68);
  box('paint',0,.45,2.319,1.39,.454,.11);
  box('black',0,.42,2.38,1.209,.183,.023);
  box('black',0,.165,-2.276,1.414,.082,.159);
  box('chrome',0,.824,-2.402,.117,.009,.004);
  box('dark',0,.769,-2.392,.089,.021,.012);
  box('chrome',0,.765,-2.4,.029,.008,.008);
  box('dark',0,.652,-2.382,.472,.163,.022);
  box('plate',0,.652,-2.397,.445,.14,.012);
  plateCaps(add,.652,-2.403);
}
