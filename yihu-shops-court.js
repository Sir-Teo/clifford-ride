// The road climbs westward more steeply than the thresholds. Keep the
// edges of the parking strip in road coordinates, the terrace in shop space.
import {shopPoint,axis,shopFront,yaw,brick} from './yihu-shops-plan.js';

const ink='#302928',white='#e6dfd3',up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
function paving({ground,buf,box}){
  const batch=buf('plain',563,923);
  function strip(a,b,start,end,h,m,col){
    const B=buf(m,(a+b)/2,923),n=Math.ceil((b-a)*1.41),k=6;
    const p=(i,j)=>{
      const x=a+(b-a)*i/n,z=start(x)+(end(x)-start(x))*j/k;
      return [x,ground(x,z)+h,z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      const tex=q.map(([x,,z])=>m==='yihuBond'?[(x+z)/4.66,(z-x)/4.66]:[x*.8,z*.8]);
      B.quad(...q,up,tex,col);
    }
  }
  const edge=d=>x=>axis(x)+d;
  strip(...brick,edge(-2.753),edge(2.756),.164,'yihuBond',[.957,.931,.886]);
  strip(542.1,591.4,edge(2.71),edge(5.24),.12,'lane',[.397,.379,.338]);
  strip(579.22,591.4,edge(5.24),edge(8.88),.12,'lane',[.279,.266,.174]);
  // The kerb, slab and exposed ends of the tiles meet without stretching
  // the grout into long stripes where the paving narrows beside the café.
  strip(542.1,579.22,edge(5.24),x=>shopFront(x)+.2,.223,'plain',[.179,.121,.078]);
  const n=131,w=(579.22-542.1)/n;
  for(let i=0;i<n;i++){
    const a=542.1+i*w,b=a+w,x=(a+b)/2,z=axis(x)+5.24;
    const alpha=x<564.6?.02838:.06;
    box('plain',x,ground(x,z)+.059,z,w+.009,.192,.118,i%3?'#887768':'#776f65',alpha);
    const pos=(u,j,o)=>{
      const v=Math.min(axis(u)+5.306+j*.274+o,shopFront(u)+.19);
      return [u,ground(u,v)+.23,v];
    };
    for(let j=0;j<15&&z+.075+j*.274<shopFront(x)+.18;j++){
      const f=.91+.09*Math.sin(i*43+j);
      batch.quad(pos(a+.006,j,0),pos(a+.006,j,.264),pos(b-.006,j,.264),pos(b-.006,j,0),up,uv,
        [.687*f,.525*f,.345*f]);
    }
  }
  for(const x of [542.1,579.22]){
    const len=shopFront(x)+.2-axis(x)-5.24;
    for(let i=0;i<5;i++){
      const z=axis(x)+5.24+len*(i+.5)/5;
      box('plain',x,ground(x,z)-.066,z,.081,.296,len/5+.001,'#978269');
    }
  }
  for(let j=0;j<10;j++)for(let i=0;i<34;i++){
    const x=579.43+i*.351,z=axis(x)+5.443+j*.351;
    const p=(u,v)=>[x+u,ground(x+u,z+v)+.128,z+v];
    batch.quad(p(-.128,0),p(0,.125),p(.128,0),p(0,-.125),up,uv,[.084,.121,.036]);
  }
  for(const x of [579.66,582.48,585.31,588.13,590.96]){
    const z=axis(x)+5.349;
    for(let i=0;i<6;i++)box('metal',x,ground(x,z)+.119+i*.115,z,.067,.116,.067,i%2?'#d7aa3c':ink);
  }
  const x=581.167,z=axis(x)+3.13,y=ground(x,z)+.121;
  box('metal',x,y,z,.777,.022,.536,ink,.06);
  for(let i=-6;i<=6;i++)box('metal',x+i*.056,y+.021,z-i*.0034,.033,.009,.514,'#807b74',.06);
}

function patio({box,ground,walls,solid,cyl,buf,lin},items){
  // Criss-cross timber screen runs under the café windows and returns
  // along the outside of the wine terrace.
  function lattice(x,z,n,w,a){
    const c=Math.cos(a),s=Math.sin(a);
    const p=u=>[x+u*c,z-u*s];
    const B=buf('plain',x,z),col=lin(white),cells=Math.round(w/.115),pitch=w/cells;
    for(let j=0;j<=n;j++){
      const [X,Z]=p(j*w);
      box('plain',X,ground(X,Z)+.222,Z,.071,.814,.073,white,a);
      if(j===n)continue;
      const [u,v]=p((j+.5)*w),y=ground(u,v)+.267;
      for(const [h,k] of [[.117,.036],[.597,.133]])box('plain',u,y+h,v,w+.017,k,.093,white,a);
      // Four pitches per diagonal. Clip the outer diamonds into the
      // posts and keep the two directions on separate planes.
      for(let i=-3;i<cells;i++)for(const side of [-1,1]){
        const d=.018+.007*side;
        const point=(k,r)=>{
          const t=side*(k-cells/2)*pitch+r;
          return [u+t*c+d*s,y+.143+(k-i)*.116,v-t*s+d*c];
        };
        const l=Math.max(0,i),h=Math.min(cells,i+4);
        B.quad(point(l,-.017),point(l,.017),point(h,.017),point(h,-.017),[s,0,c],uv,col);
      }
      box('hedge',u-.151*s,y+.16,v-.151*c,w,.638,.297,'#455527',a);
      walls.push([X,Z,...p((j+1)*w)]);
    }
  }
  // The planter divides two short runs. Keep the eastern end off the door mat.
  lattice(...shopPoint(27.19,.832),1,.83,yaw);
  lattice(...shopPoint(25.68,.832),3,1.04,yaw);
  // Face west past the bins, keeping the foliage on the table side.
  lattice(544.61,925.62,2,1.24,-Math.PI/2);
  for(const u of [4.38,8.57,13.2,22.16,26.03,29.61]){
    const [x,z]=shopPoint(u,.622),y=ground(x,z)+.229;
    cyl('plain',x,y,z,.206,.436,'#904b31',10,.307);
    cyl('plain',x,y+.397,z,.32,.103,'#af6548',10,.318);
    cyl('plain',x,y+.498,z,.278,.032,'#483128',10);
    items.push({k:2,x,z,s:.84,lift:.702,c:[.712,.864,.312]});
    solid(x,z,.444,.44);
  }
  const x=546.62,z=926.421,y=ground(x,z)+.223;
  cyl('metal',x,y,z,.048,2.864,ink,9);
  cyl('plain',x,y+2.26,z,1.48,.493,'#543739',8,.537);
  cyl('plain',x,y+2.75,z,.539,.294,'#4c3037',8,.038);
  cyl('plain',x,y+2.142,z,1.48,.119,'#3c2930',8);
  cyl('metal',x,y+.74,z,.511,.071,'#423032',14);
  solid(x,z,1.02,1.02);
  for(const s of [-1,1]){
    const u=x+s*.908;
    box('metal',u,y+.419,z,.388,.065,.425,ink);
    box('metal',u+s*.206,y+.426,z,.041,.46,.422,ink);
    for(const t of [-1,1])for(const k of [-1,1])box('metal',u+t*.169,y-.032,z+k*.17,.042,.463,.044,ink);
  }
  const [u,v]=shopPoint(7.56,.575),Y=ground(u,v)+.229;
  cyl('metal',u,Y,v,.041,2.865,ink);
  cyl('plain',u,Y+.56,v,.204,1.969,'#214936',9,.105);
  cyl('plain',u,Y+2.52,v,.157,.397,'#31503d',9,.029);
}

// The marker by the white saloon is square. Its three diagonal red
// bands meet at the corners, below a black cap.
function marker({buf,ground,box,cyl,solid},x,z){
  const base=ground(x,z)+.12,B=buf('plain',x,z);
  box('plain',x,base,z,.358,.087,.358,ink);
  const corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
  const point=(i,j)=>{
    const h=j===0?.08:j===7?.63:.118+j*.068+(i%2?.034:-.034);
    const [a,b]=corners[i],r=.142-.108*h;
    return [x+a*r,base+h,z+b*r];
  };
  for(let i=0;i<4;i++){
    const k=(i+1)%4,[a,b]=corners[i],[c,d]=corners[k];
    for(let j=0;j<7;j++)
      B.quad(point(i,j),point(k,j),point(k,j+1),point(i,j+1),
        [(a+c)/2,.108,(b+d)/2],uv,j%2?[.465,.018,.018]:[.82,.794,.731]);
  }
  box('plain',x,base+.625,z,.168,.06,.168,ink);
  cyl('plain',x,base+.685,z,.042,.068,ink,7,.024);
  solid(x,z,.328,.328);
}

export function shopCourt(W){
  const {ground,box,cyl,solid}=W,items=[];
  paving(W);patio(W,items);
  for(const [i,x] of [545.236,555.09,566.26,574.02].entries()){
    const z=axis(x)+5.973,y=ground(x,z);
    box('plain',x,y+.133,z,1.092,.124,1.136,'#695844');
    box('hedge',x,y+.251,z,1.03,.086,1.041,'#4f5f2d');
    items.push({x,z,k:0,s:i===0||i===3?.857:.587,crown:i%2,stretch:.935,lift:.239});
  }
  for(const [first,offset,grey] of [[542.439,4.699,2],[579.604,3.029,1]]){
    for(let j=0;j<3;j++){
      const x=first+.634*j,z=axis(x)+offset,y=ground(x,z)+.12;
      const col=j===grey?'#2d3334':'#175394';
      for(const [h,w,d,H] of [[.07,.489,.531,.803],[.782,.542,.576,.136],[.923,.572,.616,.061]])
        box('plain',x,y+h,z,w,H,d,col,.06);
      box('plain',x,y+.665,z-.28,.122,.104,.024,'#b3c6d3');
      for(const s of [-1,1])cyl('metal',x+s*.203,y,z+.203,.079,.171,ink,8);
      solid(x,z,.461,.492);
    }
  }
  marker(W,556.34,axis(556.34)+3.81);
  // Looking west past the white saloon, a dark scooter stands against
  // the kerb between the two cars, separate from the delivery pair.
  items.push({k:5,x:550.02,z:axis(550.02)+4.64,s:-1.39,c:[.032,.036,.045]});
  // Two delivery bikes, the menu board and the two dark strips leading
  // in from the dropped pavement. Keep the lettering out of the poster.
  for(const [i,x] of [575.14,578.24].entries()){
    const z=axis(x)+3.965;
    items.push({x,z,k:5,s:i?.16:-.203,c:i?[.044,.052,.059]:[.381,.024,.019]});
    const y=ground(x,z-.5)+.12;
    for(const [h,w,H,c] of [[.746,.567,.435,white],[1.135,.613,.063,ink],[1.207,.576,.063,white]])
      box('plain',x,y+h,z-.523,w,H,.519,c);
    box('metal',x,y+.91,z-.795,.124,.046,.033,ink);
  }
  for(const x of [572.37,576.32]){
    const z=(shopFront(x)+axis(x)+5.284)/2,d=shopFront(x)-axis(x)-5.3;
    for(let i=-4;i<=4;i++){
      const v=z+i*d/9;
      box('plain',x,ground(x,v)+.228,v,1.237,.028,d/9+.01,'#393235',.064);
    }
  }
  const x=575.161,z=axis(x)+5.64,y=ground(x,z)+.23;
  box('metal',x,y,z,.633,1.014,.046,ink,.34,.12);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const u=(j-.5)*.252;
    box('plain',x+u*.943-.025,y+.267+i*.245,z-.106-u*.333+.032*i,.222,.171,.031,i%2?'#deb078':'#a43929',.34,.12);
  }
  solid(x,z,.549,.333);
  for(let i=0;i<9;i++)items.push({k:2,x:579.76+i*1.349,z:927.9-.1*i,s:1.43,c:[.598,.79,.283]});
  for(const [x,z] of [[580.92,929.63],[587.45,928.94],[543.16,930.3]])items.push({k:0,x,z,s:.949,crown:1});
  return items;
}
