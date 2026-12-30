// Entrance 3, looking east from 学院路. See docs/wonderland-west.md.
import {caveFront} from './wonderland-cave.js';
import {westLine,courtSeam,northKerb} from './wonderland-west-plan.js';
import {bollard} from './wonderland-food.js';

const stone='#d9b491',ink='#25252a',red='#953729',cream='#f6ead3';
const uv=[[0,0],[1,0],[1,1],[0,1]];

// One small cut-out for the bowl, name, leaf skirt and numbered medallion.
function foodSign(g,w,h){
  g.scale(w/620,h/490);
  const oval=(x,y,a,b,c)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill();
  };
  const text=(s,x,y,size,c)=>{
    g.font='900 '+size+'px "PingFang SC","Microsoft Yahei",sans-serif';
    g.fillStyle=c;g.fillText(s,x,y);
  };
  for(const [a,c] of [[159,'#e6b34a'],[146,'#792c23']]){
    g.fillStyle=c;g.beginPath();g.moveTo(310,163-a);g.lineTo(310+a,176);
    g.lineTo(310-a,176);g.fill();
  }
  for(let i=-3;i<=3;i++)oval(310+i*70,180+i*i*6,90,66,i%2?'#a7b555':'#779342');
  oval(310,150,148,64,'#fff4db');oval(310,146,135,54,'#763828');
  oval(310,146,125,46,'#d89a54');
  for(let i=0;i<6;i++)oval(233+i*32,145-29*Math.sin(i*.57),29,17,'#b32719');
  for(const x of [215,247,377,407])oval(x,151,16,11,'#88a02d');
  oval(310,248,305,73,'#552420');
  oval(310,431,56,56,'#fff6e4');oval(310,431,48,48,'#23543e');
  text('3',310,434,79,'#fff9ea');
  for(let i=-14;i<=14;i++)oval(310+i*19,345+i*i*.21,26,53,i%2?'#577d25':'#64882b');
  for(const [line,size,step,y] of [['祈福食街',112,128,231],['CLIFFORD FOOD STREET',35,25,346]]){
    [...line].forEach((c,i)=>{
      const x=(i-(line.length-1)/2)*step;
      g.save();g.translate(310+x,y+x*x*.00065);g.rotate(x*.0013);
      text(c,3,5,size,'#452322');text(c,0,0,size,'#fff9ed');g.restore();
    });
  }
}

export function westArcade(env,top){
  const {buf,ground,box,lin,sign,solid,cyl}=env;
  const wall=(a,b,y,Y,c,m='plain',tile=0)=>{
    const [x,z]=a,[u,v]=b,l=Math.hypot(u-x,v-z);
    const st=m==='streetWindow'?[[tile+.002,0],[tile+.998,0],[tile+.998,1],[tile+.002,1]]:uv;
    buf(m,(x+u)/2,(z+v)/2).quad([x,y,z],[u,y,v],[u,Y,v],[x,Y,z],[(z-v)/l,0,(u-x)/l],st,lin(c));
  };
  for(let i=1;i<westLine.length;i++){
    const outside=i===1||i===westLine.length-1;
    wall(westLine[i-1],westLine[i],18,top,outside?'#332e2b':i===6?'#1d2224':stone);
  }
  wall([291,-740],[281,-740],33.34,top,stone);
  box('plain',286,33.34,-738,10,.3,4,ink);
  const level=(x,z)=>ground(x,z)+.155;
  const band=(x,X,z,Z,m,c,walk=false)=>{
    // The drive ends 9 cm past the skew façade.
    const pt=(u,v)=>{
      if(u===260)u=courtSeam(v);
      return [u,level(u,v)+(walk?northKerb(u):0),v];
    };
    const q=[pt(x,z),pt(x,Z),pt(X,Z),pt(X,z)];
    buf(m,x,z).quad(...q,[0,1,0],q.map(([u,,v])=>[u*.21,v*.21]),lin(c));
  };
  for(let x=260;x<290;x+=2){
    // The pale and grey runs on the north walk cross the bridge shadow
    // and continue past the 86 plate towards the first striped awning.
    for(let j=0;j<4;j++)band(x+j*.5,x+(j+1)*.5,-754,-750.5,'pave',
      j%2?'#b5b9bb':'#e1ded4',true);
    // Dark ribbon along the kerb and its pale face below. The first
    // 50 cm remains level to meet both ends of the skew entrance seam.
    const a=Math.max(x,260.5),b=x+2;
    const pt=(u,v,h)=>[u,level(u,v)+h,v];
    const lip=(u,v)=>pt(u,v,northKerb(u)+.004);
    const stone=buf('plain',x,-750.5);
    stone.quad(lip(a,-750.64),lip(a,-750.5),lip(b,-750.5),lip(b,-750.64),
      [0,1,0],uv,lin('#545657'));
    stone.quad(pt(a,-750.5,-.012),pt(b,-750.5,-.012),lip(b,-750.5),lip(a,-750.5),
      [0,0,1],uv,lin('#c6bcb0'));
    band(x,x+2,-750.5,-743.5,'lane','#cbc7bf');
    band(x,x+2,-743.5,-740,x>=282?'lane':'pave',x>=282?'#cbc7bf':'#e8dbca');
  }
  for(let x=290;x<300;x+=2)band(x,x+2,-754,-740,'pave','#dfd3c2');
  for(let x=281;x<291;x+=2)band(x,x+2,-740,-736,'lane','#959392');
  const pier=(x,z,w,d,c)=>{
    box('plain',x,29,z,w,6.58,d,c);solid(x,z,w,d);
    for(let i=0;i<5;i++)box('metal',x,31+i,z,w+.012,.019,d+.012,'#91715b');
  };
  for(const s of [-1,1]){
    const z=-747+7*s;
    box('plain',260.2,28,z+s*1.16,1.74,top-28,2.32,s>0?stone:ink);
    solid(260.2,z+s*1.16,1.74,2.32);
    for(const x of [273.6,278.5])pier(x,-747+s*4.35,.76,.76,stone);
    for(let x=260;x<300;x+=4){
      if(s<0||x>=292||x<280){
        const A=z-s*.11;
        const club=s<0&&x<272;
        wall([x+2+s*1.91,A],[x+2-s*1.91,A],29.3,33.91,club?'#74635b':'#fff9f0',
          club?'foyer':'streetWindow',(x/4)%4);
        box('metal',x+2,30,A-s*.07,.095,3.95,.095,ink);
        box('metal',x+2,33.07,A-s*.07,3.94,.1,.095,ink);
      }
      const C=s>0?red:ink;
      box('plain',x+2,36,z-s*.1,3.97,4.76,.22,C);
      wall([x+2+s*1.83,z-s*.23],[x+2-s*1.83,z-s*.23],36.16,40.59,'#41626d','stationGlass');
      for(const k of [1,2,3])box('metal',x+k,36.1,z-s*.29,.095,4.61,.15,C);
      box('metal',x+2,39,z-s*.29,3.92,.094,.14,C);
    }
    box('plain',280,35.38,z-s*.27,40,.39,.65,stone);
    box('goldScreen',280,35.35,z-s*.51,39.9,.04,.07,'#ffe0a8');
    for(let i=0;i<13;i++)box('metal',260.6+i,41.05,z-s*.79,.19,.24,2,red);
    box('metal',266.6,40.92,z-s*1.53,12.4,.2,.16,red);
  }
  // Three black arches facing the approach. The glazed shop plane stays
  // behind the curved top and recessed jambs.
  for(const x of [262.3,266.5,270.7]){
    const z=-753.66;
    for(let j=0;j<10;j++){
      const pt=i=>[x-1.97*Math.cos(i*Math.PI/10),31.74+1.93*Math.sin(i*Math.PI/10),z];
      const a=pt(j),b=pt(j+1);
      buf('plain',x,z).quad(a,b,[b[0],35.38,z],[a[0],35.38,z],[0,0,1],uv,lin(ink));
    }
    box('plain',x-2.05,29,z,.19,6.38,.18,ink);
  }
  caveFront(env);
  box('plain',266.5,33.87,-740.23,12.6,1.38,.22,red);
  solid(276,-740.39,6.03,.78);
  box('plain',276,29,-740.44,6.03,6.38,.52,'#ab2a20');
  for(let i=0;i<7;i++)box('metal',273+i,29,-740.74,.081,6.38,.14,'#536563');
  sign('大龍燚   →',276,32.25,-740.83,Math.PI,5.48,1.17,{fg:cream});
  for(const [number,z,yaw] of [['65',-740.68,Math.PI],['86',-753.5,0]]){
    sign(number,279.54,32.15,z,yaw,.5,.32,{fg:'#fff',bg:'#25448d'});
  }
  box('plain',279.54,29,-740.3,1.04,6.38,.7,stone);
  solid(279.54,-740.3,1.04,.7);
  box('plain',279.53,29,-753.7,1.52,6.38,.32,ink);
  // Paired pendant globes hang beyond the dark jamb at 86.
  for(const x of [280.28,281.61]){
    const z=-753.14;
    cyl('metal',x,32.88,z,.023,2.5,'#886d51',5);
    cyl('metal',x,32.77,z,.057,.14,ink,6);
    cyl('plain',x,32.37,z,.076,.2,'#a8b7bf',8,.221);
    cyl('plain',x,32.57,z,.221,.2,'#d4dee1',8,.076);
  }
  sign('名家五街',279.54,34.53,-753.5,0,1.34,.37,{bg:'#983226',fg:cream});
  // Short open bridge, with scarlet rectangular hoops on the north walk.
  box('plain',276,35.54,-747,6.1,.64,14.2,stone);
  for(const x of [273.16,278.84]){
    box('metal',x,36.18,-747,.095,.085,14,ink);
    box('metal',x,37.22,-747,.095,.095,14,ink);
    for(let j=-13;j<=13;j++)box('metal',x,36.18,-747+j*.51,.04,1.04,.04,ink);
  }
  for(let i=0;i<5;i++){
    const z=-753.44+i*.83;
    for(const x of [273.36,278.64])box('metal',x,36.18,z,.16,2.98,.16,red);
    box('metal',276,39.16,z,5.44,.16,.16,red);
  }
  for(const z of [-752.52,-747,-741.48]){
    box('metal',276,35.49,z,6.1,.06,.32,'#92745d');
    box('goldScreen',276,35.45,z,4.8,.045,.14,'#fff1ce');
  }
  sign('',272.83,38.39,-747,-Math.PI/2,8.1,6.4,{draw:foodSign,glow:.94,pixelsPerMetre:76});

  // South turn. The photo shows the clearance bar and divider up to the
  // dark ramp. Stop at the back of that recess.
  box('plain',286,33.22,-740.12,10.11,2.28,.48,'#793727');
  sign('Ⓟ  学院路',286,34.75,-740.39,Math.PI,8.96,1.13,{bg:'#282534',fg:cream,glow:1.07});
  sign('',286,33.64,-740.4,Math.PI,9.85,.81,{bg:'#282931',draw(g,w,h){
    g.scale(w/990,h/82);
    const text=(t,x,y,s,col)=>{g.fillStyle=col;g.font='bold '+s+'px sans-serif';g.fillText(t,x,y)};
    g.fillStyle='#ffd638';g.fillRect(0,0,396,82);
    g.fillStyle='#307fa9';g.fillRect(396,0,88,82);
    text('P',440,42,67,'white');
    text('不准驶入',211,27,33,ink);text('NO ENTRY',211,61,21,ink);
    text('↑',556,40,59,cream);text('入口',635,27,31,cream);text('ENTRY',635,61,20,cream);
    for(const [x,t] of [[101,'−'],[768,'5'],[914,'2.2m']]){
      g.beginPath();g.arc(x,41,32,0,Math.PI*2);
      g.strokeStyle='#c41c23';g.lineWidth=6;g.fillStyle=x===101?'#c41c23':'#fff';
      g.fill();g.stroke();text(t,x,42,x===914?23:42,x===101?'white':ink);
    }
  }});
  // Daylight between bridge 3 and the two high fans over the turning lane.
  box('plain',286,40.14,-741.85,11,.29,3.94,'#dfded4');
  for(const x of [283.3,288.7]){
    box('metal',x,38.21,-742,.055,1.93,.055,ink);
    cyl('metal',x,38.1,-742,.21,.23,'#aaa79c',8);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      const tip=(r,d)=>[x+r*Math.cos(a)-d*Math.sin(a),38.2,-742+r*Math.sin(a)+d*Math.cos(a)];
      buf('plain',x,-742).quad(tip(.15,-.04),tip(1.58,-.1),tip(1.58,.1),tip(.15,.04),[0,-1,0],
        uv,lin([cream,'#ca5043','#ccab48','#83a093'][j%4]));
    }
    for(let j=0;j<3;j++)box('goldScreen',x,33.27,-739.3+j,1.62,.07,.18,'#fff6dc');
  }
  box('metal',286,32.81,-739.84,9.22,.16,.14,ink);
  for(const x of [283,289])box('metal',x,32.97,-739.84,.04,.37,.04,ink);
  for(let x=281.64;x<290.5;x+=.5)
    wall([x+.25,-739.918],[x,-739.918],32.81,32.97,'#efc13b','white');
  for(let i=0;i<4;i++)box('plain',286,30.34,-736.48-i*.89,.28,.63,.85,'#eeb731');
  solid(286,-737.85,.28,3.54);
  for(const x of [281,291])pier(x,-740,.84,.91,stone);
  // Deep frame around the opening beside the two coloured awnings.
  for(const z of [-747,-742.5]){
    box('metal',299.57,30,z,.71,10.41,.28,ink);
    solid(299.57,z,.71,.28);
  }
  box('metal',299.35,35.07,-744.75,1.14,5.36,4.62,'#434044');
  for(let j=0;j<3;j++)box('metal',298.74,36.44+j*1.49,-744.75,.18,.12,4.68,'#2f2c31');
  for(let j=0;j<3;j++){
    const z=-751.5+j*4.5;
    wall([299.88,z-2.19],[299.88,z+2.19],29.87,33.75,cream,'streetWindow',j);
    wall([299.89,z-2.19],[299.89,z+2.19],36,39.92,'#446367','stationGlass');
    box('plain',299.78,33.75,z,.48,1.49,4.52,j===0?'#324f4b':ink);
    box('metal',299.31,35.24,z,1.54,.16,4.55,j===0?'#437768':'#685142');
    // Continuous canvas with a short front valance. The underside is
    // visible to a walker looking up and the top to the orbit camera.
    if(j!==2)for(let k=0;k<15;k++){
      const b=buf('metal',299,z),c=lin(k%2?'#e3d4ad':'#447c77');
      const l=z+(k-7.5)*.3,r=l+.3;
      const a=[298.18,34.93,l],d=[298.18,34.93,r],e=[299.58,35.39,r],f=[299.58,35.39,l];
      b.quad(a,d,e,f,[-.312,.95,0],uv,c);
      b.quad(f,e,d,a,[.312,-.95,0],uv,c);
      b.quad(d,a,[a[0],34.81,l],[d[0],34.81,r],[-1,0,0],uv,c);
    }
    for(let i=0;i<3;i++)box('metal',299.78,30,z-2.18+1.47*i,.19,3.76,.09,ink);
  }
  // Raised planters sit off the outer pavements and the ball line.
  const trees=[];
  for(const [x,z,scale] of [[261.9,-742.97,.71],[269.6,-742.97,.64],[281.6,-751.13,.79],
    [294.8,-752.3,.62],[295.9,-742.5,.56]]){
    const y=level(x,z)+northKerb(x);
    if(x===281.6){
      // The tree by the address plate grows out of a ribbed dark trough.
      box('metal',x,y-.05,z,1.38,.55,.98,'#242429');
      box('plain',x,y+.49,z,1.33,.135,.93,'#41632f');
      for(let j=0;j<8;j++){
        const a=x-.625+j*.17;
        wall([a,z+.492],[a+.057,z+.492],y,y+.49,'#494347','metal');
      }
    }else{
      cyl('plain',x,y-.1,z,.72,.48,'#433934',10,.77);
      cyl('plain',x,y+.38,z,.79,.08,'#a49b83',10);
      cyl('plain',x,y+.46,z,.7,.13,'#41632f',10,.57);
    }
    solid(x,z,1.38,x===281.6?.98:1.38);
    trees.push({x,z,s:scale,k:0,crown:1,azimuth:x*.37,c:[.9,1.06,.84]});
  }
  const yellow=lin('#f5bd35'),black=lin(ink);
  const normals=[[-.991,.132,0],[0,.102,.995],[.991,.132,0],[0,.102,-.995]];
  for(let i=0;i<19;i++){
    const x=i<16?246+i*2.46:285+(i-16)*.5,z=i<16?-747:-746+(i-16)*2.27,y=level(x,z);
    // A single tapered divider, with no hidden faces between its bands.
    const b=env.details?.batch('plain',x,z,env.Buf)??buf('plain',x,z);
    const ring=j=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>
      [x+u*(.2-j*.0165),y-.022+j*.124,z+v*(.18-j*.01275)]);
    let a=ring(0);
    for(let j=1;j<=4;j++){
      const c=ring(j);
      for(let k=0;k<4;k++){
        const t=(k+1)%4;
        b.quad(a[k],a[t],c[t],c[k],normals[k],uv,j%2?black:yellow);
      }
      a=c;
    }
    b.quad(...a,[0,1,0],uv,yellow);
    solid(x,z,.34,.32);
  }
  for(const z of [-752.6,-749.9,-747.2,-744.5,-741.8])bollard(env,292,z);
  return trees;
}
