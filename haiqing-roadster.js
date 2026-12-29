// White two-seater on the first grass-block pad. The folded lip,
// dark raised top and inset round lamps are visible from 458.
// Nose and wheel details are estimates. No identifying marks.
import * as T from './lib/three.module.min.js';

export function roadster(add){
  const pi=Math.PI;
  function box(m,x,y,z,w,h,d,a=0){
    add(new T.BoxGeometry(w,h,d).rotateY(a).translate(x,y,z),m);
  }
  function span(m,rows,reverse=false){
    const g=new T.BufferGeometry(),indices=[],n=rows[0].length;
    for(let i=1;i<rows.length;i++)for(let j=1;j<n;j++){
      const k=(i-1)*n+j-1;
      if(reverse)indices.push(k,k+1,k+n,k+1,k+n+1,k+n);
      else indices.push(k,k+n,k+1,k+1,k+n,k+n+1);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));
    g.setIndex(indices);g.computeVertexNormals();add(g,m);
  }
  // z, half width, shoulder and centre height, glazing setback.
  const slices=[
    [-2.03,.68,.773,.806,.032],[-1.958,.785,.842,.862,.037],
    [-1.775,.861,.853,.873,.081],[-1.388,.895,.832,.858,.11],
    [-1.19,.892,.819,.882,.124],[-1.123,.889,.822,.967,.139],
    [-.83,.88,.818,1.226,.197],[-.684,.87,.81,1.283,.22],
    [-.34,.866,.804,1.304,.224],[-.12,.863,.797,1.273,.231],
    [.502,.867,.772,.867,.117],[.813,.884,.776,.826,.101],
    [1.232,.899,.762,.793,.099],[1.711,.87,.711,.736,.071],
    [1.968,.812,.658,.677,.045],[2.04,.659,.602,.648,.03]
  ];
  for(const s of [-1,1]){
    const panel=(m,p)=>span(m,p,s>0);
    const shoulder=[],sides=[];
    for(const [i,[z,w,b,h,r]] of slices.entries()){
      const edge=w-r,t=h-b;
      shoulder.push([[s*w,b,z],[s*(w-.043),b+.113*t,z],
        [s*edge,h-.109*t,z],[s*(edge-.06),h-.047*t,z],
        [s*(edge-.18),h-.011*t,z],[0,h,z]]);
      if(i===0)continue;
      const [Z,W,B]=slices[i-1],n=Math.ceil((z-Z)/.056);
      for(let j=i===1?0:1;j<=n;j++){
        const k=j/n,l=Z+(z-Z)*k,d=Math.abs(Math.abs(l)-1.24);
        const x=s*(W+k*(w-W)),y=B+(b-B)*k;
        const base=d<.347?.313+Math.sqrt(.347**2-d*d):.192;
        sides.push([[x*.958,base,l],[x,base+.037,l],
          [x*1.008,y-.081,l],[x,y,l]]);
      }
    }
    panel('paint',sides);
    const band=(m,a,b,i=0,j=6)=>panel(m,shoulder.slice(a,b+1).map(r=>r.slice(i,j)));
    band('paint',0,4);band('paint',10,15);band('paint',4,10,0,2);
    band('rubber',4,7,1,3);band('glass',7,10,1,3);
    band('rubber',4,5,2);band('rubber',5,6,2,5);band('glass',5,6,4);
    band('rubber',6,9,2);
    band('paint',9,10,2,4);band('glass',9,10,3);
    box('caliper',s*.879,.635,-.665,.014,.295,.007);
    box('chrome',s*.882,.765,-.508,.019,.024,.138);
    box('paint',s*.873,.849,.238,.141,.032,.057);
    add(new T.SphereGeometry(1,10,6).scale(.089,.054,.062)
      .translate(s*.944,.894,.249),'paint');
    box('glass',s*.944,.894,.194,.122,.061,.009);
    // Curved taper at each end in plan, with the lamps set in the rear shoulders.
    for(const end of [-1,1]){
      const nose=end===1;
      const [z,w,y]=slices[nose?15:0];
      const profile=[[.192,.958],[.229,1],[y-.081,1.008],[y,1]];
      const rim=t=>profile.map(([h,k])=>[s*t*w*k,h,z+end*(1-t*t)*.048]);
      const face=[rim(0),rim(.55),rim(.745),rim(.844),rim(.937),rim(1)];
      span('paint',face,s!==end);
      span('paint',[face.map(row=>row[3]),shoulder[nose?15:0].slice().reverse()],s===end);
    }
    const oval=(m,x,y,z,a,b,d,turn=0)=>add(new T.SphereGeometry(1,14,8)
      .scale(a,b,d).rotateY(turn).translate(s*x,y,z),m);
    oval('dark',.589,.694,-2.039,.151,.087,.034,-s*.151);
    oval('red',.592,.694,-2.046,.144,.081,.037,-s*.151);
    oval('amber',.621,.696,-2.076,.056,.056,.014);
    oval('lamp',.504,.693,-2.076,.039,.037,.012);
    oval('dark',.593,.582,2.033,.168,.069,.044,s*.127);
    oval('lamp',.593,.585,2.04,.146,.051,.05,s*.127);
    oval('amber',.692,.581,2.063,.016,.029,.013);
    box('chrome',.452*s,.356,2.099,.226,.012,.011);
    box('dark',s*.544,.241,-2.041,.264,.137,.061);
    const tip=(m,r,z)=>add(new T.CylinderGeometry(r,r,.082,14)
      .rotateX(pi/2).translate(s*.541,.23,z),m);
    tip('chrome',.053,-2.078);tip('black',.041,-2.081);
    for(const z of [-1.24,1.24]){
      add.wheels?.(true);
      const x=s*.755;
      const profile=[[.209,-.1],[.301,-.1],[.314,-.076],[.314,.076],[.301,.1],[.209,.1],[.209,-.1]];
      add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),28)
        .rotateZ(pi/2).translate(x,.314,z),'rubber');
      const disc=(m,r,h,v)=>add(new T.CylinderGeometry(r,r,h,18)
        .rotateZ(pi/2).translate(x+s*v,.314,z),m);
      disc('brake',.208,.158,0);disc('alloy',.047,.042,.094);
      add(new T.TorusGeometry(.2,.011,5,22).rotateY(pi/2).translate(x+s*.099,.314,z),'chrome');
      for(let i=0;i<5;i++)for(const d of [-.073,.073])
        add(new T.BoxGeometry(.021,.171,.022).translate(0,.114,0)
          .rotateX(i*2*pi/5+d).translate(x+s*.099,.314,z),'alloy');
      add.wheels?.(false);
    }
  }
  box('black',0,.24,0,1.415,.11,4.022);
  box('black',0,.413,2.079,1.163,.157,.033);
  box('dark',0,.548,2.087,.453,.075,.016);
  for(let i=-4;i<=4;i++)box('brake',i*.046,.548,2.096,.011,.063,.008);
  box('red',0,.79,-2.082,.384,.018,.019);
  box('dark',0,.642,-2.083,.484,.177,.021);
  box('plate',0,.652,-2.098,.445,.14,.012);
}
