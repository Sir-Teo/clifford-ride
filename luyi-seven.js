// Seventh and Eighth share the narrow southern parking verges. The
// western block on Seventh is separated from the housing by mature trees.
import {luyiService} from './luyi-service.js';
import {carCover,courtServices} from './cuiyi-south-details.js';

const white=[.84,.846,.837],silver=[.44,.462,.493],ink=[.018,.019,.021];
const maroon=[.243,.023,.028],grey=[.124,.137,.157],blue=[.018,.046,.135];
const cars7=[
  [-110.8,0,grey],[-105.04,0,ink],[-99.28,2,white],[-93.52,1,ink],[-87.76,0,grey],[-82,2,white],
  [-69.25,0,blue],[-52.15,0,silver],[-41.13,0,maroon],[-17.06,1,ink],
  [-5.64,0,white],[5.74,2,silver],[16.83,0,grey],[26.43,1,white],
  [34.77,0,ink],[41.05,0,silver],[47.33,2,white],[53.61,0,grey],[59.89,0,ink],
  [65.93,0,ink],[77.46,2,blue],[83.56,2,grey]
];
const cars8=[
  [-109.91,0,grey],[-99.31,0,silver],[-88.24,1,white],[-77.29,2,ink],[-66.1,0,silver],
  [-54.91,0,ink],[-45.41,0,grey],[-39.32,1,ink],[-30.6,0,white,1],[-23.4,0,blue,1],
  [-16.2,0,grey,1],[-9,0,white,1],[-1.8,0,ink,1],[5.46,0,silver,1],[12.65,0,maroon,1],
  [23.46,0,white,1],[31.9,2,grey],[37.92,0,white],[47.5,1,silver],[53.62,2,grey],[65.36,0,ink],
  [76.24,0,ink]
];
function parking(s){
  const seven=s.i===589;
  return (seven?cars7:cars8).map(([x,parkModel,c,narrow],i)=>{
    const yaw=(narrow?.613:1.127)+.014*(i%3-1);
    const offset=x< -109?3.912:narrow?3.8:seven&&x< -12?3.647:3.466;
    return {x,z:s.axis(x)+offset,s:seven?yaw:-yaw,k:4,parkModel,c};
  });
}

export function sevenDetails(W,s,arches){
  const seven=s.i===589,cars=parking(s);
  if(seven){
    luyiService(W);
    carCover(W,cars.at(-1));
  }
  for(const g of arches){
    if(g.right<93)continue;
    const wall=seven?(g.north?-123.9:-109.8):g.north?-156.94:-142.2;
    endGarden(W,g,wall,!seven);
    if(!g.north)southWing(W,g,wall);
  }
  const covers=seven?[[91.28,-.364],[-120.37,.139]]:[[91.21,-1.37],[90.85,.84],[-120.42,.95]];
  courtServices(W,s,covers,seven?[-118.7,-118.01,-72.7]:[-118.7,-118.01]);
  return seven?cars.concat(grove(W)):cars;
}
// White terminal piers and low hedges turn through the side gardens
// at 绿怡东路. Set each return against its own stepped wall.
export function endGarden({ground,box,cyl,solid},g,wallZ,pots,returnLength){
  const side=g.north?1:-1,right=g.right,f=g.z+side*.064;
  const d=Math.abs(wallZ-f),mid=right-1.272,y=ground(mid,f);
  box('plain',mid,y-.186,f,2.51,1.787,.304,'#eeeade');
  const length=returnLength??d;
  box('plain',right-.174,y-.19,f-side*length*.5,.313,1.787,length,'#e8e6dc');
  solid(right-.174,f-side*d*.5,.313,d);
  for(const [a,h,w,c] of [[1.587,.074,.349,'#b9b6a7'],[1.661,.08,.43,'#f5f3e7']]){
    box('plain',mid,y+a,f,2.605,h,w,c);
    box('plain',right-.174,y+a,f-side*(length+.143)*.5,w,h,length-.143,c);
  }
  for(let j=0;j<8;j++){
    const a=Math.min(1,j/3)*Math.PI*.5,x=right-.398+.674*Math.sin(a)-Math.max(0,j-3)*.508;
    const z=f+side*(.532-.744*Math.cos(a));
    box('hedge',x,ground(x,z)-.061,z,.56,.681,.501,[.43,.594,.296],a);
  }
  box('hedge',right+.252,y-.112,f-side*d*.5,.433,.652,d,[.39,.57,.25]);
  if(!pots)return {x:right-.174,y:y+1.741,z:f,side,length,d};
  for(let j=0;j<4;j++){
    const u=mid-.811+.536*j,v=f-.36*side;
    cyl('plain',u,y+1.002,v,.172,.312,'#44392a',8);
    for(let k=0;k<6;k++){
      const a=k*2.39995+j;
      box('hedge',u+.175*Math.cos(a),y+1.277+.11*k,v+.158*Math.sin(a),
        .349,.488,.238,[.33+.017*k,.52+.024*k,.26],a,.605);
    }
  }
}

export function southWing(W,g,z,paired=false){
  const {box,fits}=W,X=(g.roomEdge??g.right)-1.786;
  const post='#343a33';
  for(let i=1;i<=3;i++){
    const y=g.base+i*3.1;
    // Cream shelves under the external condensers and the dark frames
    // of the corner room remain visible around the sign from the road.
    box('plain',X,y+.174,z-.101,3.553,2.418,.268,'#eae5d4');
    box('plain',X,y+.253,z-.261,3.247,2.227,.069,'#456162');
    for(let j=0;j<11;j++){
      const x=X+.269*(j-5);
      if((j+i)%11<2)continue;
      box('white',x,y+.306,z-.345,.293,2.102,.04,j%2?'#598479':'#759c92',j%2?.179:-.179);
    }
    box('courtScreen',X,y+.274,z-.398,3.128,2.166,.026,'#5a7e79');
    for(const dx of [-1.57,-.878,.878,1.57])
      box('metal',X+dx,y+.238,z-.427,.053,2.251,.072,post);
    for(const h of [.234,2.417])box('metal',X,y+h,z-.42,3.197,.073,.073,post);
    for(const u of paired?[X-1.88,X+1.291]:[X-1.88]){
      box('plain',u,y+1.952,z-.281,.971,.133,.602,'#b7b4a8');
      fits.push([3,u,y+2.355,z-.205,Math.PI,1,1,[.804,.813,.766]]);
    }
  }
}

function grove(W){
  // The gap south of Seventh is under a broad continuous canopy in
  // both aerial releases. Keep the tree row out of the door openings.
  const stand=[[32.1,-105.06],[38.4,-105.4],[45.9,-106.18],[58.45,-105.84],
    [56.17,-98.36],[49.71,-95.13],[39.44,-94.3],[61.92,-92.83]];
  const items=stand.map(([x,z],j)=>({x,z,k:0,s:1.22+.054*(j%4),crown:0,
    stretch:1.035+.057*(j%3),growth:1.11,azimuth:2.34*j,c:[.66,.77,.549]}));
  // Short fluted roots around the two old trees facing the avenue.
  for(const z of [-105.7,-91.8]){
    const x=-120.9,y=W.ground(x,z),Q=W.buf('plain',x,z);
    const point=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
    for(let j=0;j<13;j++){
      const a=j*2*Math.PI/13,L=.756+.274*Math.sin(j*5.12);
      for(const side of [1,-1]){
        const face=[point(a+.315*side,.304,-.069),point(a+.051*side,L,-.067),
          point(a,L,.044),point(a,.237,.521+.271*Math.cos(5*a))];
        Q.quad(...(side===1?face.reverse():face),[-side*.84*Math.sin(a),.54,side*.84*Math.cos(a)],
          [[0,0],[1,0],[1,1],[0,1]],[.175,.129,.083]);
      }
    }
  }
  return items;
}
