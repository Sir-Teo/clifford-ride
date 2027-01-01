// The International gym's equipment classes come from the campus guide.
// Layout, counts, finish and graphics are illustrative. See docs/school-fitness.md.
import {switches,sockets} from './school-details.js';
import {trophyLounge,trophyViews} from './school-trophy.js';

export const fitnessViews=[
  [1.462,1.608,2.449,343,-9,57,{turn:-6,widen:.16}],
  [-2.854,1.483,.746,11,-12,50],
  [.893,1.417,-.356,62,-14,53],
  [-.749,1.462,-.386,182,-6,55,{turn:18}],
  [-1.981,1.458,-1.18,359,-7,27,{widen:.16}],
  [1.484,1.316,1.96,214,-11,45],
  [-3.68,1.629,3.115,101,12,27],
  ...trophyViews
];

const pi=Math.PI,white='#f4f1e9',iron='#212832',rubber='#121a23',grey='#48545e',
  steel='#9da9ac',enamel='#d2dbdc',gold='#f1ad35',teal='#007e8b',pad='#143951';
const mills=[-3.24,-2.026,-.812],presses=[-2.66,-.182];
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);

function artwork({art,compact}){
  art('ash',compact?768:1024,compact?896:1216,(g,w,h)=>{
    const r=seed(132);
    g.scale(w/9,h/10.4);g.translate(4.5,5.2);
    g.fillStyle='#ad8254';g.fillRect(-4.5,-5.2,9,10.4);
    for(let i=-30;i<30;i++){
      for(let z=-5.2-r()*1.2;z<5.2;z+=1.45){
        const a=9*r()|0,x=i*.15;
        g.fillStyle='rgb('+(218+a)+' '+(179+a)+' '+(130+a)+')';
        g.fillRect(x,z,.147,1.445);
        for(let j=0;j<7;j++){
          g.fillStyle=j%2?'#5d382417':'#fffff32a';
          g.fillRect(x+r()*.136,z+r()*.45,.009,.12+r()*.93);
        }
      }
    }
    for(const [x,z,W,H] of [[-2.044,-2.94,3.94,2.75],[2.593,-1.924,3.233,4.38],[-1.384,3.031,5.04,3.14]]){
      g.fillStyle='#4d565b';g.fillRect(x-W/2,z-H/2,W,H);
      g.fillStyle='#272f34';g.fillRect(x-W/2+.022,z-H/2+.022,W-.044,H-.044);
      for(let i=0;i<6300;i++){
        g.fillStyle=i%2?'#8898a23d':'#03081766';g.fillRect(x+W*(r()-.5),z+H*(r()-.5),.012,.016);
      }
    }
    function spot(x,z,a,b,color){
      g.save();g.translate(x,z);g.scale(a,b);
      const grad=g.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
      g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
    }
    for(const x of mills)spot(x,-2.93,.723,1.863,'#030813fb');
    for(const x of presses)spot(x,3.15,1.4,1.939,'#050a18fe');
    for(const x of presses){
      for(const z of [2.441,3.987])spot(x,z,1.238,.261,'#010710fb');
      for(const s of [-1,1])spot(x+s*.567,3.18,.24,1.338,'#010710fb');
    }
    for(const z of [-3.558,-1.936,-.314])spot(3.835,z,.644,.167,'#000307f7');
    for(const z of [-2.513,-1.319])spot(1.85,z,.585,.195,'#000307f2');
    spot(3.811,-1.973,.604,2.61,'#060c17f8');spot(1.837,-1.914,.566,1.269,'#010513fd');
    for(const s of [-1,1]){
      spot(0,5.2*s,7.3,1.27,'#18213181');spot(4.5*s,0,1.44,8.5,'#18213181');
    }
    for(let i=-1;i<=1;i++)spot(i*2.78,-4.651,1.76,3.55,'#fffff163');
  });
  art('day',640,320,(g,w,h)=>{
    const r=seed(361),l=g.createLinearGradient(0,0,0,h);
    l.addColorStop(0,'#bbe0f3');l.addColorStop(.58,'#f9f7ed');l.addColorStop(1,'#e8e9bd');
    g.fillStyle=l;g.fillRect(0,0,w,h);
    for(let i=0;i<12;i++){
      const y=75+r()*112;
      g.fillStyle='#f2eeea';g.fillRect(i*62,y,53,210);
      g.fillStyle='#9ab2bb';for(let j=0;j<9;j++)g.fillRect(4+i*62,y+8+17*j,45,9);
    }
    for(let i=0;i<1800;i++){
      const x=r()*w,y=212+r()*149+22*Math.sin(x*.036)+23*Math.cos(x*.01);
      g.fillStyle=['#6c967b','#91b685','#acc696','#c9daa1'][i%4]+'97';
      g.beginPath();g.arc(x,y,r()*13,0,pi*2);g.fill();
    }
    g.fillStyle='#edfaff55';g.fillRect(0,0,w,h);
  },true);
  art('console',448,180,g=>{
    g.fillStyle='#101b23';g.fillRect(0,0,448,180);
    g.font='bold 13px sans-serif';g.textAlign='center';
    for(const [x,c] of [[72,'TIME'],[224,'DISTANCE'],[376,'KM / H']]){
      g.fillStyle='#8bb8c4';g.fillText(c,x,25);
      g.fillStyle='#a8f8d2';g.font='bold 33px monospace';g.fillText(x===72?'00:00':'0.0',x,64);
      g.font='bold 13px sans-serif';
    }
    for(let i=0;i<36;i++)for(let j=0;j<1+Math.abs(Math.sin(i*.27))*4;j++){
      g.fillStyle=j?'#3c6966':'#b4e9ce';g.fillRect(66+9*i,123-j*9,6,6);
    }
    for(let i=0;i<11;i++){
      g.fillStyle=i===4?'#529e5b':i===6?'#bf453c':'#69797d';g.fillRect(17+i*38,143,32,23);
      g.fillStyle=white;g.fillText(i===4?'▶':i===6?'■':i===5?'Ⅱ':i%2?'+':'−',33+i*38,159);
    }
  },true);
}

function shell(W,b){
  const H=3.41;
  W.plane('ash',0,0,0,9,10.4);
  b(0,H,0,9,.11,10.4,white);
  for(const s of [-1,1]){
    for(const [a,c] of s<0?[[-4.5,4.5]]:[[-4.5,1.015],[2.805,4.5]]){
      b((a+c)/2,0,5.25*s,c-a,H,.103,white);
      b((a+c)/2,0,5.181*s,c-a,.125,.037,grey);
      if(s>0)b((a+c)/2,.14,5.164,c-a,.72,.077,'#c6d9d7');
    }
    // Cut the east wall, dado and skirting. The opening is continuous
    // on foot, including below the threshold and across the floor mask.
    for(const [a,c] of s<0?[[-5.2,5.2]]:[[-5.2,2.25],[4.09,5.2]]){
      const z=(a+c)/2,d=c-a;
      b(4.55*s,0,z,.103,H,d,white);
      b(4.482*s,0,z,.036,.125,d,grey);
      b(4.485*s,.126,z,.03,.752,d,'#c6d9d7');
      b(4.482*s,.875,z,.036,.028,d,teal);
    }
  }
  b(4.55,2.432,3.17,.103,H-2.432,1.84,white);
  b(4.548,2.382,3.17,.173,.121,1.954,'#693d35');
  for(const z of [2.265,4.075])b(4.548,0,z,.173,2.391,.096,'#693d35');
  for(let i=-7;i<=7;i++)b(i*.598,H-.008,0,.012,.009,10.4,'#c2c3bd');
  for(let i=-8;i<=8;i++)b(0,H-.008,i*.611,9,.009,.013,'#c2c3bd');
  for(const x of [-2.697,.299,2.693]){
    for(const z of [-3.363,-.919,1.528,3.967]){
      b(x,H-.041,z,.55,.04,1.139,steel);
      for(const i of [-1,0,1])W.box('glow',x+.165*i,H-.047,z,.125,.011,1.059,'#fffdf5');
    }
  }
  for(const x of [-1.506,1.5])for(const z of [-2.138,2.748]){
    b(x,H-.044,z,.572,.045,.583,'#bbc1bd');
    for(let i=-5;i<=5;i++)b(x,H-.053,z+i*.046,.5,.011,.024,grey);
  }
  for(let i=-1;i<=1;i++){
    const x=i*2.748;
    W.panel('day',x,.917,-5.16,2.521,2.098);
    for(const a of [-1.26,-.629,0,.629,1.26])b(x+a,.915,-5.132,.041,2.093,.099,steel);
    for(const y of [.909,2.385,2.956])b(x,y,-5.122,2.554,.051,.106,steel);
    b(x,.868,-5.089,2.664,.061,.208,enamel);
    const h=[.451,.344,.783][1+i];
    b(x,3.064-h,-5.034,2.547,h,.017,'#c4c4bd');
    b(x,3.037-h,-5.021,2.554,.027,.027,steel);
    b(x,3.063,-5.073,2.632,.102,.115,enamel);
    W.cyl('plain',x+1.289,1.836,-5.031,.006,1.262,grey,6);
  }
  // Fold the two glazed leaves against the jambs. The floor strip
  // spans the join with the corridor on the other side of the wall.
  b(1.91,2.43,5.25,1.79,H-2.43,.103,white);
  b(1.91,2.394,5.28,1.956,.107,.46,'#725543');
  b(1.91,-.047,5.345,1.79,.052,.44,steel);
  for(const s of [-1,1]){
    const x=1.91+s*.817;
    b(1.91+s*.895,0,5.28,.084,2.497,.46,'#725543');
    b(x,.002,4.732,.079,2.368,.882,teal);
    b(x,1.03,4.732,.098,1.078,.288,steel);
    b(x,1.067,4.732,.104,1.006,.233,'#b6d3dc');
    b(x,.068,4.732,.091,.19,.877,steel);
    b(x-s*.086,.845,4.39,.041,.343,.031,steel);
    for(const h of [.86,1.161])b(x-s*.05,h,4.39,.082,.023,.025,steel);
  }
}

// Horizontal axles. The two rings carry separate end and rim normals.
// Include only exposed ends. The cable beds sit between larger flanges.
function axle(W,x,y,z,r,d,col,n=12,caps=3){
  const b=W.buf('metal'),c=W.lin(col),k=b.nv;
  for(let i=0;i<n;i++){
    const a=i*2*pi/n,v=Math.sin(a),w=Math.cos(a);
    for(const s of [-1,1])b.v(x+s*d/2,y+r*v,z+r*w,0,v,w,0,0,...c);
  }
  for(let i=0;i<n;i++){
    const a=k+2*i,l=k+2*((i+1)%n);
    b.tri(a,a+1,l,l,a+1,l+1);
  }
  for(const s of [-1,1])if(caps&(s<0?1:2)){
    const start=b.nv;
    for(let i=0;i<n;i++){
      const a=-s*i*2*pi/n;
      b.v(x+s*d/2,y+r*Math.sin(a),z+r*Math.cos(a),s,0,0,0,0,...c);
      if(i>1)b.tri(start,start+i-1,start+i);
    }
  }
}

function treadmill(W,b,line,x){
  b(x,.092,-2.912,.786,.114,2.045,iron);
  b(x,.205,-2.891,.542,.022,1.918,rubber);
  for(let i=-10;i<=10;i++)b(x,.227,-2.825+i*.08,.522,.002,.003,'#41474b');
  b(x,.178,-3.798,.844,.156,.353,grey);
  b(x,.335,-3.78,.719,.044,.274,iron);
  b(x,.962,-3.339,.747,.072,.23,iron);
  b(x,1.03,-3.339,.18,.04,.18,'#b63526');
  for(const s of [-1,1]){
    for(const z of [-1.995,-3.797])b(x+s*.338,.007,z,.117,.112,.148,rubber);
    b(x+s*.34,.199,-2.783,.132,.049,1.82,grey);
    for(let i=-1;i<=1;i++)b(x+s*.34+i*.029,.248,-2.783,.012,.006,1.759,steel);
    axle(W,x+s*.401,.139,-1.985,.044,.025,steel);
    line([x+s*.395,.194,-3.76],[x+s*.361,1.158,-3.328],.074,.106,enamel);
    b(x+s*.36,1.057,-3.184,.065,.063,.569,grey);
    b(x+s*.36,1.051,-2.926,.074,.074,.381,rubber);
    b(x+s*.36,1.055,-2.712,.065,.061,.044,teal);
    W.cyl('metal',x+s*.251,1.029,-3.313,.067,.009,rubber);
    b(x+s*.356,.655,-3.591,.069,.151,.047,teal,0,-.425);
    line([x+s*.295,1.073,-3.338],[x+s*.251,1.295,-3.539],.051,.051,steel);
  }
  b(x,1.194,-3.522,.728,.317,.109,iron);
  W.panel('console',x,1.224,-3.464,.653,.262);
  for(let i=0;i<7;i++)b(x-.207+.069*i,1.141,-3.465,.037,.031,.057,i===3?gold:grey);
  line([x,1.1,-3.365],[x+.034,1.042,-3.211],.009,.009,'#c53f36');
  W.cyl('metal',x,1.068,-3.314,.039,.018,'#f12b21',12);
}

function freeWeights(W,b,line){
  for(const z of [-3.558,-1.936,-.314]){
    b(3.831,0,z,.76,.069,.092,iron);
    line([3.62,.044,z],[3.948,.955,z],.07,.075,enamel);
    b(4.094,.059,z,.071,.91,.072,enamel);
    b(3.984,.927,z,.303,.052,.073,grey);
  }
  for(const j of [0,1]){
    const X=3.729+.202*j,Y=.333+.478*j;
    for(const s of [-1,1]){
      b(X+s*.104,Y,-1.93,.055,.068,3.329,steel);
      b(X+s*.104,Y+.068,-1.93,.063,.017,3.321,rubber);
    }
    for(let i=0;i<12;i++){
      const z=-3.401+i*.267,h=Math.floor(i/2),r=.107-.006*h-.021*j,y=Y+.085+r*.861;
      axle(W,X,y,z,.018,.273,steel,8);
      for(const s of [-1,1]){
        axle(W,X+.119*s,y,z,r,.091,iron,6);
        axle(W,X+.165*s,y,z,.037,.011,grey,10);
        axle(W,X+.171*s,y,z,.026,.004,[gold,teal,'#d76646',steel,'#66a779','#5173b4'][h],10);
      }
    }
  }
  const x=1.843;
  for(const z of [-2.513,-1.319]){
    b(x,.016,z,.575,.079,.088,enamel);
    for(const s of [-1,1])b(x+.259*s,0,z,.093,.107,.113,iron);
    line([x,.063,z],[x,.406,z-.22],.085,.069,enamel);
  }
  b(x,.324,-1.921,.094,.074,1.448,iron);
  b(x,.39,-1.483,.37,.103,.455,pad);
  b(x,.484,-2.183,.324,.1,.931,pad,0,.215);
  for(const s of [-1,1]){
    b(x+s*.161,.562,-2.177,.008,.008,.885,teal,0,.215);
    b(x+s*.185,.478,-1.48,.008,.008,.411,teal);
  }
  line([x,.346,-2.228],[x,.574,-2.48],.053,.059,steel);
  axle(W,x,.404,-1.778,.051,.166,steel);
  axle(W,x-.112,.404,-1.778,.033,.075,gold);
}

// In the 2019 graduation montage the camera looks up through a black
// cable frame. The wheel grooves and bolt heads fill most of the shot.
function pulleyRack(W,b,line,x){
  const graphite='#343537',rim='#22262a',bracket='#444747',bolt='#92918a';
  const front=3.158,back=3.75;
  for(const k of [-1,1]){
    const u=x+k*.064;
    line([u,1.49,front-.164],[u,2.139,front+.059],.048,.082,graphite);
    b(u,1.494,back,.049,.65,.081,graphite);
    b(u,2.08,3.49,.049,.073,.711,graphite);
    line([u,1.543,back],[u,1.97,front],.031,.035,graphite);
    b(u,1.492,3.37,.049,.064,.76,graphite);
    for(const z of [front+.057,back]){
      axle(W,u,2.119,z,.024,.087,bracket,12);
      axle(W,u,2.119,z,.016,.097,bolt,6);
    }
  }
  // Recessed beds for the cable, raised flanges on either face, washers
  // and hexagonal bolts through the plates on the outside of the wheel.
  const wheel=(y,z,high,side)=>{
    axle(W,x,y,z,.087,.039,rim,24,0);
    for(const k of [-1,1]){
      const outer=k<0?1:2;
      axle(W,x+.023*k,y,z,.096,.009,graphite,24);
      axle(W,x+.029*k,y,z,.082,.004,rim,24,outer);
      axle(W,x+.042*k,y,z,.049,.024,bracket,20,outer);
      const X=x+.068*k;
      if(high)b(X,y,z,.029,2.122-y,.094,bracket);
      if(side)b(X,y-.042,z+.088,.03,.084,.183,bracket);
      axle(W,X,y,z,.046,.033,bracket,16,outer);
      axle(W,x+.09*k,y,z,.024,.014,rim,14,outer);
      axle(W,x+.101*k,y,z,.017,.015,side?graphite:bolt,6,outer);
      axle(W,x+.11*k,y,z,.009,.005,rubber,6,outer);
    }
  };
  wheel(1.983,3.44,true,false);
  wheel(1.961,front,false,false);
  wheel(1.742,front-.077,false,false);
  wheel(1.771,3.577,false,true);
  const cord=(y,z,h,u)=>line([x,y,z],[x,h,u],.009,.009,'#181a1b');
  cord(2.047,front,2.07,3.44);
  cord(1.877,front,1.86,3.577);
  cord(1.683,3.577,1.655,front-.077);
  cord(1.829,front-.077,1.907,3.44);
  cord(1.824,front-.108,2.125,3.028);
  for(const k of [-1,1]){
    const u=x+k*.077;
    line([u,1.772,3.577],[u,1.704,3.489],.016,.029,graphite);
    line([u,1.704,3.489],[u,1.857,3.453],.014,.018,graphite);
  }
  b(x,1.852,3.451,.176,.019,.031,graphite);
  // The coloured area behind the cables is indistinct. Use an abstract
  // orange and green graphic on the far side of the rack.
  W.art('pulleyPanel',256,288,g=>{
    const green=g.createLinearGradient(0,25,234,286);
    green.addColorStop(0,'#26612d');green.addColorStop(.59,'#76ac36');green.addColorStop(1,'#246133');
    g.fillStyle=green;g.fillRect(0,0,256,288);
    for(const [x,y,c] of [[48,211,'#87342a'],[71,162,'#db7631'],[140,129,'#474937'],[200,77,'#efb848']]){
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,67,24,-.87,0,2*pi);g.fill();
    }
  });
  b(x+.177,1.39,3.423,.044,.786,.722,graphite);
  W.panel('pulleyPanel',x+.152,1.41,3.423,.686,.747,-pi/2);
  for(const h of [1.501,2.11])b(x+.121,h,3.73,.139,.047,.061,graphite);
}

function station(W,b,line,x,pull){
  const X=x+.526;
  for(const z of [2.441,3.987]){
    b(x,.03,z,1.684,.101,.122,enamel);
    for(const s of [-1,1])b(x+.796*s,0,z,.13,.149,.149,iron);
  }
  for(const s of [-1,1]){
    b(X+s*.239,.116,3.744,.069,2.024,.179,enamel);
    W.cyl('metal',X+s*.112,.147,3.673,.015,1.887,steel,8);
    b(x+s*.567,.093,3.177,.092,.101,1.607,steel);
  }
  b(X,2.14,3.744,.544,.11,.179,teal);
  b(X,.099,3.731,.537,.133,.361,steel);
  b(X,2.026,3.741,.517,.111,.264,grey);
  for(const s of [-1,1]){
    b(X+s*.239,.111,3.837,.082,.087,.477,grey);
    W.cyl('metal',X+s*.112,1.827,3.673,.027,.201,grey,8);
  }
  b(X,.207,3.908,.433,1.823,.042,grey);
  for(let i=0;i<15;i++){
    const y=.237+i*.063;
    b(X,y,3.698,.389,.057,.267,iron);
    b(X-.147,y+.011,3.563,.042,.031,.009,i%5===0?gold:grey);
    b(X,y+.012,3.559,.021,.022,.012,i===4?gold:rubber);
  }
  b(X,.48,3.492,.043,.031,.122,gold);
  b(X,1.466,3.854,.313,.432,.067,white);
  for(let j=0;j<6;j++)b(X-.018,1.491+j*.06,3.815,.219+.019*(j%3),.019,.009,j<5?steel:teal);
  b(x,.176,3.983,.081,1.994,.135,enamel);
  b(x,2.082,3.404,.105,.12,1.632,pull?iron:enamel);
  b(x,2.058,3.886,1.092,.096,.09,grey);
  for(const z of [3.733,2.656]){
    axle(W,x,2.131,z,.116,.079,grey,16);
    axle(W,x,2.131,z,.034,.102,steel);
  }
  line([X,1.159,3.722],[X,2.031,3.722],.011,.011,rubber);
  line([X,2.031,3.722],[x,2.225,3.722],.011,.011,rubber);
  line([x,2.245,3.735],[x,2.245,2.651],.011,.011,rubber);
  b(x,.101,3.241,.094,.104,1.621,enamel);
  for(const s of [-1,1])for(const z of [2.441,3.986])
    W.cyl('metal',x+s*.688,.13,z,.016,.012,grey,6);
  b(x,.199,2.813,.104,.287,.134,steel);
  b(x,.402,2.815,.397,.072,.477,iron);
  b(x,.47,2.815,.398,.086,.477,pad);
  axle(W,x,.366,2.818,.025,.175,gold);
  if(pull){
    pulleyRack(W,b,line,x);
    line([x,2.156,2.546],[x,1.86,2.555],.014,.014,rubber);
    axle(W,x,1.848,2.553,.021,.815,steel);
    for(const s of [-1,1]){
      line([x+s*.387,1.848,2.553],[x+s*.712,1.737,2.553],.048,.051,iron);
      b(x+s*.716,1.709,2.553,.02,.056,.055,teal);
      axle(W,x+s*.133,.69,2.527,.081,.215,pad);
    }
    b(x,.154,2.528,.056,.532,.092,steel);
  }else{
    line([x,.143,3.411],[x,1.44,3.216],.111,.099,steel);
    b(x,.596,3.114,.414,.837,.126,pad,0,.117);
    b(x,1.935,3.236,.114,.174,.127,grey);
    axle(W,x,1.974,3.236,.053,.947,steel);
    for(const s of [-1,1]){
      const X=x+s*.447;
      line([X,1.968,3.236],[X,1.235,2.432],.08,.067,enamel);
      axle(W,X-s*.1,1.233,2.432,.032,.252,rubber);
      axle(W,X-s*.233,1.233,2.432,.034,.022,gold);
    }
    line([x,2.047,2.557],[x,1.985,3.221],.013,.013,rubber);
  }
}

function frieze(W,b){
  W.art('track',768,246,g=>{
    g.fillStyle='#175967';g.fillRect(0,0,768,246);
    for(let j=0;j<6;j++){
      g.strokeStyle=j===0?'#efb446':'#45909a';g.lineWidth=j?2:6;
      g.beginPath();g.moveTo(-12,138+j*17);
      g.bezierCurveTo(513,158+j*17,305,-55+j*17,830,25+j*17);g.stroke();
    }
    g.lineJoin=g.lineCap='round';
    for(let i=0;i<3;i++){
      const x=154+226*i;
      g.save();g.translate(x,128);
      const lines=[
        [[-7,4,-26,39,-65,29],[-7,4,28,16,47,57],[-8,4,6,-45,31,-21,57,-39],[6,-45,-36,-36,-45,-18]],
        [[-9,1,-25,36,1,58],[-9,1,18,10,0,48],[-9,1,5,-45,31,-29,52,-31],[5,-45,-28,-16,-21,13]],
        [[-9,2,25,25,-8,56],[-9,2,-32,43,-69,31],[-9,2,7,-43,27,-13,56,-21],[7,-43,-31,-28,-41,-7]]
      ][i];
      g.fillStyle='#f3eacc';g.beginPath();g.arc(14,-66,13,0,2*pi);g.fill();
      for(let j=0;j<lines.length;j++){
        const a=lines[j];g.strokeStyle=j%2?'#c7dbd0':'#f3eacc';g.lineWidth=j<2?14:10;
        g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);
        if(a.length>6)g.lineTo(a[4],a[5]);g.lineTo(...a.slice(-2));g.stroke();
      }
      g.restore();
    }
  });
  W.art('clock',256,256,g=>{
    g.fillStyle=white;g.fillRect(0,0,256,256);g.translate(128,128);
    g.fillStyle=iron;g.beginPath();g.arc(0,0,125,0,pi*2);g.fill();
    g.fillStyle=white;g.beginPath();g.arc(0,0,113,0,pi*2);g.fill();
    g.fillStyle=iron;
    for(let i=0;i<60;i++){g.fillRect(-2,94,4,i%5===0?16:5);g.rotate(pi/30)}
    g.rotate(-1.014);g.fillRect(-4,-65,8,69);g.rotate(2);g.fillRect(-2,-94,4,96);
    g.fillStyle='#c04524';g.rotate(2);g.fillRect(-1,-99,2,112);
  });
  W.panel('clock',-1.46,2.46,5.163,.526,.526,pi);
  W.art('doorplate',432,104,g=>{
    g.fillStyle='#135266';g.fillRect(0,0,432,104);
    g.fillStyle='#f1b244';g.fillRect(0,0,13,104);
    g.fillStyle=white;g.textAlign='center';g.font='bold 51px sans-serif';g.fillText('健 身 室',216,56);
    g.font='bold 22px sans-serif';g.fillText('WEIGHT ROOM',216,88);
  });
  W.panel('doorplate',1.91,2.594,5.142,1.185,.283,pi);
  W.panel('track',4.459,1.209,-1.911,4.246,1.36,-pi/2);
  W.panel('track',-4.459,1.158,1.282,4.246,1.36,pi/2);
  for(const s of [-1,1]){
    b(s*4.451,2.82,-1.524,.056,.107,7.27,teal);
    b(s*4.45,2.751,-1.053,.059,.029,8.188,gold);
  }
}

export function makeFitness(W){
  const b=(...p)=>W.box('plain',...p);
  const line=(a,b,w,h,c)=>W.beam('metal',W.V(...a),W.V(...b),w,h,c);
  switches(W,.72,5.198,Math.PI,4,{top:3.41});
  sockets(W,4.469,-.6,-Math.PI/2,1,.36);sockets(W,-1.2,5.125,Math.PI,2,.36);
  artwork(W);shell(W,b);frieze(W,b);
  for(const x of mills)treadmill(W,b,line,x);
  freeWeights(W,b,line);
  presses.forEach((x,i)=>station(W,b,line,x,i===0));
  trophyLounge(W,b);
}
