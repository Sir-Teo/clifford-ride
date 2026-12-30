// The smaller cross street is 福华七街 on the map. The 2017 cameras
// call it 第七街. Read the four corners together in estate-northeast.md.
const x=593.93,z=-367.25,green='#27634f',white='#f5f4ed',edge='#d0d2ca';

export function seventhCorner(run){
  return run.side<0&&run.n===6&&run.north.road===174&&Math.abs(run.x-593.7)<.01&&
    Math.abs(run.a+365.07)<.02&&Math.abs(run.axis(run.a)-601.53)<.02;
}

export function seventhBikes(items){
  // Leave the tree, house approach and north-south pavement free.
  items.push({x:591.48,z:-367.28,k:5,s:.21,c:[.147,.027,.038]},
    {x:592.38,z:-367.19,k:5,s:-.088,c:[.023,.048,.095]});
}

export function seventhBooth({box,cyl,ground,walls,sign,mats,buf,lin},run){
  const y=ground(x,z)+.16,glass=mats.foyer?'foyer':'plain';
  const B=(u,h,v,w,H,d,col=white,m='metal')=>box(m,x+u,y+h,z+v,w,H,d,col);
  // Stamped base panels, paired sliding panes and thin roof returns.
  B(0,-.31,0,1.592,.428,1.592,'#93958f','plain');
  B(0,.108,0,1.48,.746,1.48,edge,'plain');
  B(0,.84,0,1.411,1.13,1.411,'#5d737d',glass);
  B(0,1.968,0,1.485,.192,1.485);
  B(0,2.153,0,1.65,.076,1.65,'#a7a697');
  // A shallow pressed cap above the projecting rim, with the red
  // beacon on the umbrella side. Keep its footprint within the rim.
  const face=buf('metal',x,z),uv=[[0,0],[0,1],[1,1],[1,0]];
  const lid=lin('#f3f1e8'),r=.693,top=y+2.36;
  face.quad([x-r,top,z-r],[x-r,top,z+r],[x+r,top,z+r],[x+r,top,z-r],[0,1,0],uv,lid);
  B(-.48,2.353,.22,.161,.033,.161,'#5d5753');
  cyl('metal',x-.48,top+.026,z+.22,.072,.131,'#bf2736',8,.056);
  for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0]]){
    const p=(u,H,v)=>[x+a*v-b*u,y+H,z+b*v+a*u];
    face.quad(p(-.825,2.229,.825),p(-r,2.36,r),p(r,2.36,r),p(.825,2.229,.825),
      [a*.704,.71,b*.704],uv,lid);
    const panel=(l,t,R,T,v,c)=>face.quad(p(l,t,v),p(l,T,v),p(R,T,v),p(R,t,v),[a,0,b],uv,lin(c));
    // The front slider sits over the east pane. The other half is
    // in shade. The umbrella and door cover the west side.
    if(b===-1){
      panel(.057,.925,.584,1.875,.712,'#99abb3');
      panel(-.584,.925,-.057,1.875,.712,'#28303a');
      for(const u of [.053,.53])panel(u,.932,u+.05,1.864,.718,'#d8dfe0');
      for(const H of [.93,1.795])panel(.073,H,.548,H+.071,.719,'#d8dfe0');
    }
    if(a!==-1){
      for(const H of [.124,.44]){
        panel(-.549,H,.549,H+.25,.744,'#a7ada9');
        panel(-.524,H,.524,H+.216,.749,'#efefea');
      }
    }
  }
  for(const d of [-1,1]){
    for(const k of [-1,1])B(d*.671,0,k*.671,.151,2.17,.151);
    for(const h of [.048,.716,.86,1.906]){
      B(0,h,d*.746,1.49,.065,.051);
      B(d*.746,h,0,.051,.065,1.49);
    }
    // Light-coloured ledges in front of the dark panes.
    B(0,.87,d*.754,1.36,.045,.078,edge);
    B(d*.754,.87,0,.078,.045,1.36,edge);
    B(0,.918,d*.727,.064,1,.06);
    B(d*.727,.918,0,.06,1,.064);
  }
  // The entrance panel faces the umbrella and parking strip.
  B(-.769,.118,-.04,.039,1.866,.732);
  B(-.791,.854,-.04,.021,.96,.588,'#465963',glass);
  B(-.809,.729,.197,.036,.126,.043,'#354449');
  for(const d of [-.74,.74]){
    walls.push([x+d,z-.74,x+d,z+.74],[x-.74,z+d,x+.74,z+d]);
  }
  // Freestanding sunshade and its short skirt immediately west of
  // the booth. The street blade rises above it against the tree.
  const u=592.17,v=-366.53,h=ground(u,v);
  cyl('metal',u,h,v,.026,2.27,'#676562',8);
  cyl('plain',u,h+1.871,v,.962,.092,'#c5bdab',12);
  cyl('plain',u,h+1.961,v,.962,.308,'#e9e2d0',12,.063);
  cyl('metal',u,h+2.26,v,.053,.06,'#8a8378',8);
  walls.push([u-.043,v,u+.043,v]);
  const a=592.41,b=run.a-.36,H=ground(a,b);
  cyl('metal',a,H,b,.043,2.962,green,8);
  box('metal',a,H+2.354,b,1.56,.555,.054,green);
  sign('',a,H+2.63,b-.031,Math.PI,1.546,.537,{streetPlate:true,bg:green,day:.04,glow:.1,
    draw(g,w,h){
      g.strokeStyle=g.fillStyle='#f1f1d8';
      g.lineWidth=h*.027;g.strokeRect(w*.023,h*.06,w*.954,h*.88);
      g.font='bold '+h*.44+'px "PingFang SC",sans-serif';
      g.fillText('C  第七街',w*.5,h*.365,w*.874);
      g.font='600 '+h*.184+'px sans-serif';
      g.fillText('SEVENTH STREET',w*.5,h*.753,w*.87);
    }});
  walls.push([a-.052,b,a+.052,b]);
}
