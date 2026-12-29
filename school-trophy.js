// Furnishings observed in the 2019 graduation film. The doorway from
// the weight room is inferred. See docs/school-trophy.md for the fit.
export const trophyViews=[
  [8.52,1.417,2.93,0,0,34.37,{turn:3.6,widen:.46}],
  [9.735,1.218,-1.726,9,-1.2,39,{turn:-8.4,widen:.31}],
  [10.416,1.307,1.696,166,-17.1,32.5]
];
const sides=[-1,1],pi=Math.PI,uv=[[0,0],[1,0],[1,1],[0,1]];
const white='#f6f4ee',silver='#b7bfbe',steel='#a4a79e',charcoal='#2b3439',red='#af353a';
const floorZ=.44,zWall=-4.32;
const yellow='#d2aa4e',blue='#277a8f',teal='#179589';

// The floor picks up warm daylight on the right and contact shadows
// around the furniture. Keep the upper panes in the existing day batch.
function office(W,b,r){
  const {box,art,panel,plane,compact}=W;
  art('tiles',compact?496:784,compact?592:928,(g,w,h)=>{
    g.scale(w/8,h/9.52);
    g.fillStyle='#ab9e84';g.fillRect(0,0,8,9.52);
    for(let i=0;i<14;i++)for(let j=0;j<16;j++){
      const k=Math.floor(7*r());
      g.fillStyle='rgb('+(216+k)+' '+(207+k)+' '+(188+k)+')';
      g.fillRect(i*.6,j*.6,.596,.596);
    }
    const shade=g.createLinearGradient(0,0,8,0);
    for(const [u,c] of [[0,'#32272480'],[.19,'#654f4219'],[.71,'#fffffe0a'],[.98,'#fffbe959'],[1,'#74634833']])
      shade.addColorStop(u,c);
    g.fillStyle=shade;g.fillRect(0,0,8,9.52);
    g.shadowColor='#493c29';g.shadowBlur=w*.026;g.fillStyle='#63514490';
    for(const [x,z,a,d] of [[8.5,.11,2.11,.84],[10.98,4.61,2.89,.98],[11.98,3.91,.84,.87],
      [7.43,-3.983,2.59,.662],[10.038,-3.942,2.44,.749],[11.401,-3.97,.541,.66],
      [12.26,-1.536,.591,2.92],[4.851,-1.46,.461,2.75]])
      g.fillRect(x-a/2-4.6,z-d/2-zWall,a,d);
  });
  plane('tiles',8.6,0,floorZ,8,9.52);
  b(4.55,0,3.17,.139,.017,1.84,silver);
  b(8.6,3.16,floorZ,8,.105,9.52,white);
  for(let j=1;j<=15;j++)b(8.6,3.151,zWall+.6*j,8,.011,.013,'#dddcd4');
  for(let i=1;i<=13;i++)b(4.6+.6*i,3.15,floorZ,.013,.012,9.52,'#d7d7d1');
  for(const x of [5.8,8.2,10.6])for(const z of [-2.52,-.12,2.28,4.08]){
    b(x,3.108,z,1.152,.04,.391,steel);
    for(const s of sides)box('glow',x,3.103,z+s*.108,1.075,.012,.071,white);
  }
  for(const s of sides){
    b(8.6,0,floorZ+s*4.815,8,3.16,.11,white);
    b(8.6,.004,floorZ+s*4.737,8,.106,.045,'#b6b09f');
  }
  b(12.66,0,floorZ,.12,3.16,9.52,white);
  b(11.977,0,-3.81,1.22,3.15,1.021,white);
  b(11.371,.002,-3.81,.042,.089,1.021,steel);
  for(let i=0;i<3;i++){
    const z=-1.857+2.69*i;
    panel('day',12.549,.994,z,2.494,1.836,-pi/2);
    for(const y of [.942,2.29,2.821])b(12.501,y,z,.087,.056,2.586,silver);
    for(const k of [-1.27,0,1.27])b(12.507,.987,z+k,.05,1.836,.048,silver);
    b(12.489,.886,z,.212,.068,2.654,white);
    b(12.443,2.539-.19*i,z,.04,.36+.19*i,2.592,'#d9d4c8');
  }
  // Glazed teal doors with a dark surround and an exit plate.
  const x=5.505;
  b(x,0,-4.269,1.588,2.197,.114,'#642c38');
  for(const s of sides){
    const X=x+s*.368;
    b(X,.018,-4.187,.731,2.108,.062,teal);
    b(X,.994,-4.15,.269,.838,.016,steel);
    box('glow',X,1.008,-4.138,.237,.807,.014,s<0?'#667c77':'#fbffff');
    for(const h of [1.135,1.216])b(X,h,-4.128,.224,.018,.009,s<0?'#485451':'#95aa92');
    box('metal',x+s*.06,.916,-4.123,.062,.056,.085,steel);
  }
  b(x,2.26,-4.248,.423,.191,.122,charcoal);
  panel('cards',x,2.282,-4.177,.385,.139,0,white,tile(0));
  panel('clock',8.881,2.523,-4.26,.318,.318);
  panel('cards',9.923,1.582,-4.263,.723,.525,0,white,tile(1));
  for(const X of [9.697,10.165])b(X,2.089,-4.243,.054,.061,.021,red);
  panel('cards',10.519,1.63,-4.26,.202,.285,0,white,tile(6));
  panel('cards',9.858,2.368,-4.26,.421,.496,0,white,tile(5));
  panel('cards',11.332,1.437,-3.81,.756,1.034,-pi/2,white,tile(7));
  b(11.31,1.946,-4.269,.02,1.201,.023,steel);
}

function tile(i){
  return uv.map(([u,v])=>[(i%4+.005+.99*u)/4,(1-(i>>2)+.005+.99*v)/2]);
}

function artwork({art},r){
  art('cards',768,384,g=>{
    for(let i=0;i<8;i++){
      g.save();g.translate(i%4*192,(i>>2)*192);
      const rect=(color,...q)=>{g.fillStyle=color;g.fillRect(...q)};
      const dot=(color,x,y,r)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
      const text=(c,size,t,x,y)=>{
        g.fillStyle=c;g.font='bold '+size+'px sans-serif';g.textAlign='center';g.fillText(t,x,y,179);
      };
      rect(white,0,0,192,192);
      if(!i){
        rect('#166143',0,0,192,192);text('#dbffbd',74,'出口',96,90);text(white,62,'EXIT',96,156);
      }else if(i===1||i===6){
        rect(steel,0,0,192,192);rect(white,5,6,182,180);
        text(red,19,i===1?'This week':'Practice',96,32);
        ['Volleyball','Badminton','Basketball','Athletics'].forEach((t,j)=>{
          dot(blue,13,53+j*32,4);text(j%2?red:blue,15,t,85,59+j*32);
          rect(steel,148,49+j*32,24,4);rect(steel,148,55+j*32,17,2);
        });
      }else if(i===2){
        rect('#212327',0,0,192,192);
        for(const [j,n] of ['0','1','0','0'].entries()){
          rect('#171922',j*48+2,3,44,183);
          g.save();g.translate(j*48+24,133);g.scale(.442,1);
          text(j===0||j===3?'#ddeb65':white,111,n,0,0);g.restore();
          rect('#151a19',j*48+1,94,45,3);
        }
      }else if(i===5){
        for(let j=0;j<96;j++){
          const a=pi*j/48;
          dot(j%3?red:steel,96+72*Math.cos(a),96+72*Math.sin(a),8);
        }
        text(red,72,'✳',96,113);text(charcoal,14,'WINTER',96,139);
      }else{
        const bg=[blue,'#ebcf94','#9f4667'][i%3];
        rect(bg,0,0,192,192);rect(white,9,11,174,170);
        for(let j=0;j<8;j++){
          const x=23+49*(j%4),y=j<4?133:51;
          dot([red,yellow,blue,teal][j%4],x,y,13);
          rect(bg,x-2,y+11,5,20);
        }
        text(bg,47,i===4?'08':i===3?'TEAM':'PLAY',96,111);
      }
      g.restore();
    }
  });
  // Striped jacquard and the solid sofa material share a weave.
  art('jacquard',256,256,g=>{
    g.fillStyle=white;g.fillRect(0,0,256,256);
    for(let i=0;i<8;i++){
      const x=i*32;
      g.fillStyle='#626870';g.fillRect(x,1,9,120);
      g.fillStyle='#b6b4aa';g.fillRect(x+1,1,7,120);
      for(let j=-1;j<12;j++){
        g.fillStyle='#747177';
        for(let k=0;k<12;k++){
          const q=Math.abs(k-6);
          g.fillRect(x+1+q*.6,j*11+k,1,1);g.fillRect(x+7-q*.6,j*11+k,1,1);
        }
      }
    }
    for(let j=0;j<19400;j++){
      g.fillStyle=j%2?'#fcf6eb35':'#27212e1f';g.fillRect(256*r(),256*r(),2,1);
    }
  });
}

// Press a rounded cloth shell over a padded block. Shared edge samples
// keep the fabric sealed where front, back and gussets meet.
function seats(W,b){
  const cloth=W.buf('jacquard');
  function cushion(x,y,z,w,h,d,col,striped=false,yaw=0,lean=0,pillow=false){
    const R=Math.min(w,h,d)*(pillow?.364:.26),half=[w/2,h/2,d/2],tint=W.lin(col);
    const rotate=a=>a.applyAxisAngle(W.V(1,0,0),lean).applyAxisAngle(W.V(0,1,0),yaw);
    for(let axis=0;axis<3;axis++)for(const sign of sides){
      const u=(axis+1)%3,v=(axis+2)%3;
      const ticks=k=>[-1,-1+R/half[k],0,1-R/half[k],1];
      const grid=ticks(u).map(U=>ticks(v).map(V=>{
        const p=[];
        p[axis]=sign;p[u]=U;p[v]=V;
        const scaled=p.map((q,i)=>q*half[i]),inner=scaled.map((q,i)=>Math.max(R-half[i],Math.min(q,half[i]-R)));
        const n=W.V(...scaled).sub(W.V(...inner)).normalize();
        const bulge=(1-U*U)*(1-V*V)*(pillow?.056:.014);
        const pos=rotate(W.V(...inner).addScaledVector(n,R+bulge)).add(W.V(x,y,z));
        const s=axis===0?p[2]:p[0],t=axis===1?p[2]:p[1];
        const tex=[.5+.492*s,(striped?.758:.254)+.218*t];
        return {p:pos.toArray(),n:rotate(n),tex};
      }));
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        const q=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]];
        const normal=q.reduce((n,a)=>n.add(a.n),W.V(0,0,0)).normalize().toArray();
        cloth.quad(...q.map(a=>a.p),normal,q.map(a=>a.tex),tint);
      }
    }
  }
  for(const s of sides)for(const t of sides){
    b(8.49+s*.927,.004,.1+t*.346,.071,.1,.071,charcoal);
    b(10.98+s*1.283,.004,4.58+t*.381,.083,.09,.096,charcoal);
  }
  // Interior frames under the cloth also give the shared light field a
  // continuous cross section for contact shadows against the cushions.
  b(8.49,.094,.11,1.912,.182,.731,charcoal);
  b(10.98,.092,4.60,2.718,.139,.781,charcoal);
  b(11.799,.092,3.795,.753,.131,.681,charcoal);
  b(11.25,.55,4.51,.192,.211,.153,'#753b2d');
  // Horizontal seat and softly reclined back on the striped sofa.
  const flax='#d5c8ad',aqua='#68c7ca';
  cushion(8.49,.183,.11,2.092,.271,.861,flax,true);
  cushion(8.49,.351,.23,1.706,.182,.641,flax,true);
  cushion(8.49,.623,-.245,1.783,.659,.23,flax,true,0,-.119);
  for(const s of sides)cushion(8.49+s*.91,.366,.159,.254,.473,.845,'#b8a78f',true);

  cushion(10.98,.179,4.609,2.868,.243,.929,aqua);
  for(const s of sides)cushion(10.98+s*1.342,.399,4.611,.206,.574,.986,aqua);
  for(let j=0;j<3;j++){
    const X=10.98+(j-1)*.821;
    cushion(X,.364,4.504,.824,.186,.735,aqua);
    cushion(X,.716,4.906,.825,.642,.286,aqua,false,.063*(j-1),.112);
  }
  cushion(11.799,.173,3.795,.852,.239,.737,aqua);
  cushion(11.799,.363,3.782,.848,.185,.748,aqua);
  cushion(11.91,.565,3.866,.579,.174,.512,'#ece2c5',false,-.31,.117,true);
  cushion(10.073,.735,4.567,.493,.468,.168,'#ad7894',false,-.393,.337,true);
  cushion(10.618,.615,4.312,.474,.306,.225,flax,true,-.324,.452,true);
  // The U-shaped red neck rest lies on the cushions in the reverse view.
  for(let j=0;j<9;j++){
    const a=-2.04+.51*j;
    cushion(11.835+.137*Math.sin(a),.515,4.48+.115*Math.cos(a),.092,.117,.12,red,false,a);
  }
}

// Turn a hollow cup including the inside of the flared lip. Main bands,
// tapered foot, lid and handles vary along the two rows.
function prizes(W,b){
  const mesh=W.buf('metal');
  const profile=[[.11,.157],[.153,.171],[.176,.103],[.203,.067],[.364,.043],[.412,.087],
    [.454,.091],[.5,.067],[.545,.14],[.669,.185],[.838,.215],[.862,.234],[.894,.237],[.898,.208],[.66,.152],[.566,0]];
  function cup(x,y,z,h,k){
    const tint=k%4===0?'#e0e4ed':k%3?'#e0b251':'#c48452',n=W.compact?10:14;
    b(x,y,z,h*.403,h*.147,h*.346,charcoal);
    b(x,y+h*.037,z+h*.175,h*.256,h*.071,.003,'#ebd694');
    const point=(i,[v,r])=>[x+h*r*Math.cos(i*pi*2/n),y+h*v,z+h*r*Math.sin(i*pi*2/n)];
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],d=profile[j],A=d[0]-a[0],B=a[1]-d[1],l=Math.hypot(A,B);
      for(let i=0;i<n;i++){
        const t=(i+.5)*2*pi/n,k=.72+.26*Math.sin(t*4+.32*j)+.133*Math.cos(t*5);
        const flare=Math.pow(Math.max(0,Math.cos(4*t+.04*j)),9);
        const col=W.lin(tint).map(c=>c*k*(j>13?.56:1.24)+flare*.52);
        mesh.quad(point(i,a),point(i+1,a),point(i+1,d),point(i,d),
          [A/l*Math.cos(t),B/l,A/l*Math.sin(t)],uv,col);
      }
    }
    for(const s of sides){
      const at=(u,v,q=0)=>W.V(x+s*h*u,y+h*v,z+h*q);
      const line=(a,d,w,c)=>W.beam('metal',at(...a),at(...d),w*h,w*h,c);
      const handle=[[.178,.66],[.276,.68],[.325,.811],[.286,.855],[.202,.81]];
      for(let i=1;i<handle.length;i++)line(handle[i-1],handle[i],.035,tint);
      if(k%3!==1){
        line([.29,.8],[.34,.179,.071],.036,k%2?blue:red);
        line([.303,.793],[.281,.25,.066],.037,white);
      }
    }
    if(k%3===1){
      W.cyl('metal',x,y+h*.892,z,h*.21,h*.121,tint,12,h*.057);
      W.cyl('metal',x,y+h*1.012,z,h*.033,h*.078,tint,8);
    }
  }
  for(let i=0;i<5;i++)cup(6.562+i*.147,1.893,-3.967,.352+.041*(i%3),i);
  for(let i=0;i<7;i++)cup(9.738+i*.168,.828,-3.841-.09*(i%2),.327+.051*(i*3%4),i+4);
}

function cabinet(W,b){
  const {box,panel}=W;
  // Grey two-part steel cupboard with one of the sliding windows open.
  const x=6.873,z=-3.983;
  b(x,.02,z,.981,.934,.454,steel);
  for(const s of sides){
    b(x+s*.246,.054,z+.241,.475,.87,.033,'#c5c6b8');
    box('metal',x+s*.04,.376,z+.273,.023,.167,.029,silver);
    b(x+s*.478,.95,z,.032,.921,.461,steel);
  }
  b(x,.943,z-.209,.963,.938,.04,'#77807b');
  for(const h of [.95,1.36,1.851])b(x,h,z,.981,.042,.452,'#bcc1b0');
  for(const dx of [-.086,.36])b(x+dx,.992,z+.239,.046,.864,.042,'#c9cbbd');
  b(x+.135,1.018,z+.073,.389,.785,.039,'#82928e');
  for(let k=0;k<3;k++)b(x+.099+.041*k,1.412,z+.114,.04,.317,.197,k===0?charcoal:blue);
  b(x-.281,1.002,z+.042,.268,.104,.22,'#d9d0a9');
  b(x-.27,1.402,z+.074,.21,.038,.124,red);
  b(7.514,.012,z,.303,.69,.436,'#ce6431');b(7.516,.305,z+.22,.189,.193,.009,white);
  // Cooler, paper sign and a projecting header.
  b(8.568,.024,-3.965,.569,1.829,.491,charcoal);
  b(8.568,.127,-3.703,.51,1.527,.05,'#567076');
  b(8.568,1.607,-3.667,.518,.179,.021,blue);
  W.panel('cards',8.566,1.029,-3.659,.328,.47,0,white,tile(6));
  for(let j=0;j<3;j++){
    b(8.57,.2+j*.259,-3.654,.492,.024,.076,steel);
    for(let i=0;i<5;i++){
      const X=8.39+i*.09,Y=.224+j*.259;
      W.cyl('plain',X,Y,-3.657,.029,.184,blue,8);
      W.cyl('plain',X,Y+.065,-3.657,.031,.061,red,8);
      W.cyl('plain',X,Y+.184,-3.657,.019,.027,white,8);
    }
  }
  for(let i=-1;i<2;i++){
    const X=8.57+.148*i;
    box('plain',X,1.85,-3.97,.185,.179,.188,red,0,0,-.218*i);
    b(X,1.93,-3.872,.075,.024,.007,yellow);
  }
  // Filing drawers against the return beside the right-hand wall.
  b(11.097,.006,-3.957,.491,1.485,.564,steel);
  for(let i=0;i<4;i++){
    const Y=.037+i*.359;
    b(11.097,Y,-3.656,.46,.34,.047,'#c6c4b9');
    b(11.097,Y+.178,-3.621,.159,.049,.032,steel);
    b(11.097,Y+.289,-3.626,.022,.024,.019,charcoal);
  }
  for(let i=0;i<5;i++)W.cyl('plain',10.907+i*.093,1.491,-3.777,.043,.13+.027*(i%3),
    [red,white,teal,silver,charcoal][i],8);
  // Table, folding frame and the storage cartons underneath.
  b(9.871,.784,-3.925,1.861,.044,.638,'#c49b63');
  for(const s of sides){
    const X=9.871+s*.859;
    for(const t of sides)b(X,.01,-3.931+t*.24,.032,.775,.032,charcoal);
    b(X,.352,-3.931,.034,.032,.5,charcoal);
    b(9.871,.747,-3.931+s*.25,1.731,.037,.042,charcoal);
  }
  for(let i=0;i<3;i++){
    b(9.48+i*.46,.01,-3.919,.441,.253,.583,'#35865a');
    b(9.48+i*.46,.261,-3.919,.45,.092,.594,white);
    b(9.48+i*.46,.118,-3.619,.18,.069,.019,white);
  }
  b(10.039,.355,-3.959,1.127,.171,.481,'#c6caca');
  // Soft cases below the table and a pair of loose items on the ledge.
  b(10.313,.036,-3.619,.672,.091,.212,charcoal);
  for(const s of sides)b(10.313+s*.065,.086,-3.511,.011,.082,.014,charcoal);
  b(10.313,.158,-3.511,.131,.012,.014,charcoal);
  b(9.444,.425,-3.899,.277,.164,.357,red);
  // Countertop microwave beneath a small flip scoreboard.
  b(9.335,.835,-3.885,.578,.312,.414,'#dcd5b9');
  b(9.292,.878,-3.671,.371,.216,.023,charcoal);
  b(9.284,.904,-3.658,.298,.161,.012,'#485154');
  for(let j=0;j<2;j++)b(9.543,.889+.115*j,-3.661,.046,.046,.025,silver);
  b(9.337,1.15,-3.864,.446,.225,.153,charcoal);
  panel('cards',9.337,1.17,-3.785,.44,.174,0,white,tile(2));
  for(let j=0;j<8;j++)b(9.144+j*.055,1.367,-3.859,.019,.051,.095,charcoal);
}

function display(W,b){
  for(let i=0;i<6;i++){
    const x=9.61+.447*i,y=1.19+.074*Math.sin(i*2.68);
    b(x,y,5.175,.418,.515,.012,i%2?white:steel);
    W.panel('cards',x,y+.014,5.16,.4,.489,pi,white,tile([7,4,3,6,7,3][i]));
    b(x,y+.486,5.153,.071,.023,.008,i%2?yellow:red);
  }
  // Low counters glimpsed at each side of the shot.
  for(const s of sides){
    const x=8.6+s*3.644;
    b(x,.014,-1.368,.587,.736,2.789,steel);
    b(x,.746,-1.368,.67,.05,2.863,white);
    for(let j=0;j<4;j++){
      const z=-2.407+j*.695;
      b(x-s*.3,.054,z,.032,.647,.679,'#e3e2d8');
      b(x-s*.335,.569,z,.063,.028,.121,silver);
      if(s<0&&j<3){
        for(let i=0;i<9;i++){
          const Z=z-.266+i*.061;
          b(x,.796,Z,.269,.316,.057,j===1?'#d4d0be':'#4287ab');
          b(x+.138,.944,Z,.009,.106,.042,white);
          b(x+.14,.83,Z,.009,.021,.019,steel);
        }
      }else for(let i=0;i<3+j;i++)
        b(x,.796+.018*i,z,.311,.018,.426,i%2?white:'#ceaf87',.052*Math.sin(i));
    }
  }
}

export function trophyLounge(W,b){
  let seed=557;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  artwork(W,r);
  office(W,b,r);
  cabinet(W,b);
  prizes(W,b);
  seats(W,b);
  plush(W);
  display(W,b);
}

// The film only resolves a dark plush body and small paws. This little
// bear is an original toy, resting against one of the loose seat backs.
function plush(W){
  const mesh=W.buf('jacquard'),brown='#683b2b',oat='#b17a50';
  function part(x,y,z,w,h,d,tint,angle=0,n=10){
    const col=W.lin(tint),m=n*.5;
    const c=Math.cos(angle),s=Math.sin(angle);
    const point=(a,t,surface)=>{
      const u=Math.cos(t)*Math.cos(a),v=Math.sin(t),l=Math.cos(t)*Math.sin(a);
      if(!surface)return [w*u*c-h*v*s+x,w*u*s+h*v*c+y,d*l+z];
      return W.V(u*c/w-v*s/h,u*s/w+v*c/h,l/d).normalize().toArray();
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=i*2*pi/n,b=(i+1)*2*pi/n,t=j*pi/m-pi/2,q=(j+1)*pi/m-pi/2;
      const tex=uv.map(([u,v])=>[(i+u)/n,.02+.434*(j+v)/m]);
      mesh.quad(point(a,t),point(b,t),point(b,q),point(a,q),point((a+b)*.5,(t+q)*.5,true),
        tex,col,undefined,[.85,.85,1,1]);
    }
  }
  part(11.265,.683,4.53,.215,.245,.163,brown,-.089,16);
  part(11.254,.964,4.526,.192,.174,.173,brown,.035,16);
  part(11.252,.907,4.389,.116,.088,.074,oat);
  part(11.252,.928,4.324,.042,.025,.019,'#211d1c');
  for(const s of sides){
    part(11.254+s*.135,1.083,4.557,.077,.079,.05,brown);
    part(11.254+s*.136,1.081,4.522,.049,.056,.018,oat);
    part(11.248+s*.077,.996,4.37,.018,.018,.012,'#181916',0,8);
    part(11.247+s*.077,1.001,4.358,.005,.005,.004,white,0,6);
    part(11.256+s*.126,.541,4.362,.109,.087,.135,brown);
    part(11.256+s*.126,.546,4.246,.075,.064,.024,oat);
    part(11.263+s*.207,.71,4.479,.088,.142,.081,brown,s*.442);
  }
}
