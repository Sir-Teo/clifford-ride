// The paired tracks and stone steps face the smaller forecourt on the
// north. Use the existing hill levels at both ends of the flight.
const stone='#d1cabf',iron='#2a2c32',trim='#baa986',glaze='#394744';
const base=31.705,run=3.5;
const plaza=[1175.5,220,1220,230],spur=[1182.5,230,1187.5,240.72],flight=[1206,230,1214,240];
export const approachDecks=[plaza,spur,flight].map(([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]]);
const has=([a,b,c,d],x,z,r=0)=>x>=a-r&&x<=c+r&&z>=b-r&&z<=d+r;
export function approachClear(x,z,r){
  return has(plaza,x,z,r)||has(spur,x,z,r)||has(flight,x,z,r);
}
const height=(x,z,ground)=>Math.max(ground(x,z)+.086,base-(230-z)*.14-Math.max(0,x-1215)*.16);
export function approachY(x,z,ground,upper){
  if(has(plaza,x,z))return height(x,z,ground);
  if(has(spur,x,z))return ground(x,z)+.086;
  if(has(flight,x,z))return base+Math.min(7,Math.ceil((z-230)*7/run))*(upper-base)/7;
  return 0;
}

function plazaPaving({ground,lin,buf}){
  const c=lin('#d3ccbe'),edge=lin('#b3a48f');
  for(const [a,b,u,v] of [plaza,spur]){
    const M=buf('pave',a,b),nx=Math.ceil((u-a)/1.6),nz=7;
    const skirt=(p,q,n)=>{
      const low=([x,y,z])=>[x,y-.19,z];
      M.quad(p,q,low(q),low(p),n,[[0,0],[.86,0],[.86,.1],[0,.1]],edge);
    };
    const p=(i,j)=>{
      const x=a+(u-a)*i/nx,z=b+(v-b)*j/nz;
      return [x,b===220?height(x,z,ground):ground(x,z)+.086,z];
    };
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      M.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.6,z*.6]),i===0||i===nx-1||j===0?edge:c);
      if(!i)skirt(q[0],q[1],[-1,0,0]);
      if(i===nx-1)skirt(q[2],q[3],[1,0,0]);
      if(!j&&b===220)skirt(q[0],q[3],[0,0,-1]);
      if(j===nz-1&&b===220)skirt(q[1],q[2],[0,0,1]);
    }
  }
}

function cascade({solid,box,buf,lin}){
  // Two water shelves and a narrow intermediate spill, each level
  // despite the grade. Vertical jets stand in for moving water.
  const X=1201,foam=buf('white',X,224),uv=[[0,0],[1,0],[1,1],[0,1]];
  const tints=['#b8d4d9','#dfebed','#95bdcb'].map(lin);
  for(const [z,w,d,y,n] of [[223.45,9.4,2.1,32.53,4],[224.74,7.84,.48,32.72,0],[225.54,6.73,1.12,32.91,5]]){
    solid(X,z,w,d);
    box('plain',X,31,z,w,y-31,d,iron);
    box('plain',X,y,z,w-.23,.024,d-.01,'#243942');
    for(const side of [-1,1])box('plain',X+side*(w/2-.06),y,z,.12,.083,d,'#bcb6a6');
    if(n===4)box('plain',X,y,222.46,w-.24,.083,.12,'#bcb6a6');
    for(let i=0;i<n;i++){
      const x=X+(i-(n-1)/2)*w/n;
      const h=.23+.18*Math.sin(i*3.7+z)**2;
      // The ripple around each jet only needs a top face. The tip
      // converges at one vertex rather than a collapsed ring of quads.
      const ripple=lin('#8eafb5'),centre=foam.v(x,y+.038,z,0,1,0,0,0,...ripple);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        foam.v(x+.173*Math.cos(a),y+.038,z+.173*Math.sin(a),0,1,0,0,0,...ripple);
        foam.tri(centre,centre+1+(j+1)%6,centre+1+j);
      }
      const section=j=>{
        const a=j*Math.PI/3,r=.19+.064*Math.cos(2*j+z);
        const p=(w,H)=>[x+w*Math.cos(a),y+H,z+w*Math.sin(a)];
        return [p(r,.029),p(.046,h*.33),p(.029,h+.056*Math.sin(4*j+x)),p(0,h)];
      };
      let a=section(0);
      for(let j=1;j<=6;j++){
        const b=section(j%6),t=(j-.5)*Math.PI/3;
        for(let k=0;k<2;k++)foam.quad(a[k],b[k],b[k+1],a[k+1],
          [Math.cos(t)*.8,.6,Math.sin(t)*.8],uv,tints[(j+k)%3]);
        const tip=foam.nv;
        for(const p of [a[2],b[2],b[3]])foam.v(...p,Math.cos(t)*.8,.6,Math.sin(t)*.8,0,0,...tints[(j+2)%3]);
        foam.tri(tip,tip+1,tip+2);
        a=b;
      }
    }
  }
}

// The 2022 street photograph shows pots of palms behind the balcony
// rail. Keep the stems in the two openings between the white columns.
function balconyPalms({buf,lin,cyl,box}){
  const leaves=buf('plain',1217,230),greens=['#34592c','#48733a','#648138'].map(lin);
  for(const i of [-2,-1,1,2]){
    const x=1217.03+Math.sign(i)*(.79+1.01*(Math.abs(i)-1)),z=230.04;
    const h=35.98+.127*Math.sin(i*4);
    cyl('plain',x,35.09,z,.124,.25,'#965e42',5,.181);
    box('plain',x,35.34,z,.042,h-35.34,.042,'#645237');
    for(let j=0;j<6;j++){
      const a=i+j*Math.PI/3,c=Math.cos(a),s=Math.sin(a),d=.41+.066*Math.sin(i+j);
      for(const side of [-1,1]){
        const k=leaves.nv;
        for(const [u,v,w] of [[0,0,0],[d*.56,.23,-.117],[d*.56,.23,.117],[d,.049,0]])
          leaves.v(x+u*c-w*s,h+v,z+u*s+w*c,0,side,0,0,0,...greens[j%3]);
        leaves.tri(k,k+1,k+2,k+2,k+1,k+3);
      }
    }
  }
}

// The launch photograph shows the towers between a blue sky and a
// wooded ridge. Use one painted surface for the sign and the four panes.
function display(g,w,h){
  g.scale(w/400,h/250);
  g.fillStyle=iron;g.fillRect(0,0,400,56);
  g.fillStyle='#eed493';g.font='bold 18px sans-serif';
  g.fillText(grandeur,200,28,382);
  const sky=g.createLinearGradient(0,56,0,187);
  sky.addColorStop(0,'#112b5c');sky.addColorStop(1,'#80bdec');
  g.fillStyle=sky;g.fillRect(0,56,400,194);
  g.fillStyle='#fff8df';g.font='bold 23px serif';
  g.fillText('天湖',151,94);g.fillText('推窗见林',250,94,88);
  for(let i=0;i<33;i++){
    const x=i*13,y=158+12*Math.sin(i*3.6);
    g.fillStyle='#dce2db';g.fillRect(x,y,12,103);
    g.fillStyle='#547693';g.fillRect(x,y,5,103);
    for(let j=1;j<13;j++)g.fillRect(x,y+5*j,11,3);
  }
  for(let i=0;i<=60;i++){
    const x=i*7,y=205+13*Math.sin(i*.15)+6*Math.cos(5*i);
    g.fillStyle=i%2?'#285745':'#33654a';
    g.beginPath();g.arc(x,y,13,0,2*Math.PI);g.fill();
    g.fillRect(x-4,y,9,64);
  }
  g.fillStyle='#233845';
  for(let i=0;i<=4;i++)g.fillRect(i*99,55,4,195);
}
const grandeur='祈福·半山臻品  CLIFFORD GRANDEUR';

export function northApproach(env,upper){
  const {box,walls,solid,sign}=env;
  plazaPaving(env);
  cascade(env);
  const rise=upper-base,dy=rise/7;
  // Only the top of each narrow tread strip is visible.
  const metal=env.buf('metal',1210,231);
  function strip(x,w,h,z,c){
    const y=h+.011,b=x+w;
    metal.quad([x,y,z],[x,y,z+.046],[b,y,z+.046],[b,y,z],
      [0,1,0],[[0,0],[0,1],[1,1],[1,0]],env.lin(c));
  }
  box('pave',1210,31,236.75,8,upper-31,6.5,stone);
  for(let j=0;j<7;j++){
    const h=base+(j+1)*dy,z=230.25+j*.5;
    box('pave',1208.25,31,z,4.5,h-31,.5,stone);
    strip(1206.01,4.48,h,z-.24,'#756b5c');
    box('metal',1212.25,31,z,3.5,h-31,.5,iron);
    strip(1210.51,3.48,h,z-.243,'#afaaa0');
  }
  // Stationary, with the same navigable treads in both channels.
  const len=Math.hypot(rise,run),angle=-Math.atan2(rise,run);
  for(const x of [1210.55,1212.25,1213.95]){
    walls.push([x,229.65,x,233.92]);
    for(const [y,w,h,c] of [[.05,.17,.68,glaze],[.73,.16,.096,'#b3b1a9'],[.826,.129,.069,iron]])
      box('metal',x,base+rise/2+y,231.75,w,h,len+.33,c,0,angle);
    for(const k of [0,1]){
      const y=base+k*rise,z=229.95+k*3.66;
      box('metal',x,y,z,.18,.69,.52,glaze);
      box('metal',x,y+.69,z,.16,.14,.45,iron);
    }
  }
  // Protect the turns on the raised landing. The west side is open.
  walls.push([1206,230,1206,233.5],[1214,230,1214,240],[1206,240,1214,240]);
  for(let i=0;i<=4;i++)box('metal',1206.09,base+rise*i/4,230+i*run/4,.05,1.03,.05,iron);
  box('metal',1206.09,base+rise/2+.98,231.75,.079,.075,len+.16,iron,0,angle);
  for(let j=0;j<=5;j++){
    box('metal',1213.94,upper,234+j*1.18,.05,1.03,.05,iron);
    box('metal',1206.06+j*1.56,upper,239.94,.05,1.03,.05,iron);
  }
  box('metal',1213.94,upper+.99,236.9,.073,.07,6.2,iron);
  box('metal',1210,upper+.99,239.94,8,.07,.073,iron);
  const top=upper+3.86;
  for(const z of [231.1,238.1]){
    box('plain',1210.4,top-.24,z,8.8,.24,.33,trim);
    box('plain',1214.65,top-1.35,z,.35,1.11,.35,trim);
  }
  for(let j=0;j<14;j++)box('plain',1206.31+j*.564,top,234.56,.151,.18,8.67,trim);
  // The level fascia and ribbed side wall are seen behind the stairs.
  box('plain',1217.03,30.57,230.32,5.9,4.28,.64,'#ae885f');
  box('metal',1217.03,31.19,229.98,5.45,2.65,.11,'#263f52');
  box('metal',1217.03,33.84,229.85,5.72,.74,.37,iron);
  sign(grandeur,1217.03,32.885,229.64,Math.PI,5.44,3.39,{bg:iron,pixelsPerMetre:66,glow:.26,draw:display});
  // The upper rail and white columns sit on the ledge above the lettering.
  box('plain',1217.03,34.85,230.06,6.06,.24,1.02,trim);
  box('metal',1217.03,35.79,229.63,5.78,.05,.05,iron);
  for(const x of [1214.44,1217.03,1219.62]){
    env.cyl('plain',x,35.09,229.98,.126,top-35.09,'#eeeade',8);
    box('metal',x,35.09,229.63,.048,.7,.048,iron);
  }
  box('plain',1217.03,top,229.97,6.06,.27,.31,trim);
  for(let j=0;j<6;j++)box('plain',1214.55+j,top-.16,230.56,.12,.16,1.48,trim);
  balconyPalms(env);
  solid(1217.03,230.32,5.9,.8);
}
