// 康怡雅园. The two globe posts, stepped caps and closely spaced square
// pickets follow street views. Ornament and the choice of open bays vary
// for visual interest. All four patterns share one cut-out material.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';

function metalwork({mats,night,cv,tx}){
  if(mats.kyIron)return;
  const [c,g]=cv(1024,512);
  const iron='#181f21',light='#515250',brass='#b08341',gilt='#e3c17b';
  function stroke(col,w,...xy){
    g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
    g.stroke();
  }
  function stud(x,y,r){
    g.fillStyle=brass;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    g.fillStyle=gilt;g.beginPath();g.arc(x-1,y-1,r*.47,0,Math.PI*2);g.fill();
  }
  // A leaf starts at its hinge and ends at the meeting stile. Mirror the
  // texture across the opening so the two halves of each crest line up.
  for(let style=0;style<4;style++){
    g.save();g.translate(256*style,0);
    const top=x=>style===3?112-55*(1-Math.cos(x*Math.PI/248))/2:83;
    for(let j=0;j<=8;j++){
      const x=8+30*j,y=top(x),w=j===0||j===8?10:6;
      const head=style===1||style===2?y:y-32;
      stroke(iron,w,x,head,x,504);
      stroke(light,1.5,x-w/2+1,head,x-w/2+1,502);
      if(style===0||style===3){
        g.fillStyle=style===3?brass:iron;
        g.beginPath();g.moveTo(x,y-48);g.lineTo(x+7,y-29);
        g.lineTo(x,y-24);g.lineTo(x-7,y-29);g.fill();
        stroke(style===3?gilt:light,3,x-5,y-20,x+5,y-20);
      }
      if(style===1&&j%4===2){
        stroke(iron,6,x,40,x+27,92,x,144,x-27,92,x,40);
        stroke(brass,4,x,61,x+15,92,x,123,x-15,92,x,61);
        stud(x,92,6);
      }
      if(style===2&&j%3===1)
        stroke(iron,7,x,104,x,50,x+30,50,x+30,104);
      if(style===3&&j<8){
        const h=top(x)+32;
        g.beginPath();g.ellipse(x+15,h,12,18,0,0,2*Math.PI);
        g.strokeStyle=brass;g.lineWidth=4;g.stroke();
        stud(x,h,5);
      }
      if(!j)continue;
      for(const offset of [0,57]){
        const h=top(x-30)+offset,H=y+offset;
        stroke(iron,8,x-31,h,x+1,H);
        stroke(light,2,x-31,h-3,x+1,H-3);
      }
    }
    for(const y of [462,502]){
      stroke(iron,9,4,y,252,y);stroke(light,2,4,y-3,252,y-3);
    }
    for(let j=0;j<=8;j+=2)stud(8+30*j,462,4);
    g.restore();
  }
  mats.kyIron=new MeshStandardMaterial({map:tx(c),side:DoubleSide,vertexColors:true,
    roughness:.48,metalness:.44,alphaTest:.29,alphaToCoverage:true});
  mats.kyGlobe=new MeshStandardMaterial({roughness:.38,vertexColors:true,
    emissive:0xffcf87,emissiveIntensity:0});
  night.push([mats.kyGlobe,2.45,0]);
}

export function kangyiGate(env,site){
  const {block,quad,ground,point,ball,walls}=env;
  const {width:w,mirror:m,gate:v,base,index:i,depth}=site;
  metalwork(env);
  // Work from the garage side to the garden side, reflecting the entire
  // layout with the house. The narrow 177 plan leaves only 25 cm for the
  // post at the outer garage jamb.
  const a=w/2,L=-.4695*w,R=-.1645*w;
  const style=[0,1,2,0,1,3,2][i%7],dark='#232628',gold='#bc9456';
  function position(u){
    const [x,,z]=point(u*m,0,v);
    return [x,z];
  }
  const grade=u=>ground(...position(u))+.16-base;
  const wall=(l,r)=>walls.push([...position(l),...position(r)]);
  function panel(u,y,d,w,h,c){
    const X=m*u,l=X-w/2,r=X+w/2,V=v+d;
    quad('metal',[[l,y,V],[r,y,V],[r,y+h,V],[l,y+h,V]],c);
  }
  function pillar(l,r,lamp){
    const u=(l+r)/2,W=r-l,y=grade(u),h=y+(lamp?1.63:1.55);
    const lo=Math.min(y,grade(l),grade(r))-.31;
    block(m*u,lo,v,W-.048,h-lo,.33,'#e9e7df');
    block(m*u,h,v,W,.091,.416,'#fcfaf3','white');
    if(lamp){
      block(m*u,h+.091,v,.17,.049,.17,dark,'metal');
      ball('kyGlobe',...point(m*u,h+.268,v),.14,'#fff5d8');
      panel(u,h-.049,.167,W-.05,.025,'#bfbbaf');
    }
    if(u>0&&lamp){
      // Recessed mail slot and a small brass push-button, no identifiers.
      panel(u,h-.366,.17,.241,.093,'#736753');
      panel(u,h-.327,.175,.209,.023,dark);
      panel(u,h-.59,.17,.067,.13,dark);
      panel(u,h-.564,.176,.036,.033,gold);
    }
  }
  pillar(-a,L,false);
  pillar(R,-1.01,true);
  pillar(1.01,1.426,true);
  pillar(a-.345,a,false);

  function leaf(start,end,pattern){
    const lo=grade(start)+.044,hi=grade(end)+.044;
    const x=m*start,X=m*end,H=1.585;
    const a=(pattern+4/256)/4,b=(pattern+252/256)/4;
    const p=[[x,lo,v],[X,hi,v],[X,hi+H,v],[x,lo+H,v]];
    const uv=[[a,.01],[b,.01],[b,1],[a,1]];
    if(x>X){p.reverse();uv.reverse()}
    quad('kyIron',p,[1,1,1],uv);
  }
  function gate(l,r,entry){
    const mid=(l+r)/2,y=grade(mid);
    leaf(l-.026,mid-.009,style);
    leaf(r+.026,mid+.009,style);
    // Solid meeting rail, raised lock plate and paired brass grips.
    block(m*mid,y+.053,v,.064,1.394,.057,dark,'metal');
    if(entry){
      block(m*mid,y+.733,v+.037,.221,.235,.034,dark,'metal');
      for(const s of [-1,1]){
        block(s*.074,y+.761,v+.061,.024,.177,.058,gold,'metal');
        panel(s*.074,y+.777,.092,.008,.146,'#eed39a');
      }
    }
  }
  const narrow=v-depth/2<2.1,driveOpen=i%5===1;
  if(!driveOpen)gate(L,R,false);
  if(!narrow)gate(-1.01,1.01,true);
  const mid=(1.426+a-.345)/2;
  leaf(1.40,mid,style===3?1:style);
  leaf(a-.319,mid,style===3?1:style);
  if(driveOpen)wall(-a,L);
  const start=driveOpen?R:-a;
  if(narrow){wall(start,-1.01);wall(1.01,a)}
  else wall(start,a);
}
