// The reverse shot at 08:42 in BV1w4411K7jb reveals the bottoms of
// the windows behind the hedge. The old shared elevation put basement
// grilles here, nearly three metres below the other windows.
const north=[0,0,-1],uv=[[0,0],[1,0],[1,1],[0,1]];
export function courtWindows(W,t){
  const floor=W.ground(368,-336.6)+.085,step=(t.top-floor-1.21)/6;
  const box=(x,y,d,w,h,b,c)=>W.box('plain',x,floor+y,-336-d,w,h,b,c);
  const ivory='#f1f2ee',sash='#bfc9ca',shade='#c7cdca';
  function panel(x,y,w,h,d,c,m=c===sash?'white':'plain',crop=uv){
    const q=(u,v)=>[x+u*w/2,floor+y+v*h,-336-d];
    W.buf(m,x,-336).quad(q(1,0),q(-1,0),q(-1,1),q(1,1),north,crop,
      Array.isArray(c)?c:W.lin(c));
  }
  // Keep the glass, transoms and hanging curtains continuous around
  // the open lights. Only a handful of sashes are tilted out.
  const pitch=8.52,w=5.9;
  const lit=W.mats?.academyPane;
  for(let i=0;i<6;i++){
    const x=367.5+pitch*(i-2.5);
    for(const s of [-1,1])box(x+s*3.26,-.42,.203,.592,step*6+.45,.432,ivory);
    for(let j=0;j<6;j++){
      const y=1.01+j*step,k=i*6+j,h=2.162,Y=y+h;
      const pane=lit?(k%5?'academyQuiet':'academyPane'):'foyer';
      panel(x,y,w,h,.12,lit?[1.45,1.47,1.44]:k%2?[.66,.79,.85]:[.53,.72,.81],pane);
      for(const f of [0,.287,.584,1])panel(x,y+f*h-.024,w+.06,.048,.166,sash);
      for(let n=0;n<=8;n++)panel(x+w*(n/8-.5),y,.047,h,.172,sash);
      if(j<5){
        panel(x,Y+.025,w,step-h-.079,.174,i%2?'#3c8380':'#39817e');
        // Return the sill into the two piers. Only the leading edge,
        // underside and top project clear of the wall.
        panel(x,y-.105,5.96,.086,.314,shade);
        for(const s of [-1,1]){
          const p=(a,d)=>[x+s*a*2.98,floor+y-.062+s*.043,-336-d];
          W.buf('plain',x,-336).quad(p(1,.314),p(-1,.314),p(-1,.11),p(1,.11),
            [0,s,0],uv,W.lin(shade));
        }
        panel(x,Y+.023,w,.063,.189,'#336765');
      }
      for(let n=0;n<8;n++){
        // At 08:42.30 and 08:44.60 the nearer bank opens along
        // the bottom row, one tier below the panes by the gatehouse.
        const low=i===4&&!j;
        const open=j?(n+17*k)%39===6:low?[0,1,3,4].includes(n):
          i===5?[1,3,4].includes(n):(n+i*3)%11===7;
        if(!open)continue;
        const a=x+w*((n+.5)/8-.5),b=y+(low?.019:.663);
        panel(a,b-.013,.68,.596,.186,'#283739');
        const leaf=(l,r,h,H,d,m,c,crop=uv)=>{
          const q=(u,f)=>[a+u,floor+b+f*.578,-336.352+f*.151-d];
          W.buf(m,x,-336).quad(q(r,h),q(l,h),q(l,H),q(r,H),[0,.253,-.967],crop,c);
        };
        const u=(7-n)/8;
        if(low&&lit)leaf(-.331,.331,0,1,0,pane,[1.1,1.24,1.27],
          [[u,.04],[u+.125,.04],[u+.125,.26],[u,.26]]);
        else leaf(-.331,.331,0,1,0,'foyer',[.34,.49,.58]);
        for(const s of [-1,1])leaf(s*.331-.017,s*.331+.017,0,1,.008,'white',W.lin(sash));
        if(low&&n===1)leaf(-.156,.071,.61,.91,.01,'white',W.lin(ivory));
        panel(a,b-.02,.72,.05,.36,sash);
      }
    }
  }
  // Narrow silver louvres between each bank of curtains, split at the
  // centre. Share the metal and plaster batches with the other faces.
  for(let i=-3;i<=3;i++){
    const x=367.5+pitch*i;
    panel(x,.55,1.344,step*5,.13,'#38454a');
    for(let j=0;j<101;j++)
      panel(x,.575+j*step*5/101,1.34,.058,.163,j%5?sash:'#99a3a2','metal');
    for(const s of [-1,0,1])panel(x+.647*s,.55,.053,step*5,.184,shade);
    box(x,step*5+.52,.14,.32,step-.51,.32,ivory);
  }
  for(const x of [339.56,395.44]){
    box(x,-.4,.148,2.06,6*step+.48,.319,ivory);
    for(let j=0;j<6;j++){
      const y=j*step+1.2;
      panel(x,y,1.17,1.48,.32,[.52,.69,.71],'foyer');
      panel(x,y,.054,1.48,.34,sash);
      panel(x,y+.71,1.17,.044,.344,sash);
    }
  }
  box(367.5,-.48,.06,58,1.314,.121,'#c9c7ba');
  box(367.5,6*step-.077,.31,58.84,.33,.886,shade);
  box(367.5,6*step+.25,.48,59.8,.28,1.18,ivory);
  box(367.5,6*step+.52,.09,58,.68,.218,shade);
  W.solid(367.5,-336.2,58,.436);
}
