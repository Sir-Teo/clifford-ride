// Exterior study: https://ctwiki.top/index.php?title=祈福新邨总站
// and GZ6102B2EV on the same site. The triple lamps, silver access rails,
// split mirrors and wheel recesses are representative. No photo textures,
// new route claims or operator markings. All dimensions below are atlas
// pixels unless noted. Each model still uses one paint and one trim batch.
import * as T from './lib/three.module.min.js';

function brushes(g){
  const fill=(col,x,y,w,h,r=0)=>{
    g.fillStyle=col;
    if(!r)return g.fillRect(x,y,w,h);
    g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  };
  const stroke=(col,w,...p)=>{
    g.strokeStyle=col;g.lineWidth=w;g.beginPath();
    p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  };
  const grad=(y,h,...cols)=>{
    const v=g.createLinearGradient(0,y,0,y+h);
    cols.forEach((c,i)=>v.addColorStop(i/(cols.length-1),c));
    return v;
  };
  return {fill,stroke,grad};
}

// Red coach photographed on the 312 and at the west boarding bays.
// Draw both panels rear to front so the baggage-door seams and diagonal
// meet at the same physical station on the two differently scaled UVs.
function coachPaint(g,kerb,{fill,stroke,grad}){
  g.save();
  if(!kerb){g.translate(2048,0);g.scale(-1,1)}
  const gold='#ffad13',white='#edf1ed',blue='#144896',rubber='#202833';
  fill(grad(302,210,'#a31226','#d52031','#b51429','#881128'),0,302,2048,210);
  fill(gold,0,36,44,476);
  fill(rubber,44,36,13,476);
  for(const [x,w,c] of [[57,270,white],[327,300,gold],[627,335,white],[962,301,blue],[1263,291,white],[1554,290,gold]]){
    fill(c,x,38,w-11,55);
    fill(rubber,x+w-11,38,11,55);
  }
  fill(white,300,309,1000,203);
  fill(blue,618,309,412,203);
  g.fillStyle=gold;g.beginPath();g.moveTo(618,512);g.lineTo(1030,309);
  g.lineTo(1030,512);g.fill();
  for(const x of [300,618,1030,1300])fill(rubber,x-6,309,12,203);
  fill(grad(310,202,'#10213240','#ffffff0a','#17223500','#10213244'),300,310,1000,202);
  for(const [a,b] of [[54,311],[537,1478]]){
    stroke('#1a28355e',3,[a,391],[b,391]);
    stroke('#ffffff66',2,[a,394],[b,394]);
  }
  for(const x of [573,676,1080,1253,1363]){
    fill('#17222c',x-12,445,24,17,5);
    fill('#778187',x-8,448,16,4,2);
  }
  g.restore();
}

// A few silhouettes behind the tinted panes break up the repeated seats.
// Their position and the occupancy are illustrative, fixed in the atlas.
function passenger(fill,x,y,coat){
  fill(coat,x-44,y+23,88,305-y-23,[23,23,0,0]);
  fill('#473e39',x-9,y+12,19,16,6);
  fill('#594d42',x-17,y-14,35,39,15);
  fill('#142129',x-20,y-21,39,33,[17,17,10,12]);
}

export function busSide(g,kerb,city){
  const {fill,stroke,grad}=brushes(g);
  if(city)coachPaint(g,kerb,{fill,stroke,grad});
  // The mirrored UVs place the nose on the left in the offside panel.
  const edges=kerb?[30,262,500,736,956,1200,1460,1736,1956,2010]:
    [30,310,550,800,1040,1280,1520,1760,2010];
  fill('#151b1d',26,88,1998,224,8);
  for(let i=0;i<edges.length-1;i++){
    const x=edges[i]+6,w=edges[i+1]-x-5;
    if(kerb&&(i===3||i===7)){
      fill('#10181b',x-6,86,w+11,415,6);
      for(const a of [x+2,x+109]){
        fill('#43494a',a-3,104,103,371,6);
        fill('#0a1012',a-1,107,99,365,6);
        fill(grad(110,355,'#213337','#455954','#1c3235','#10181b'),a,110,97,357,4);
        const sign=a===x+2?1:-1,b=a+(sign===1?10:87);
        stroke('#152122',9,[b,245],[b+74*sign,335]);
        stroke('#c0c3ac',4,[b,243],[b+74*sign,333]);
        fill('#697875',a+3,381,91,4);fill('#556264',a+3,409,91,6);
        fill('#0c1416',a,435,97,32);
        fill('#8a9998',a+6,120,2,300);
        fill('#111617',a+32,450,32,9,3);
      }
      fill('#d9d6bc',x,481,206,8);fill('#997e46',x,489,206,4);
      fill('#b3b8ae',x+77,94,50,4,2);
      continue;
    }
    fill(grad(94,212,'#162429','#4c636b','#293b3b','#18262a'),x,94,w,211,4);
    // Opposite window frames, high vents, yellow rails and staggered seat backs.
    fill('#172629',x+w*.56,132,9,172);
    fill('#67837f',x+6,135,w*.48,97,3);
    fill('#233938',x+8,145,w*.48-4,87,2);
    if(city&&w>150){
      // A seated highway coach, with deeper headrests and no strap rail.
      fill('#233536',x+4,124,w-8,13);
      fill('#87a6a5',x+5,135,w-10,3);
      for(let j=0;j<2;j++){
        const a=x+w*(.25+.5*j),y=216+((i+j)%3)*6;
        if((i+2*j)%4===1)passenger(fill,a,179+j*3,j?'#232d3e':'#1c3335');
        fill('#142029',a-36,y,72,303-y,[17,17,0,0]);
        fill('#334b54',a-29,y+6,58,296-y,[11,11,0,0]);
        fill('#778e8d',a-26,y+5,52,20,[10,10,3,3]);
        fill('#4b6065',a-20,y+27,40,4,2);
      }
      fill('#0c7064',x+w*.5-14,159,28,17,2);
      fill('#a8c8bf',x+w*.5-6,162,7,11);
      fill('#a8c8bf',x+w*.5+3,166,7,3);
    }else if(w>150){
      fill('#192c2c',x,166,w,7);
      fill('#987e4e',x+5,139,w-10,4);
      fill('#a28f5c',x+31,142,5,154);
      for(const a of [69,106]){
        fill('#202c2f',x+a,141,4,14);
        stroke('#b3a277',3,[x+a+2,155],[x+a-6,169],[x+a+10,169],[x+a+2,155]);
      }
      if(i%3===2)passenger(fill,x+w*.68,207,'#3c4853');
      for(let j=0;j<2;j++){
        const a=x+w*(.15+.39*j),y=238+((i+j)%3)*8;
        fill('#152127',a,y,54,302-y,[10,10,0,0]);
        fill('#996e3d',a+6,y+4,42,7,4);
        fill('#2a3f43',a+5,y+13,41,300-y-13,4);
      }
      if(i%3===1)fill('#88a9a6',x+w-31,183,19,25,1);
    }
    fill('#b5d6d440',x,96,w,6);
    fill('#142328',x,118,w,7);
    fill('#94b3b565',x,117,w,2);
    fill('#7b9ea875',x+1,100,2,198);
    // Long faint highlight on the laminated panes.
    g.fillStyle='#b9dee919';g.beginPath();g.moveTo(x+w*.61,102);
    g.lineTo(x+w*.95,102);g.lineTo(x+w*.48,301);g.lineTo(x+w*.18,301);g.fill();
  }
  // Side inspection panels, wheel arch piping and rear vents.
  g.save();
  if(!kerb){g.translate(2048,0);g.scale(-1,1)}
  fill('#414344',69,351,210,107,4);
  for(let k=0;k<9;k++){
    fill('#151f21',74,356+k*11,200,9);
    fill('#758282',74,356+k*11,200,2);
  }
  for(const a of city?[1478,1716]:[310,570,725,kerb?965:868,1478,1716]){
    const y=a===1478?365:317;
    fill('#18262a90',a,y,3,497-y);fill('#f7ffff64',a+3,y,2,497-y);
    fill('#303738',a+8,471,10,6,2);
  }
  for(const a of [424,1600]){
    for(const [r,c] of [[118,'#172029'],[121,'#ffffff79']]){
      g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.arc(a,500,r,Math.PI,2*Math.PI);g.stroke();
    }
  }
  fill('#14202955',0,501,2048,6);
  g.restore();
  fill('#354049',0,30,2048,5);
  fill('#ffffff8a',0,35,2048,3);
  for(const px of [142,638,1362,1992]){
    const x=kerb?px:2048-px;
    fill('#433e33',x-13,461,26,15,3);fill('#ffa332',x-10,464,20,9,2);
  }
}

export function busEnds(g,city){
  const {fill,stroke,grad}=brushes(g);
  if(city){
    for(const x of [512,977])fill('#ffad13',x,530,47,462);
  }
  // Windshield, dashboard, driver compartment and wipers. Keep LED text.
  fill(grad(598,220,'#1b292f','#586f78','#30464c','#101c20'),34,598,444,222,10);
  fill('#26393b',50,652,119,135,6);
  fill('#55716d',73,659,70,126,4);
  fill('#263134',177,642,151,161,9);
  fill('#263836',347,648,112,133,5);
  fill('#997e52',119,642,7,148);fill('#b5a467',352,648,7,149);
  fill('#637b7b',41,616,426,8);
  // Overhead rail, stepwell handrails, and dark inset behind the dash.
  fill('#172a30',215,624,97,21,3);
  stroke('#a4b2ac',6,[47,784],[47,746],[105,746],[105,788]);
  stroke('#6f827b',4,[57,766],[104,766]);
  fill('#16262c',62,629,26,70,7);
  fill('#7e949b',66,633,19,56,5);
  fill('#142629',192,637,6,145);
  fill('#778479',197,637,3,145);
  // Left-hand drive, seen head-on. The wheel and dash overlap the driver.
  fill('#172930',320,678,94,121,24);
  fill('#506470',311,721,108,73,[29,29,0,0]);
  fill('#303d48',360,728,9,53,3);
  fill('#76645a',352,699,26,32,9);
  fill('#887263',343,663,43,52,20);
  fill('#182429',341,656,47,26,[18,18,6,5]);
  fill('#4c4845',348,687,32,4,2);
  stroke('#1e3038',9,[411,718],[353,782]);
  fill('#141b1d',291,753,47,33,5);
  fill('#607575',296,759,38,15,3);
  fill('#10191d',35,788,441,29,7);
  fill('#394647',61,784,379,12,4);
  stroke('#152122',11,[317,783],[340,765],[396,765],[417,783]);
  for(const a of [60,261]){
    stroke('#080f10',8,[a,833],[a+74,780],[a+117,766]);
    stroke('#0f171a',7,[a+9,757],[a+181,761]);
    stroke('#627374',2,[a+9,754],[a+181,758]);
  }
  // A black lamp mask spans the nose. Three small projector rings per side.
  fill('#12181d',18,865,476,56,7);
  fill(grad(883,13,'#8a9699','#f3fcf9','#8b9291'),136,883,240,13,5);
  for(const x of [46,78,110,402,434,466]){
    fill('#5a696f',x-15,877,30,30,15);
    fill('#e6f5fc',x-13,879,26,26,13);
    fill(grad(883,18,'#26353a','#758b97','#e2ecf2'),x-9,883,18,18,9);
    fill('#ffffff',x-5,884,10,6,3);
  }
  for(const sign of [-1,1]){
    const x=256+sign*120;
    stroke('#1b282b85',3,[x+sign*21,846],[x,865],[x,923],[x+sign*15,991]);
    for(const a of [84,149])fill('#1a2427',256+sign*a,963,7,8,4);
    const u=768+sign*178;
    for(const a of [-22,22]){
      fill('#91262a',u+a-17,883,34,34,14);
      fill('#fc3d31',u+a-13,887,26,26,12);
      fill('#ff8573',u+a-9,890,18,6,3);
    }
  }
  for(const X of [0,512]){
    for(const a of [49,320])fill('#1b272961',X+a,960,143,3);
    fill('#131c20',X+199,974,114,6,2);
    fill('#bfced180',X+35,986,442,4);
  }
  fill(grad(596,108,'#384d55','#4c6068','#16262a'),548,596,440,115,4);
  for(let j=0;j<7;j++)fill('#8091918c',564,607+j*15,406,2);
  fill('#7e1c15',720,602,96,11,4);
  stroke('#28333380',3,[635,779],[635,912],[901,912],[901,779],[635,779]);
  // Recessed engine hatch with a deep shadow behind each metal louvre.
  fill('#151f23',639,785,258,107,4);
  for(let j=0;j<7;j++){
    fill(grad(787+j*15,8,'#9eaba8','#52605f','#333b3b'),641,787+j*15,254,8,2);
    for(const x of [691,768,845])fill('#1b2224',x,789+j*15,4,12);
  }
  fill('#20282b',745,898,46,10,4);
  fill('#a0a29d',749,899,38,3);
  for(const x of [646,864]){
    fill('#1a2024',x,769,26,11,3);
    fill('#8b9695',x+2,771,22,3);
  }
  // Rubber trim, marker reflectors and bumper sensors.
  fill('#10171aa6',513,927,510,3);
  for(const x of [537,929]){
    fill('#601310',x,964,70,14,4);
    fill('#ea4231',x+2,965,66,5,2);
  }
  for(const x of [566,681,855,970]){
    fill('#1d2121',x-5,942,10,10,5);
    fill('#606762',x-3,943,6,5,3);
  }
}

// A steel dish is especially visible on a bus seen at a shallow angle.
// Only the outward faces of the recesses and vents are needed. Sign s
// points out along the axle, z points forward. All lengths here in metres.
export function busWheel(parts,M,s,z,r){
  const y=r;
  const rim=(a,b,R,q,c)=>parts.push([new T.CylinderGeometry(q,R,b-a,20,1,true),
    M(s*(a+b)/2,y,z,0,0,-s*Math.PI/2),c]);
  const face=(x,h,v,r,c,n=16)=>parts.push([new T.CircleGeometry(r,n),
    M(s*x,y+h,z+v,0,s*Math.PI/2),c]);
  parts.push([new T.CylinderGeometry(r,r,.32,24),M(s*1.06,y,z,0,0,Math.PI/2),'#202224']);
  rim(1.22,1.241,.357,.324,'#333539');
  rim(1.241,1.251,.324,.295,'#cbd0ce');
  rim(1.225,1.251,.236,.295,'#8b9697');
  face(1.226,0,0,.237,'#9ea9aa',20);
  rim(1.226,1.254,.139,.111,'#5a6160');
  face(1.254,0,0,.111,'#c0c8c6');
  for(let k=0;k<8;k++){
    const a=k*Math.PI/4;
    face(1.228,.193*Math.cos(a),.193*Math.sin(a),.034,'#182226',7);
    face(1.256,.084*Math.cos(a+.39),.084*Math.sin(a+.39),.014,'#414748',6);
  }
}

export function busTrim(K,M,axles,radius,arch,angle){
  // Bridge the gap between the fender edge and the black inner panel.
  // Match the 14 sill segments exactly so oblique views through the
  // wheel wells never reveal the paint on the opposite side of the bus.
  for(const s of [-1,1])for(const z of axles){
    const liner=new T.CylinderGeometry(arch,arch,.4,14,1,true,Math.PI+angle,-Math.PI-2*angle);
    const norms=liner.attributes.normal;
    for(let i=0;i<norms.array.length;i++)norms.array[i]*=-1;
    K.push([liner,M(1.05*s,radius,z,0,0,Math.PI/2),'#151719']);
  }

  function block(w,h,d,x,y,z,c,yaw=0,roll=0){
    K.push([new T.BoxGeometry(w,h,d),M(x,y,z,0,yaw,roll),c]);
  }
  for(const s of [-1,1]){
    // Cranked arms from the corner posts. The two glass sections face aft.
    const yaw=.24*s;
    block(.44,.061,.065,s*1.337,2.645,5.218,'#22282a',-.19*s);
    block(.059,.21,.065,s*1.511,2.557,5.25,'#252b2b');
    block(.187,.495,.138,s*1.51,2.245,5.25,'#161e22',yaw);
    block(.154,.283,.016,s*1.49,2.319,5.178,'#819fa8',yaw);
    block(.154,.135,.016,s*1.49,2.09,5.178,'#60808c',yaw);
    block(.153,.019,.01,s*1.53,2.435,5.322,'#617177',yaw);
    const spans=s<0?[[-4.92,-1.5],[-.34,3.67]]:[[-4.92,4.74]];
    for(const [a,b] of spans){
      block(.028,.038,b-a,s*1.251,1.442,(a+b)/2,'#222d31');
      block(.02,.018,b-a,s*1.253,1.42,(a+b)/2,'#c5ceca');
    }
    block(.02,.095,2.76,s*.95,3.156,-1,'#465359');
    for(let i=0;i<6;i++)block(.023,.095,.045,s*.96,3.156,-2.2+i*.475,'#a9b2b1');
  }
}

// A soft cool sky band over the interior stays legible beneath street
// trees. Its height and intensity respond to the view and panel normal.
// The game environment still contributes the clearcoat specular highlight.
// No extra texture, transparent pass, lighting or per-instance attributes.
export function busGlass(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    bool windowPane=flank?(panel.y>94.&&panel.y<304.&&abs(panel.x-1024.)<988.):
      (abs(mod(atlas.x,512.)-256.)<221.&&atlas.y<426.&&atlas.y>(atlas.x<512.?206.:314.));
    if(windowPane){
      vec3 ray=normalize(vViewPosition);
      vec3 skyRay=reflect(-ray,normal)*mat3(viewMatrix);
      float h=flank?(305.-panel.y)/211.:(atlas.y-206.)/220.;
      float horizon=skyRay.y+.32*(h-.44);
      float sky=smoothstep(-.024,.10,horizon+.025*sin(skyRay.x*33.+skyRay.z*13.));
      float glancing=1.-abs(dot(normal,ray));
      float pane=smoothstep(.005,.026,diffuseColor.g)*smoothstep(0.,.12,h);
      float f=(.25+.75*glancing*glancing)*(.18+.82*sky);
      totalEmissiveRadiance+=(1.-night)*vec3(.19,.32,.44)*f*pane;
      roughnessFactor=mix(roughnessFactor,.145,pane);
    }
  `);
}
