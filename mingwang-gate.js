// South face of the link from wing 11 to 4座. Baidu's 28 December 2022
// views from the parking entrance show a separate frame over the glass.
// Local X runs along the bridge, positive Z faces the drop-off.
import {garageReader} from './mingwang-ramp.js';
const X=729.1,Z=-640.87,TAU=2*Math.PI;
const uv=[[0,0],[1,0],[1,1],[0,1]];
const rust='#994433',steel='#929c9c',iron='#34383a',peach='#d68f73';
const stripes=['#e05136','#eda220','#eacd33','#6fb742','#349952','#21759e','#795b9d'];

function letters(g,w,h){
  g.save();
  g.scale(w/800,h/324);
  g.textAlign='center';g.textBaseline='middle';
  const line=(word,x,y,width,font)=>{
    g.save();g.translate(x,y);g.font=font;
    g.scale(width/Math.max(1,g.measureText(word).width),1);
    for(const [a,b,c] of [[6,9,'#182421'],[3,5,'#786e60'],[0,0,'#fffcef']]){
      g.fillStyle=c;g.fillText(word,a,b);
    }
    g.restore();
  };
  line('祈福缤纷世界',391,66,722,'900 112px "PingFang SC","Microsoft YaHei",sans-serif');
  line('CLIFFORD',302,180,570,'900 117px Arial,sans-serif');
  line('WONDERLAND',302,271,562,'900 87px Arial,sans-serif');
  line('II',695,220,170,'bold 236px Georgia,serif');
  g.restore();
}

// Fold each leaf along the midrib. Petals overlap the border and cast
// shadows on the foliage, leaving the glass visible between clusters.
function relief(W){
  const m=W.mats.white?.clone();
  if(m){
    m.emissive.setHex(0xfff2d9);
    m.emissiveIntensity=0;
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance*=diffuseColor.rgb;');
    };
    m.customProgramCacheKey=()=>'emissive-diffuse';
    W.mats.mingPetals=m;
    W.night.push([m,.47]);
  }
  const B=W.buf(m?'mingPetals':'white',X,Z),rnd=W.rng(4113);
  const petal=(u,y,z,a,L,w,c)=>{
    const s=Math.sin(a),q=Math.cos(a);
    const P=(d,v,h)=>[X+u+q*d-s*v,y+s*d+q*v,Z+z+h];
    const tint=W.lin(c);
    for(const k of [-1,1]){
      const n=[-k*s*.386,k*q*.386,.922];
      B.quad(P(0,0,0),P(.49*L,k*w,.035),P(.86*L,k*.75*w,.061),P(.59*L,0,.151),
        n,uv,tint,undefined,[.51,.94,1,.87]);
      B.quad(P(.59*L,0,.151),P(.86*L,k*.75*w,.061),P(L,k*.33*w,.122),P(1.032*L,0,.155),
        n,uv,tint,undefined,[.87,1,1,.94]);
    }
  };
  for(let i=0;i<85;i++){
    const a=TAU*i/85,u=.34+4.39*Math.cos(a),y=40.71+1.86*Math.sin(a);
    petal(u,y,.32+rnd()*.16,a+rnd()-.5,.61+rnd()*.73,.22+rnd()*.29,
      ['#387842','#5e9c4c','#305c36','#719d50'][i%4]);
  }
  const flowers=[
    [-3.34,43.05,.89,9,'#ff9341'],[-1.58,43.07,.67,13,'#ef5f2f'],
    [1.85,43.22,1.01,6,'#f6be33'],[4.49,41.91,1.08,17,'#ff8336'],
    [4.36,39.24,1.09,6,'#ffda49'],[1.21,38.62,.94,17,'#f39523'],
    [-2.48,38.49,.47,8,'#f8d742'],[-4.57,39.03,.74,6,'#ed653b']
  ];
  for(const [u,y,r,n,c] of flowers){
    for(let j=0;j<n;j++){
      const a=j*TAU/n+n*.22;
      petal(u,y,.56+rnd()*.06,a,r*(.9+rnd()*.14),Math.min(.49,2.68/n)*r,c);
      petal(u,y,.682,a+.25,r*.38,.094,n>10?'#ffc343':'#cb6431');
    }
  }
  // Narrow colourful bands at the left of the lettering.
  for(const [j,col] of stripes.entries()){
    const y=41.71-j*.333,r=1.32*Math.sqrt(1-((j-3)/3.72)**2);
    for(let k=-4;k<4;k++){
      const P=(i,h)=>[X-5.14+i*r/4,y+.073*Math.sin(i*.84+j*.25)+h,Z+.797];
      B.quad(P(k,0),P(k+1,0),P(k+1,.309),P(k,.309),[0,0,1],uv,W.lin(col),
        undefined,[.62,.62,1,1]);
    }
  }
}

export function wonderlandLink(W){
  const panel=(m,u,h,v,w,H,d,c)=>W.box(m,X+u,h,Z+v,w,H,d,c);
  panel('mingGlass',0,37.93,.06,14.24,6.02,.09,'#3e5154');
  for(let i=-5;i<=5;i++){
    const u=i*1.43;
    panel('metal',u,37.84,.14,.073,6.22,.19,iron);
    panel('metal',u+.018,37.84,.246,.027,6.22,.03,steel);
  }
  for(const h of [37.81,39.92,41.93,43.96])
    panel('metal',0,h,.159,14.44,.091,.17,iron);
  panel('plain',0,37.76,.16,14.61,.127,.39,'#e3c7ad');
  panel('plain',0,43.99,.16,14.61,.133,.39,rust);
  panel('hedge',.47,38.21,.268,9.27,5.41,.28,[.59,.81,.55]);
  panel('metal',.41,39.14,.519,8.19,3.31,.18,'#22322d');
  relief(W);
  W.sign('',X+.46,40.89,Z+.856,0,8.23,3.33,{draw:letters,glow:.91,day:.12});
}

// The two ends of the span are quite different. The western junction
// has red fins and stone ribs. The east has a short curved red awning.
export function linkReturns(W){
  const part=(x,y,z,w,h,d,c,m='plain')=>W.box(m,x,y,z,w,h,d,c);
  for(let j=0;j<5;j++)part(717.32,37.29,-634.3-j*.94,1.44,7.38,.178,rust);
  const rnd=W.rng(828),B=W.buf('plain',X,Z);
  for(const [x,z,w] of [[715.19,-630.27,4.66],[742.33,-635.78,3.39]]){
    const base=W.ground(x,z)-.5,H=(44.41-base)/33;
    W.solid(x,z-.76,w,1.49);
    part(x,base,z-.76,w,44.38-base,1.49,'#907461');
    // Thin, staggered courses across the visible front and edge.
    for(const side of [0,x<X?1:-1]){
      const L=side?1.54:w;
      const p=(u,h)=>[x+(side?(w*.5+.022)*side:u-w/2),h,z-(side?u:0)];
      for(let j=0;j<33;j++){
        const y=base+j*H;
        for(let a=0;a<L;){
          const b=Math.min(L,a+.58+rnd()*.85);
          const c=['#be997c','#cfb59a','#af8974','#dfc5ac','#bba58e'][Math.floor(rnd()*5)];
          if(b-a>.035)B.quad(p(a,y),p(b-.021,y),p(b-.021,y+H-.019),p(a,y+H-.019),
            [side,0,side?0:1],uv,W.lin(c),undefined,[.85,.85,1,1]);
          a=b;
        }
      }
    }
    if(x<X){
      part(x,31.51,z+.026,2.68,10.15,.145,'#4d525f','mingGlass');
      for(const a of [-1,0,1])part(x+a*1.38,31.42,z+.18,.149,10.47,.27,rust);
      for(let k=0;k<4;k++)part(x,32.04+k*2.51,z+.155,2.78,.057,.096,iron,'metal');
      for(const d of [-1,1])for(const v of [-1,1])part(x+d*1.85,44.35,z-2.09+v*1.51,.17,1.53,.17,rust);
      for(let j=-5;j<=5;j++)part(x+j*.51,45.73,z-2.1,.37,.19,4.81,'#934935');
    }
  }
  part(742.33,31.53,-635.684,2.49,5.43,.19,iron,'metal');
  part(742.33,31.65,-635.55,2.27,5.19,.16,'#748790','mingGlass');
  for(const u of [-1,0,1])part(742.33+u*1.14,31.65,-635.438,.063,5.28,.078,iron,'metal');
  part(742.33,35.31,-635.448,2.37,.089,.079,rust);
  for(let j=0;j<18;j++){
    const x=739.89+(j+.5)*.276,u=(j-8.5)*.276,angle=Math.atan(-.249*u);
    W.box('plain',x,37.91-.125*u*u,-635.1,.285/Math.cos(angle),.205,1.61,rust,0,0,angle);
  }
  // West end of the long facade of building 4. Dark sign panel above
  // green and cream stripes, then a pair of short recessed windows.
  const run=(u,y,v,w,h,d,c,m='plain',tilt=0)=>{
    const a=-Math.atan2(1.5,23.6),cs=Math.cos(a),sn=Math.sin(a);
    W.box(m,740.8+cs*u+sn*v,y,-637.9-sn*u+cs*v,w,h,d,c,a,tilt);
  };
  run(6.94,37.09,1.11,6.15,6.75,1.32,peach);
  run(6.94,37.55,1.86,5.81,5.86,.21,'#353437','metal');
  for(let i=0;i<19;i++){
    const u=6.94+(i-9)*.32,c=i%2?'#f4efe2':'#315651';
    run(u,37.33,2.66,.323,.087,1.87,c,'white',.61);
    run(u,36.58,3.412,.323,.27,.087,c,'white');
  }
}

// A round stainless enclosure with a glazed front and vertical joints
// sits just west of the flight. The speed marker applies to the car park.
function booth(W,x,z){
  const y=W.ground(x,z)+.093;
  W.solid(x,z,2.35,1.72);
  for(const side of [-1,1]){
    const u=x+side*.48;
    for(const [h,H,r,m,c] of [[-.19,.23,.811,'plain',iron],[.04,.99,.814,'metal','#c1c4c8'],
      [1.03,.096,.858,'metal','#d7dbde'],[1.126,1.224,.793,'mingGlass','#3e5259'],
      [2.35,.079,.879,'metal','#4c5358'],[2.429,.39,.851,'metal','#bbc1c7'],
      [2.819,.066,.897,'metal','#ced0d3']]){
      W.cyl(m,u,y+h,z,r,H,c,24);
      if(side<0)W.box(m,x,y+h,z,.96,H,2*r,c);
    }
    for(let i=-1;i<=1;i++)W.box('metal',u+side*.8*Math.cos(i*.88),y+1.12,
      z+.8*Math.sin(i*.88),.051,1.25,.052,steel);
  }
  W.box('metal',x,y+.051,z+.833,.942,2.37,.048,iron);
  W.box('metal',x,y+.083,z+.893,.826,.946,.048,steel);
  W.box('foyer',x,y+1.08,z+.89,.826,1.24,.056,'#8d999d');
  for(const d of [-1,1])W.box('metal',x+.451*d,y+.051,z+.935,.056,2.41,.082,'#d5dadf');
  W.box('metal',x+.31,y+.81,z+.973,.043,.39,.041,'#dfdcbe');
  W.box('courtGlow',x,y+2.351,z+.922,.88,.049,.12,steel);
}

function sphere(W,x,y,z,r){
  const B=W.buf('plain',x,z),n=W.compact?8:12,c=W.lin('#aba8a1');
  function P(i,j){
    const a=TAU*i/n,b=TAU*j/12;
    return [x+r*Math.cos(a)*Math.cos(b),y+r*Math.sin(b),z+r*Math.sin(a)*Math.cos(b)];
  }
  for(let i=0;i<n;i++)for(let j=-2;j<3;j++){
    const a=TAU*(i+.5)/n,b=TAU*(j+.5)/12;
    const p=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];
    B.quad(...p,[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)],uv,c,
      undefined,j===-2?[.42,.42,.78,.78]:undefined);
  }
}

export function parkingEntry(W){
  garageReader(W);
  booth(W,722.5,-629.39);
  const signs=[[720.31,-626.41,.94,2.31],[735.51,-619.18,.865,2.9]];
  for(const [x,z,w,h] of signs){
    const y=W.ground(x,z)+.064;
    W.box('metal',x,y-.13,z,w,h+.13,.23,iron,.48);
    W.solid(x,z,w,.24,.48);
    if(x<730){
      W.sign('P →',x+.061,y+1.79,z+.111,.48,w-.072,.59,{fg:'#f1f0d9',glow:.47});
      for(const v of [.85,1.28])W.box('plain',x+.064,y+v,z+.127,w-.12,.27,.05,'#877d6d',.48);
    }else{
      // A blue-framed notice below the speed disc, lettering unresolved.
      for(const [v,H,w,t,c] of [[.71,1.53,.79,.126,'#253f74'],[1.04,.95,.67,.143,'#e2dcc8'],
        [1.34,.35,.37,.162,'#83aa91'],[1.48,.067,.51,.18,'#7688a2']]){
        W.box('metal',x+Math.sin(.48)*t,y+v,z+Math.cos(.48)*t,w,H,.023,c,.48);
      }
      W.sign('',x+.078,y+h-.12,z+.143,.48,.92,.92,{glow:.36,draw:(g,s)=>{
        const c=s/2;
        for(const [r,col] of [[1,'#ba2929'],[.82,'#f7f4ec']]){
          g.fillStyle=col;g.beginPath();g.arc(c,c,c*r,0,TAU);g.fill();
        }
        g.fillStyle='#161d25';g.font='bold '+s*.63+'px sans-serif';g.fillText('5',c,c*1.06);
      }});
    }
  }
  for(const [x,z,n,step] of [[716.32,-620.13,7,1.01],[737.5,-620.69,6,.852],[761.3,-623.12,8,.84]]){
    for(let j=0;j<n;j++){
      const u=x+j*step,y=W.ground(u,z)+.066;
      W.cyl('plain',u,y-.096,z,.217,.211,'#999892',12,.167);
      sphere(W,u,y+.3,z,.224);
      W.solid(u,z,.431,.431);
    }
  }
}
