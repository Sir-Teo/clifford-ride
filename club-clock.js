// West entrance. The filename in the venue listing suggests 25 Oct
// 2025. Actual image capture date unknown. https://huodong.com/venue/detail/ancavf
// Heights, projection, horizontal station and fixed dial time estimated
// from the arch, door, upper panes and the opposite end of the footbridge.
const axis=-808.7,back=635.46,pi=Math.PI,ry=-pi/2;
const cream='#eceae1',trim='#fffdf2',sand='#c5baa8',steel='#394449',
  stone='#bdb8aa',gold='#ccaa69',bronze='#796345',dark='#232d30';
const point=(u,y,v)=>[back-v,y,axis+u];
const uv=[[0,0],[1,0],[1,1],[0,1]];

function dial(g,w,h){
  // The face and the two hands are separate from the metal case.
  g.save();g.translate(w/2,h/2);g.scale(w/2,h/2);
  const sky=g.createLinearGradient(-.35,-1,.3,1);
  sky.addColorStop(0,'#a9b8af');sky.addColorStop(.53,'#c8dbd2');sky.addColorStop(1,'#92a9a4');
  const circle=(r)=>{g.beginPath();g.arc(0,0,r,0,2*pi)};
  circle(1);g.fillStyle=sky;g.fill();
  g.strokeStyle='#708887';g.lineWidth=.008;
  for(const r of [.976,.942,.703,.46]){circle(r);g.stroke()}
  for(let i=0;i<60;i++){
    g.fillStyle=i%5?'#657a79':'#364647';
    g.fillRect(-.005,-.971,.01,i%5?.025:.05);
    g.rotate(pi/30);
  }
  g.scale(.001,.001);g.fillStyle='#263b42';g.font='bold 183px Georgia, serif';
  g.textAlign='center';g.textBaseline='middle';
  for(const mark of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
    g.fillText(mark,0,-818);
    g.rotate(pi/6);
  }
  g.restore();
}

function title(g,w,h,zh,en,crest){
  g.save();g.scale(w/860,h/(crest?345:168));
  const gilt=g.createLinearGradient(0,0,50,crest?345:168);
  for(const [t,c] of [[0,'#ffedcc'],[.28,'#ceae77'],[.6,'#fff0ca'],[1,'#c9a26b']])
    gilt.addColorStop(t,c);
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=gilt;g.strokeStyle='#62482b';g.lineWidth=1.7;
  g.lineJoin='round';g.shadowColor='#372b25';g.shadowOffsetY=3;g.shadowOffsetX=-2;g.shadowBlur=2;
  if(crest){
    // Gilded diamond, three pointed lotus leaves and twin wave strokes.
    g.save();g.translate(430,90);g.scale(1.17,1.08);
    g.beginPath();g.moveTo(-99,0);g.lineTo(0,-80);g.lineTo(89,-5);
    g.quadraticCurveTo(32,-12,15,8);
    g.bezierCurveTo(-20,31,-29,-15,-48,7);
    g.quadraticCurveTo(-20,7,-12,35);g.lineTo(18,52);
    g.lineTo(0,75);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(-58,-8);g.lineTo(-47,-38);g.lineTo(-19,-25);
    g.lineTo(0,-52);g.lineTo(19,-25);g.lineTo(47,-38);g.lineTo(58,-17);
    g.quadraticCurveTo(4,19,-58,-8);g.fillStyle='#ebc88b';g.fill();g.stroke();
    for(let j=0;j<2;j++){
      g.beginPath();g.moveTo(18,21+j*13);g.bezierCurveTo(44,26+j*13,43,-4+j*13,89,4+j*13);
      g.lineWidth=7;g.strokeStyle='#c19e64';g.stroke();
    }
    g.restore();g.translate(0,176);
  }
  // Both signs have widely tracked raised Chinese characters.
  const step=792/zh.length,height=crest?89:79;
  g.font='800 '+height+'px "Noto Sans CJK SC",sans-serif';
  for(let i=0;i<zh.length;i++){
    const x=430+(i-(zh.length-1)*.5)*step;
    g.fillText(zh[i],x,55);g.strokeText(zh[i],x,55);
  }
  g.font='bold 58px Georgia,serif';
  g.fillText(en,430,133,823);g.strokeText(en,430,133,823);
  g.restore();
}

// Small openwork squares in the plaster either side of the upper name.
function sunburst(b,q,lin,u){
  const y=47.81;
  b(u,y-.604,.309,1.197,1.208,.155,trim);
  for(const s of [-1,1]){
    b(u+s*.517,y-.531,.408,.047,1.062,.056,steel,'metal');
    b(u,y+s*.507-.023,.411,1.006,.046,.055,steel,'metal');
  }
  for(let j=0;j<4;j++)
    b(u,y-.018,.429,j%2?1.396:1.011,.036,.041,steel,'metal',j*pi/4);
  const ring=(t,r)=>point(u+r*Math.cos(t),y+r*Math.sin(t),.454);
  for(let j=0;j<24;j++){
    const a=j*pi/12,c=(j+1)*pi/12;
    q.quad(ring(a,.236),ring(a,.19),ring(c,.19),ring(c,.236),[-1,0,0],uv,lin(steel));
  }
}

// Build the deep semicircular recess from its section. Horizontal
// joints terminate at the radial reveal rather than crossing the dial.
function arch({lin,buf}){
  const q=buf('plain',back,axis);
  const centre=42.79,outer=3.10;
  const pointAt=(a,r,d)=>point(Math.cos(a)*r,centre+Math.sin(a)*r,d);
  const section=[[2.53,.31],[2.53,.54],[2.72,.54],[2.72,.79],[3.1,.79]];
  for(let j=0;j<40;j++){
    const a=pi*j/40,b=pi*(j+1)/40,c=(a+b)/2;
    for(let i=1;i<section.length;i++){
      const [r,d]=section[i-1],[R,D]=section[i];
      const n=r===R?[0,-Math.sin(c),-Math.cos(c)]:[-1,0,0];
      q.quad(pointAt(a,r,d),pointAt(b,r,d),pointAt(b,R,D),pointAt(a,R,D),
        n,uv,lin(r===R?sand:trim));
    }
    q.quad(pointAt(a,outer,.79),pointAt(b,outer,.79),point(outer*Math.cos(b),49.97,.79),
      point(outer*Math.cos(a),49.97,.79),[-1,0,0],uv,lin(cream));
  }
}

// The photo shows a deep grid of frosted lights and a separate clear
// strip fixed to the front beam. The narrow edges of each pane are
// buried in its glazing bars, so only the broad faces need triangles.
function canopy(b,buf,lin){
  const glass=buf('foyer',back,axis);
  const pitch=1.38,span=8*pitch,depth=.564,start=.419,lip=start+6*depth;
  const white=buf('white',back,axis);
  for(let i=-4;i<=4;i++){
    const u=i*pitch;
    b(u,36.837,(start+lip)/2,.098,.192,lip-start,'#938f84','metal');
    if(i===4)continue;
    for(let j=0;j<6;j++){
      const v=start+j*depth;
      const pane=(x,d)=>point(x,36.961,d);
      glass.quad(pane(u,v),pane(u+pitch,v),pane(u+pitch,v+depth),pane(u,v+depth),
        [0,1,0],uv,lin((i+j)%3?'#d3ddd4':'#c7d4cb'));
    }
    // Divided windscreen with a pair of dark clips at each joint.
    const face=(x,y)=>point(x,y,lip+.029);
    glass.quad(face(u+.008,37.024),face(u+pitch-.008,37.024),
      face(u+pitch-.008,37.318),face(u+.008,37.318),[-1,0,0],uv,lin('#a3b9b5'));
    for(const x of [u+.063,u+pitch-.063])
      b(x,36.987,lip+.022,.07,.106,.048,steel,'metal');
  }
  for(let j=0;j<=6;j++)b(0,36.814,start+j*depth,span+.099,.213,.072,trim);
  // Short downlights beside the main beams. Keep their lenses visible
  // when looking up under the canopy from the striped approach.
  for(let i=-3;i<=3;i++)for(const j of [1,3,5]){
    const u=i*pitch,v=start+(j+.5)*depth;
    b(u,36.765,v,.1,.074,.106,'#685f51','metal');
    const light=(x,z)=>point(u+x,36.762,v+z);
    white.quad(light(-.041,-.044),light(.041,-.044),light(.041,.044),
      light(-.041,.044),[0,-1,0],uv,lin('#ffefc5'));
  }
}

function forecourt({buf,lin,ground}){
  // A pitched landing meets the cross-fall of the street. Narrow ivory
  // strips alternate with dark bands of staggered stone pavers.
  const q=buf('plain',back,axis);
  const pt=(u,v)=>{
    const edge=ground(back-3.84,axis+u)+.056;
    return point(u,32.054+(edge-32.054)*(v-.34)/3.5,v);
  };
  const strip=(u,U,v,V,c)=>q.quad(pt(u,v),pt(U,v),pt(U,V),pt(u,V),
    [-.113,.993,0],[[0,0],[(U-u)*.47,0],[(U-u)*.47,(V-v)*.47],[0,(V-v)*.47]],lin(c));
  strip(-5.55,5.55,.34,3.84,'#736f69');
  const rim=(a,b,n)=>{
    const under=p=>[p[0],p[1]-.17,p[2]];
    q.quad(a,b,under(b),under(a),n,uv,lin('#80786b'));
  };
  rim(pt(-5.55,3.84),pt(5.55,3.84),[-1,0,0]);
  for(const u of [-5.55,5.55])rim(pt(u,.34),pt(u,3.84),[0,0,Math.sign(u)]);
  const ash=['#777b7a','#828481','#767876','#8b8c88'];
  const pale=['#bdb7ab','#afa999','#b1afa6','#b4afa2'];
  for(let i=0;i<30;i++){
    const u=(i-15)*.37,joint=i%2?.335:.664;
    const colour=i%3===2?pale:ash;
    for(let j=0,v=.34;v<3.83;j++){
      const V=Math.min(3.84,v+(j===0?joint:.664));
      const slab=(a,b)=>{const p=pt(a,b);p[1]+=.019;return p};
      q.quad(slab(u+.005,v+.006),slab(u+.365,v+.006),
        slab(u+.365,V-.006),slab(u+.005,V-.006),
        [-.113,.993,0],uv,lin(colour[(i*3+j*j+3*j)%4]));
      v=V;
    }
  }
  // Two flush access covers cut across the stone bands in front of
  // the doors. Sample the pitched landing for the frames and inlays.
  const inset=(u,U,v,V,h,c)=>{
    const p=(x,z)=>{const a=pt(x,z);a[1]+=h;return a};
    q.quad(p(u,v),p(U,v),p(U,V),p(u,V),[-.113,.993,0],uv,lin(c));
  };
  for(const u of [-2.05,2.05]){
    inset(u-.48,u+.48,2.04,2.61,.022,'#494943');
    for(let j=0;j<3;j++){
      const x=u-.453+.304*j;
      inset(x,x+.296,2.063,2.587,.025,j===1?'#b6b2a7':'#96968b');
    }
  }
  // Broken yellow outline on the outer edge of the landing.
  for(const [u,U] of [[-1.29,-.72],[-.69,.46],[.51,1.9],[1.91,2.88]])
    inset(u,U,3.19,3.239,.024,'#d8b26a');
  for(const u of [-1.29,2.83])inset(u,u+.05,3.239,3.67,.024,'#c6a563');
  // Taper to the clear gap between the two parked rows. Following the
  // 10% crossfall in short panels avoids a floating lip on either side.
  const landing=(u,t,dy=0)=>{
    const x=back-3.84-9.67*t,z=axis+u;
    return [x,ground(x,z)+.056+dy,z];
  };
  const panel=(a,b,l,r,c,dy=0)=>q.quad(landing(a,l,dy),landing(b,l,dy),
    landing(b,r,dy),landing(a,r,dy),[-.101,.995,0],
    [[0,0],[(b-a)*.49,0],[(b-a)*.49,(r-l)*4.75],[0,(r-l)*4.75]],lin(c));
  for(let j=0;j<13;j++){
    const l=j/13,r=(j+1)/13,w=j<3?4.44:2.96;
    panel(-w,w,l,r,'#6b6a66');
    for(let i=j<3?-12:-8;i<(j<3?12:8);i++){
      const stripe=(i+15)%3;
      const color=(stripe===2?pale:ash)[(j*j+(i+18)*3)%4];
      panel(i*.37+.007,i*.37+.362,l+.0008,r-.0008,color,.018);
    }
    for(const u of [-w,w])rim(landing(u,l),landing(u,r),[0,0,Math.sign(u)]);
    if(j===2)for(const s of [-1,1])rim(landing(s*2.96,r),landing(s*w,r),[-1,0,0]);
  }
  rim(landing(-2.96,1),landing(2.96,1),[-1,0,0]);
}

export function clubClock({box,sign,buf,lin,walls,ground},segments=48){
  forecourt({buf,lin,ground});
  const b=(u,y,v,w,h,d,col,m='plain',a=0)=>box(m,...point(u,y,v),w,h,d,col,ry,0,a);
  const plate=(u,y,v,w,h,draw,glow=.28)=>sign('',...point(u,y,v),ry,w,h,{draw,glow,day:.095});
  const q=buf('metal',back,axis);
  const trimFace=(u,y,v,w,h,col)=>{
    const x=u-w/2;
    q.quad(point(x,y,v),point(x+w,y,v),point(x+w,y+h,v),point(x,y+h,v),
      [-1,0,0],uv,lin(col));
  };
  // House piers stand proud of the sales windows and carry a layered cap.
  b(0,31.49,.021,11.32,17.47,.23,cream);
  b(0,32,.22,8.65,17.97,.206,cream);
  for(const s of [-1,1]){
    b(s*3.71,31.47,.526,1.22,18.5,.528,cream);
    b(s*2.91,38.43,.545,.38,4.36,.49,trim);
    b(s*2.63,38.43,.432,.2,4.36,.216,sand);
    b(s*4.98,31.48,.165,1.27,17.83,.16,cream);
    for(const y of [38.08,41.95,45.72,48.78])b(s*5,y,.25,1.354,.195,.23,trim);
    for(const [y,h] of [[38.58,2.52],[42.39,2.52],[46.08,.912]]){
      b(s*4.99,y,.258,1.11,h,.049,'#486168','clubWest');
      trimFace(s*4.84,y,.302,.052,h,steel);
      for(let i=0;i<(h>2?2:1);i++)trimFace(s*4.99,y+.64+i*.89,.309,1.11,.054,steel);
      b(s*4.99,y-.103,.313,1.18,.105,.26,sand);
    }
    sunburst(b,q,lin,s*4.99);
    // Shallow ashlar courses are visible on the back of the recess.
    for(let i=0;i<5;i++)trimFace(s*1.886,38.86+i*.954,.334,1.25,.019,'#958d81');
    b(s*1.271,38.45,.337,.028,3.44,.026,sand);
  }
  arch({lin,buf});
  b(0,49.94,.295,8.94,.194,1.13,trim);
  b(0,50.13,.322,9.14,.12,1.19,sand);
  b(0,50.25,.33,9.45,.23,1.36,cream);
  b(0,50.48,.43,9.81,.184,1.67,trim);
  b(0,50.664,.232,8.73,.486,1.03,cream);

  // Clock casing follows the curve through four stepped bands. Its thin
  // front lip and projecting hands catch highlights at grazing angles.
  const y=42.69;
  for(const angle of [pi/4,pi/2,3*pi/4])
    b(1.851*Math.cos(angle),y+1.851*Math.sin(angle)-.011,.337,1.402,.022,.024,sand,'plain',angle);
  const circle=(t,r,v)=>point(r*Math.cos(t),y+r*Math.sin(t),v);
  const rim=[[1.18,.316],[1.29,.42],[1.29,.544],[1.233,.583],[1.149,.583],[1.113,.515]];
  for(let j=0;j<segments;j++){
    const a=j*2*pi/segments,c=(j+1)*2*pi/segments,t=(a+c)/2;
    for(let k=1;k<rim.length;k++){
      const [r,v]=rim[k-1],[R,V]=rim[k],l=Math.hypot(R-r,V-v);
      q.quad(circle(a,r,v),circle(c,r,v),circle(c,R,V),circle(a,R,V),
        [(R-r)/l,(V-v)*Math.sin(t)/l,(V-v)*Math.cos(t)/l],uv,
        lin(k===2||k===5?bronze:gold));
    }
  }
  plate(0,y,.52,2.264,2.264,dial,.68);
  for(const [angle,len,w,v] of [[pi*(9+25/60)/6,.62,.086,.611],[pi*25/30,.905,.061,.656]]){
    // Narrow tips and diamond shoulders in front of each straight arm.
    const c=Math.cos(angle),s=Math.sin(angle);
    b(s*len*.28,y+c*len*.28-w/2,v,len*.95,w,.033,dark,'metal',pi/2-angle);
    const tip=(r,t)=>point(s*len*r+c*w*t,y+c*len*r-s*w*t,v+.018);
    q.quad(tip(.51,0),tip(.69,-1.04),tip(1,0),tip(.69,1.04),[-1,0,0],uv,lin(dark));
    b(-s*len*.18,y-c*len*.18-.054,v,.108,.108,.042,dark,'metal',pi/4-angle);
  }
  b(0,y-.084,.691,.17,.17,.057,bronze,'metal',pi/4);
  b(0,46.222,.848,6.65,.056,.123,bronze,'metal');
  plate(0,47.89,.819,7.14,3.34,(g,w,h)=>title(g,w,h,'祈福度假俱乐部','CLIFFORD RESORT CENTER',true),.69);

  // The ground entrance is recessed under frosted glazing and a
  // second gold inscription, with a pair of square fluted lights.
  b(0,31.83,.386,5.82,.246,.76,stone);
  b(0,32.076,.436,5.52,2.83,.18,steel,'metal');
  for(let j=0;j<6;j++){
    const a=(j-2.5)*.902;
    b(a,32.119,.548,.851,2.71,.043,'#635c50','clubWest');
    b(a,34.272,.579,.88,.055,.04,bronze,'metal');
    if(j===1||j===4){
      const u=Math.sign(a)*1.826;
      b(u,32.91,.693,.042,.91,.045,gold,'metal');
      for(const y of [32.97,33.71])b(u,y,.604,.038,.038,.177,bronze,'metal');
    }
  }
  b(0,32.066,.738,5.57,.033,.34,'#34383a','metal');
  b(0,34.961,.396,.069,.069,.127,bronze,'metal',pi/4);
  plate(0,35.59,.377,4.86,.96,(g,w,h)=>title(g,w,h,'祈福集团展销厅','CLIFFORD GROUP SALES CENTER'),.43);
  for(const s of [-1,1]){
    b(s*3.785,31.54,.647,2.031,4.923,.796,cream);
    for(let i=0;i<4;i++)b(s*3.785,36.28+i*.145,.683,2.13+i*.133,.145,1.03+i*.112,i%2?trim:stone);
    b(s*3.785,33.84,1.087,.188,.69,.108,bronze,'metal');
    b(s*3.785,33.878,1.149,.133,.608,.052,'#faecc8','white');
    for(let j=0;j<4;j++)b(s*3.785,33.98+j*.141,1.186,.161,.024,.024,bronze,'metal');
  }
  sign('35',...point(3.78,33.52,1.083),ry,.345,.209,{bg:'#164576',fg:'#ffffff',glow:.26});
  canopy(b,buf,lin);
  b(0,38.13,.538,5.45,.244,.654,cream);
  b(0,38.374,.557,5.69,.104,.791,trim);
  for(let j=-2;j<=2;j++){
    b(j,38.478,.83,.036,.35,.036,steel,'metal');
    b(j,38.8,.793,.212,.117,.145,steel,'metal');
    b(j,38.819,.714,.178,.076,.02,'#f7edc3','white');
  }
  const outline=[[-5.55,0],[-5.55,1.15],[5.55,1.15],[5.55,0]];
  for(let i=1;i<outline.length;i++){
    const [a,b]=outline[i-1],[c,d]=outline[i];
    walls?.push([back-b,axis+a,back-d,axis+c]);
  }
}
