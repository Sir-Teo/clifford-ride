// The parked maintenance cart and low garden lanterns facing the
// Tianhu entrances. All positions are in road 241's kerb frame.
import {parkPoint as pos} from './horizon-parking.js';
const iron='#292924',light='#eee0bf',teal='#136867',amber='#dca523';
function yaw(s,t){
  const [x,z]=pos(s,t),[X,Z]=pos(s+.05,t);
  return Math.atan2(z-Z,X-x);
}

// Four small tyres, rear luggage opening, split front screen and
// a moulded ivory canopy. Align each tyre with the sloping pad.
function cart({buf,ground,box,beam,V,solid,lin}){
  const d=249.818,t=3.639,[x,z]=pos(d,t),a=yaw(d,t),c=Math.cos(a),s=Math.sin(a);
  const surface=(u,v)=>ground(x+u*c+v*s,z-u*s+v*c)+.139;
  const y=surface(0,0),pitch=(surface(.81,0)-surface(-.81,0))/1.62;
  const bank=surface(0,.5)-surface(0,-.5);
  const height=(u,v)=>y+u*pitch+v*bank;
  const P=(u,v,h)=>[x+u*c+v*s,height(u,v)+h,z-u*s+v*c];
  const B=(u,v,h,w,l,H,color,m='metal')=>box(m,...P(u,v,h),w,H,l,color,a,-bank,pitch);
  const rod=(p,q,w,color=iron)=>beam('metal',V(...P(...p)),V(...P(...q)),w,w,color);
  solid(x,z,2.639,1.19,a);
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
  const wheel=buf('metal',x,z);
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
    for(const u of [-.803,.85]){
      const v=k*.529,h=.225+surface(u,v)-height(u,v);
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
  B(-.754,0,1.283,.028,.977,.027,'#b2baab');
  B(-.698,0,1.767,.039,1.061,.039,iron);
  B(-.741,0,1.318,.018,.918,.419,'#71918d','foyer');
  B(.804,0,.992,.042,.728,.038,iron);
  rod([-.777,-.273,.761],[-.541,-.273,1.086],.041);
  for(let j=0;j<10;j++){
    const q=a=>[-.54+.07*Math.sin(a),-.273+.177*Math.cos(a),1.085-.154*Math.sin(a)];
    rod(q(j*Math.PI/5),q((j+1)*Math.PI/5),.024);
  }
  B(0,0,1.798,2.173,1.294,.076,light,'plain');
  B(0,0,1.867,2.087,1.237,.042,'#eee9d6','plain');
  for(const v of [-.368,0,.368])B(0,v,1.909,1.923,.017,.009,'#c8c4b1');
}

export const chains=[[275.183,278.026],[281.021,287.846],[291.311,298.424],
  [301.553,304.27],[313.016,315.836],[319.112,325.865],
  [329.217,336.497],[339.859,342.655],[351.652,354.461]];
export function parkVerge(W){
  const {ground,cyl,solid,box,beam,V}=W,items=[];
  cart(W);
  const line=(p,q,w,c)=>beam('metal',V(...p),V(...q),w,w,c);
  // A low white and red chain on striped posts follows the garden side.
  for(const [a,b] of chains){
    const t=-2.733;
    const pt=f=>{
      const [x,z]=pos(a+(b-a)*f,t);
      return [x,ground(x,z)+.99-.162*4*f*(1-f),z];
    };
    for(const s of [a,b]){
      const [x,z]=pos(s,t),y=ground(x,z)+.191;
      solid(x,z,.197,.197);
      box('metal',x,y,z,.241,.083,.241,iron,yaw(s,t));
      cyl('metal',x,y+.083,z,.059,.761,iron,7);
      for(const d of [.109,.446])cyl('metal',x,y+d,z,.061,.179,amber,7);
      cyl('metal',x,y+.837,z,.079,.029,iron,7,.026);
    }
    const n=Math.ceil((b-a)/.57);
    for(let i=0;i<n;i++)line(pt(i/n),pt((i+1)/n),.018,i%2?'#a9473e':'#e7e3d9');
  }

  for(const [s,t] of [[253.653,3.656],[274.52,4.034]]){
    const [x,z]=pos(s,t),y=ground(x,z),[X,Z]=pos(s+.364,t);
    solid(x,z,.134,.134);
    cyl('metal',x,y-.112,z,.047,2.627,iron,8,.035);
    line([x,y+2.481,z],[X,y+2.287,Z],.028,iron);
    line([x,y+2.236,z],[X,y+2.288,Z],.025,iron);
    cyl('metal',X,y+2.159,Z,.256,.129,iron,9,.069);
    cyl('shoreLens',X,y+1.999,Z,.095,.173,'#f5e3ae',9,.139);
    cyl('metal',X,y+1.979,Z,.096,.027,iron,9);
  }
  for(const s of [286.494,287.06]){
    const t=5.549,[x,z]=pos(s,t),h=ground(x,z),a=yaw(s,t);
    solid(x,z,.474,.385,a);
    box('plain',x,h-.031,z,.476,.726,.367,'#25548a',a);
    box('plain',x,h+.687,z,.514,.068,.418,'#3072a7',a);
    const [X,Z]=pos(s,t-.19);
    box('plain',X,h+.344,Z,.302,.224,.009,'#dce4e2',a);
  }
  for(const [s,t,c] of [[272.816,3.658,[.782,.119,.021]],[310.377,3.77,[.331,.018,.022]]]){
    const [x,z]=pos(s,t);
    items.push({x,z,k:5,s:yaw(s,t)+.151,c});
  }
  for(let j=0;j<93;j++){
    const s=236.032+j*.875;
    if(Math.abs(s-286.749)<1.01||Math.abs(s-273)<1.13||Math.abs(s-253)<.96)continue;
    const [x,z]=pos(s,5.442+.083*Math.sin(6*s));
    items.push({x,z,k:2,s:.579+.116*Math.sin(3*s),c:j%13<3?[1.003,.26,.394]:[.435,.716,.285]});
  }
  return items;
}
