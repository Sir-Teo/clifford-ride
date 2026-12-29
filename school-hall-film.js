// Graduation film at 08:49, 10:15 and 12:39. The badminton layout
// stays in use. The portable baskets are parked against the end bays.
function flags(W,{bar,rect}){
  W.art('hallFlags',252,82,g=>{
    g.fillStyle='#ae1c27';g.fillRect(0,0,252,82);
    g.fillStyle='#f9f8e8';g.fillRect(29,0,68,82);
    g.fillStyle='#b91328';g.beginPath();
    for(const s of [1,-1]){
      const q=[[0,-30],[5,-20],[10,-23],[8,-6],[16,-14],[18,-10],[26,-11],
        [23,-2],[27,0],[13,12],[15,17],[1,15],[1,29]];
      for(const [x,y] of s>0?q:q.reverse())g.lineTo(63+s*x,42+y);
    }
    g.fill();
    for(const [x,y,r] of [[146,20,11],[166,5,4],[174,14,4],[174,25,4],[166,33,4]]){
      g.fillStyle='#f1d44b';g.beginPath();
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,t=i%2?r*.403:r;
        g.lineTo(x+t*Math.sin(a),y-t*Math.cos(a));
      }
      g.fill();
    }
  });
  for(const s of [-1,1]){
    const x=1.56*s,z=15.7,u=s>0?0:.5;
    bar([x-1.08,11.11,z],[x+1.08,11.11,z],.037,'#bbb8ac');
    for(const d of [-1,1])bar([x+d,11.1,z],[x+d,13.71,z],.018,'#716e65');
    for(let j=0;j<12;j++){
      const p=(i,h)=>[x+1.04-i*2.08/12,11.09-h*(1.73+.035*Math.sin(i*1.47)),z+.074*Math.sin(i*1.48)];
      const U=u+.004+j*.041,V=U+.041,uv=[[U,.99],[U,.01],[V,.01],[V,.99]];
      const a=p(j,0),b=p(j,1),c=p(j+1,1),d=p(j+1,0);
      const tint=j%3===1?'#e2e1db':'#ffffff';
      rect('hallFlags',[a,b,c,d],[0,0,-1],tint,uv);
      rect('hallFlags',[d,c,b,a],[0,0,1],tint,uv.slice().reverse());
    }
  }
}

function basket({box,bar},x){
  const black='#272b2e',white='#ece9dc',red='#c33d2a',z=17.14;
  box(x,.039,19.01,1.26,.349,1.28,black);
  box(x,.39,19.07,1.186,.142,1.086,'#595e5c');
  box(x,.46,18.74,.145,2.93,.162,black,'metal');
  for(const s of [-1,1]){
    box(x+.46*s,.004,19,.144,.087,1.38,black);
    bar([x+.51*s,.36,19.38],[x,1.53,18.74],.077,black);
    bar([x,3.22,18.74],[x+.64*s,3.18,17.59],.059,black);

    box(x+s*.887,2.906,17.54,.04,1.052,.054,'#3b464a','metal');
    box(x,3.405+.505*s,17.54,1.778,.049,.056,'#3b464a','metal');
    box(x+s*.283,3.049,17.493,.047,.447,.03,white);
    box(x,3.269+s*.211,17.493,.584,.043,.03,white);
  }
  bar([x,2.72,18.74],[x,3.48,17.6],.082,black);
  box(x,3.34,18.143,.116,.096,1.137,black);
  box(x,2.93,17.54,1.731,.969,.037,'#9dafaf');
  box(x,2.993,17.48,.173,.162,.073,'#c19e47','metal');
  box(x,3.024,17.357,.145,.041,.19,red,'metal');
  const p=(i,y,r)=>[x+r*Math.cos(i*Math.PI/6),y,z+r*Math.sin(i*Math.PI/6)];
  const knots=[[3.045,.226],[2.95,.21],[2.857,.17],[2.763,.151],[2.66,.133]];
  for(let i=0;i<12;i++){
    for(const j of [i,i+.5])bar(p(j,3.05,.225),p(j+.5,3.05,.225),.021,red);
    for(let k=0;k<4;k++){
      const a=p(i+.5*(k%2),...knots[k]);
      for(const s of [-.5,.5])bar(a,p(i+.5*(k%2)+s,...knots[k+1]),.0065,k>=1?red:white);
    }
  }
}

function chairs({box,bar}){
  for(let i=0;i<6;i++){
    const x=-18.89+i*.545,z=19.04,paint=i%2?'#a5c437':'#94ba31';
    box(x,.433,z,.46,.052,.455,paint);
    box(x,.562,z+.196,.452,.361,.04,paint);
    for(const s of [-1,1]){
      const u=x+s*.184;
      bar([u,.006,z-.227],[u,.461,z-.133],.027,'#323735');
      bar([u,.006,z+.211],[u,.849,z+.19],.027,'#323735');
    }
  }
}

// Opposite corners in the paper-plane sequence. A rolling rack of
// practice bibs and the folded red frames stand outside the playing area.
function storage({box,bar,rect}){
  const pale='#d4d2c7',metal='#858683',red='#973737';
  for(const s of [-1,1]){
    for(const d of [3.41,8.24,15.06]){
      const w=d===3.41?1.68:1.43;
      box(s*d,0,19.593,w,2.134,.147,'#cbbca0');
      box(s*d,2.134,19.597,w,9.2,.158,'#e4e0d9');
    }
  }
  for(const s of [-1,1]){
    const x=-20.634+s*1.037;
    box(x,.057,19.05,.044,1.863,.052,metal,'metal');
    box(x,.051,19.05,.068,.066,.77,metal,'metal');
    for(const k of [-1,1])box(x,.004,19.05+k*.29,.083,.065,.086,'#393539');
  }
  box(-20.634,1.879,19.05,2.14,.041,.041,metal,'metal');
  for(let i=0;i<7;i++){
    const x=-21.432+i*.266,c=i<3?'#dab735':i%2?'#edeae0':'#2b3854';
    bar([x,1.87,19.05],[x+.038,1.611,19.221],.03,metal);
    box(x,.834,19.05,.211,.839,.342,c);
    box(x,1.37,19.05,.24,.256,.498,c);
    box(x-.08,.858,18.873,.033,.705,.026,i<3?'#bf8b29':'#828586');
  }
  // The last frames before the cut resolve two dark lids and pale labels.
  for(const x of [-23.59,-23.01]){
    box(x,.033,19.11,.524,.614,.552,'#2a476c');
    box(x,.647,19.11,.554,.058,.581,'#212f4c');
    rect('plain',[[x-.076,.294,18.83],[x+.076,.294,18.83],[x+.076,.45,18.83],[x-.076,.45,18.83]],
      [0,0,-1],'#ced2d4');
  }
  box(16.73,.639,18.872,1.75,1.01,.048,metal,'metal');
  box(16.73,.678,18.839,1.67,.932,.032,'#e3e6d8');
  for(const s of [-1,1]){
    box(16.73+s*.665,.04,18.904,.045,.766,.049,metal,'metal');
    box(16.73+s*.665,.018,18.904,.045,.036,.52,metal,'metal');
  }
  for(let i=0;i<6;i++){
    const x=18.52+.39*i;
    for(const s of [-1,1]){
      bar([x,.04,18.858+s*.351],[x+.13,1.045,18.858+s*.351],.048,red);
      box(x,.011,18.858+s*.351,.381,.046,.045,red);
    }
    box(x+.13,1.041,18.858,.091,.051,.742,pale);
  }
}

export function graduationHall(W,room){
  flags(W,room);
  const {box}=room;
  for(const x of [-19.67,-11.65,0,11.65,19.67]){
    const w=x===0?5.96:Math.abs(x)>15?7.49:5.97;
    box(x,.006,19.841,w,2.946,.055,'#686355');
    box(x,2.87,19.761,w,.133,.222,'#4b4c42');
    box(x,.01,19.67,w,.039,.424,'#686355');
    box(x-.96,.033,19.793,2.17,2.27,.062,'#363d39');
    for(const s of [-1,1]){
      box(x-.96+s*.518,.045,19.756,1.001,2.225,.035,'#39514e');
      box(x-.96+s*.518,.866,19.715,.79,.035,.062,'#98a097');
    }
    box(x+w/2-.26,.341,19.751,.398,.197,.088,'#137c52');
    box(x+w/2-.26,.419,19.693,.261,.034,.036,'#b4ffcc','gymLamp');
  }
  for(const x of [-9.83,9.83])basket(room,x);
  chairs(room);
  storage(room);
}
