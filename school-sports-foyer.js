// The gym sideline as a kit display in the short connecting lobby.
// See docs/school-sports-foyer.md for the observations and placement.
const blue='#1b5fba',navy='#15315b',yellow='#ffce46',silver='#aab2b7';
const uv=(x,w)=>[[x/640,2/608],[(x+w)/640,2/608],[(x+w)/640,126/608],[x/640,126/608]];

// The lower 128 px of the existing sports notice sheet hold one banner
// and two numbered singlets. The designs and numbers are illustrative.
function kit(g){
  g.save();g.translate(0,480);
  g.fillStyle=navy;g.fillRect(0,0,512,128);
  g.fillStyle=yellow;g.fillRect(0,6,512,5);g.fillRect(0,117,512,5);
  for(const s of [1,-1]){
    g.save();g.translate(s===1?0:512,0);g.scale(s,1);
    for(const [n,c] of [[0,blue],[15,yellow]]){
      g.strokeStyle=c;g.lineWidth=9;g.beginPath();g.moveTo(n,14);
      g.lineTo(n+27,64);g.lineTo(n,114);g.stroke();
    }
    g.restore();
  }
  g.fillStyle=yellow;g.textAlign='center';g.font='bold 25px sans-serif';
  g.fillText('祈 福 英 校    •    C L I F F O R D',256,40,390);
  g.fillStyle='#f7f9f9';g.font='italic 900 78px sans-serif';
  g.fillText('COUGARS',256,106,388);
  for(const [i,c,ink] of [[0,blue,'#f5f7ff'],[1,yellow,navy]]){
    const x=512+64*i;
    g.fillStyle=c;g.fillRect(x,0,64,128);
    // The athletics photos show outlined numbers, dark shoulder inserts
    // and side stripes. Keep the lettering illustrative on both shirts.
    for(const side of [-1,1]){
      g.save();g.translate(x+32,0);g.scale(side,1);
      g.fillStyle=navy;
      g.beginPath();g.moveTo(12,0);g.lineTo(32,0);g.lineTo(32,23);g.lineTo(21,9);g.fill();
      g.fillStyle=ink;g.fillRect(23,46,1.5,70);
      g.restore();
    }
    g.fillStyle=navy;
    for(const u of [0,57])g.fillRect(x+u,0,7,128);
    g.fillRect(x,117,64,5);
    g.beginPath();g.moveTo(x+17,0);g.lineTo(x+32,19);g.lineTo(x+47,0);g.fill();
    g.fillStyle=ink;g.font='bold 12px sans-serif';g.fillText('CLIFFORD',x+32,43,43);
    g.font='900 45px sans-serif';g.strokeStyle=i?'#fff4c4':navy;g.lineWidth=5;
    g.strokeText(i?'08':'26',x+32,88,41);
    g.fillText(i?'08':'26',x+32,88,41);
  }
  g.restore();
}

// Two folds meet at the V neck. Taper the side seams towards the
// hangers and leave an opening between each strap and the rail.
function singlet(draw){
  for(const s of [-1,1]){
    const row=[[0,.51],[.67,.476],[.83,.341],[1,.374]];
    for(let j=1;j<row.length;j++){
      const [y,a]=row[j-1],[h,b]=row[j];
      const q=[[0,y],[a*s,y],[b*s,h],[j===3?.142*s:0,h]];
      draw(q);
    }
  }
}

// A blue and yellow volleyball tucked into one of the moulded seats.
function volleyball(W,z){
  const b=W.buf('plain'),r=.106,colors=[blue,yellow].map(W.lin);
  // Share vertices within each stripe, splitting only at colour changes.
  for(let stripe=0;stripe<6;stripe++){
    const start=b.nv;
    for(let k=0;k<=3;k++)for(let j=0;j<=8;j++){
      const i=stripe*3+k;
      const a=i*Math.PI/9+j*.18,t=j*Math.PI/8;
      const u=Math.cos(a)*Math.sin(t),v=Math.cos(t),w=Math.sin(a)*Math.sin(t);
      const y=.8*v-.6*w,d=.6*v+.8*w;
      b.v(1.994+r*u,.588+r*y,z+r*d,u,y,d,0,0,...colors[stripe%2]);
    }
    for(let k=0;k<3;k++)for(let j=0;j<8;j++){
      const i=start+9*k+j;
      if(j>0)b.tri(i,i+9,i+10);
      if(j<7)b.tri(i,i+10,i+1);
    }
  }
}

// The athletics sideline has separate lime seats on a shared silver frame.
// Infer a scooped pan, bowed back and rolled edges from that silhouette.
// Each closed profile runs around the cross section in the XY plane.
// Sweep it across the width, drawing the two corners in at each end.
function seatShell(W,z,back){
  const b=W.buf('plain'),colour=W.lin(back?'#b9de44':'#a9d535');
  const profile=back?[
    [2.106,.573],[2.112,.554],[2.143,.56],[2.169,.875],[2.161,.901],
    [2.139,.907],[2.128,.891],[2.107,.699]
  ]:[
    [1.74,.446],[1.747,.424],[2.135,.424],[2.152,.446],[2.143,.477],
    [2.114,.484],[1.994,.482],[1.79,.496],[1.755,.489]
  ];
  const n=profile.length,start=b.nv,columns=[-1,-.95,-.77,0,.77,.95,1];
  for(const u of columns){
    const round=Math.max(0,Math.abs(u)-.77);
    const scale=1-round*round*4;
    for(let j=0;j<n;j++){
      const [x,y]=profile[j], [ax,ay]=profile[(j+n-1)%n], [bx,by]=profile[(j+1)%n];
      const dx=by-ay,dy=ax-bx,dz=(back?.34*dx:-.25*dy)*u;
      const length=Math.hypot(dx,dy,dz);
      const X=back?x-.038*u*u:1.95+(x-1.95)*scale;
      const Y=back?.73+(y-.73)*scale:y+.028*u*u;
      const k=b.v(X,Y,z+u*(back?.224:.237),dx/length,dy/length,dz/length,0,0,...colour);
      if(u!==-1){
        const next=j===n-1?k+1-n:k+1;
        b.tri(k-n,next-n,k);b.tri(k,next-n,next);
      }
    }
  }
  for(const end of [start,start+(columns.length-1)*n]){
    // Give each cap a true side normal so winding correction cannot
    // turn the end inside out when the shell curves toward its centre.
    const side=end===start?-1:1;
    const centre=b.v(back?2.095:1.95,back?.73:.482,z+side*(back?.224:.237),0,0,side,0,0,...colour);
    for(let j=0;j<n;j++)b.tri(centre,end+j,end+(j+1)%n);
  }
}

export function sportsFoyer(W,extra){
  const {box,panel,plane,mats}=W;
  kit(mats.bulletin.map.image.getContext('2d'));
  const metal=(...a)=>box('metal',...a),plain=(...a)=>box('plain',...a);

  // Suspend the two-sided team banner from the third light crossbar.
  for(const s of [-1,1]){
    metal(.975*s,2.972,-6.21,.013,.194,.013,silver);
    panel('bulletin',0,2.535,-6.21+s*.014,2.04,.505,s>0?0:Math.PI,'#ffffff',uv(2,508));
  }
  for(const y of [2.512,3.032])metal(0,y,-6.21,2.094,.032,.032,navy);

  // Rail of team shirts and extra practice bibs at the fitness-room side.
  const z=-5.03;
  for(const s of [-1,1]){
    const v=z+.75*s;
    metal(-1.87,.028,v,.475,.043,.047,silver);
    metal(-1.87,.066,v,.026,1.667,.026,silver);
    for(const x of [-2.06,-1.68])plain(x,.006,v,.059,.04,.055,navy);
  }
  metal(-1.87,1.7,z,.031,.031,1.57,silver);
  for(const i of [0,1]){
    const v=z+.434-.49*i;
    metal(-1.87,1.61,v,.02,.132,.019,silver);
    for(const s of [-1,1])plain(-1.87,1.565,v+.105*s,.022,.025,.23,navy,0,s*.337);
    const cloth=W.buf('bulletin');
    const point=([u,h])=>[-1.832-.055*Math.abs(u),.889+h*.686,v-u*.43];
    const paint=([u,v])=>[(544+64*i+60*u)/640,(2+124*v)/608];
    singlet(q=>cloth.quad(...q.map(point),[1,0,0],q.map(paint),[1,1,1],undefined,[1,.77,.77,1]));
  }
  const bibs=['#d64831','#ffe436','#aecc2f','#3e9744','#246d42'];
  for(const [i,c] of bibs.entries()){
    const v=z-.356-.078*i,y=.96+i%2*.036;
    metal(-1.87,y+.612,v,.018,.154,.018,silver);
    metal(-1.87,y+.604,v,.308,.014,.013,navy);
    // The stacked bibs hang across the rail. Each fold is visible
    // from the entrance and from the court hallway on the way back.
    const cloth=W.buf('plain'),colour=W.lin(c);
    const point=([u,h])=>[-1.87+u*.38,y+.619*h,v+.025*(1-h)*(1-3*Math.abs(u))];
    singlet(q=>{
      const p=q.map(point);
      for(const s of [-1,1])cloth.quad(...p,[0,0,s],q,colour,undefined,[1,.74,.74,1]);
    });
  }

  // Three connected lime seats with a gap between back and seat.
  for(const s of [-1,1]){
    metal(1.98,.016,z+.57*s,.451,.041,.052,'#596368');
    metal(1.98,.054,z+.57*s,.058,.33,.058,silver);
  }
  metal(1.98,.357,z,.071,.067,1.43,'#596368');
  for(const v of [z-.535,z,z+.535]){
    seatShell(W,v,false);seatShell(W,v,true);
    for(const s of [-1,1]){
      metal(1.997,.418,v+.156*s,.293,.037,.027,silver);
      metal(2.113,.434,v+.156*s,.023,.209,.025,silver);
    }
  }
  volleyball(W,z);
  for(const x of [-1.875,1.963])plane('plain',x,.009,z,.38,1.52,'#c3bca8');

  plane('plain',0,.009,extra-.625,1.81,1.541,'#5e292e');
  for(const s of [-1,1]){
    plain(.92*s,.003,extra+.264,.081,2.446,.314,'#b9bbaf');
    plain(2.279*s,1.162,1.72,.113,1.721,2.597,'#e2e1d7');
    for(const y of [1.217,2.758])plain(2.198*s,y,1.72,.064,.066,2.611,'#9daba9');
    for(let j=-1;j<=1;j++)plain(2.202*s,1.28,1.72+.811*j,.055,1.49,.037,'#9daba9');
  }
  // The divided lights on both sides of the exit continue the rhythm
  // of the white aluminium entrance seen from the steps on 学院路.
  for(const s of [-1,1]){
    const x=s*1.517;
    panel('hallPanes',x,.157,extra+.121,1.162,2.778,Math.PI,'#c3d9e4');
    for(const u of [-.597,0,.597])plain(x+u,.104,extra+.086,.046,2.87,.064,'#eff0e9');
    for(const h of [.119,.721,1.316,1.913,2.458,2.921])
      plain(x,h,extra+.083,1.238,.047,.083,'#eff0e9');
  }
}
