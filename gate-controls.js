// 祈福大道, 4 November 2019. The view across the lane from 221488V
// separates the cameras, reader pedestals, LED display and arm pivots.
// The arms stay up for play, including in the outward-facing 2017 bays.
const white='#eeeede',silver='#c4c6be',dark='#242927';
export const inbound=-150.94,outbound=-132.36;

function camera({box,cyl},x,y,z,dir){
  const tilt=dir*.26;
  box('metal',x,y,z,.17,.036,.17,'#787875');
  cyl('metal',x,y+.034,z,.029,1.44,silver,7);
  box('metal',x,y+1.391,z,.082,.119,.107,dark);
  box('metal',x,y+1.465,z,.136,.11,.31,'#b8b9b1',0,tilt);
  box('metal',x,y+1.553,z+dir*.041,.17,.027,.405,white,0,tilt);
  box('metal',x,y+1.431,z+dir*.157,.115,.088,.021,'#192225',0,tilt);
  box('metal',x,y+1.454,z+dir*.172,.046,.046,.018,'#4e737e',0,tilt);
}

function bollard({box},x,y,z){
  for(let i=0;i<6;i++)
    box('metal',x,y+i*.095,z,.084,.095,.084,i%2?dark:'#e7b23b');
}

export function controlIsland(kit,x,z,dir,y){
  const {box,beam,V,sign,walls}=kit;
  // The stainless enclosure stands on a bare pad between hedge sections.
  // The screen is a separate post at the lane edge, with a projecting hood.
  const shift=dir*.19;
  box('metal',x,y,z,.58,.064,.49,'#686a65');
  box('metal',x,y+.06,z,.43,1.14,.39,'#8e999a');
  box('metal',x,y+1.2,z,.47,.083,.42,silver);
  box('metal',x,y+.32,z+dir*.2,.36,.81,.029,'#c6ccc9');
  for(let j=0;j<3;j++)
    box('metal',x,y+.447+j*.045,z+dir*.216,.204,.017,.012,'#596365');
  const X=x+shift,Z=z+dir*.59;
  box('metal',X,y,Z,.18,.064,.18,dark);
  box('metal',X,y+.064,Z,.073,1.3,.073,'#40494b');
  box('metal',X,y+.942,Z,.45,.343,.111,dark);
  box('metal',X,y+1.292,Z+dir*.037,.172,.094,.31,'#4b5356',0,dir*.19);
  box('metal',X,y+1.277,Z+dir*.193,.118,.065,.015,dark,0,dir*.19);
  const panel={fg:'#52ff92',bg:'#0a1919',glow:1.76,day:.8,pixelsPerMetre:226,fill:.48};
  // The inbound splitter has two rows of tiny green pixels. The
  // lettering is unresolved, so retain only the varying bars of light.
  if(x===inbound)panel.draw=(g,w,h)=>{
    g.fillStyle=panel.bg;g.fillRect(0,0,w,h);
    g.fillStyle=panel.fg;
    for(let j=0;j<2;j++)for(let i=0;i<(j?3:5);i++){
      for(let k=0;k<5;k++)for(let m=0;m<5;m++){
        if((k*(7+i)+m*3+i+j*k*m)%11<4)continue;
        g.fillRect(w*(.059+.178*i+.03*k),h*(.113+.427*j+.067*m),w*.023,h*.053);
      }
    }
  };
  sign('● ● ● ●',X,y+1.12,Z+dir*.062,dir===1?0:Math.PI,.417,.26,panel);

  const shaft=x+dir*.236;
  const end=t=>V(shaft+dir*.41*t,y+1.08+3.24*t,z-dir*.32);
  for(let i=0;i<8;i++)beam('metal',end(i/8),end((i+1)/8),.085,.116,i%2?'#ad3730':white);
  box('metal',shaft,y+.98,z-dir*.252,.2,.2,.28,dark);
  box('metal',shaft,y+1.015,z-dir*.402,.132,.132,.027,silver);

  // The other end of the island carries a low, tilted camera. Its base
  // and the short striped marker stay inside the collision perimeter.
  camera(kit,x-shift,y,z-dir*.83,dir);
  bollard(kit,x,y,z+dir*2.21);
  if(x===outbound){
    // The two additional cameras in the reverse panorama watch the
    // lanes from the noses of the tower and the split pier.
    for(const [u,v] of [[-136.69,-524.51],[-121.54,-525.29]]){
      camera(kit,u,y-.14,v,1);
      walls.push([u-.083,v,u+.083,v]);
    }
  }
}

// The little rectangular gullies beside the tower and the south curb
// show through the concrete. Keep tyre contact on the original apron.
export function gateDrains({buf,lin,ground},surface){
  for(const [x,z] of [[-141.34,-533.69],[-145.86,-527.23],[-136.56,-524.02],
    [-121.33,-524.89],[-134.04,-532.89]]){
    const iron=buf('metal',x,z),p=(u,v,h)=>[x+u,ground(x+u,z+v)+surface+h,z+v];
    const strip=(u,v,w,d,h,c)=>iron.quad(p(u,v,h),p(u+w,v,h),p(u+w,v+d,h),p(u,v+d,h),
      [0,1,0],[[0,0],[1,0],[1,1],[0,1]],lin(c));
    strip(-.315,-.202,.63,.404,.005,'#51504b');
    strip(-.291,-.18,.582,.36,.007,'#161b1d');
    for(let i=-4;i<=4;i++)strip(.06*i-.014,-.18,.028,.36,.009,'#494946');
    strip(-.29,-.018,.58,.036,.011,'#555651');
  }
}

// Small arched rain hood over the west service window and the louvred
// wall fittings on both flanks. The free edge is above rider head height.
export function boothFittings({box,ground,buf,lin}){
  const y=ground(-139,-529);
  const metal=buf('metal',-139,-529),uv=[[0,0],[1,0],[1,1],[0,1]];
  const edge=(a,z)=>[-141.37-1.22*Math.sin(a),y+2.38+.78*Math.cos(a),z];
  for(let i=0;i<8;i++){
    const a=i*Math.PI/16,b=a+Math.PI/16;
    const n=[-.78*Math.sin((a+b)/2),1.22*Math.cos((a+b)/2),0];
    const l=Math.hypot(...n);
    metal.quad(edge(a,-529.94),edge(b,-529.94),edge(b,-528.06),edge(a,-528.06),
      n.map(v=>v/l),uv,lin(i===7?'#562032':'#923446'));
    for(const [z,s] of [[-529.94,-1],[-528.06,1]]){
      const lip=t=>edge(t,z).map((q,k)=>k===1?q-.052:q);
      metal.quad(edge(a,z),edge(b,z),lip(b),lip(a),[0,0,s],uv,lin('#491e25'));
    }
  }
  for(const z of [-529.94,-528.06])
    box('metal',-141.96,y+2.324,z,1.26,.07,.048,'#412630');
  for(const s of [-1,1])for(const side of [-1,1]){
    const x=-139+side*2.065,z=-529+s*2.478;
    box('metal',x,y+2.525,z,.163,.276,.081,dark);
    for(let i=0;i<5;i++)
      box('metal',x,y+2.55+i*.05,z+s*.05,.176,.017,.064,'#7b8184');
  }
}
