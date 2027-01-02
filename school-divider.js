// The centre of 学院路 beside Clifford School, 3 May 2017. Measurements
// below use distances south from 鸿福路. See docs/xueyuan-road.md.
import {xueyuanSlabs} from './xueyuan-slabs.js';
import {streetCastings} from './street-castings.js';
import {roadSample} from './road-brush.js';
import {reflector} from './road-wear.js';
import {at} from './road-surface.js';
import {schoolStreet} from './college-road.js';

// C denotes a red striped pyramid, B its black end marker, P a striped
// post and W the plain white post beside the zebra. Leave both drop-off
// turns and the pedestrian crossing open. The table on either side of
// the crossing has a pair of posts just beyond the yellow triangles.
const rows=[
  [347.18,'BPPPPPPPPPPPPPPPPPC',411.2],
  [418.9,'CPPCCCP',432.1],
  [435.3,'PPCPPPCC',456.5],
  [471.56,'WPP',479.77],
  [483.32,'PPPPPPPB',505.91]
];
const posts=rows.map(([start,types,end])=>Array.from(types,(type,i)=>
  [start+(end-start)*i/(types.length-1),type]));
posts.push([[61.81,'B']],[[463.3,'C']]);

// Map starts near a divider should land in the correct lane. The camera
// heading is retained. The drive centre lines and zebra stay selectable.
export function dividerLaneX(x,z,h){
  const d=z+590.3;
  if(d<346||d>507)return x;
  const axis=z<=-175.3?239.5-(z+175.3)*.3/130.2:z<=-130.7?
    239.4-(z+130.7)*.1/44.6:239.4-(z+130.7)*.5/219.8;
  if(Math.abs(x-axis)>.93||!posts.some(row=>d>row[0][0]-1.09&&d<row.at(-1)[0]+1.09))return x;
  return axis+(Math.cos(h)<0?-2.2:2.2);
}

// The southern side streets have staggered pairs of cast covers
// between the centre joint and the west kerb. Offsets are estimates.
export const collegeLids=[
  [35.46,-1.98],[86.11,4.63],[182.86,3.72],
  // The paired discs below the two scooters in the recreation strip.
  [242.6,-4.82],[242.95,-2.65],[251.86,4.57],[294.58,4.67],
  [373.84,4.75],[406.54,-4.73],
  // From the blue bicycle towards the next tree bed, stepping into the lane.
  [487.54,-4.44],[489.9,-3.04],[494.52,4.66],
  [501.45,4.55],[580.68,4.66],[674.94,-3.42],[681.56,2.03],
  [705.37,1.03],[707.42,3.66],[747.21,1.21],[745.29,3.53],
  [789.73,1.43],[787.96,3.58],[829.77,1.14],[827.92,3.3],
  [844.13,4.37],[849.04,1.28],[851.26,3.64],[891.11,1.32],[892.92,3.59],
  [911.69,4.81],[943.12,1.41],[947.32,-3.73],[953.46,3.3],[955.5,1.32]
];

export function schoolDivider({buf,lin,walls,mats},r,surface,compact){
  if(!schoolStreet(r))return;
  const red=lin('#b5302d'),white=lin('#e8e6d9'),black=lin('#262934'),foot=lin('#444341');
  const point=roadSample(surface);
  streetCastings(r,surface,buf,[],collegeLids);
  xueyuanSlabs({buf},r,surface,posts);
  for(const [k,row] of posts.entries()){
    let prev;
    for(const [j,[d,type]] of row.entries()){
      const [x,y,z]=point(d,0,0),Q=buf('kerb',x,z);
      const cone=type==='B'||type==='C',n=cone?4:compact?5:8;
      const tone=type==='B'?black:type==='W'?white:red;
      // Two rings form the entire shaft. The same diagonal coordinate
      // drives all three tape turns on both the full and compact meshes.
      const ring=(h,radius,c,cap=false,tape=false)=>{
        const a=Q.nv;
        for(let i=0;i<n;i++){
          const u=(i+.5)*2*Math.PI/n,X=Math.cos(u),Z=Math.sin(u);
          const phase=cone?(h-.195+(i%2?.037:-.037))/.149:(h-.268)/.203;
          const j=Q.v(x+radius*X,y+h,z+radius*Z,cap?0:X,cap?1:cone?.21:0,cap?0:Z,phase,h,...c);
          if(tape)Q.C[j*4+3]=reflector;
        }
        return a;
      };
      function band(a,b){
        for(let i=0;i<n;i++){
          const l=(i+1)%n;
          Q.tri(a+i,b+i,b+l,a+i,b+l,a+l);
        }
      }
      function close(w,c,h){
        const t=ring(h,w,c,true);
        for(let i=2;i<n;i++)Q.tri(t,t+i,t+i-1);
      }
      const w=cone?.238:.09,g=cone?.061:.024,h=cone?.616:.774;
      band(ring(-.024,w,black),ring(g,w,foot));
      close(w,black,g);
      band(ring(g,cone?.18:.044,tone,false,true),ring(h,cone?.052:.044,tone,false,true));
      close(cone?.052:.044,cone?black:white,h);
      // Red/white chain on the cones. Thin cord continues between the
      // posts. Leave the entrance walk, side drives and both zebras clear.
      const stripe=k===0&&(j<5||j>15)||k===1||k===2&&j>4;
      const joined=k===0||k===1||k===2&&j>1||k===3||k===4;
      const height=cone?.546:.579;
      if(joined&&prev){
        const [X,Y,Z]=prev;
        const M=buf('plain',x,z),segments=compact?6:10;
        const tie=(i,h)=>{
          const t=i/segments;
          return [X+(x-X)*t,Y+(y+height-Y)*t-(stripe?.53:.347)*t*(1-t)+h,Z+(z-Z)*t];
        };
        for(let i=0;i<segments;i++){
          const w=stripe?.023:.011;
          M.quad(tie(i,0),tie(i,w),tie(i+1,w),tie(i+1,0),
            [1,0,0],[[0,0],[0,.1],[.17,.1],[.17,0]],stripe?(i%2?white:red):foot);
        }
        walls.push([X,Z,x,z]);
      }
      prev=[x,y+height,z];
      // The 60 cm bike clearance accounts for the narrow rubber foot.
      const [X,Z]=at(r,d-.078),[A,B]=at(r,d+.078);
      walls.push([X,Z,A,B]);
    }
  }
}
