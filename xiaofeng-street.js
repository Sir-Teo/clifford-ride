import {hydrant} from './lakeview-verges.js';
import {paveRows} from './parking-surface.js';
// 晓峰园 frontage, viewed from the southern loop. See docs/xiaofeng-street.md.
import {benchPoint,bays,courtRows,spacing} from './xiaofeng-parking.js';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const iron='#292b2b';
function parking(W){
  const {strip,covers}=paveRows(W,benchPoint,courtRows,spacing);
  // Red-brown forecourt linking the existing glazed booth to the road.
  const brick=[.301,.192,.151];
  strip(118.45,134.82,-9.38,-3.761,.171,'lane',brick);
  // A strip of planted ground backs the footpath west of the sign.
  strip(134.82,140.08,-5.73,-3.761,.171,'lane',brick);
  strip(134.82,140.08,-9.38,-5.73,.171,'lane',[.147,.245,.066]);
  // Drains and round inspection lids at the crossing and opposite row.
  covers([[119.2,2.72],[123.39,-3.13],[130.21,3.34],[153.72,2.76],[194.67,-3.099],
    [226.07,1.52],[230.42,-1.29],[235.68,1.147],[247.29,2.951]],
    [122.176,158.237,218.11,245.71]);
}

function entrance(W,items){
  const {ground,box,cyl,solid}=W;
  const plant=(x,z,s)=>items.push({x,z,k:2,lift:.156,s,c:[.631,.739,.244]});
  // The low clipped island has rounded ends on each side of the guard.
  for(const [a,b,z] of [[-624.01,-622.65,854.14],[-617.61,-613.334,856.14],[-639.94,-632.5,857.85]]){
    const y=ground((a+b)/2,z);
    if(b-a<2){
      box('plain',(a+b)/2,y-.308,z,b-a+.277,.659,1.912,'#c8b399');
      box('hedge',(a+b)/2,y+.344,z,b-a+.179,.424,1.79,'#517029');
      // The name tablet sits inside the existing hedge, facing road 20.
      const x=(a+b)/2;
      box('hedge',x,y+.539,z,1.32,.201,1.29,'#653244');
      box('plain',x,y+.69,z+.08,1.19,1.24,.24,'#36635a');
      box('plain',x,y+.69,z-.114,.946,1.14,.16,'#292731');
      W.sign('晓峰园',x,y+1.336,z-.2,Math.PI,.886,.452,{
        fg:'#e8c076',day:.08,glow:.14,serif:true,pixelsPerMetre:172,
        draw(g,w,h){
          g.translate(w/2,h*.132);g.rotate(Math.PI/4);
          g.fillStyle='#d4b6d0';g.fillRect(-h*.1,-h*.1,h*.2,h*.2);
        }
      });
      solid(x,z,b-a+.2,1.8);
    }
    for(let x=a;x<=b;x+=.61)plant(x,z,.98);
  }
  // Dark hood on a square plinth, west of the driveway. Its purpose
  // cannot be resolved in the 2017 views. The wide skirt overhangs the neck.
  {
    const x=-633,z=854.7,y=ground(x,z)+.314;
    box('plain',x,y-.35,z,1.07,.35,.92,'#786d5f');
    cyl('metal',x,y,z,.279,.581,'#393d46',10);
    cyl('metal',x,y+.581,z,.207,.105,'#202229',8);
    cyl('metal',x,y+.686,z,.369,.233,'#555960',10,.114);
    cyl('metal',x,y+.919,z,.114,.021,'#696a70',10,.038);
    solid(x,z,.615,.615);
  }
  // Round planting accents, a drop-off post and yellow corner guards.
  for(const [d,t] of [[117.914,-4.13],[140.12,-4.3],[158.94,-4.15],[159.48,-4.46],
    [229.03,4.13],[230.39,4.36],[244.92,4.29],[245.51,4.13]]){
    const [x,z]=benchPoint(d,t),y=ground(x,z)+.188;
    cyl('metal',x,y-.154,z,.133,.247,iron,7);
    // Six bands share the outside surface. The foot and cap close
    // both ends, so the rings need no internal faces.
    const body=W.buf('metal',x,z);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,b=a+Math.PI/3;
      const p=(t,h)=>[x+.064*Math.cos(t),y+.094+h,z+.064*Math.sin(t)];
      const normal=[Math.cos(a+Math.PI/6),0,Math.sin(a+Math.PI/6)];
      for(let j=0;j<6;j++){
        const l=j*.114,h=j===5?.686:l+.114;
        body.quad(p(a,l),p(a,h),p(b,h),p(b,l),normal,uv,W.lin(j%2?iron:'#e3ab29'));
      }
    }
    cyl('metal',x,y+.779,z,.071,.048,iron,6);
    solid(x,z,.149,.149);
  }
  for(const s of [-1,1]){
    // Standard, blue circular no-parking sign beside the left branch.
    const x=-617.23,z=855.138,y=ground(x,z);
    if(s<0){
      cyl('metal',x,y-.114,z,.042,2.898,'#838980',9);
      solid(x,z,.101,.101);
    }
    const B=W.buf('metal',x,z),p=(u,v,d)=>[x+s*u,y+2.65+v,z+s*d];
    for(const [r,h,colour] of [[.337,.078,'#b83327'],[.274,.086,'#214877']]){
      const q=j=>p(r*Math.cos(j*Math.PI/12),r*Math.sin(j*Math.PI/12),h);
      for(let i=0;i<24;i+=2)B.quad(p(0,0,h),q(i),q(i+1),q(i+2),[0,0,s],uv,W.lin(colour));
    }
    B.quad(p(-.243,.19,.095),p(.19,-.243,.095),p(.24,-.19,.095),p(-.191,.244,.095),
      [0,0,s],uv,W.lin('#d33a28'));
  }
  // The two tall bins are beside the next break in the north verge.
  hydrant(W,...benchPoint(246.04,6.74),.035);
  const [u,v]=benchPoint(244.18,6.53);
  box('hedge',u,ground(u,v)-.15,v,2.66,.59,.75,'#507531',-.346);
  solid(u,v,2.66,.75,-.346);
  for(const [i,c] of ['#164a91','#33383b'].entries()){
    const [x,z]=benchPoint(244.783-i*.737,5.717),y=ground(x,z);
    box('plain',x,y+.071,z,.517,.879,.567,c,-.346);
    box('plain',x,y+.921,z,.597,.092,.615,c,-.346);
    // Pedal and pale tab sit at the foot of the road-facing panel.
    box('plain',x-.096,y+.22,z+.267,.166,.146,.077,'#14161c',-.346);
    box('plain',x-.097,y+.387,z+.27,.107,.028,.014,'#89949d',-.346);
    solid(x,z,.529,.555,-.346);
  }
  // A low garden edge follows both parking rows. Break at the access
  // paths to keep the lobby walks and north-side paths unobstructed.
  for(const [a,b,s] of bays){
    for(let d=a+.36;d<b;d+=.838){
      const [x,z]=benchPoint(d,s*10.373);
      if(s<0&&(Math.abs(x+665.3)<3.04||Math.abs(x+628)<4.4||Math.abs(x+591.5)<3.1))continue;
      plant(x,z,.858+.132*Math.sin(d*3));
    }
  }
  for(const [d,s] of [[105,1],[118,1],[132,1],[146,1],[164,1],[186,1],[198,1],[217,1],[229,1],
    [251,1],[113,-1],[146,-1],[155,-1],[178,-1],[184,-1],[203,-1],[220,-1],[242,-1]]){
    const [x,z]=benchPoint(d,s*11.32);
    items.push({x,z,k:0,s:.842+.103*Math.sin(d*.861),crown:1,azimuth:d,stretch:1.019});
  }
}

export function xiaofengStreet(W){
  const plants=[];
  parking(W);entrance(W,plants);
  return plants;
}
