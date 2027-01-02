import {gateReturn,gateStreet,playFrame,westTower,eastTower,towerZ,X,R,N,S,PI,beds,radius,path,ties,walkHalf,paving} from './dorm-plan.js';

// Build once on first approach, in metres for both rotating and street maps.
let court,trees,bend,pink,links,under,pad,apron,returns,piers;
function prepare(){
  court=new Path2D();trees=new Path2D();bend=new Path2D();
  pink=new Path2D();links=new Path2D();under=new Path2D();
  pad=new Path2D();pad.arc(352.94,-42.83,5.28,0,2*PI);
  court.arc(X,N,R,PI,2*PI);court.arc(X,S,R,0,PI);court.closePath();
  for(const [x,z] of ties)court.rect(x,z-1.89,4.82,3.78);
  court.rect(305.12,38.63,4.18,7.74);court.rect(309.3,40.57,.93,3.86);
  court.rect(341.96,42.13,3.84,7.74);court.rect(341.03,44.07,.93,3.86);
  court.rect(321.75,64.39,6.5,8.01);
  apron=new Path2D();returns=new Path2D();piers=new Path2D();
  for(const side of [-1,1]){
    const points=gateReturn.map(([d,z])=>[X+side*d,z]);
    returns.moveTo(...points[0]);
    for(const p of points.slice(1))returns.lineTo(...p);
    for(const [x,z] of [points[0],points[2]])piers.rect(x-.36,z-.36,.72,.72);
    for(const p of side<0?points.slice().reverse():points)apron.lineTo(...p);
  }
  apron.lineTo(X+5.45,gateStreet.road);apron.lineTo(X-5.45,gateStreet.road);apron.closePath();
  for(const {z,s,tree:[x,y]} of beds){
    trees.moveTo(X+radius,z);trees.arc(X,z,radius,0,PI,s<0);trees.closePath();
    trees.moveTo(x+3,y);trees.arc(x,y,3,0,s*2*PI,s<0);
  }
  const [p,u,v,q,a,b,c]=path;
  bend.moveTo(...p);bend.bezierCurveTo(...u,...v,...q);bend.bezierCurveTo(...a,...b,...c);
  pink.moveTo(261.12,-14.56);pink.lineTo(320.96,-14.56);pink.lineTo(320.96,21.94);
  pink.moveTo(268.56,-14.56);pink.lineTo(268.56,-15.52);
  pink.bezierCurveTo(268.56,-19.25,274.17,-22.99,274.17,-26.72);pink.lineTo(274.17,-53);
  under.moveTo(272.7,-14.56);under.lineTo(272.7,18.4);
  for(const [x,z,r,t,k] of paving){
    if(k==='hall'){
      links.rect(x,-16.8,r-x,t+16.8);
      under.moveTo(362.45,-16.8);under.lineTo(362.45,z);
    }
    if(k==='link')links.rect(x,z,r-x,t-z);
  }
}

export function drawDormWalk(g,s){
  if(!court)prepare();
  g.save();g.lineCap=g.lineJoin='round';
  g.fillStyle='#a8b99e';g.fill(court);
  g.lineWidth=walkHalf*2;g.strokeStyle='#ccb89c';g.stroke(bend);
  g.fillStyle='#d6b995';g.fill(links);
  g.fillStyle='#cb9781';g.fillRect(353.6,-7.8,10.8,11);
  g.fillStyle='#e7c994';g.fillRect(350.4,3.2,17.2,10.6);
  // Covered galleries all round the blue court.
  g.fillStyle='#d9d2c4';g.fillRect(338,-59.2,30.6,31.4);
  g.fillStyle='#68a8c8';g.fillRect(343,-55,21.4,23);
  g.fillStyle='#975952';g.fill(pad);
  g.fillStyle='#debaa9';g.fillRect(264,18.4,37,10.3);
  g.strokeStyle='#cc827e';g.lineWidth=1.92;g.stroke(pink);
  if(s>=1.5){
    g.strokeStyle='#ffede0';g.lineWidth=1.28;g.stroke(pink);
    g.strokeStyle='#f5cf72';g.lineWidth=.36;g.strokeRect(344.25,-53.75,18.9,20.5);
    g.fillStyle='#668d64';g.fill(trees);
    g.fillStyle='#db933d';
    for(const [x,z,w,d] of playFrame)g.fillRect(x-w/2,z-d/2,w,d);
    g.fillStyle='#ffda57';
    for(const x of [westTower,eastTower])g.fillRect(x-1,towerZ-1,2,2);
  }
  g.fillStyle='#d9cbb8';g.fill(apron);
  g.lineWidth=.35;g.strokeStyle='#746f64';g.stroke(returns);
  g.fillStyle='#575b54';g.fill(piers);
  g.strokeStyle='#786655';g.lineCap='butt';g.lineWidth=1.3;g.setLineDash([2,1]);g.stroke(under);
  g.fillStyle='#464e49';g.fillRect(260.82,-16.31,.6,3.5);g.fillRect(321.75,72.09,6.5,.62);
  g.restore();
}
