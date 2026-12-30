import {mingduArcade} from './mingdu-arcade.js';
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
// The western parking aisle continues onto the gate deck beside the fountain.
export function mingduDrive(x,z){
  return x>=-823&&x<=cx&&z>=-144&&z<=-129;
}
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
  return [[-623.28,-146.2],[-623.14,-152.3],[-601.62,-151.6],[-601.6,-145.93],
    [-582,-139.4],[-561,-139],[-534,-139]].map(([x,z],index)=>{
    const i=index+7;
    return i>10?{x,z,k:1,s:.77+i%3*.09}:
      {x,z,k:0,s:i%2?.97:.91,crown:i%2,stretch:1.23,azimuth:i*.7,c:[.75,.91,.68]};
  }).concat(
    // The guard-room tree grows out of the clipped island. The next
    // two rows start behind the lintel and stop at the cross drive.
    [{x:cx-.48,z:-162.54,k:0,s:.55,lift:.29,crown:1,stretch:1.04,azimuth:.4,c:[.92,1.18,.72],island:true}],
    [-174.7,-180.2,-186.4,-191].flatMap((z,i)=>[-.35,9.58,-9.51].map((u,j)=>({
      x:cx+u,z:z+.62*(j-1),k:0,s:.94+.082*((i*2+j)%4),crown:i%2,stretch:1.13,
      azimuth:1.72*i+j,c:[.75,.96,.7],inner:true
    }))));
}
export function mingduGateCars(){
  return [[-808,0],[-799,4],[-779,5],[-772,2],[-761,0],[-752,2],[-744,1],[-726,6],[-733,0],[-699,1],[-683,1],[-673,4],[-665,5],[-630,0],[-592,0],[-539,2]]
    .map(([x,parkModel])=>x===-630?{x,z:-137,k:4,parkModel,s:-1.63,c:[.018,.021,.024]}:
      x< -640?{x,z:-138.32,k:4,parkModel,s:(x%2?Math.PI:0)-.2}:
      {x,z:-137,k:4,parkModel,s:Math.PI/2})
    .concat(Array.from({length:9},(_,i)=>({
      x:-716.18+i*1.025,z:-136.85+.23*Math.sin(i*5),k:5,s:3.25+.33*Math.sin(3.4*i)
    })));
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
  // Step down the hillside in short runs. The western infill sits behind
  // a recessed arcade. Leave the eastern shop atlas in place.
  for(const [l,r,n,s,count] of wings){
    const portal=r===-624.9||l===-600;
    const x=(l+r)/2,z=(s+n)/2,y=ground(x,s)+.12,w=r-l,d=s-n,b=w/count;
    box('plain',x,y-1.6,z,w,9,d,granite);
    solid(x,z,w,d);
    box('white',x,y+7.4,z,w+.1,.16,d+.16,'#a69987');
    if(r<=-624.9)continue;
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
    strip(l,r,-147.35,-141,l< -620?'#ad7464':'#d8cab5');
    strip(l,r,-141,-140.68,'#846d60');
    strip(l,r,-140.68,-134,l< -620?'#ae7466':'#c6b6a6');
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

// Clipped leaves form a continuous surface along the island and both
// walls. Turn the texture over each bevel and keep its scale in metres.
function hedge(buf,x,z,end,bottom,width,height,phase){
  const b=buf('hedge',x,z),steps=Math.ceil((end-z)/.31),r=width/2;
  const rim=[.95,1,.76],shade=[.43,.53,.42];
  const normal=[[-1,0,0],[-.707,.707,0],[0,1,0],[.707,.707,0],[1,0,0]];
  let prev;
  for(let i=0;i<=steps;i++){
    const Z=z+(end-z)*i/steps,y=bottom(Z),a=phase+i*1.93;
    const w=r+.013*Math.sin(a*3),h=y+height+.025*Math.sin(a);
    const row=[[x-w,y,Z],[x-w,h-.07,Z],[x-w+.067,h,Z],[x+w-.067,h+.011,Z],[x+w,h-.06,Z],[x+w,y,Z]];
    if(prev)for(let j=0;j<5;j++){
      const q=[prev[j],row[j],row[j+1],prev[j+1]];
      const col=j===2?rim:j===1||j===3?[.75,.82,.59]:shade;
      b.quad(...q,normal[j],q.map(([u,v,t])=>[(u+(j<2?v:j>2?-v:0))*1.18,t*1.18]),col);
    }
    if(!i||i===steps)for(const idx of [[0,5,4,1],[1,4,3,2]]){
      const q=idx.map(j=>row[j]);
      if(!i)q.reverse();
      b.quad(...q,[0,0,i?1:-1],q.map(([u,v])=>[u*1.18,v*1.18]),shade);
    }
    prev=row;
  }
}

export function makeMingduGate(env){
  const {box,ground,solid,sign,cyl,buf}=env;
  shoppingStreet(env);
  mingduArcade(env);
  paving(env);
  const base=ground(cx,-170)+.115;
  const slab=(u,y,z,w,h,d,c,mat='plain')=>box(mat,cx+u,base+y,z,w,h,d,c);
  function pier(u,w,d,h){
    slab(u,-.56,-170,w,h+.56,d,cream);
    slab(u,-.56,-170,w+.12,.83,d+.12,'#857c70');
    solid(cx+u,-170,w,d);
  }
  // The shared pier is occupied at ground level. The two bands of
  // louvres stop at the lintels above a bronze-framed guard room.
  pier(0,3.65,2.65,9.26);
  const bronze='#866837',sill='#564237',glass='#263131';
  for(const s of [-1,1]){
    const z=-170+s*1.34;
    for(const [bottom,top] of [[3.24,6.35],[7.49,9.23]]){
      slab(0,bottom,z,2.64,top-bottom,.06,charcoal);
      // The gallery view resolves silver leading edges and dark undersides.
      // The charcoal backing and side piers conceal the rear and ends.
      const blades=buf('metal',cx,z),uv=[[0,0],[1,0],[1,1],[0,1]];
      const tip=z+s*.115,back=z+s*.03;
      for(let y=base+bottom+.085;y<base+top-.04;y+=.17){
        const l=cx-s*1.31,r=cx+s*1.31;
        blades.quad([l,y,tip],[r,y,tip],[r,y+.039,tip],[l,y+.039,tip],
          [0,0,s],uv,env.lin('#cdc6af'));
        blades.quad([l,y,back],[r,y,back],[r,y,tip],[l,y,tip],
          [0,-1,0],uv,env.lin('#81786b'));
      }
      for(const u of [-.91,.91])slab(u,bottom,z+s*.133,.24,top-bottom,.17,brass,'metal');
    }
    slab(0,2.82,z+s*.13,3.66,.44,.32,cream);
    slab(0,6.35,z+s*.13,3.66,1.14,.32,cream);
    slab(0,.14,z+s*.045,2.58,2.68,.13,bronze,'metal');
    for(const u of [-.72,.72]){
      slab(u,.27,z+s*.12,.94,.57,.044,'#b29d79');
      slab(u,1,z+s*.124,.91,1.71,.065,glass);
      slab(u-.15,1,z+s*.16,.055,1.71,.046,sill,'metal');
    }
    slab(0,.93,z+s*.225,2.63,.077,.34,sill,'metal');
    for(const U of [-.64,.64]){
      const X=s*1.843;
      slab(X,0,-170+U,.062,2.82,1.25,bronze,'metal');
      slab(X+s*.033,.15,-170+U,.05,2.57,1.03,glass);
      slab(X+s*.069,1.93,-170+U,.051,.059,1.04,sill,'metal');
      slab(X+s*.079,1.06,-170+U*.41,.065,.31,.036,brass,'metal');
    }
    slab(s*1.84,2.78,-170,.34,.39,2.66,cream);
    slab(s*1.847,3.22,-170,.07,3.14,1.86,charcoal);
    slab(s*1.847,7.49,-170,.07,1.76,1.86,charcoal);
  }
  for(const [x,z,w,d,h] of roofs){
    const side=Math.sign(x-cx),east=side===1,mid=side*6.01;
    for(const u of [10.33,11.89])pier(side*u,.6,1.4,h);
    slab(side*11.11,h*.49,z,1.25,.47,1.28,cream);
    slab(mid,h-2.86,z,8.54,1.36,1.29,cream);
    slab(mid,h-2.91,z,8.54,.09,1.41,'#dbd6c7');
    // Two shallow roof blades with a clear slot over the lintel.
    // The sky and tower windows can be seen between the bronze beams.
    const gap=d*.47,panel=(d-gap)*.5;
    for(const dir of [-1,1]){
      const Z=z+dir*(gap+panel)/2;
      slab(x-cx,h,Z,w,.18,panel,'#695641','metal');
      slab(x-cx,h+.18,Z,w+.12,.09,panel+.06,'#bf9656','metal');
      for(let j=0;j<7;j++){
        const u=x-cx+(j-3)*w/7;
        slab(u,h-.071,Z,w/7-.037,.081,panel-.035,'#987959');
      }
    }
    for(let i=-2;i<=2;i++){
      const u=mid+i*1.68;
      slab(u,h-1.51,z,.36,1.58,.42,bronze,'metal');
      slab(u,h-.34,z,.37,.34,d,'#8f7043','metal');
      // Square floodlights stand above the front of the sign ledge.
      slab(u,h-1.5,z+.48,.37,.074,.31,'#282726','metal');
      slab(u,h-1.426,z+.48,.299,.285,.23,'#353430','metal');
      slab(u,h-1.382,z+.602,.212,.194,.024,'#d4d4bc');
    }
    for(const u of [-4.88,4.88])slab(mid+u,h-.34,z,.4,.34,d,bronze,'metal');
    if(east)for(let i=-1;i<=1;i++){
      const u=x-cx-1.57+i*.55;
      slab(u,h+.27,z+d/2-.37,.06,.19,.11,charcoal,'metal');
      slab(u,h+.44,z+d/2-.37,.41,.23,.16,'#665f53','metal');
      slab(u,h+.46,z+d/2-.281,.32,.18,.029,'#fffaea');
    }
    for(const i of [-1,1]){
      const X=cx+mid+i*2.1,Z=z+1.34;
      slab(X-cx,h-.102,Z+.68,.24,.04,.32,'#fff3d1','white');
      env.canopyLamps?.push({x:X,z:Z+.68,h:base+h-.11-ground(X,Z+.68)});
    }
    const letters=sign(east?'祈 福 名 都':'CLIFFORD LANDMARK',cx+mid,base+h-2.23,z+.678,0,7.97,east?1.32:1,
      {fg:'#a97522',serif:east,fill:.94,draw:lettering,glow:.24,streetPlate:true});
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
  // The inbound scanner sits off the lane beside the guard window.
  slab(2.07,.02,-167.77,.37,1.21,.54,'#575d59','metal');
  slab(2.07,1.19,-167.77,.53,.39,.54,'#292f30','metal');
  for(let i=0;i<2;i++)for(let j=0;j<5;j++){
    slab(1.905+j*.082,1.29+i*.098,-167.493,.051,.043,.019,'#67e885','white');
  }
  slab(2.07,1.56,-167.77,.06,.22,.079,'#313536','metal');
  slab(2.07,1.75,-167.68,.234,.168,.41,'#d4d2c7');
  slab(2.07,1.76,-167.46,.187,.125,.039,'#2c302f');
  for(let j=0;j<16;j++)slab(9.85,.03,-172+j*.33,.042,.901,.042,'#93938d','metal');
  slab(9.85,.91,-169.52,.052,.056,5.01,'#999894','metal');
  solid(cx+9.85,-169.52,.052,5.01);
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
  // Shallow basin, bullnose coping and two lines of recessed lights.
  // The jets were off in the November panorama.
  cyl('plain',cx,base+.269,toe,1.356,.023,'#383f3e',36);
  slab(0,.27,-157.75,2.56,.421,5.36,'#242527');
  slab(0,.691,-157.75,2.59,.046,5.38,'#3c4648','metal');
  for(const s of [-1,1]){
    for(let i=0;i<13;i++)slab(s*1.28,.28,-160.22+i*.41,.036,.409,.392,i%3?'#343937':'#383e3d','metal');
    hedge(buf,cx+s*1.235,-163.94,-160.49,()=>base+.261,.46,.48,s);
    for(let i=0;i<6;i++){
      const z=-159.9+i*.864;
      cyl('metal',cx+s*.862,base+.736,z,.096,.012,'#aeb4b0',12);
      cyl('plain',cx+s*.862,base+.748,z,.069,.009,'#222323',10);
      cyl('white',cx+s*.862,base+.757,z,.041,.005,'#cfdbd4',9);
    }
  }
  for(let i=0;i<5;i++){
    const z=-159.87+i*1.05;
    cyl('metal',cx,base+.736,z,.089,.014,'#99988d',12);
    cyl('metal',cx,base+.75,z,.032,.028,'#49483d',8,.021);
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
  // The estate gallery catches the suspended 名杰街 plate at the
  // edge of the palm court. Keep the bracket beside the brick apron.
  const sx=-621.46,sz=-211.4,sy=ground(sx,sz),iron='#242827';
  box('metal',sx,sy-.08,sz,.086,2.78,.086,iron);
  solid(sx,sz,.1,.1);
  box('metal',sx+.75,sy+2.59,sz,1.59,.075,.068,iron);
  for(const u of [.32,1.31])box('metal',sx+u,sy+2.42,sz,.029,.17,.029,iron);
  box('metal',sx+.815,sy+1.85,sz,1.41,.57,.054,'#e8e9e4');
  sign(['名杰街','Celebrity Street'],sx+.815,sy+2.135,sz+.03,0,1.37,.53,
    {bg:'#19273d',fg:'#faf8ee',fill:.77,glow:0,streetPlate:true,
      draw(g,w,h){g.fillStyle='#faf8ee';g.fillRect(.084*w,.52*h,.832*w,.018*h)}});

  for(const side of [-1,1]){
    const u=side*11.17;
    for(let i=0;i<22;i++){
      const z=-164.5+i*.91,y=ground(cx+u,z)+.115;
      box('plain',cx+u,y-.14,z,1.36,.32,.91,'#92897c');
    }
    hedge(buf,cx+u,-164.88,-145,z=>ground(cx+u,z)+.25,1.22,.43,side);
    // Four small, freestanding framed panels amongst the shrubs.
    for(let i=0;i<4;i++){
      const z=-158.45+2.79*i,x=cx+u,y=ground(x,z)+.31;
      for(const d of [-.38,.38])box('metal',x,y,z+d,.06,.71,.046,'#2a2924');
      box('metal',x,y+.64,z,.115,1.21,.99,'#3a3830');
      box('plain',x-side*.06,y+.704,z,.02,1.09,.875,'#f2eada');
      box('plain',x-side*.075,y+.773,z,.018,.693,.764,['#88352f','#527060','#80403c','#b78258'][i]);
      for(const h of [1.55,1.65])box('plain',x-side*.072,y+h,z,.027,.039,.61,'#75634a');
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
  for(const {x,z,island,inner} of mingduGatePlants()){
    if(island)continue;
    if(inner){
      const y=ground(x,z);
      box('plain',x,y-.11,z,1.68,.41,1.68,'#888071');
      hedge(buf,x,z-.81,z+.81,()=>y+.28,1.61,.53,x);
      solid(x,z,1.68,1.68);
      continue;
    }
    const y=ground(x,z)+.115;
    box('plain',x,y-.19,z,1.85,.42,1.85,'#625548');
    box('plain',x,y+.23,z,1.68,.39,1.68,'#50702d');
    solid(x,z,1.85,1.85);
  }
}
