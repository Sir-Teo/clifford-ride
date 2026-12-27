// The northern approach in docs/gate-tower.md. The old 5 m collision
// square fixes the plan. All the relief below the lintels fits inside it.
const ivory='#fffdf6',stone='#dfded5',jade='#284948',bronze='#5d4939';
const faces=[[0,1],[1,0],[0,-1],[-1,0]];
const halfRoof=2.16,rise=2.32,eave=13.36;

function crown({beam,V,pyr,cyl,box},x,y,z){
  const r=halfRoof;
  box('metal',x,y+eave-.14,z,2*r+.1,.14,2*r+.1,jade);
  pyr('metal',x,y+eave,z,2*r,rise,'#6eaaa1');
  // On each triangular face a line runs from the eave to the opposite
  // hip. Both families climb at the slope of a hip in front elevation.
  for(const [nx,nz] of faces){
    const point=(u,t)=>V(x+u*nz+nx*r*(1-t),y+eave+t*rise,z-u*nx+nz*r*(1-t));
    beam('metal',point(-r,0),point(0,1),.085,.085,jade);
    for(let i=1;i<6;i++){
      const t=i/6;
      for(const s of [-1,1]){
        beam('metal',point(s*r*(1-2*t),0),point(s*r*(1-t),t),.052,.052,jade);
      }
    }
  }
  cyl('metal',x,y+eave+rise-.14,z,.14,.34,bronze,8,.07);
  cyl('metal',x,y+eave+rise,z,.055,3.1,'#89918f',8,.021);
}

export function gateTower(kit,x,y,z){
  const {box,solid,sign,lin}=kit;
  const panels=kit.buf('metal',x,z),glazing=kit.buf('foyer',x,z);
  box('plain',x,y-.5,z,4.6,13.5,4.6,ivory);
  // The dark skirt returns beside the door openings.
  for(const [h,a,w,c] of [[-.4,1.42,5,'#303536'],[1.02,.1,4.99,stone]]){
    box('plain',x,y+h,z,w,a,4.76,c);
    for(const side of [-1,1])for(const end of [-1,1]){
      const width=w/2-1.015;
      box('plain',x+side*(1.015+width/2),y+h,z+end*2.44,width,a,.12,c);
    }
  }
  solid(x,z,5,5);
  for(const [h,w,d,c] of [[12.64,5.01,.18,stone],
    [12.82,5.26,.18,ivory],[13,5.58,.22,stone]]){
    box('plain',x,y+h,z,w,d,w,c);
  }
  for(const [nx,nz] of faces){
    const yaw=Math.atan2(nx,nz);
    const face=(u,h,v,w,a,d,c,m='plain',roll=0)=>
      box(m,x+u*nz+v*nx,y+h,z-u*nx+v*nz,w,a,d,c,yaw,0,roll);

    const sheet=(u,h,v,w,a,c,shade,batch=panels)=>{
      const point=(s,l)=>[x+(u+s)*nz+v*nx,y+h+l,z-(u+s)*nx+v*nz];
      batch.quad(point(-w/2,0),point(w/2,0),point(w/2,a),point(-w/2,a),
        [nx,0,nz],[[0,0],[1,0],[1,1],[0,1]],lin(c),undefined,shade);
    };

    // The narrow returns leave the neighbouring lintels free on both sides.
    for(const side of [-1,1]){
      face(side*1.69,1.12,2.36,1.17,7.87,.16,'#f6f5ed');
      face(side*1.69,8.99,2.39,1.21,.14,.22,stone);
      face(side*1.69,8.12,2.46,.427,.427,.102,'#e5e5e1','plain',Math.PI/4);
      face(side*1.92,11.66,2.35,.54,.82,.18,stone);
      face(side*1.92,12.35,2.44,.72,.2,.25,ivory);
    }

    // Dark frames wrap round the booth. The northern opening has
    // a stone sill behind the hedge. Doors open towards the avenue.
    const door=nz>0,bottom=door?.26:1.12;
    face(0,bottom-.075,2.37,2.03,3.525-bottom,.073,'#292929','metal');
    for(const side of [-1,1]){
      sheet(.48*side,bottom,2.431,.86,2.68-bottom,'#506172',[.29,.34,.87,.98],glazing);
      sheet(.48*side,2.77,2.431,.86,.57,'#778c9b',[.65,.61,.89,.97],glazing);
      sheet(.48*side,2.14,2.441,.86,.044,'#17252a');
      if(door)face(.15*side,1.07,2.465,.038,.48,.07,'#d4b36d','metal');
    }
    face(0,3.45,2.37,2.12,.14,.26,stone);
    if(!door)face(0,1.08,2.416,2.12,.09,.154,stone);

    // Leave a strip of daylight between the framed diamond and its hood.
    face(0,11.2,2.36,2.1,.17,.23,stone);
    face(0,11.37,2.4,2.45,.12,.31,ivory);
    for(const side of [-1,1])sheet(side*1.067,3.58,2.315,.055,7.62,'#8c8c85');
    const mid=10.03;
    face(0,mid-.75,2.37,1.5,1.5,.16,'#856548','metal',Math.PI/4);
    sign('',x+nx*2.465,y+mid,z+nz*2.465,yaw,2.08,2.08,{draw:emblem,glow:.67});
  }
  crown(kit,x,y,z);
}

// Original simplification of the pale swept shape under the points
// of light on the 2017 reverse view. Clip the colours to the diamond.
function emblem(g,w){
  g.save();g.scale(w/200,w/200);
  g.beginPath();g.moveTo(100,5);g.lineTo(195,100);
  g.lineTo(100,195);g.lineTo(5,100);g.closePath();g.clip();
  const sky=g.createLinearGradient(90,7,109,145);
  sky.addColorStop(0,'#33548d');sky.addColorStop(.52,'#834581');sky.addColorStop(1,'#c75676');
  g.fillStyle=sky;g.fillRect(0,0,200,200);
  g.fillStyle='#f9eed4';
  for(const [x,y,r] of [[101,36,8],[74,59,5],[127,60,5]]){
    g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.fill();
  }
  g.fillStyle='#f6e9ce';g.beginPath();g.moveTo(20,103);
  g.bezierCurveTo(55,68,80,115,103,103);
  g.bezierCurveTo(119,96,134,57,182,86);
  g.lineTo(205,195);g.lineTo(20,195);g.fill();
  g.strokeStyle='#b58767';g.lineWidth=4;g.beginPath();
  g.moveTo(93,178);g.quadraticCurveTo(120,111,187,103);g.stroke();
  g.restore();
}

// The four posts share the existing footprints. Wrap a projecting belt
// around each truss seat, then add the small capitals seen from the north.
export function gatePier({box,cyl,solid},x,y,z){
  // The two intermediate piers have a narrow opening beneath the
  // horizontal belt. Retain the continuous dark plinth across the bottom.
  if(x===-158||x===-120.6){
    box('plain',x,y+3.77,z,1.5,4.13,2.9,ivory);
    for(const s of [-1,1])box('plain',x+s*.49,y+1.1,z,.52,2.67,2.9,ivory);
  }else box('plain',x,y-.5,z,1.5,8.4,2.9,ivory);
  box('plain',x,y-.4,z,1.75,1.5,3.15,'#303536');
  solid(x,z,1.75,3.15);
  for(const [h,w,a,d,c] of [[1.1,1.72,.11,3.14,stone],[3.77,1.71,.15,3.13,stone],
    [3.92,1.85,.19,3.32,ivory],[7.64,1.8,.18,3.21,stone],[7.82,2,.18,3.4,ivory]]){
    box('plain',x,y+h,z,w,a,d,c);
  }
  for(const s of [-1,1]){
    box('plain',x,y+4.33,z+s*1.462,.44,.38,.16,stone);
    box('plain',x,y+4.71,z+s*1.47,.66,.13,.23,ivory);
    for(const side of [-1,1]){
      box('plain',x+side*.56,y+1.21,z+s*1.48,.32,2.56,.13,'#f3f3ef');
      box('metal',x+side*.56,y+2.55,z+s*1.56,.143,.25,.03,'#3f4748');
    }
  }
  cyl('metal',x,y+8,z,.05,2.6,'#777777',6);
}
