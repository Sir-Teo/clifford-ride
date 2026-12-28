// 8座 and 9座. The two street fronts meet at the scooter recess.
// Dimensions are measured from each glass canopy towards the outer
// garden. See docs/horizon-pair.md for the photographed repeats.
import {eastDatum} from './horizon-east.js';

const tile='#f4f4f2',lip='#e3e2da',trim='#44615e',shadow='#424849';
const unit=[[0,0],[1,0],[1,1],[0,1]],down=[0,-1,0],up=[0,1,0];
export function pairElevation({buf,lin,ground},name,p,i,top,face,compact){
  const [x,z]=p[i],[X,Z]=p[i+1],L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
  const side=name==='8座'?-1:1,n=[-dz,0,dx],left=[-dx,0,-dz],right=[dx,0,dz];
  const point=(u,h,d)=>[x+u*dx-d*dz,h,z+u*dz+d*dx];
  const wall=buf('plain',x,z);
  function pane(l,r,y,Y,d,c,m=wall,tiles=1){
    m.quad(point(l,y,d),point(r,y,d),point(r,Y,d),point(l,Y,d),n,
      tiles===1?unit:[[0,0],[tiles,0],[tiles,1],[0,1]],lin(c));
  }
  if(face==='party'){
    // This segment appears in both rings in reverse. Close the taller
    // side without painting windows through its neighbour's roof.
    if(side<0)pane(0,L,Math.min(ground(x,z),ground(X,Z))-.32,top,0,tile);
    return;
  }
  const at=d=>L/2+side*(d-9.45),crown=top-7.6,base=eastDatum;
  const glass=buf('foyer',x,z),tower=compact&&buf('compactTower',x,z);
  // Spread the difference between mapped parapets over the higher
  // flats. The lowest two service trays align across the centre joint.
  const floor=j=>base+3.1*Math.min(j,2)+Math.max(0,j-2)*(crown-base-6.2)/11;
  function room(l,d,r,D,normal,code,from,to){
    tower.quad(point(l,base,d),point(r,base,D),point(r,crown,D),point(l,crown,d),normal,
      [[from,5],[to,5],[to,18],[from,18]],[1.74,1.835,1.909],(i*64+Math.floor(l))*16+code);
  }
  function soffit(l,r,y,d){
    wall.quad(point(l,y,0),point(r,y,0),point(r,y,d),point(l,y,d),down,unit,lin('#bbb9b2'));
  }
  if(face==='path'){
    // Beside the five steel posts the visible windows start high in
    // the wall above the red riser, with no patio door at pavement level.
    pane(0,L,Math.min(ground(x,z),ground(X,Z))-.36,top,0,tile);
    pane(0,L,crown,top-1.4,.026,'#ffffff',buf('solarium',x,z),2);
    for(const u of [1.41,5.73]){
      const a=u-1.011,b=u+1.011;
      pane(a,b,18.548,20.104,.028,'#80a09e',glass);
      pane(u-.036,u+.036,18.548,20.104,.067,trim);
      pane(a,b,19.793,19.839,.068,trim);
      if(!compact){
        pane(a,b,18.519,18.548,.048,trim);
      }
    }
    if(!compact)pane(0,L,base-.22,base-.057,.127,lip);
    if(compact)room(.034,.035,L-.034,.035,n,13,0,2);
    else for(let j=0;j<13;j++){
      const y=floor(j);
      for(const u of [1.41,5.73]){
        pane(u-1.044,u+1.044,y+.65,y+2.273,.019,trim);
        pane(u-.992,u+.992,y+.713,y+2.214,.048,'#a7cbc6',glass);
        pane(u-.034,u+.034,y+.713,y+2.214,.088,trim);
        pane(u-1.089,u+1.089,y+.523,y+.65,.116,lip);
      }
    }
    return;
  }
  pane(0,L,base,top,0,tile);
  pane(0,L,crown,top-1.4,.026,'#ffffff',buf('solarium',x,z),11);
  if(!compact)for(const h of [crown,top-1.06,top-.28]){
    const d=h===crown?.58:.91;
    soffit(0,L,h,d);
    pane(0,L,h,h+.261,d,lip);
  }
  // Two projecting square bays interrupt the long ribbon of casements.
  function bay(u,grille){
    const l=u-1.348,r=u+1.348,d=.932;
    soffit(l,r,base,d);
    wall.quad(point(l,crown,d),point(r,crown,d),point(r,crown,0),point(l,crown,0),up,unit,lin(lip));
    for(const [a,t,b,T,N] of [[l,.018,l,d,left],[l,d,r,d,n],[r,d,r,.018,right]]){
      if(compact){room(a,t,b,T,N,11,0,1);continue}
      const panel=(h,H,m,c)=>m.quad(point(a,h,t),point(b,h,T),point(b,H,T),point(a,H,t),N,unit,lin(c));
      for(let j=0;j<13;j++){
        const y=floor(j),Y=floor(j+1);
        panel(y,y+.724,wall,tile);
        panel(y+.724,Y-.553,glass,'#b5d9d3');
        panel(Y-.553,Y,wall,tile);
      }
    }
    for(let j=0;j<(compact?1:4);j++){
      const y=floor(j),Y=floor(j+1);
      if(!compact){
        for(const k of [-1,0,1])pane(u+.692*k-.027,u+.692*k+.027,y+.724,Y-.553,d+.015,trim);
        pane(l,r,Y-.937,Y-.892,d+.017,trim);
      }
      if(grille&&j%3===0)buf('rail',x,z).quad(point(l,y+.733,d+.043),point(r,y+.733,d+.043),
        point(r,Y-.557,d+.043),point(l,Y-.557,d+.043),n,[[0,.12],[2,.12],[2,.88],[0,.88]],lin(lip));
    }
  }
  bay(at(5.765),false);
  bay(at(17.566),true);
  // A projecting sill with a dark centre and metal louvres either side.
  function tray(u,h){
    const l=u-1.616,r=u+1.616,Y=h+.927;
    // The glass canopy hides the underside of the nearest tray.
    if(!compact||u!==at(0))soffit(l,r,h,.637);
    if(!compact)pane(l,r,h,Y,.637,lip);
    pane(l+.08,r-.08,h+.091,Y-.082,.657,shadow);
    if(compact){
      buf('rail',x,z).quad(point(l+.08,h+.091,.673),point(r-.08,h+.091,.673),
        point(r-.08,Y-.082,.673),point(l+.08,Y-.082,.673),n,[[0,.13],[0,.87],[.75,.87],[.75,.13]],lin(lip));
      pane(u-.481,u+.481,h+.088,Y-.079,.683,shadow);
      // One rotated rail mask repeats the shadow of each higher tray.
      // Its eight bars per UV unit make twelve bands above the first.
      const bottom=floor(1)-.82,H=crown-.82;
      buf('rail',x,z).quad(point(l,bottom,.154),point(r,bottom,.154),
        point(r,H,.154),point(l,H,.154),n,[[0,.13],[0,.87],[1.5,.87],[1.5,.13]],lin('#626a68'));
      return;
    }
    for(const k of [-1,1]){
      const m=u+k*.514;
      pane(m-.038,m+.038,h+.076,Y-.061,.682,tile);
      for(let j=0;j<5;j++){
        const a=m+k*.497-.449,b=a+.898,y=h+.107+j*.152;
        wall.quad(point(a,y,.672),point(b,y,.672),point(b,y+.079,.711),point(a,y+.079,.711),
          [n[0]*.897,-.443,n[2]*.897],unit,lin('#bcbdb7'));
      }
    }
    for(const [a,N,t,T] of [[l,left,0,.637],[r,right,.637,0]])
      wall.quad(point(a,h,t),point(a,h,T),point(a,Y,T),point(a,Y,t),N,unit,lin(lip));
    wall.quad(point(l,Y,.637),point(r,Y,.637),point(r,Y,0),point(l,Y,0),up,unit,lin(lip));
  }
  const sash=[[-6.69,2.28],[-2.847,1.953],[2.844,1.942],[8.288,1.578],
    [11.632,2.868],[14.863,1.576],[20.384,1.941],[25.981,1.975]];
  if(compact){
    // The split stacks fit the existing two-pane cell. Hide two
    // repeats behind the projecting corner glazing, leaving the strips
    // over the louvres blank, as on the two full-detail elevations.
    for(const [a,b,count] of [[-8.64,-1.70,2],[1.664,21.49,7],[24.79,27.609,1]]){
      const l=at(a),r=at(b);
      room(Math.min(l,r),.034,Math.max(l,r),.034,n,13,0,count);
    }
    for(const d of [0,23.14])tray(at(d),base+.267);
    return;
  }
  for(let j=0;j<13;j++){
    const y=floor(j);
    for(const d of [0,23.14])tray(at(d),y+.267);
    for(const [d,w] of sash){
      const u=at(d),l=u-w/2,r=u+w/2;
      pane(l-.054,r+.054,y+.58,y+2.246,.038,trim);
      pane(l,r,y+.62,y+2.193,.067,['#accdca','#b1dfd7','#8daaaa'][(j+i)%3],glass,w>2?2:1);
      pane(l-.096,r+.096,y+.494,y+.614,.207,lip);
      if(j<4){
        pane(u-.036,u+.036,y+.612,y+2.2,.092,trim);
        pane(l,r,y+1.797,y+1.836,.093,trim);
        soffit(l-.096,r+.096,y+.494,.207);
      }
    }
    const a=at(7.114),b=at(16.218),l=Math.min(a,b),r=Math.max(a,b);
    soffit(l,r,y+.455,.311);
    pane(l,r,y+.455,y+.612,.311,lip);
    // Two small vent boxes straddle the central joint.
    const u=at(-8.205),h=y+.738;
    pane(u-.458,u+.458,h,h+.636,.453,lip);
    pane(u-.385,u+.385,h+.092,h+.548,.469,shadow);
    soffit(u-.458,u+.458,h,.453);
    for(const [a,N,t,T] of [[u-.458,left,0,.453],[u+.458,right,.453,0]])
      wall.quad(point(a,h,t),point(a,h,T),point(a,h+.636,T),point(a,h+.636,t),N,unit,lin(lip));
    if(j<5)for(let k=0;k<4;k++)pane(u-.379,u+.379,h+.126+k*.105,h+.174+k*.105,.499,lip);
  }
}
