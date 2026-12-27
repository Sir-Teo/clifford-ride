// 21 November 2024 municipal approval, BC0104013, retained development.
// https://ghzyj.gz.gov.cn/attachment/7/7729/7729143/10004980.pdf
// The plan shows an east-west link at wing 11 and three shorter ones
// between buildings E, D, C and B. Two have outdoor escalators. Heights,
// sections and the projected ends of the escalators are estimates.
import {courtMaterials,courtEscalators} from './mingwang-court.js';

const grade=32.18,sill=38.5,roof=43.58,half=2.05;
const red='#9b4636',alloy='#a8afb1',graphite='#293434',cream='#e0dacb';

function span(x,z,L,c){
  const s=Math.sqrt(1-c*c);
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  return {L,at,yaw:Math.atan2(s,c)};
}
const strips=[span(717.4,-643.05,23.4,1),span(762.39,-685.43,10.25,.337),
  span(782.60,-728.67,13.43,.347),span(800.58,-783.9,10.45,.347)];
export const linkRings=strips.map(({L,at})=>[at(0,-half),at(L,-half),at(L,half),at(0,half)]);

const flights=({at})=>[at(3.525,half),at(6.875,half),at(6.875,18.25),at(3.525,18.25)];
export const escalatorRing=flights(strips[1]),escalatorBCRing=flights(strips[3]);

// Borrow the clear balustrade glass from the courts so both real rails
// and the buildings beyond remain visible from either approach.
// Tint the vertices instead of repeating a window texture at each mullion.
const profile=[
  [.18,'#304251'],[.65,'#526a79'],[1.01,'#6b8393'],
  [1.06,'#3c5362'],[1.13,'#97a6af'],[1.19,'#738b9d'],
  [2.31,'#a5bcca'],[3.18,'#91adbf'],[3.97,'#728eaa'],[4.35,'#435970']
];

function bridge(W,{L,at,yaw},access){
  function block(m,u,v,y,w,d,h,col){
    const [x,z]=at(u,v);
    W.box(m,x,y,z,w,h,d,col,yaw);
  }
  const band=(m,v,y,d,h,col)=>block(m,L/2,v,y,L,d,h,col);
  // Both decks bear on the adjacent buildings. The central fire drive
  // remains open below the lowest light.
  band('plain',0,sill-.67,half*2,.67,cream);
  band('metal',0,sill-.704,half*2-.39,.04,graphite);
  band('plain',0,roof-.53,half*2,.43,cream);
  band('metal',0,roof-.12,half*2,.09,'#797674');
  const bays=Math.ceil(L/2.4);
  for(let i=0;i<bays;i++){
    const u=L*(i+.5)/bays;
    block('plain',u,0,sill-.737,L/bays-.033,3.16,.042,cream);
    // Baffles and inset strips above the pedestrian floor are
    // distinct from the street-facing lights below the deck.
    block('metal',u,0,roof-.696,L/bays-.033,3.84,.19,'#514c45');
    for(const v of [-.89,.89])
      block('courtGlow',u,v,roof-.732,L/bays-.38,.085,.05,cream);
    for(const v of [-1.31,1.31])
      block('courtGlow',u,v,sill-.75,L/bays-.21,.081,.022,cream);
  }
  // The northern connector opens to the upper comb plate at the east.
  function panes(a,b,v){
    const n=Math.round((b-a)/1.29),w=(b-a)/n;
    const glass=W.buf('courtGlass',...at(a,v)),nx=v*Math.sin(yaw),nz=v*Math.cos(yaw);
    let previous;
    for(const [h,tint] of profile){
      const rgb=W.lin(tint);
      const row=[];
      for(let i=0;i<=n;i++){
        const u=a+i*w,[x,z]=at(u,v*1.94),t=u/L;
        // The adjacent wings darken the ends, including across the
        // escalator opening. Feather their sloping rooflines into the sky.
        const edge=Math.min(t+.034*h,1-t+.023*(4.35-h));
        const light=.32+.68*Math.max(0,Math.min(1,(edge-.16)*8));
        row.push(glass.v(x,sill+h,z,nx,0,nz,t,h/4.35,...rgb.map(c=>c*light)));
        if(previous&&i)glass.tri(previous[i-1],previous[i],row[i],previous[i-1],row[i],row[i-1]);
      }
      previous=row;
    }
    // A recessed handrail and a return at each end. Shorten each
    // run at the escalator openings so the upper comb stays clear.
    const mid=(a+b)/2;
    block('metal',mid,v*1.675,sill+1.075,b-a-.19,.082,.067,alloy);
    block('metal',mid,v*1.675,sill+.905,b-a-.19,.042,.042,graphite);
    for(let i=0;i<=n;i+=2)
      block('metal',a+.126+(b-a-.252)*i/n,v*1.675,sill,.062,.061,1.08,graphite);
    for(const u of [a+.124,b-.124])
      block('metal',u,v*1.794,sill+1.075,.065,.289,.067,alloy);
    block('metal',(a+b)/2,v*1.973,sill+.36,b-a,.071,.061,alloy);
    block('metal',(a+b)/2,v*1.973,sill+3.16,b-a,.071,.07,graphite);
    for(let i=1;i<n;i++)block('metal',a+i*w,v*1.977,sill+.16,.057,.116,4.31,graphite);
    for(const u of [a+.094,b-.094])
      block('plain',u,v*1.986,sill-.48,.188,.174,5.41,red);
    block('plain',(a+b)/2,v*1.98,sill-.644,b-a,.19,.927,red);
    block('metal',(a+b)/2,v*1.963,sill+.266,b-a,.162,.039,alloy);
  }
  for(const v of [-1,1]){
    band('plain',v*1.989,roof-.83,.19,.80,red);
    band('metal',v*1.978,roof-.054,.216,.054,alloy);
    band('metal',v*2.001,roof-.847,.135,.052,graphite);
    band('metal',v*1.8,roof-.096,.063,.096,graphite);
    if(v>0&&access){
      panes(0,3.46,1);
      panes(6.94,L,1);
      // Dark recess, transom and inset sliding doors.
      block('plain',5.2,1.294,sill,3.65,.18,4.64,graphite);
      for(const side of [-1,1]){
        block('mingGlass',5.2+side*.817,1.41,sill+.043,1.59,.066,3.02,'#536d80');
        block('metal',5.2+side*.027,1.469,sill,.051,.066,3.075,alloy);
        block('metal',5.2+side*.819,1.46,sill+2.53,1.616,.066,.071,alloy);
        block('metal',5.2+side*1.62,1.49,sill,.072,.099,3.12,alloy);
        block('metal',5.2+side*.15,1.49,sill+.94,.052,.098,.81,alloy);
        block('plain',5.2+side*1.7,1.66,sill,.085,.698,4.47,cream);
      }
      block('plain',5.2,1.853,sill+3.15,3.49,.771,1.13,graphite);
      block('courtGlow',5.2,1.905,sill+3.098,3.3,.143,.064,cream);
    }else panes(0,L,v);
  }
}

export function makeMingwangLinks(W){
  courtMaterials(W);
  for(const strip of strips)bridge(W,strip,strip===strips[1]||strip===strips[3]);
  for(const [i,ring] of [[1,escalatorRing],[3,escalatorBCRing]]){
    const {at}=strips[i];
    const upper=at(5.2,half),lower=at(5.2,18.25);
    courtEscalators(W,lower,upper,grade,sill,1.8,2,35);
    if(i===3){
      // The terrain falls east. Return the last metre of the landing
      // onto three stone treads beyond the comb plate.
      for(let j=0;j<4;j++){
        const [x,z]=at(5.2,j?18.257+j*.345:17.69);
        W.box('plain',x,grade-1.5,z,3.61,1.488-.172*j,j?.345:1.478,
          j%2?'#b2ada4':'#c5bfb0',strips[i].yaw);
      }
    }
    // Block only the inclined machine and its landings. The fire drive
    // continues under the span.
    ring.forEach((a,j)=>W.walls.push([...a,...ring[(j+1)%4]]));
  }
}
