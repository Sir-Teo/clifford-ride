// 祈福名都 / Clifford Landmark. Local metres. The retail infill occupies
// gaps between the projecting southern lobbies, off the bicycle carriageway.
const cx=-612.4;
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
// South elevations: left, right, depth to back wall, front, shop bays.
const wings=[
  [-823,-806,-163,-147.25,3],[-806,-788.7,-167,-147.25,3],
  [-788.7,-782.8,-157.8,-147.25,1],[-759.2,-751.4,-159.6,-147.25,1],
  [-751.4,-734,-170,-147.25,3],[-734,-716.5,-170,-147.25,3],
  [-716.5,-699.1,-170,-147.25,3],[-699.1,-693.3,-159.6,-147.25,1],
  [-669.7,-654,-161.4,-147.25,3],[-630.4,-624.9,-160,-147.25,1],
  [-600,-586.3,-160,-147.25,2],[-566.5,-563.5,-160.2,-147.25,1],
  [-543.8,-527.6,-160.45,-147.25,3],[-527.4,-522,-169,-149.6,1]
];
const shops=wings.map(([l,r,n,s])=>rect((l+r)/2,(n+s)/2,r-l,s-n));
const roofs=[[-618.04,-170,11.92,5.5,7.8],[-607.45,-170,13.45,6.45,9.25]];
const decks=[rect(cx,-159.35,24.6,50.7),rect(cx,-188.35,14.4,7.3)];
const tracks=[[[-823,-140.5],[-624.7,-140.5],6.5],[[-600.1,-140.5],[-522,-140.5],6.5]];
export const mingduGateMap={shops,canopies:roofs.map(r=>rect(...r)),decks,
  fountains:[rect(cx,-158.5,2.94,11)],tracks};
export function mingduGateBlocked({x,z,k}){
  if(k===3)return x> -628&&x< -597&&z> -184&&z< -131;
  return z<=-133.3&&((x>=-826&&x<=-519&&z>=-179)||(x>=-625&&x<=-599&&z>=-192));
}
export function mingduGateLift(x,z){
  if(z> -134||z< -192||x< -823||x> -522)return 0;
  if(Math.abs(x-cx)<(z< -184.7?7.2:12.3))return .115;
  return z>=-147?.115:0;
}
export function mingduGatePlants(){
  return [[-818,-140],[-791,-139],[-762,-139.3],[-736,-139],[-707,-139.4],
    [-673,-139],[-652,-139.4],[-623.28,-146.2],[-623.14,-152.3],[-601.62,-151.6],[-601.6,-145.93],
    [-582,-139.4],[-561,-139],[-534,-139]].map(([x,z],i)=>i<7||i>10?{x,z,k:1,s:.77+i%3*.09}:
      {x,z,k:0,s:i%2?.97:.91,crown:i%2,stretch:1.23,azimuth:i*.7,c:[.75,.91,.68]});
}
export function mingduGateCars(){
  return [[-808,0],[-799,4],[-752,2],[-744,1],[-726,6],[-714,0],[-699,1],[-665,5],[-630,0],[-592,0],[-539,2]]
    .map(([x,parkModel])=>x===-630?{x,z:-137,k:4,parkModel,s:-1.63,c:[.018,.021,.024]}:
      {x,z:-137,k:4,parkModel,s:Math.PI/2});
}

// Gold leaf on the two stepped lintels. The top facets catch the light,
// with dark returns just below the middle of the letters.
function lettering(g,w,h){
  const gold=g.createLinearGradient(0,0,0,h);
  for(const [t,c] of [[0,'#80562b'],[.24,'#e6bf78'],[.45,'#fff1b5'],
    [.51,'#ae8243'],[.63,'#805329'],[.87,'#efc27d'],[1,'#754828']])gold.addColorStop(t,c);
  g.globalCompositeOperation='source-atop';
  g.fillStyle=gold;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='source-over';
}

const granite='#544f49',charcoal='#353634',cream='#f6f2e5',brass='#bd934d';
function shoppingStreet({box,ground,solid,buf,lin}){
  let id=0;
  // Step down the hillside in short runs. The shop atlas supplies illustrative
  // interiors and categories only. No present-day tenant is assigned a unit.
  for(const [l,r,n,s,count] of wings){
    const portal=r===-624.9||l===-600;
    const x=(l+r)/2,z=(s+n)/2,y=ground(x,s)+.12,w=r-l,d=s-n,b=w/count;
    box('plain',x,y-1.6,z,w,9,d,granite);
    solid(x,z,w,d);
    box('white',x,y+7.4,z,w+.1,.16,d+.16,'#a69987');
    box('metal',x,y+3.96,s+1,w,.13,2.2,'#5d6262');
    box('metal',x,y+3.83,s+2.1,w,.29,.12,charcoal);
    box('plain',x,y+6.99,s+.06,w,.095,.21,'#928777');
    for(let i=0;i<count;i++){
      const X=l+b*(i+.5),Y=ground(X,s)+.14,u=(id++*7+3)%16;
      const a=X-b/2+.12,A=X+b/2-.12,q=s+.03;
      const atlas=t=>(u+t)/16;
      buf('shop',X,q).quad([a,Y,q],[A,Y,q],[A,y+3.86,q],[a,y+3.86,q],[0,0,1],
        [[atlas(.034),.028],[atlas(.966),.028],[atlas(.966),.978],[atlas(.034),.978]],lin('#f5f1ee'));
      box('white',X,Y-.4,q,b-.24,.4,.44,'#b6aca2');
      if(portal){
        // Deep stone-faced shop ends on both sides of the opening.
        box('plain',X,y+4.12,q+.05,b-.035,3.15,.19,'#655850');
        for(let j=0;j<4;j++)box('plain',X,y+4.14+j*.76,q+.16,b-.064,.73,.05,j%2?'#73645c':'#706057');
        box('plain',X,y+3.39,q+.35,b-.16,1.76,.18,id%2?'#2e2727':'#753638');
        box('metal',X,y+3.27,q+.39,b-.13,.11,.25,'#392f2b');
        for(const t of [-1,1]){
          box('plain',X+t*(b/2-.19),y-.38,q+.23,.37,7.97,.63,'#72645a');
          box('plain',X+t*(b/2-.19),y-.34,q+.23,.44,1.24,.69,'#3c3633');
          box('metal',X+t*(b/2-.19),y+2.68,q+.59,.18,.63,.19,'#312d2c');
          box('white',X+t*(b/2-.19),y+2.72,q+.697,.11,.54,.044,'#fff1cd');
        }
        continue;
      }
      box('plain',X,y+4.21,q,b-.43,2.31,.04,id%3?'#425254':'#384345');
      for(const t of [-.45,-.23,0,.23,.45]){
        box('metal',X+t*b,y+4.16,q+.05,.08,2.41,.12,charcoal);
        if(Math.abs(t)===.23)box('metal',X+t*b,y+3.85,s+1,.066,.115,2.1,'#b9bbba');
      }
      box('metal',X,y+5.97,q+.08,b-.3,.07,.12,charcoal);
      for(const j of [-1,1]){
        box('plain',X+j*(b/2-.073),y-.55,s+.1,.14,7.86,.3,granite);
        box('metal',X+j*b*.12,Y,q+.03,.06,y+2.74-Y,.11,charcoal);
        box('metal',X+j*.097,Y+.8,q+.12,.032,.52,.05,'#d4c5a3');
      }
    }
    // Glass returns at the ends of the retail rows facing the driveway.
    if(r===-624.9||l===-600||r===-522||l===-823){
      const outer=r===-624.9||r===-522?r:l;
      const bays=Math.round(d/1.5);
      for(let i=1;i<bays-1;i++){
        const Z=n+d*(i+.5)/bays;
        for(const h of [0,3.6])
          box('plain',outer,y+h+.45,Z,.07,2.84,d/bays-.105,i%4?'#394645':'#566565');
      }
      box('metal',outer,y+3.48,z,1.6,.2,d,charcoal);
    }
  }
}

function paving({ground,buf,lin}){
  function strip(l,r,a,b,c){
    if(l>r)[l,r]=[r,l];
    const nx=Math.ceil((r-l)/2.2),nz=Math.ceil((b-a)/2.2);
    function p(i,j){
      const x=l+(r-l)*i/nx,z=a+(b-a)*j/nz;
      return [x,ground(x,z)+.115,z];
    }
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const v=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      buf('pave',v[0][0],v[0][2]).quad(...v,[0,1,0],v.map(([x,,z])=>[x*.41,z*.41]),lin(c));
    }
  }
  for(const [[l],[r]] of tracks){
    strip(l,r,-147.35,-141,'#d8cab5');
    strip(l,r,-141,-140.68,'#846d60');
    strip(l,r,-140.68,-134,'#c6b6a6');
  }
  strip(cx-7.2,cx+7.2,-192,-184.7,'#c3b9a6');
  for(const s of [-1,1]){
    let start=0;
    for(const [v,c] of [[2.28,'#b2948d'],[2.61,'#6c6256'],[3.12,'#ccb794'],[3.36,'#897661'],
      [7.24,'#bd958d'],[7.51,'#6d6559'],[8.1,'#cdb997'],[8.4,'#756457'],[10.1,'#ac8f88'],[12.3,'#baa995']]){
      strip(cx+s*start,cx+s*v,-184.7,-134,c);
      start=v;
    }
  }
}

export function makeMingduGate(env){
  const {box,ground,solid,sign,cyl}=env;
  shoppingStreet(env);
  paving(env);
  const base=ground(cx,-170)+.115;
  const slab=(u,y,z,w,h,d,c,mat='plain')=>box(mat,cx+u,base+y,z,w,h,d,c);
  function pier(u,w,d,h){
    slab(u,-.56,-170,w,h+.56,d,cream);
    slab(u,-.56,-170,w+.12,.83,d+.12,'#857c70');
    solid(cx+u,-170,w,d);
  }
  // Fluted shared pier, with the lower canopy returning into its west side.
  pier(0,3.65,2.65,9.26);
  for(const s of [-1,1]){
    const z=-170+s*1.34;
    slab(0,.49,z,2.58,8.65,.06,charcoal);
    for(let i=0;i<52;i++)slab(0,.6+i*.165,z+s*.055,2.56,.046,.12,'#726b62','metal');
    for(const u of [-1.05,0,1.05])slab(u,.5,z+s*.133,.165,8.72,.17,brass,'metal');
    slab(0,4.49,z+s*.16,3.66,.7,.24,cream);
    slab(0,7.06,z+s*.16,3.66,.51,.24,cream);
  }
  for(const [x,z,w,d,h] of roofs){
    const side=Math.sign(x-cx),east=side===1,mid=side*6.01;
    for(const u of [10.33,11.89])pier(side*u,.6,1.4,h);
    slab(side*11.11,h*.49,z,1.25,.47,1.28,cream);
    slab(mid,h-2.86,z,8.54,1.36,1.29,cream);
    slab(mid,h-2.91,z,8.54,.09,1.41,'#dbd6c7');
    slab(x-cx,h,z,w,.23,d,'#695641','metal');
    slab(x-cx,h+.19,z,w+.12,.13,d+.12,'#bf9656','metal');
    // Separate pale soffit panels and recessed lights behind the bronze ribs.
    for(let i=0;i<7;i++){
      const u=x-cx+(i-3)*w/7;
      slab(u,h-.088,z,w/7-.054,.098,d-.12,'#d9be93');
      slab(u-w/14,h-.157,z,.082,.16,d-.03,'#72604e','metal');
      slab(u,h-.11,z+1.34,.24,.04,.32,'#fff3d1','white');
    }
    for(let i=0;i<5;i++){
      const u=mid+(i-2)*1.75;
      slab(u,h-1.52,z,.18,1.55,.4,'#48483e','metal');
      slab(u,h-1.5,z+.57,.41,.26,.22,charcoal);
      slab(u,h-1.46,z+.69,.29,.16,.035,'#f4eece');
    }
    for(const i of [-1,1]){
      const X=cx+mid+i*2.1,Z=z+1.34;
      env.canopyLamps?.push({x:X,z:Z,h:base+h-.11-ground(X,Z)});
    }
    const letters=sign(east?'祈 福 名 都':'CLIFFORD LANDMARK',cx+mid,base+h-2.23,z+.664,0,7.86,east?1.22:1,
      {fg:'#b78332',serif:east,fill:.9,draw:lettering,glow:.65});
    if(letters?.material){letters.material.metalness=.28;letters.material.roughness=.32;}
    // Badge reader, hinge cabinet and staggered red-white boom gates.
    const pivot=side*8.78;
    for(const u of [pivot,side*2.55]){
      slab(u,-.24,-167,.45,1.41,.51,'#929694','metal');
      slab(u,1.17,-167,.36,.24,.38,charcoal);
      slab(u,1.23,-166.8,.24,.095,.024,east?'#4ddd89':'#e45344');
      solid(cx+u,-167,.45,.51);
    }
    for(let i=0;i<16;i++){
      const t=(i+.5)*.37;
      slab(pivot+(east?0:t),1+(east?t-.185:0),-167,east?.087:.37,east?.37:.087,.083,i%2?'#d43928':cream);
    }
    if(!east)solid(cx+pivot+2.96,-167,5.92,.08);
  }
  // Two tiers of dark stone and short jets in the central island.
  // The south end is rounded. Keep the raised pool and planting inside
  // the original clearance envelope between the two traffic lanes.
  const toe=-154.47;
  slab(0,-.41,-159.235,2.94,.68,9.53,'#403e3b');
  cyl('plain',cx,base-.41,toe,1.47,.679,'#403e3b',36);
  solid(cx,-158.5,2.94,11);
  for(let i=0;i<23;i++){
    const a=(i+.5)*Math.PI/23;
    box('metal',cx+1.47*Math.cos(a),base-.24,toe+1.47*Math.sin(a),.017,.5,.021,'#242524');
  }
  slab(0,.27,-157.75,2.56,.54,5.36,'#262724');
  slab(0,.81,-157.75,2.58,.046,5.38,'#648b86','metal');
  for(const s of [-1,1]){
    for(let i=0;i<13;i++)slab(s*1.28,.28,-160.22+i*.41,.036,.527,.392,i%3?'#343937':'#383e3d','metal');
    for(let i=0;i<28;i++){
      const z=-163.94+i*.135;
      cyl('plain',cx+s*(1.19+.035*Math.sin(i*4)),base+.27,z,.21,.45+.054*Math.sin(i*5),
        ['#617431','#718643','#798e44','#536834'][i%4],7,.26);
    }
  }
  for(let i=0;i<5;i++){
    const z=-159.87+i*1.05;
    cyl('metal',cx,base+.856,z,.18,.02,'#c7e0dc',12);
    cyl('white',cx,base+.866,z,.04,i%2?.41:.71,'#d7f1ed',8,.018);
    for(const s of [-1,1])cyl('white',cx+s*.105,base+.872,z+.068,.016,i%2?.27:.49,'#c1dedc',5,.012);
  }
  // The portable blue warning board sits on the island side of the approach.
  const board=cx+2.38,bz=-152.3,by=ground(board,bz)+.115;
  for(const u of [-.34,.34]){
    box('metal',board+u,by,bz,.045,.92,.036,cream);
    box('metal',board+u,by,bz,.073,.046,.5,cream);
  }
  box('metal',board,by+.44,bz,.82,.54,.059,cream);
  sign(['请勿停车','违者锁车'],board,by+.71,bz+.033,0,.78,.5,
    {bg:'#202458',fg:'#fffef2',fill:.72,glow:.12,streetPlate:true});
  solid(board,bz,.82,.5);
  for(const side of [-1,1]){
    const u=side*11.17;
    for(let i=0;i<22;i++){
      const z=-164.5+i*.91,y=ground(cx+u,z)+.115;
      box('plain',cx+u,y-.14,z,1.36,.32,.91,'#92897c');
      box('plain',cx+u,y+.18,z,1.22,.32+.08*Math.sin(i*5),.91,i%2?'#495839':'#53623f');
    }
    solid(cx+u,-154.94,1.34,20);
    for(const z of [-149.24,-158.6,-164.1]){
      const x=cx+side*10.61,y=ground(x,z)+.115;
      cyl('metal',x,y,z,.07,2.22,'#292e2d',9,.043);
      cyl('metal',x,y+2.21,z,.059,.04,'#383936',9,.096);
      cyl('white',x,y+2.24,z,.066,.28,'#eee2c3',9,.209);
      env.canopyLamps?.push({x,z,h:2.49});
      cyl('metal',x,y+2.52,z,.245,.071,'#282b2a',9,.045);
    }
  }
  for(const {x,z} of mingduGatePlants()){
    const y=ground(x,z)+.115;
    box('plain',x,y-.19,z,1.85,.42,1.85,'#625548');
    box('plain',x,y+.23,z,1.68,.39,1.68,'#50702d');
    solid(x,z,1.85,1.85);
  }
}
