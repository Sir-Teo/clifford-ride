// East end walls of 绿怡花园 as they stand over the wire of 学院路: white
// render with a few small lights, where the mapped rows would repeat their
// garden windows. Read off the 2017 circles, docs/street-view-school.md.
import {villas} from './garden-lane.js';

// kind, offset from the middle of the house to the south, sill above the
// ground floor, and for the larger openings width and height. s: slot under
// a stained ledge, t: tall dark casement, a: outdoor unit, p: full-height downpipe, y: loggia with straw blinds.
const S=3.1,T=6.25;
export const gables={
  3:[['s',1,S],['t',-4.9,3.4,.7,2],['a',-6,4.7],['p',-5.5]],
  4:[['s',-1,S],['p',5.6]],
  5:[['s',.6,S],['t',-5.9,3.3,.8,2],['p',-5.2]],
  6:[['s',5.5,2.9],['p',6]],
  7:[['t',-.6,5.8,1,1.6],['p',-5.6]],
  8:[['s',-1.6,S],['s',-1.6,5.4],['p',4.3]],
  9:[['s',.7,S],['p',-5.6]],
  10:[['s',-2.3,2.9],['s',-2.3,5.7],['a',3.6,3.2],['p',4.4]],
  11:[['s',-1.6,2.9],['s',-4,5.1],['p',-5.8]],
  12:[['s',-1.8,S],['p',4]],
  13:[['s',-5.5,3],['s',-5.5,5.8],['p',-4.6]],
  14:[['t',-.5,3.3,.5,1.1],['s',.3,T],['p',3.6]],
  15:[['t',-.6,7.2,1.2,1],['s',-3.9,S],['p',-5.9]],
  16:[['s',-1.3,S],['p',5.9]],
  17:[['s',0,3.9],['s',0,6.9],['p',-5.9]],
  18:[['t',1.5,3.3,1.8,1.8],['t',-1.9,3.3,.9,1.8],['s',-4.6,S],['t',4.6,6.9,.8,1.5]],
  19:[['t',1.4,3.2,2,1.9],['t',-2,3.3,.9,1.8],['t',-.6,6.9,.7,1.5],['p',-3.4]],
  20:[['t',-5.95,3.3,.8,1.8],['s',-2.9,S],['t',-.5,6.9,.7,1.5],['t',-3.3,6.9,.7,1.5]],
  21:[['t',4.6,3.4,1,1.7],['a',3.2,4.6],['t',4.6,6.95,.9,1.5],['t',-.5,6.95,.7,1.6],['t',-3.3,6.95,.7,1.6],['a',-4.8,4.7],['t',-5.9,3.3,.7,1.9],['s',-3.2,S],['s',1.7,S]],
  22:[['t',4.1,3.5,1,1.8],['a',2.5,4.7],['s',-.8,3.3],['t',4.8,7,.9,1.5],['t',-.5,6.95,.7,1.6],['a',-3,5],['t',-5,3.4,1,1.8],['p',-2.2]],
  23:[['y',1.2,3.35,5.6,2.4],['t',-4.5,3.5,.8,1.8],['t',-5.7,3.5,1.1,1.9],['a',-3.3,4.2],['t',4.6,6.95,.8,1.5]],
  24:[['t',-5.6,3.5,1.3,1.8],['s',-2.4,S],['t',-.5,6.95,.7,1.6],['t',-3.3,6.95,.7,1.6],['p',1.9]]
};
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function villaGables(W){
  const {buf,box,ground,lin,compact}=W;
  const dark=lin('#20282a'),frame=lin('#43473f'),pale=lin('#d9d7cf'),straw=lin('#c6a062');
  for(const v of villas){
    const list=gables[v.row];
    if(!v.road||!list)continue;
    const x=v.x+v.width/2-.12,base=Math.max(...v.p.map(q=>ground(...q)))+.19,half=v.depth/2;
    const face=(m,d,z,y,w,h,c,tones)=>buf(m,x,z).quad([x+d,base+y,z+w/2],[x+d,base+y,z-w/2],[x+d,base+y+h,z-w/2],[x+d,base+y+h,z+w/2],[1,0,0],uv,c,undefined,tones);
    // Rain-darkened floor bands.
    // The detached houses step back to a roof terrace on the street side.
    const wide=v.width>15,top=wide?2*half:half+.3;
    box('plain',x+.03,base+5.55,v.z-(wide?0:v.front*1.1),.12,.09,wide?top-.3:2*half-2.4,'#d3d1c8');
    box('plain',x+.03,base+8.75,v.z-(wide?0:v.front*(half-top/2-.1)),.12,.09,top-.3,'#d3d1c8');
    for(const [k,o,y,w=.72,h=.5] of list){
      const z=v.z+o;
      if(k==='p'){box('metal',x+.07,base-.2,z,.1,9.3,.1,'#dcdad3');continue}
      if(k==='a'){
        box('metal',x+.24,base+y,z,.42,.62,.86,'#dedcd5');face('metal',.46,z,y+.08,.46,.46,frame);
        box('plain',x+.24,base+y-.12,z,.56,.1,1.1,'#c6c4bb');continue;
      }
      face('metal',.006,z,y-.05,w+.12,h+.1,k==='t'||k==='y'?frame:pale);
      face('metal',.014,z,y,w,h,k==='y'?straw:dark,[.8,.8,.55,.55]);
      if(k==='s'){box('plain',x+.14,base+y+h+.05,z,.3,.07,w+.3,'#c9c7be');continue}
      box('plain',x+.07,base+y-.12,z,.18,.08,w+.24,'#cfcdc5');
      const n=k==='y'?7:w>1.5?3:2;
      for(let i=1;i<n;i++)face('metal',.024,z-w/2+w*i/n,y,k==='y'?.1:.055,h,frame);
      if(k==='t'&&!compact)face('metal',.02,z-w*.27,y+.06,w*.36,h-.12,lin('#7d8a86'),[1,1,.7,.7]);
      if(k==='y')box('metal',x+.03,base+y+h*.86,z,.05,.07,w,'#3d413c');
    }
  }
}
