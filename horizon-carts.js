// Parked carts seen at the Tianhu apartment entrances. Measure their
// pitches and banks on the sloping pad and rest each wheel on the mesh.
const iron='#292924',light='#eee0bf',teal='#136867';
function chassis({buf,ground,box,beam,V,solid,lin},pos,d,t,long=false){
  const [x,z]=pos(d,t),[X,Z]=pos(d+.05,t);
  const a=Math.atan2(z-Z,X-x)+(long?Math.PI:0),c=Math.cos(a),s=Math.sin(a);
  const surface=(u,v)=>ground(x+u*c+v*s,z-u*s+v*c)+.139;
  const y=surface(0,0),pitch=(surface(.81,0)-surface(-.81,0))/1.62;
  const bank=surface(0,.5)-surface(0,-.5);
  const height=(u,v)=>y+u*pitch+v*bank;
  const P=(u,v,h)=>[x+u*c+v*s,height(u,v)+h,z-u*s+v*c];
  const B=(u,v,h,w,l,H,color,m='metal')=>box(m,...P(u,v,h),w,H,l,color,a,-bank,pitch);
  const rod=(p,q,w,color=iron)=>beam('metal',V(...P(...p)),V(...P(...q)),w,w,color);
  solid(x,z,long?3.284:2.639,long?1.384:1.19,a);
  const wheel=buf('metal',x,z);
  for(const k of [-1,1]){
    for(const u of long?[-1.024,.932]:[-.803,.85]){
      const v=k*(long?.609:.529),h=.225+surface(u,v)-height(u,v);
      function at(j,r,d){
        const b=j*Math.PI/6;
        return P(u+r*Math.cos(b),v+k*d,h+r*Math.sin(b));
      }
      const face=(p,n,col)=>wheel.quad(...p,n,[[0,0],[0,1],[1,1],[1,0]],lin(col));
      for(let j=0;j<12;j++){
        const b=(j+.5)*Math.PI/6,n=[c*Math.cos(b),Math.sin(b),-s*Math.cos(b)],N=[k*s,0,k*c];
        face([at(j,.224,.084),at(j,.224,-.079),at(j+1,.224,-.079),at(j+1,.224,.084)],n,'#222328');
        face([at(j,.224,.084),at(j+1,.224,.084),at(j+1,.124,.091),at(j,.124,.091)],N,'#222327');
        face([at(j,.124,.091),at(j+1,.124,.091),at(j+1,.023,.098),at(j,.023,.098)],N,j%2?'#b5b0a3':'#5b5e61');
      }
    }
  }
  rod([-.777,-.273,.761],[-.541,-.273,1.086],.041);
  for(let j=0;j<10;j++){
    const q=a=>[-.54+.07*Math.sin(a),-.273+.177*Math.cos(a),1.085-.154*Math.sin(a)];
    rod(q(j*Math.PI/5),q((j+1)*Math.PI/5),.024);
  }
  return {B,rod,P,c,s};
}

export function cart(W,pos){
  const {B,rod}=chassis(W,pos,249.818,3.639);
  B(0,0,.197,2.419,1.087,.165,iron);
  B(-.076,0,.343,2.169,1.087,.073,'#283136');
  B(-.929,0,.372,.619,1.116,.361,teal);
  B(-.854,0,.737,.364,1.072,.113,'#1e3538');
  B(-1.256,0,.266,.144,1.15,.11,iron);
  B(1.231,0,.211,.177,1.14,.093,iron);
  B(.28,0,.387,.619,1.117,.238,teal);
  B(.213,0,.621,.582,1.076,.112,light);
  B(.483,0,.726,.133,1.036,.438,light);
  B(.562,0,.728,.071,1.034,.436,'#303633');
  B(1.039,0,.353,.397,1.016,.04,'#293330');
  for(const k of [-1,1]){
    B(.891,k*.481,.357,.831,.189,.275,teal);
    B(1.302,k*.473,.478,.02,.111,.084,'#9d3025');
    B(-1.241,k*.413,.502,.029,.201,.105,'#e2dbc4');
    B(.232,k*.557,.67,.635,.037,.042,iron);
    B(.757,k*.49,.533,.043,.039,1.272,iron);
    rod([-.853,k*.488,.764],[-.701,k*.488,1.812],.047);
    B(-.767,k*.565,1.254,.048,.097,.129,iron);
    B(-.738,k*.565,1.273,.016,.073,.09,'#adafa5');
    rod([.811,k*.339,.362],[.811,k*.339,1.026],.034);
  }
  B(-.754,0,1.283,.028,.977,.027,'#b2baab');
  B(-.698,0,1.767,.039,1.061,.039,iron);
  B(-.741,0,1.318,.018,.918,.419,'#71918d','foyer');
  B(.804,0,.992,.042,.728,.038,iron);
  B(0,0,1.798,2.173,1.294,.076,light,'plain');
  B(0,0,1.867,2.087,1.237,.042,'#eee9d6','plain');
  for(const v of [-.368,0,.368])B(0,v,1.909,1.923,.017,.009,'#c8c4b1');
}

// Two open rows, a sloping windscreen, three small lamps either side
// of the spare wheel and a different lower body colour on each shuttle.
export function shuttle(W,pos,d,green){
  const {B,rod,P,c,s}=chassis(W,pos,d,3.753,true);
  const trim=green?'#70b721':'#343c4d',white='#efede7',seat=green?'#7ac339':'#323746';
  B(0,0,.189,2.946,1.246,.156,trim);
  B(-.027,0,.34,2.846,1.303,.043,'#433837');
  B(-1.145,0,.338,.682,1.262,.431,white);
  B(-1.387,0,.329,.221,1.293,.139,trim);
  B(-1.147,0,.754,.442,1.286,.136,white);
  B(-.884,0,.696,.318,1.259,.194,'#2a3540');
  B(1.19,0,.328,.556,1.293,.683,white);
  B(1.424,0,.299,.236,1.312,.166,trim);
  B(.117,0,1.823,2.631,1.426,.089,white);
  B(.136,0,1.907,2.533,1.363,.044,'#eae9e1');
  for(const u of [-.217,.791]){
    B(u,0,.372,.414,1.24,.209,white);
    B(u-.021,0,.577,.471,1.285,.122,seat);
    B(u+.193,0,.697,.12,1.268,.394,seat);
    for(const k of [-1,1]){
      B(u+.006,.639*k,.701,.452,.03,.043,iron);
      B(u-.181,.639*k,.588,.028,.03,.132,iron);
    }
  }
  for(const k of [-1,1]){
    const v=k*.592;
    B(1.324,v,.827,.128,.104,1.012,white);
    B(-.957,k*.646,.593,.084,.049,.066,'#ff892e');
    B(-1.499,k*.479,.506,.042,.203,.132,'#ede5d3');
    rod([-1.327,v,.787],[-.931,v,1.545],.084,white);
    rod([-.931,v,1.545],[-.623,v,1.86],.083,white);
    rod([-.892,v,1.243],[-.89,k*.745,1.247],.043);
    B(-.884,k*.731,1.164,.067,.113,.177,iron);
    for(const [i,colour] of ['#d8cbb1','#b71a16','#d78432'].entries())
      B(1.471,.529*k,.518+i*.143,.038,.101,.103,colour);
  }
  const mesh=W.buf('metal',...pos(d,3.753));
  const panel=(q,n,color,m=mesh)=>m.quad(...q,n,[[0,0],[0,1],[1,1],[1,0]],W.lin(color));
  const glass=W.buf('foyer',...pos(d,3.753));
  const screen=(u,h,U,H)=>panel([P(u,-.578,h),P(U,-.578,H),P(U,.578,H),P(u,.578,h)],
      [-.84*c,.542,.84*s],'#64888f',glass);
  screen(-1.326,.868,-.939,1.54);
  screen(-.939,1.54,-.658,1.83);
  const cover=(j,u,r)=>P(u,r*Math.cos(j*Math.PI/8),.754+r*Math.sin(j*Math.PI/8));
  for(let j=0;j<16;j++){
    const b=(j+.5)*Math.PI/8;
    panel([cover(j,1.435,.322),cover(j,1.594,.322),cover(j+1,1.594,.322),cover(j+1,1.435,.322)],
      [s*Math.cos(b),Math.sin(b),c*Math.cos(b)],trim);
    panel([cover(j,1.59,.322),cover(j+1,1.59,.322),cover(j+1,1.612,.012),cover(j,1.612,.012)],
      [c,0,-s],trim);
  }
}
