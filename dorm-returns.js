// The short side in the bilingual school's Student Dormitory gallery.
// A low strip of service windows sits forward of the high punched lights.
const ivory='#f1f0ea',edge='#d5d5ca',reveal='#626b66';
const UV=[[0,0],[1,0],[1,1],[0,1]];

function fanlights(F,u,open){
  const {box,panel,point,W}=F;
  // One short blade grille beside the opening pair. The lower lip
  // of a tilted light catches the sky when seen from the steps.
  panel(u,4.602,.634,2.079,.839,reveal);
  for(let i=0;i<2;i++){
    const l=u-.983+i*.671,r=l+.616,lean=open?.236:0;
    const a=point(l,4.673,.665+lean),b=point(r,4.673,.665+lean);
    const c=point(r,5.36,.665),d=point(l,5.36,.665);
    const normal=[Math.sin(F.angle),lean/.687,Math.cos(F.angle)];
    const k=Math.hypot(...normal);
    W.buf('white',a[0],a[2]).quad(a,b,c,d,normal.map(v=>v/k),UV,
      W.lin(i?'#546767':'#51676e'),undefined,[.73,.73,1,1]);
    if(open){
      box(l+.308,4.647,.674+lean,.678,.054,.064,edge,'metal');
      panel(l+.308,4.612,.685,.614,.034,reveal);
      // The dark opening in the gallery has a pale frame that tilts
      // with the glass. Keep the side rails on that same slope.
      for(const v of [l,r]){
        const p=(w,h)=>point(v+w,h,.673+lean*(5.36-h)/.687);
        W.buf('metal',a[0],a[2]).quad(p(-.016,4.69),p(.016,4.69),p(.016,5.36),p(-.016,5.36),
          normal.map(v=>v/k),UV,W.lin(edge));
      }
    }else panel(l+.308,4.647,.706,.678,.054,edge,'metal');
  }
  // Estimate the tilt of the six pale blades beside the two lights.
  for(let j=0;j<6;j++){
    const h=4.684+j*.118;
    const p=(w,t)=>point(u+.676+w,h+.072*t,.703-.054*t);
    const a=p(-.326,0);
    W.buf('white',a[0],a[2]).quad(a,p(.326,0),p(.326,1),p(-.326,1),
      [.8*Math.sin(F.angle),.6,.8*Math.cos(F.angle)],UV,W.lin(edge),undefined,[1,1,.47,.47]);
  }
  for(const v of [-.993,-.343,.331,1.015])panel(u+v,4.65,.708,.043,.75,edge,'metal');
  box(u,5.381,.663,2.116,.067,.128,edge);
}

function lowWing(F,u,open){
  F.box(u,3.386,.28,3.085,2.962,.656,ivory);
  F.box(u,6.348,.294,3.17,.115,.715,edge);
  F.panel(u,5.735,.621,3.08,.032,'#babbaf');
  fanlights(F,u,open);
}

// The branch over the lower openings steps back from the existing
// portico. Every return is above the path or flush against the wall.
function shelter(F){
  const {box,alongZ}=F;
  for(const [a,b] of [[35.74,42.25],[49.78,52.98]]){
    const u=alongZ((a+b)/2),w=b-a;
    box(u,3.1,1.027,w,.257,2.22,ivory);
    box(u,3.356,1.063,w+.178,.108,2.339,edge);
    box(u,3.164,2.126,w,.168,.104,ivory);
    box(u,3.028,1.495,.282,.072,.281,'#bbb9ac');
    box(u,3.006,1.495,.205,.022,.205,'#ffefd6','white');
  }
  // Two shallow header strips return behind the edge of the central roof.
  for(const z of [42.48,49.52])
    box(alongZ(z),3.389,2.02,.264,.112,3.87,ivory);
}

// The direct view only shows one end. Mirror the pattern at the remote
// end, retaining the more widely spaced row visible behind the folds.
export function dormReturn(F,west){
  const {alongZ,rooms,box,window,H,panel,cell}=F;
  const core=alongZ(west?41.25:43.32);
  box(core,-.32,.23,3.46,H+1.02,.51,ivory);
  box(core,H+.617,.225,3.81,.168,.73,ivory);
  const slit=core+(west?.292:-.292);
  panel(slit,.28,.51,.589,H+.094,reveal);
  for(let j=0;j<F.t.floors;j++){
    const h=.42+j*3.637;
    cell(slit,h,.532,.459,3.294,4,'#627475');
    panel(slit,h+3.294,.549,.59,.343,ivory);
  }
  for(const s of [-1,1]){
    panel(slit+s*.293,.292,.556,.062,H,edge);
    box(core+s*1.678,3.457,.506,.066,H-3.09,.121,edge);
  }
  if(west)shelter(F);
  const bays=west?[34.92,37.68,44.76,51.15,54.39]:[33.56,38.45,48.09,52.66];
  for(const z of bays){
    const u=alongZ(z),low=west?(z===37.68||z===44.76):(z===38.45||z===48.09);
    if(low)lowWing(F,u,z<41);
    rooms((y,j)=>{
      if(low&&j===0)return;
      if(low){
        // Tall narrow reveal between the centre shaft and end wall.
        window(u,y+.932,.825,1.54,6,.122);
      }else{
        window(u,y+1.427,1.114,.927,7,.117,true);
        if(j%3===0)panel(u,y+1.475,.154,1.011,.811,'#4f7975');
      }
    });
    if(west&&z>42&&z<50)continue;
    if(low||z===51.15){
      window(u,.146,2.168,2.724,7,.131);
      panel(u,.141,.174,.101,2.748,ivory);
    }else window(u,1.17,1.58,1.24,6,.12,true);
  }
}
