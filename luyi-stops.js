// Rolled shelters along 祈福大道. See docs/luyi-stops.md and docs/cuiyi-stop.md.
import {cuiyiHydrant} from './cuiyi-east.js';

const steel='#b4babc',trim='#757f83',uv=[[0,0],[1,0],[1,1],[0,1]];

export function rolledRoof({box,lin,buf},x,y,z,radius,end,rise,ribs,colour){
  // Thin rolled roof with a dark underside, silver ribs and open edges.
  const skin=buf('metal',x,z),light=lin(colour),dark=lin('#3a5750'),rib=lin(steel);
  const p=(u,v,h=0)=>[x+u*radius,y+rise*(1-u*u)+h,z+v];
  for(let j=0;j<10;j++){
    const a=-1+j*.2,b=a+.2,s=rise*(a+b)/radius,n=Math.hypot(1,s);
    const normal=[s/n,1/n,0];
    skin.quad(p(a,-end+.02),p(a,end-.02),p(b,end-.02),p(b,-end+.02),normal,uv,light);
    skin.quad(p(a,-end+.02,-.034),p(b,-end+.02,-.034),p(b,end-.02,-.034),p(a,end-.02,-.034),
      [-s/n,-1/n,0],uv,dark);
    for(const v of ribs)
      skin.quad(p(a,v-.025,.013),p(a,v+.025,.013),p(b,v+.025,.013),p(b,v-.025,.013),normal,uv,rib);
    for(const d of [-1,1]){
      const v=end*d;
      skin.quad(p(a,v,-.08),p(b,v,-.08),p(b,v,.01),p(a,v,.01),[0,0,d],uv,rib);
    }
  }
  for(const d of [-1,1]){
    box('metal',x+d*(radius-.01),y-.07,z,.065,.092,2*end,steel);
  }
}

function shelter(W,x,z){
  const {ground,box,solid,cyl}=W;
  const y=ground(x,z)+.278;
  rolledRoof(W,x,y+2.38,z,1,1.94,.24,[-1.93,0,1.93],'#758b83');
  for(const d of [-1,1]){
    for(const k of [-1,1]){
      const X=x+d*.605,Z=z+k*1.67;
      cyl('metal',X,y-.18,Z,.04,2.59,steel,10);
      cyl('metal',X,y-.06,Z,.082,.16,trim,10);
      box('metal',X,y+2.3,Z,.092,.122,.094,steel);
    }
    const Z=z+d*1.67;
    box('metal',x,y+2.322,Z,1.95,.063,.067,steel);
    box('metal',x,y+.29,Z,1.23,.047,.046,steel);
    box('metal',x,y+1.16,Z,1.23,.047,.046,steel);
    box('metal',x,y+1.19,Z,1.13,.97,.035,'#637570');
    box('plain',x,y+1.245,Z+d*.022,.91,.84,.012,d<0?'#436276':'#8b9b71');
    solid(x,Z,1.29,.09);
  }
  // Rear slatted bench under the canopy.
  for(const k of [-1,1])box('metal',x+.37,y-.09,z+k*.97,.08,.55,.085,trim);
  for(const d of [.21,.35,.49])box('metal',x+d,y+.44,z,.127,.061,2.63,steel);
  solid(x+.35,z,.42,2.63);

  // A separate glazed notice case just beyond the southern frame. Only
  // paper shapes and colours are discernible at this distance.
  const X=x-.45,Z=z+2.86,Y=ground(X,Z)+.28;
  for(const d of [-1,1])cyl('metal',X,Y-.12,Z+d*.72,.046,2.12,steel,9);
  box('metal',X,Y+.77,Z,.108,1.18,1.52,steel);
  box('plain',X-.059,Y+.85,Z,.018,1.02,1.34,'#847461');
  for(const [u,v,w,h,col] of [[.23,1.51,.82,.29,'#afbdc9'],[.48,1.08,.27,.41,'#c4cacc'],
    [-.42,1.16,.32,.62,'#748f61'],[-.42,1.53,.23,.062,'#476344']])
    box('plain',X-.073,Y+v,Z+u,.008,h,w,col);
  solid(X,Z,.118,1.52);
}

// Cream prefabricated booth beside Sixth Street. A corner faces the
// camera. Each face has two sliding panes and recessed panels below.
function booth({box,ground,solid}){
  const x=-121.2,z=-87.52,y=ground(x,z)+.08,a=.53,c=Math.cos(a),s=Math.sin(a);
  const shell='#dfddc6',frame='#e9e9dc';
  box('plain',x,y-.23,z,1.36,.258,1.36,'#989383',a);
  box('plain',x,y,z,1.27,2.42,1.27,shell,a);
  box('metal',x,y+2.4,z,1.43,.11,1.43,trim,a);
  box('plain',x,y+2.48,z,1.46,.047,1.46,frame,a);
  for(let j=0;j<4;j++){
    const turn=a+j*Math.PI/2,S=Math.sin(turn),C=Math.cos(turn);
    const at=(u,v,h,w,t,l,col)=>box('plain',x+u*C+v*S,y+h,z+v*C-u*S,w,t,l,col,turn);
    at(0,.643,.19,1.05,1.93,.04,frame);
    for(const h of [.236,.598])at(0,.667,h,.96,.318,.016,'#c3c4ae');
    for(const d of [-1,1])at(d*.243,.67,1.027,.455,1.014,.021,'#30444b');
    at(0,.673,1.021,.034,1.059,.035,trim);
    at(0,.66,.949,1.03,.064,.098,frame);
    if(j===3){
      at(0,.643,2.168,.32,.163,.024,'#a8473d');
      at(-.233,.685,1.38,.248,.373,.014,'#cdc4b3');
    }
  }
  solid(x,z,1.29,1.29,a);
}

export function luyiStops(W){
  shelter(W,-123.69,-458.62);
  shelter(W,-122.34,-100.25);
  booth(W);
  // The low slab bench on the lawn is visible behind the red hydrant
  // from the avenue, across Sixth Street from the booth.
  cuiyiHydrant(W,-120.85,-74.86,-1);
  const x=-116.9,z=-72.6,y=W.ground(x,z);
  for(const d of [-1,1])
    W.box('plain',x,y-.17,z+d*.704,.42,.57,.219,'#877b67');
  W.box('plain',x,y+.4,z,.545,.087,2.1,'#c6b99f');
  W.solid(x,z,.545,2.1);
}
