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
    box('red',s*.631,.857,-2.403,.236,.018,.005);
    box('chrome',s*.53,.491,-2.378,.139,.015,.011);
    box('black',s*.428,.662,-2.377,.005,.296,.008);
    box('black',s*.387,.472,-2.377,.005,.102,.008);
    box('dark',s*.699,.427,-2.377,.023,.023,.007);
    box('red',s*.663,.357,-2.36,.193,.031,.036);
    box('lamp',s*.638,.645,2.319,.328,.086,.07,s*.32);
    for(const x of [.574,.685]){
      add(new T.CylinderGeometry(.052,.049,.17,20).rotateX(pi/2).translate(s*x,.205,-2.336),'chrome');
      add(new T.CircleGeometry(.044,20).translate(s*x,.205,-2.422),'black');
    }
    for(const z of axles){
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
    }
  }
  box('black',0,.255,0,1.48,.111,4.68);
  box('paint',0,.566,-2.316,1.5,.685,.117);
  box('paint',0,.45,2.319,1.39,.454,.11);
  box('black',0,.42,2.38,1.209,.183,.023);
  box('black',0,.852,-2.381,1.543,.104,.042);
  box('chrome',0,.928,-2.377,1.521,.014,.024);
  box('black',0,.262,-2.353,1.53,.123,.067);
  box('black',0,.42,-2.377,.776,.006,.008);
  box('chrome',0,.85,-2.405,.138,.021,.005);
  box('dark',0,.652,-2.382,.472,.163,.022);
  box('plate',0,.652,-2.397,.445,.14,.012);
  plateCaps(add,.652,-2.403);
}
