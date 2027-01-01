// First-floor passage between the lobby and both scoreboard doors.
// The Winter Fair plan identifies these spaces. All distances are fitted.
const white='#f2f0e8',sash='#b8bdba',blue='#294e87',teal='#1c645c',tile='#d7d1bf';
export const courtDoors=[-5.25,5.25].map(x=>({id:'arena',x,z:-18.19,h:0}));
export function courtHall({box,art,panel}){
  const b=(...a)=>box('plain',...a);
  const edge=(x,z,w,d)=>{
    b(x,0,z,w,3.38,d,white);
    b(x,0,z,w+.026,.93,d+.026,'#e5dcce');
    b(x,.932,z,w+.048,.073,d+.048,blue);
    b(x,0,z,w+.052,.115,d+.052,'#878f8f');
  };
  // Use the same grout pitch as the approach, including the opening.
  for(const [width,a,c,mid] of [[4,-14.42,-10.21,0],[17.42,-18.42,-14.42,-.49]]){
    const v=(a+c)/2;
    b(mid,-.13,v,width,.13,c-a,tile);
    b(mid,3.27,v,width,.16,c-a,white);
    for(let j=-13;j<=13;j++)if(Math.abs(j*.665-mid)<width/2)b(j*.665,.001,v,.009,.002,c-a,'#a6a398');
    for(let j=16;j<=28;j++){
      const z=-.125-j*.65;
      if(z>=a&&z<c)b(mid,.001,z,width,.002,.009,'#a6a398');
    }
  }
  b(0,-.043,-10.12,1.86,.051,.229,sash);
  b(0,2.387,-10.212,2.05,.106,.229,teal);
  for(const s of [-1,1]){
    b(s*.925,0,-10.116,.082,2.391,.277,teal);
    edge(s*2.06,-12.285,.12,4.21);
    edge(s>0?5.1:-5.59,-14.378,s>0?6.22:7.2,.12);
    if(s>0){
      for(const d of [-1,1])edge(8.2,-16.4+d*1.51,.128,1.056);
      b(8.2,2.497,-16.4,.128,.852,2,white);
      b(8.103,2.558,-16.4,.082,.488,1.756,teal);
      panel('doorLabels',8.055,2.59,-16.4,1.69,.411,-Math.PI/2,white,[[0,.5],[1,.5],[1,2/3],[0,2/3]]);
      b(8.138,0,-16.4,.236,.009,1.886,sash);
    }
    else{
      for(const d of [-1,1])edge(-9.23,-16.4+d*1.81,.132,.46);
      b(-9.23,2.55,-16.4,.132,.83,3.16,white);
      b(-9.23,2.494,-16.4,.171,.076,3.19,teal);
      b(-9.2,0,-16.4,.26,.009,3.19,sash);
    }
    b(s*1.631,.004,-12.674,.053,.003,4.932,blue);
    b(-.49,.004,-16.425+s*1.316,17.4,.003,.053,blue);
    for(const x of [s>0?6.63:-6.92,s*3.63]){
      box('outlook',x,1.12,-14.467,2.71,1.708,.055,'#ffffff');
      for(let j=-2;j<=2;j++)b(x+j*.667,1.112,-14.526,.052,1.738,.088,sash);
      for(const y of [1.081,2.286,2.811])b(x,y,-14.537,2.742,.062,.095,sash);
    }
  }
  for(const [a,c] of [[-9.2,-6.46],[-4.04,4.04],[6.46,8.22]])edge((a+c)/2,-18.391,c-a,.103);
  for(const {x} of courtDoors){
    b(x,2.57,-18.39,2.42,.843,.103,white);
    for(const s of [-1,1])b(x+s*1.21,0,-18.345,.089,2.588,.184,teal);
    b(x,2.512,-18.345,2.47,.093,.184,teal);
    b(x,0,-18.421,2.423,.011,.326,sash);
  }
  for(const [x,z] of [[0,-12.28],[-7.75,-16.4],[-5.25,-16.4],[-2.5,-16.4],[0,-16.4],[2.5,-16.4],[5.25,-16.4],[7.18,-16.4]]){
    b(x,3.171,z,1.54,.099,.359,sash);
    for(const s of [-1,1])box('glow',x,3.142,z+s*.083,1.439,.035,.067,'#fffce7');
  }
  // Original wayfinding and two miniature pitch diagrams share a sheet.
  art('sides',640,256,g=>{
    g.textAlign='center';
    for(const [i,c] of [blue,teal].entries()){
      g.fillStyle=c;g.fillRect(0,i*64,640,64);
      g.fillStyle='#fff9df';g.font='bold 37px sans-serif';
      if(i){
        g.fillText('4F   羽毛球馆   ↑',160,109,297);
        g.fillText('出口    EXIT',480,109,298);
      }else g.fillText('← 4F 羽毛球馆    1F GYM   音乐会 →',320,45,592);
    }
    for(const [i,c] of ['#267776','#bc8050'].entries()){
      g.fillStyle=c;g.fillRect(i*320,128,320,128);
      g.strokeStyle='#f6ebcf';g.lineWidth=2;
      const x=i*320;
      g.strokeRect(x+17,140,286,104);
      g.beginPath();g.moveTo(x+160,140);g.lineTo(x+160,244);g.stroke();
      for(const s of [-1,1]){
        const u=x+160+s*143;
        g.strokeRect(u,172,-s*56,40);
        if(i){g.beginPath();g.arc(u,192,47,-Math.PI/2,Math.PI/2,s>0);g.stroke()}
        else g.strokeRect(u,149,-s*113,86);
      }
      if(i){g.beginPath();g.arc(x+160,192,23,0,Math.PI*2);g.stroke()}
    }
  },true);
  function board(x,y,z,w,h,a,u,v,d=1,t=.25){
    b(x,y-.046,z-.046*Math.cos(a),w+.093,h+.092,.072,'#6e6253');
    panel('sides',x,y,z,w,h,a,white,[[u,v],[u+d,v],[u+d,v+t],[u,v+t]]);
  }
  board(0,1.917,-18.286,4.328,.433,0,0,.75);
  for(const s of [-1,1])board(s*1.084,1.008,-18.286,2.014,.804,0,s<0?0:.5,0,.5,.5);
  board(0,2.502,-10.31,1.61,.302,Math.PI,.5,.5,.5);
  b(-9.102,2.55,-16.4,.086,.518,2.76,teal);
  panel('sides',-9.055,2.59,-16.4,2.62,.432,Math.PI/2,white,[[0,.5],[.5,.5],[.5,.75],[0,.75]]);
}
