// Work site across the access road from 名望天下. The 2025 aerial
// distinguishes two stands of trees from the scraped areas between.
// These are site tracks, deliberately absent from the cycling network.
import {shedRing,eastShed} from './east-shed.js';
import {onWorksCorner} from './east-works-corner.js';

const sum=p=>p?.reduce((h,n)=>Math.imul(h,31)+n|0,0);
export function eastWorksModel(d){
  if(!d.mingwang||!d.hongfu||d.eastWorks!==undefined||
    d.areas?.[0]?.[0]!==6||sum(d.areas[0][1])!==-897347064||
    d.areas?.[187]?.[0]!==5||sum(d.areas[187][1])!==723462800||
    ![[561,-146516950],[723,-563761450],[567,1334002912],[268,270711660]]
      .every(([i,h])=>sum(d.roads?.[i]?.[5])===h))return d;
  return {...d,eastWorks:true};
}
export const worksRing=[
  [840,-686],[860,-771],[888,-839],[916,-914],
  [950,-901],[982,-888],[995,-895],[1126,-838],[1155,-821],
  [1118,-757],[1062,-664],[1040,-627],[925,-669],[876,-679]
];
export const groves=[
  [[1009,-858],[1033,-866],[1053,-864],[1061,-836],[1084,-828],[1066,-775],
   [1050,-764],[1023,-770],[978,-773],[977,-794],[993,-810],[1016,-802],[1029,-839],[1007,-847]],
  [[940,-800],[948,-811],[969,-808],[975,-794],[957,-771],[947,-778]],
  [[845,-710],[869,-720],[886,-712],[887,-685],[871,-680],[847,-692]]
];
// Tracks follow the outside of the main grove. The 2021 parking rows
// south of the trees are no longer visible in the later image.
export const tracks=[
  [[921,-906],[977,-886],[1048,-863],[1097,-839],[1144,-825]],
  [[971,-887],[950,-849],[935,-814],[936,-788],[948,-771],[978,-751],
    [1013,-734],[1027,-727],[1038,-727]],
  [[1119,-823],[1093,-815],[1072,-772],[1035,-726],[1017,-686],
    [1002,-674],[975,-670],[936,-683]],
  [[900,-866],[914,-831],[910,-782],[945,-759],[973,-746]],
  [[864,-713],[904,-726],[950,-711],[963,-685]],
  [[1016,-669],[1064,-692],[1106,-752],[1138,-813]]
];
export function worksBlocked({x,z,k},inside){
  return k<3&&(onWorksCorner(x,z)||(x>=840&&x<=1155&&z>=-914&&z<=-627&&inside(worksRing,x,z)));
}
export function worksTrees({inside,rng,roadGap}){
  const out=[],r=rng(51182);
  for(const p of groves){
    const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);
    for(let u=Math.min(...X);u<Math.max(...X);u+=5.5)
      for(let v=Math.min(...Z);v<Math.max(...Z);v+=5.3){
        const x=u+4.4*r(),z=v+4.3*r();
        if(!inside(p,x,z)||!inside(worksRing,x,z)||roadGap(x,z)<4||
          inside(shedRing,x,z)||inside(shedRing,x+2,z-1)||inside(shedRing,x-2,z-2))continue;
        const s=.86+r()*.64,c=.76+r()*.38;
        out.push({x,z,k:0,s,c:[c*.77,c,c*.89]});
      }
  }
  return out;
}

// Work directly in the world-space diffuse map so grades, excavation
// cuts, free edges and tyres share the terrain's existing triangles.
export function worksGround(g,scale,bounds,rng){
  const rand=rng(10877);
  g.save();
  g.scale(scale,scale);g.translate(-bounds[0],-bounds[2]);
  function ring(p,color){
    g.beginPath();
    for(const [j,q] of p.entries())g[j?'lineTo':'moveTo'](...q);
    g.closePath();g.fillStyle=color;g.fill();
  }
  ring(worksRing,'#b69976');g.clip();
  const chip=(x,z,r,d,col)=>{
    g.fillStyle=col;g.beginPath();g.ellipse(x,z,r,d,.371+rand()*.072,0,Math.PI*2);g.fill();
  };
  // Green-grey protection fabric and darker patches of exposed soil.
  for(const [x,z,r,d] of [[969,-855,25,28],[942,-788,22,23],[1005,-756,30,17],
    [1052,-710,14,30],[1068,-702,16,13],[1099,-749,11,15],[1005,-658,47,8]]){
    for(let j=0;j<18;j++)
      chip(x+(rand()-.5)*r,z+(rand()-.5)*d,r*(.25+.53*rand()),d*(.25+.58*rand()),
        rand()<.5?'#6b8b828a':'#91977d65');
  }
  for(const p of groves)ring(p,'#555634');
  for(let j=0;j<2300;j++){
    const k=rand();
    chip(840+rand()*316,-914+rand()*290,k*7+.4,k*4+.2,rand()<.5?'#7140232b':'#feddb83d');
  }
  // Graded tracks with two uneven tyre paths on the bends.
  g.lineCap='round';g.lineJoin='round';
  for(const [i,p] of tracks.entries()){
    const w=i<3?8.6:5.3;
    for(const [width,col] of [[w+2,'#76553842'],[w,'#cfb390'],[3.2,'#bda68a'],[2.15,'#d1b69a']]){
      g.lineWidth=width;g.strokeStyle=col;g.beginPath();g.moveTo(...p[0]);
      for(let j=1;j<p.length-1;j++){
        const [x,z]=p[j],[u,v]=p[j+1];
        g.quadraticCurveTo(x,z,(x+u)/2,(z+v)/2);
      }
      g.lineTo(...p.at(-1));g.stroke();
    }
  }
  for(let j=0;j<9500;j++)chip(840+316*rand(),-914+290*rand(),1.45*rand(),.73*rand(),
    rand()<.48?'#64472932':'#eeddba3f');
  g.restore();
}

export function makeEastWorks(W){
  eastShed(W);
  // Low stacks and shored pads near the fork. Break the long runs
  // across the hillside into short sections that meet grade.
  const c=Math.cos(.38),s=Math.sin(.38);
  function pad(x,z,w,d){
    const n=Math.ceil(w/2.5),m=Math.ceil(d/2.5);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      if(i&&j&&i<n-1&&j<m-1)continue;
      const u=w*((i+.5)/n-.5),v=d*((j+.5)/m-.5);
      const X=x+u*c-v*s,Z=z+u*s+v*c,h=W.ground(X,Z);
      W.box('plain',X,h-.65,Z,w/n,1.08,d/m,'#9b8a76',-.38);
      W.box('plain',X,h+.43,Z,w/n,.14,d/m,'#c8baa5',-.38);
    }
  }
  pad(985,-724,36,13);
  pad(973,-704,12,24);
  pad(936,-706,17,14);
  pad(961,-826,23,10);
  for(const [x,z]of [[978,-688],[987,-685],[995,-687],[1052,-672]]){
    const h=W.ground(x,z);
    W.box('plain',x,h-1.21,z,7.72,2.94,5.85,'#a39c90',-.38);
    for(let j=0;j<6;j++){
      const u=(j-2.5)*1.35;
      W.box('metal',x+u*c,h+1.71,z+u*s,1.325,.217,6.2,'#827e8b',-.38);
      W.box('metal',x+u*c,h+1.92,z+u*s,.055,.056,6.2,'#b1afae',-.38);
    }
    W.solid(x,z,7.72,5.85,-.38);
  }
}
