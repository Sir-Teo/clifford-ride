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
    if(s<0)b(X,1.008,-4.138,.237,.807,.014,'#667c77');
    else panel('day',X,1.008,-4.131,.237,.807,0,white,[[.3,.1],[.38,.1],[.38,.9],[.3,.9]]);
    for(const h of [1.135,1.216])b(X,h,-4.128,.224,.018,.009,s<0?'#485451':'#95aa92');
    box('metal',x+s*.054,.916,-4.123,.061,.058,.082,steel);
    for(const y of [.212,1.986])box('metal',x+s*.732,y,-4.151,.029,.141,.023,silver);
  }
  b(x+.359,.008,-4.154,.7,.013,.019,'#dfe6df');
  b(x,2.26,-4.248,.423,.191,.122,charcoal);
  panel('cards',x,2.282,-4.177,.385,.139,0,white,tile(0));
  panel('clock',8.881,2.523,-4.26,.318,.318);
  panel('cards',9.923,1.582,-4.263,.723,.525,0,white,tile(1));
  b(9.93,1.572,-4.245,.164,.034,.076,charcoal);
  b(9.93,1.605,-4.219,.121,.015,.027,white);
  // Two folded red bows clip to the top edge of the weekly board.
  const bows=W.buf('plain');
  for(const X of [9.697,10.165]){
    const k=bows.v(X,2.125,-4.205,0,0,1,0,0,...W.lin('#e49649'));
    for(let i=0;i<16;i++){
      const a=i*pi/8,r=i%2?.031:.061;
      bows.v(X+Math.cos(a)*r,2.125+Math.sin(a)*r,-4.24,0,0,1,0,0,...W.lin(i%2?'#811632':red));
      bows.tri(k,k+i+1,k+(i+1)%16+1);
    }
  }
  panel('cards',10.519,1.63,-4.26,.202,.285,0,white,tile(6));
  panel('cards',9.858,2.368,-4.26,.421,.496,0,white,tile(5));
  b(11.349,1.42,-3.81,.028,1.068,.79,charcoal);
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
        rect('#084630',0,0,192,192);
        const green='#adf4cd';
        g.font='bold 62px sans-serif';g.textAlign='center';
        g.fillStyle=green;g.fillText('出口',30,132,52);g.fillText('EXIT',160,132,56);
        rect(green,62,22,62,137);rect('#084630',67,32,52,127);dot(green,101,53,12);
        g.strokeStyle=green;g.lineWidth=10;g.beginPath();
        g.moveTo(69,94);g.lineTo(84,66);g.lineTo(111,91);g.lineTo(128,91);
        g.moveTo(97,77);g.lineTo(82,111);g.lineTo(109,123);g.lineTo(127,165);
        g.moveTo(84,111);g.lineTo(74,143);g.lineTo(52,165);
        g.stroke();
      }else if(i===1){
        // The filmed board resolves the weekday grid and red and black
        // handwriting. Fill indistinct entries with sample activities.
        rect(steel,0,0,192,192);rect(white,5,6,182,180);dot(yellow,72,21,5);
        const sport=['','Ultimate Frisbee','Volleyball','Badminton','Basketball'];
        for(const [j,day] of ['Mon','Tue','Wed','Thu','Fri'].entries()){
          const y=20+34*j;
          rect('#bec9cc',6,y+17,180,1);dot(blue,11,y,4);text(charcoal,11,day,31,y+5);
          g.save();g.translate(49,y);g.rotate(.055*Math.sin(j*7));g.fillStyle=j%2?red:charcoal;
          g.textAlign='left';g.font='italic 17px cursive';g.fillText(sport[j],0,5,127);g.restore();
        }
        text(red,14,'Cougars',151,24);
      }else if(i===6){
        rect(steel,0,0,192,192);rect(white,5,6,182,180);
        text(red,19,'Practice',96,32);
        ['Volleyball','Badminton','Basketball','Athletics'].forEach((t,j)=>{
          dot(blue,13,53+j*32,4);text(j%2?red:blue,15,t,85,59+j*32);
          rect(steel,148,49+j*32,24,4);rect(steel,148,55+j*32,17,2);
        });
      }else if(i===2){
        rect('#212327',0,0,192,192);
        for(const [j,n] of ['0','1','0','0'].entries()){
          const outer=j===0||j===3;
          rect('#13151a',j*48+2,3,44,outer?183:144);
          g.save();g.translate(j*48+24,outer?144:111);g.scale(outer?.442:.57,1);
          text(outer?'#deec69':white,outer?139:102,n,0,0);g.restore();
          rect('#151a1955',j*48+1,outer?94:73,45,3);
        }
      }else if(i===5){
        // Small foil holiday decoration, hanging above the calendar.
        dot(red,102,63,58);dot(red,150,55,26);dot(white,163,81,15);
        for(let j=0;j<40;j++){
          const a=pi*j/20,X=96+69*Math.cos(a),Y=117+56*Math.sin(a);
          dot(j%2?silver:'#908282',X,Y,15);dot(white,X,Y,10);
        }
        dot('#edb39f',89,76,49);
        for(let j=0;j<9;j++)dot('#e1ded4',42+j*12,42-14*Math.sin(j*pi/8),14);
        for(const s of sides){
          dot(charcoal,89+s*20,69,5);dot('#ce6d62',89+s*33,85,10);dot(white,89+s*15,101,20);
        }
        dot('#ad3934',89,83,9);text(red,28,'Merry',95,140);
      }else if(i===7){
        for(const [j,t] of ['PRC','GISSA'].entries()){
          const x=j*96;
          rect(j?'#94485b':'#37647e',x,0,96,192);text(white,19,t,x+48,31);
          for(let k=0;k<5;k++){
            dot('#efe0bd',x+16,56+k*28,8);
            rect('#e8d3ba',x+32,53+k*28,44,3);rect(white,x+32,60+k*28,23,2);
          }
        }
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
        rotate(n);
        return cloth.v(pos.x,pos.y,pos.z,n.x,n.y,n.z,...tex,...tint);
      }));
      // Shared normals keep the padding round without more faces.
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        const q=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]];
        if(sign<0)q.reverse();
        cloth.tri(q[0],q[1],q[2],q[0],q[2],q[3]);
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
  // The reverse shot shows a single curved neck rest. Share the rings
  // of its fabric tube and round the two tips over the seat.
  const count=16,n=10,start=cloth.nv,col=W.lin('#c22c43');
  for(let i=0;i<=count;i++){
    const a=(i-count/2)*.312,s=Math.sin(a),c=Math.cos(a);
    const t=Math.min(i,count-i),d=t===0?0:t===1?.78:1;
    for(let j=0;j<n;j++){
      const u=j*2*pi/n,h=Math.sin(u),r=Math.cos(u);
      const v=W.V(s*r,h,c*r);
      if(!t)v.set(c,0,-s).multiplyScalar(i?1:-1);
      cloth.v(11.835+(.137+.052*d*r)*s,.515+.061*d*h,4.48+(.115+.052*d*r)*c,
        v.x,v.y,v.z,i/count,.04+.37*j/n,...col);
      if(!i)continue;
      const x=start+i*n+j,y=start+i*n+(j+1)%n;
      if(i>1)cloth.tri(x-n,y-n,x);
      if(i<count)cloth.tri(y-n,y,x);
    }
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
    // Rings share their normals and highlights, so the bowl stays round.
    const first=mesh.nv,last=profile.length-1;
    for(let j=0;j<=last;j++){
      const [v,r]=profile[j],a=profile[Math.max(0,j-1)],d=profile[Math.min(last,j+1)];
      const A=d[0]-a[0],B=a[1]-d[1],l=Math.hypot(A,B);
      for(let i=0;i<n;i++){
        const t=i*2*pi/n,c=Math.cos(t),s=Math.sin(t);
        const k=.78+.2*Math.sin(t*2+.21*j)+.1*Math.cos(t*3);
        const flare=Math.pow(Math.max(0,Math.cos(2*t+.051*j)),6);
        mesh.v(x+h*r*c,y+h*v,z+h*r*s,A/l*c,B/l,A/l*s,0,0,
          ...W.lin(tint).map(q=>q*k*(j>12?.56:1.24)+flare*.4));
      }
    }
    for(let j=0;j<last;j++)for(let i=0;i<n;i++){
      const a=first+j*n+i,c=first+j*n+(i+1)%n;
      mesh.tri(a,a+n,c,c,a+n,c+n);
    }
    for(const s of sides){
      const at=(u,v,q=0)=>W.V(x+s*h*u,y+h*v,z+h*q);
      const line=(a,d,w,c)=>W.beam('metal',at(...a),at(...d),w*h,w*h,c);
      const handle=[[.178,.66],[.276,.68],[.325,.811],[.286,.855],[.202,.81]];
      for(let i=1;i<handle.length;i++)line(handle[i-1],handle[i],.035,tint);
      // Striped ribbons fold back towards the plinth below the handles.
      for(const t of sides){
        const c=W.lin(t===1?'#e7e0ce':k%3?'#ae3449':'#626193');
        const p=(u,j)=>{
          const v=[.802,.65,.202+.038*t][j];
          const x=j?.282+.037*Math.sin(2.83*j+k):.32;
          return at(x+.018*(u+t),v,[.006,.062,.11][j]).toArray();
        };
        for(let j=0;j<2;j++)mesh.quad(p(-1,j),p(1,j),p(1,j+1),p(-1,j+1),
          [0,.124,.992],uv,c,undefined,[1,.62,.78,.95]);
      }
    }
    if(k%3===1){
      W.cyl('metal',x,y+h*.892,z,h*.21,h*.121,tint,12,h*.057);
      W.cyl('metal',x,y+h*1.012,z,h*.033,h*.078,tint,8);
    }
  }
  for(let i=0;i<5;i++)cup(6.536+i*.168,1.893,-3.888-.168*(i%2),.352+.041*(i%3),i===2?8:i);
  for(let i=0;i<7;i++)cup(9.741+i*.156,.828,-3.832-.169*(i%2),.327+.051*(i*3%4),i+4);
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
  // A second little scoreboard is visible through the sliding window.
  b(x+.16,1.402,z+.11,.356,.227,.105,charcoal);
  panel('cards',x+.106,1.432,z+.166,.106,.164,0,silver,tile(2).map(([u,v])=>[.5+(u-.5)*.25,v]));
  for(const X of [x+.192,x+.233])panel('glow',X,1.65,z+.198,.011,.201,0,'#bccbc6');
  b(x+.12,1.005,z+.103,.294,.044,.197,'#d5d3b4');
  b(x-.281,1.002,z+.042,.268,.081,.22,'#d9d0a9');
  for(const s of sides)b(x-.281+.064*s,1.083,z+.044,.073,s===1?.122:.053,.067,s===1?steel:charcoal);
  b(x-.27,1.402,z+.074,.21,.038,.124,red);
  b(7.514,.012,z,.303,.69,.436,'#ce6431');b(7.516,.443,z+.22,.118,.084,.009,white);
  b(7.815,.012,z,.271,.437,.37,'#d1b533');b(7.815,.321,z+.19,.188,.057,.012,charcoal);
  // Cooler, paper sign and a projecting header.
  b(8.568,.024,-3.965,.569,1.829,.491,charcoal);
  b(8.568,.127,-3.703,.51,1.527,.05,'#567076');
  b(8.568,1.607,-3.667,.518,.179,.021,blue);
  box('glow',8.568,1.679,-3.654,.417,.024,.013,'#fcfdf7');
  b(8.568,1.777,-3.692,.51,.049,.067,'#457986');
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
  for(let i=0;i<3;i++)W.cyl('plain',10.907+i*.093,1.491,-3.777,.043,.13+.027*(i%3),
    [red,white,teal][i],8);
  // Two crinkled packets lean back towards the framed notice.
  for(const s of sides){
    const X=11.211+s*.059,Z=-3.901+s*.11;
    box('plain',X,1.49,Z,.161,.24,.136,'#a63544',.45*s,.14,-.243);
    box('plain',X+.032,1.701,Z+.019,.166,.049,.072,charcoal,.45*s,.14,-.243);
    box('plain',X-.079,1.554,Z+.059,.071,.059,.083,'#dcaf62',.45*s,.14,-.243);
  }
  // Table, folding frame and the storage cartons underneath.
  b(9.871,.784,-3.925,1.861,.044,.638,'#c49b63');
  for(const s of sides){
    const X=9.871+s*.859;
    for(const t of sides)b(X,.01,-3.931+t*.24,.032,.775,.032,charcoal);
    b(X,.352,-3.931,.034,.032,.5,charcoal);
    W.beam('metal',W.V(X,.565,-3.691),W.V(X-s*.315,.761,-3.691),.027,.029,charcoal);
    b(9.871,.747,-3.931+s*.25,1.731,.037,.042,charcoal);
  }
  for(let i=0;i<3;i++){
    const u=9.556+i*.458;
    b(u,.01,-3.919,.441,.253,.583,'#35865a');
    b(u,.261,-3.919,.45,.092,.594,white);
    b(u,.118,-3.619,.18,.069,.019,white);
    b(u,.353,-4.034,.434,.104,.351,'#318150');
    b(u,.457,-4.034,.45,.128,.361,white);
    b(u,.494,-3.849,.17,.049,.018,silver);
  }
  // The black bag rests on the row of lids and its loop hangs over the edge.
  b(10.313,.353,-3.729,.642,.11,.228,charcoal);
  for(const s of sides)b(10.313+s*.065,.247,-3.608,.014,.184,.014,charcoal);
  b(10.313,.24,-3.608,.139,.014,.014,charcoal);
  b(9.195,.007,-3.899,.238,.547,.357,red);
  b(9.195,.554,-3.899,.191,.041,.263,'#782330');
  for(const s of sides){
    const X=10.196+s*.236;
    box('plain',X,.828,-3.716,.331,.018,.182,'#979189',.08*s);
    box('plain',X,.847,-3.717,.309,.005,.17,'#e5e3d8',.133*s);
  }
  // Two small flasks fill the gap between the oven and the first trophy.
  for(const s of sides){
    const X=9.693+.041*s;
    W.cyl('metal',X,.828,-3.693,.034,.189,s<0?silver:charcoal,8);
    W.cyl('plain',X,1.017,-3.693,.022,.036,blue,8);
  }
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
