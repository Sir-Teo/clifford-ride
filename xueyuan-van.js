// Silver high-roof van by the playing fields. +Z faces into the school.
// The wheel plane follows the grass blocks. See docs/xueyuan-van.md.
import * as T from './lib/three.module.min.js';

export const vanAxles={front:1.327,rear:-1.302,half:.732};

export function xueyuanVan(add){
  const pi=Math.PI;
  const box=(m,x,y,z,w,h,l,rx=0,rz=0)=>add(new T.BoxGeometry(w,h,l)
    .rotateX(rx).rotateZ(rz).translate(x,y,z),m);
  const disc=(m,x,y,z,r,w,n=20)=>add(new T.CylinderGeometry(r,r,w,n)
    .rotateZ(pi/2).translate(x,y,z),m);
  const oval=(m,x,y,z,w,h,l)=>add(new T.SphereGeometry(1,12,8)
    .scale(w,h,l).translate(x,y,z),m);
  // Flat stamped panels in the YZ plane, with cut-outs for the tyres.
  const side=(m,x,outline)=>{
    const g=new T.ShapeGeometry(new T.Shape(outline.map(([z,y])=>new T.Vector2(-z,y))));
    add(g.rotateY(pi/2).translate(x,0,0),m);
  };
  const rod=(m,x,y,z,Y,Z,d)=>box(m,x,(y+Y)/2,(z+Z)/2,d,d,Math.hypot(Y-y,Z-z),Math.atan2(y-Y,Z-z));
  box('dark',0,.416,-.086,1.28,.219,3.897);
  box('dark',0,.753,-.275,1.578,.587,2.305);
  box('paint',0,.843,1.57,1.624,.4,.975);
  box('paint',0,.547,1.869,1.598,.261,.36);
  box('paint',0,.947,.113,1.659,.241,2.147);
  box('rubber',0,1.736,-1.589,1.426,.039,.909);
  for(const s of [-1,1]){
    box('dark',s*.703,1.176,-1.644,.052,1.122,.819);
    box('rubber',s*.614,.742,-1.526,.165,.294,.545);
    box('brake',s*.627,.807,-1.849,.078,.071,.022);
    box('rubber',s*.667,1.362,-1.596,.035,.367,.717);
    box('brake',s*.395,.843,-1.372,.122,.042,.035);
  }
  for(let j=-6;j<=6;j++)box('dark',j*.076,.628,-1.676,.031,.012,.644);
  // Dark return panels and rubber mat inside the open cargo bay.
  box('rubber',0,.585,-1.686,1.432,.074,.816);
  box('dark',0,1.171,-1.183,1.531,1.186,.137);
  for(const x of [-.374,.374]){
    box('black',x,1.02,-1.291,.734,.762,.115);
    box('rubber',x,1.426,-1.283,.369,.193,.148);
    box('dark',x,.831,-1.359,.503,.051,.023);
  }
  box('brake',0,.472,-2.042,1.633,.19,.145);
  box('dark',0,.558,-2.074,1.339,.056,.101);
  for(let i=-7;i<=7;i++)box('rubber',i*.081,.591,-2.077,.036,.011,.09);

  const skirt=[[-2.055,1.093],[1.683,1.093],[2.053,.998],[2.061,.407]];
  for(const z of [vanAxles.front,vanAxles.rear]){
    for(let j=0;j<=14;j++){
      const a=j*pi/14;
      skirt.push([z+.38*Math.cos(a),.344+.381*Math.sin(a)]);
    }
  }
  skirt.push([-2.059,.345]);
  for(const s of [-1,1]){
    side('paint',s*.839,skirt);
    box('alloy',s*.816,.349,.018,.05,.071,1.779);
    box('brake',s*.842,.387,.018,.013,.017,1.827);
    box('alloy',s*.842,.715,-.259,.009,.021,2.847);
    box('brake',s*.838,.878,-1.409,.017,.013,.966);
    box('paint',s*.789,.492,-1.899,.097,.239,.331);
    box('brake',s*.802,.425,-1.903,.092,.146,.352);
    for(const z of [vanAxles.front,vanAxles.rear]){
      add.wheels?.(true);
      disc('rubber',s*vanAxles.half,.315,z,.315,.192,28);
      disc('brake',s*.827,.315,z,.206,.021);
      disc('alloy',s*.841,.315,z,.185,.013);
      disc('chrome',s*.856,.315,z,.066,.023);
      for(let j=0;j<12;j++){
        const a=j*pi/6;
        disc('dark',s*.851,.315+.137*Math.cos(a),z+.137*Math.sin(a),.023,.009,7);
        if(j%2===0)disc('brake',s*.863,.315+.05*Math.cos(a),z+.05*Math.sin(a),.01,.012,6);
      }
      add.wheels?.(false);
      for(let i=0;i<12;i++){
        const at=j=>[.345+.376*Math.sin(j*pi/12),z+.376*Math.cos(j*pi/12)];
        rod('paint',s*.837,...at(i),...at(i+1),.029);
      }
    }

    // Three panes per side. A narrow black slide runs behind the middle door.
    box('paint',s*.79,1.442,-.479,.081,.807,3.099,0,s*.067);
    box('paint',s*.796,.874,-1.711,.073,.386,.663);
    box('rubber',s*.675,.696,-1.31,.107,.087,.565);
    box('paint',s*.79,1.459,1.108,.081,.749,.176,0,s*.067);
    for(const [z,w] of [[-1.433,.962],[-.395,.947]]){
      box('black',s*.834,1.423,z,.024,.596,w,0,s*.061);
      box('glass',s*.845,1.423,z,.02,.554,w-.043,0,s*.061);
    }
    side('glass',s*.843,[[.149,1.143],[1.527,1.143],[1.014,1.716],[.149,1.716]]);
    rod('paint',s*.799,1.083,1.625,1.812,1.055,.099);
    for(const z of [-.916,.104,1.493])box('brake',s*.841,.741,z,.011,.646,.012);
    for(const z of [-.073,.275]){
      box('dark',s*.849,1.022,z,.023,.048,.17);
      box('chrome',s*.871,1.026,z,.022,.021,.131);
    }
    box('brake',s*.846,.973,-1.292,.015,.05,1.009);
    box('black',s*.856,.974,-1.827,.016,.058,.099);
    box('dark',s*.905,1.228,1.397,.171,.045,.049);
    oval('black',s*.986,1.282,1.402,.076,.125,.092);
    oval('alloy',s*.986,1.282,1.337,.056,.093,.027);
    // Vertical red lens with a clear centre beside each gas strut.
    box('red',s*.763,.863,-2.065,.138,.522,.062);
    box('red',s*.833,.863,-2.025,.016,.498,.124);
    box('lamp',s*.842,.822,-2.027,.011,.121,.079);
    box('dark',s*.71,.504,-2.114,.145,.059,.018);
    box('lamp',s*.766,.822,-2.101,.115,.14,.024);
    for(const h of [.658,.956,1.03])box('red',s*.766,h,-2.097,.12,.043,.019);
    box('paint',s*.743,1.47,-2.021,.137,.692,.067);
    box('black',s*.68,1.209,-2.063,.029,1.208,.031);
  }

  // Folded shoulder and rounded roof edges. The cab has a short nose.
  box('paint',0,1.806,-.461,1.564,.135,3.127);
  for(const s of [-1,1]){
    box('brake',s*.806,1.783,-.482,.021,.026,3.081);
    box('paint',s*.783,1.838,-.466,.089,.088,3.125,0,-s*.486);
  }
  box('paint',0,1.886,-.478,1.459,.047,3.008);
  for(const x of [-.638,-.374,.374,.638])box('alloy',x,1.916,-.517,.046,.019,2.69);
  box('glass',0,1.462,1.334,1.522,.936,.067,-.663);
  box('paint',0,1.069,1.831,1.656,.093,.477,.25);
  box('brake',0,.672,2.067,1.493,.265,.062);
  for(let i=0;i<4;i++)box('chrome',0,.795+i*.055,2.084,.876,.021,.059);
  for(const s of [-1,1]){
    box('lamp',s*.627,.914,2.067,.287,.193,.059);
    box('dark',s*.669,.573,2.084,.194,.076,.064);
  }
  box('plate',0,.667,2.104,.442,.143,.024);

  // The hatch itself is the canopy. Leave the space below completely open.
  const lid=(m,x,d,h,w,H,l)=>box(m,x,1.863+.195*d+h,-2.003-d,w,H,l,.193);
  for(const s of [-1,1]){
    lid('paint',s*.689,.623,0,.101,.082,1.32);
    rod('black',s*.653,1.324,-2.05,1.777,-2.391,.028);
    rod('chrome',s*.653,1.767,-2.383,1.979,-2.73,.017);
    lid('dark',s*.433,.035,.003,.107,.078,.114);
  }
  lid('paint',0,.064,0,1.445,.084,.123);
  lid('glass',0,.421,0,1.326,.033,.645);
  lid('paint',0,.996,0,1.403,.089,.562);
  lid('dark',0,1.232,-.053,.229,.031,.048);
  lid('brake',0,.819,-.061,1.032,.044,.067);
  lid('red',0,.101,.045,.636,.02,.049);
  lid('black',0,.324,.024,.018,.021,.393);
}

// The small pail rests on the blocks, independently of the rigid body.
export function vanPail(W,x,z){
  x-=2.319;z+=.368;
  const y=W.ground(x,z)+.143;
  for(const [h,H,c] of [[0,.053,'#ac2c21'],[.053,.07,'#b9862f'],[.123,.107,'#9a331d'],
    [.23,.052,'#f3bd35'],[.282,.057,'#659239']]){
    W.cyl('white',x,y+h,z,.125+h*.08,H,c,18,.125+(h+H)*.08);
  }
  W.cyl('white',x,y+.339,z,.161,.014,'#8cbd48',18);
  W.cyl('white',x,y+.353,z,.133,.004,'#40502d',18);
  W.put('metal',new T.TorusGeometry(.159,.005,4,16,Math.PI),
    W.at(x,y+.278,z,-Math.PI/2,Math.PI-.267),'#b2a39a');
}
