// The last bay follows the bend in the outside wall above the lawn.
export const windowStep=.375;
export const stepX=21.54-(21.54-2.4)/5;
// The 2018 CA pan at 00:04–13 places the lawn and trellises south of
// the entrance. The soft view through the hall glazing is inferred.
export function galleryWindows({art,panel,compact}){
  art('daylight',compact?1200:1800,compact?66:100,(g,w,h)=>{
    g.scale(w/1800,h/100);
    const sky=g.createLinearGradient(0,0,0,100);
    for(const [v,c] of [[0,'#b6d6e9'],[.49,'#f7fcf9'],[.7,'#e2e9d2'],
      [.75,'#b0c797'],[.85,'#d5df9e'],[1,'#a6c190']])sky.addColorStop(v,c);
    g.fillStyle=sky;g.fillRect(0,0,1800,100);
    // Diffuse silhouettes and patches of sun. Clip the trunks at the
    // grass, and let the crowns fade towards the upper lights.
    let n=758;
    const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
    // Pale posts below the vine-covered galleries on the outer arcs.
    for(const x of [68,1181]){
      g.fillStyle='#758b7457';g.fillRect(x,44,551,9);
      for(let j=0;j<7;j++){
        const u=x+12+86*j;
        g.fillStyle='#71918762';g.fillRect(u,51,15,25);
        g.fillStyle='#fffaf3bc';g.fillRect(u,51,11,25);
      }
    }
    for(let i=0;i<22;i++){
      const x=i*85+39*rand(),y=32+rand()*31,r=16+rand()*17;
      g.fillStyle='#637e802e';g.fillRect(x-28,76,78,3);
      g.fillStyle='#807c6787';g.fillRect(x,y,4+rand()*4,78-y);
      for(let j=0;j<84;j++){
        const a=j*2.4,t=r*Math.sqrt(rand()),u=x+1.85*t*Math.cos(a),v=y+.75*t*Math.sin(a);
        g.fillStyle=['#39766d49','#57857662','#75a56956','#bdd9957a','#fffbdc75'][j%5];
        g.beginPath();g.arc(u,v,2+8*rand(),0,Math.PI*2);g.fill();
      }
    }
    const frost=g.createLinearGradient(0,0,0,100);
    for(const [v,c] of [[0,'#d4ebf6cd'],[.43,'#e1f1f957'],[1,'#f3f8f064']])frost.addColorStop(v,c);
    g.fillStyle=frost;g.fillRect(0,0,1800,100);
    // A faint reflected strip along the edge of each of the four panes.
    for(let x=0;x<1800;x+=45){
      const edge=g.createLinearGradient(x,0,x+45,0);
      for(const [u,c] of [[0,'#4d7e8d58'],[.1,'#ffffff52'],[.24,'#ffffff0a'],[.85,'#ecfaff17'],[1,'#57718442']])
        edge.addColorStop(u,c);
      g.fillStyle=edge;g.fillRect(x,0,45,100);
    }
  },true);
  // Seen facing south, east is on the left. Each bay sees a different
  // tenth of the strip, with the same sill and transom as its frame.
  let i=10;
  for(const [a,c] of [[-22.41,-2.4],[2.4,21.54]]){
    const pitch=(c-a)/5;
    for(let j=0;j<5;j++){
      const right=i/10,left=--i/10;
      const x=a+pitch*(j+.5);
      panel('daylight',x,1.028,-6.046-(x>stepX?windowStep:0),pitch-.58,1.846,Math.PI,'#ffffff',
        [[left,0],[right,0],[right,1],[left,1]]);
    }
  }
}
