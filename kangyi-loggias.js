import {dryingRack} from './diewu-elevation.js';
import {dquPlants} from './dqu-plants.js';
import {wallSeed} from './architecture.js';

// Five paired open-air floors, with the ground floor behind the garden
// fence. The central panes of the sliding doors share a room and lights.
const glassUV=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const uv=(w=1,h=1,l=0)=>[[l,0],[l+w,0],[l+w,h],[l,h]];
const up=[0,1,0],down=[0,-1,0],iron=[.061,.058,.051],lip=[.43,.389,.335];
const frame=[.34,.326,.306],champagne=[.74,.693,.565],gold=[.78,.62,.358],shadow=[.222,.204,.182];
const glass=[[.164,.29,.232],[.146,.241,.212],[.285,.403,.354],[.169,.226,.238]];
const scale=(rgb,t)=>rgb.map(c=>c*t);

export function kangyiLoggias(plan,{a,b,top,hi,trim,tint,Q,buf,cx,cz,bi,rng},edge){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/len,tz=(b[1]-a[1])/len;
  const width=len/plan.cells.length,fh=(top-hi)/6;
  const metal=buf('metal',cx,cz),glassBatch=buf('dquPane',cx,cz),rail=buf('walkupIron',cx,cz);
  const front=[-tz,0,tx],normal=(x,z)=>[x*tx-z*tz,0,x*tz+z*tx];
  for(const side of [-1,1]){
    const q=plan.sideDoor+side,origin=width*(q+.5),half=width/2;
    const point=(u,y,d)=>[a[0]+(origin+u)*tx-d*tz,y,a[1]+(origin+u)*tz+d*tx];
    const rect=(m,l,r,y,Y,d,c,light,tex=uv(),id)=>m.quad(point(l,y,d),point(r,y,d),
      point(r,Y,d),point(l,Y,d),front,tex,c,id,light);
    const span=(l,r,y,Y,d,D,c,n=up)=>Q.quad(point(l,y,d),point(r,y,d),
      point(r,Y,D),point(l,Y,D),n,uv((r-l)/3,Math.abs(d-D)/2),c);

    // Deep lintels and pale jambs return onto the glass. The curtain
    // opening, mullion spacing and frames vary between households.
    for(let f=0;f<6;f++){
      const base=hi+f*fh,id=wallSeed(bi,edge,q+64*f);
      const y=base+(f?.135:.244),Y=base+2.586,w=half-.393;
      const dark=scale(tint,f?.53:.76);
      rect(Q,-w-.021,w+.021,base,base+fh,-.127,dark,[.54,.54,.29,.29],uv(width/3,1));
      for(const sign of [-1,1]){
        const x=w*sign;
        rect(Q,sign<0?-half:w,sign<0?-w:half,base,base+fh,0,tint,
          [.57,.59,.48,.45],uv((half-w)/3,1.05));
        Q.quad(point(x,y,-.113),point(x,y,0),point(x,Y,0),point(x,Y,-.113),
          normal(-sign,0),uv(.044,.8),dark);
      }
      rect(Q,-w,w,Y,base+fh,0,tint,[.57,.57,.36,.36],uv(1,.18));
      rect(Q,-w,w,base,y,0,dark);
      span(-w,w,y,y,0,-.119,lip);
      span(-w,w,Y,Y,0,-.119,lip,down);
      rect(glassBatch,-w,w,y,Y,-.103,glass[id%4],[.76,.85,.69,.61],glassUV,id);
      const finish=id%4===1||(!f&&id%3===2)?champagne:frame;
      const n=id%5===3?4:3;
      for(let i=0;i<=n;i++){
        const x=w*(2*i/n-1);
        rect(metal,x-.023,x+.023,y,Y,-.079,finish);
      }
      for(const level of [y,Y-.383,Y-.056])rect(metal,-w,w,level,level+.05,-.072,finish);
      if(!f){
        // Narrow splash band where the porcelain tile meets the soil.
        for(const [l,r] of [[-half,-w-.026],[w+.026,half]])
          rect(Q,l,r,base,base+.26,.006,scale(tint,.56),[.68,.73,1,1]);
        continue;
      }

      // A small exterior fixture on the underside of each slab above.
      const m=buf('white',cx,cz),h=base+fh-.248;
      m.quad(point(-.146,h,.45),point(.146,h,.45),point(.146,h,.664),point(-.146,h,.664),
        down,uv(),[.81,.779,.681]);
    }

    // A shallow bell-shaped central bow flattens towards the returns.
    // Sample the metal and concrete at the same stations so the rail
    // cannot stray outside the slab at an oblique viewing angle.
    const e=half-.083,m=8;
    const section=Array.from({length:m+1},(_,j)=>{
      const t=j/m;
      return [e*(2*t-1),.985+.347*Math.sin(t*Math.PI)**2];
    });
    const underside=scale(trim,.69);
    const segment=([l,d],[r,D],y,roof,j)=>{
      const length=Math.hypot(r-l,D-d),n=normal((d-D)/length,(r-l)/length);
      const band=(batch,y0,y1,offset,c,texture=uv(length*.43,.11),light)=>{
        batch.quad(point(l,y0,d+offset),point(r,y0,D+offset),point(r,y1,D+offset),
          point(l,y1,d+offset),n,texture,c,undefined,light);
      };
      const finish=roof?y+.087:y+.031;
      Q.quad(point(l,y-.232,0),point(r,y-.232,0),point(r,y-.232,D),point(l,y-.232,d),
        down,uv(.15,.4),underside,undefined,[.53,.53,1,1]);
      Q.quad(point(l,finish,0),point(r,finish,0),point(r,finish,D),point(l,finish,d),
        up,uv(.15,.4),roof?lip:tint,undefined,[.65,.65,1,1]);
      band(Q,y-.232,finish,0,trim,undefined,[.9,.91,.99,1]);
      band(Q,y-.153,y-.092,.009,lip);
      band(Q,finish-.052,finish+.011,.022,trim);
      if(j===3||j===4){
        band(Q,y-.211,finish+.009,.024,trim);
        band(Q,y-.118,y-.066,.03,lip);
      }
      if(roof)return;
      band(rail,y+.029,y+1.024,-.061,iron,uv(2/m,1,j*2/m));
      band(metal,y+1.002,y+1.047,-.059,iron);
      // The top rail has a horizontal surface visible from above.
      metal.quad(point(l,y+1.047,d-.086),point(r,y+1.047,D-.086),
        point(r,y+1.047,D-.033),point(l,y+1.047,d-.033),up,uv(),frame);
    };
    for(let f=1;f<=6;f++){
      const y=hi+fh*f,roof=f===6;
      for(let j=0;j<m;j++)segment(section[j],section[j+1],y,roof,j);
      for(const sign of [-1,1]){
        const x=sign*e,n=normal(sign,0);
        const end=(batch,h,H,d,c)=>batch.quad(point(x,h,0),point(x,h,d),point(x,H,d),
          point(x,H,0),n,uv(1,1),c);
        end(Q,y-.232,y+(roof?.087:.031),.985,trim);
        if(roof)continue;
        end(rail,y+.029,y+1.024,.924,iron);
        end(metal,y+1.002,y+1.047,.955,iron);
      }
      // Cast drops are slightly deeper than the fluted centre band.
      const face=section[m/2][1]+.044;
      rect(Q,-.157,.157,y-.31,y-.112,face,trim,[.78,.81,1,1],uv(.1,.063));
      span(-.157,.157,y-.31,y-.31,face-.13,face,underside,down);
      for(const side of [-1,1]){
        const x=side*.157;
        Q.quad(point(x,y-.31,face-.13),point(x,y-.31,face),point(x,y-.112,face),
          point(x,y-.112,face-.13),normal(side,0),uv(.05,.062),trim);
      }
      span(-.157,.157,y-.112,y-.112,face-.13,face,trim);
      if(roof)continue;
      const id=wallSeed(bi,edge,side+5551+f*51);
      // The fronts in the Kfang view show straight painted planters
      // behind some of the bowed rails. Keep a setback from the gate.
      if(id%5===3&&!(f<=2&&id%7===1)){
        const c=id%2?.69:-.69,stone=[.314,.201,.135],rim=[.413,.294,.213];
        rect(Q,c-.47,c+.47,y+.039,y+.265,.798,stone,[.45,.46,.87,1]);
        rect(Q,c-.49,c+.49,y+.231,y+.289,.816,rim);
        span(c-.49,c+.49,y+.289,y+.289,.517,.816,[.13,.084,.049]);
        for(const s of [-1,1]){
          const u=c+s*.47;
          Q.quad(point(u,y+.039,.52),point(u,y+.039,.798),point(u,y+.265,.798),point(u,y+.265,.52),
            normal(s,0),uv(),stone);
        }
        const leaves=buf('dquFoliage',cx,cz);
        for(let i=0;i<10;i++){
          const x=c-.391+i*.088,h=y+.61+.152*Math.sin(i*2.91+id),d=.653+.092*Math.sin(i*2.51);
          const k=i%6?4+(i%4):id%4;
          rect(leaves,x-.135,x+.135,y+.29,h,d,[.87,.96,.72],[.42,.4,1,1],[[k%4/4+.004,k<4?.505:.005],
            [k%4/4+.246,k<4?.505:.005],[k%4/4+.246,k<4?.995:.495],[k%4/4+.004,k<4?.995:.495]]);
        }
      }
      // Retrofit sliding enclosures on occasional low balconies. Keep
      // the original balustrade outside the aluminium track.
      if(f<=2&&id%7===1){
        rect(glassBatch,-e,e,y+.06,y+fh-.249,.82,glass[id%4],null,glassUV,id);
        for(let j=-2;j<=2;j++)rect(metal,e*j/2-.027,e*j/2+.027,y+.056,y+fh-.235,.844,champagne);
        for(const h of [1.06,2.33])rect(metal,-e,e,y+h,y+h+.05,.849,champagne);
        for(const sign of [-1,1]){
          const x=sign*(e-.018),h=y+fh-.249;
          glassBatch.quad(point(x,y+.061,0),point(x,y+.061,.82),point(x,h,.82),point(x,h,0),
            normal(sign,0),glassUV,glass[id%4],id);
        }
        // A second grille slides inside the window tracks.
        if(f===1){
          const screen=buf('rail',cx,cz);
          rect(screen,-e+.04,e-.04,y+1.095,y+2.334,.866,champagne,undefined,uv(2.5));
          rect(screen,-e+.04,e-.04,y+1.671,y+1.713,.872,champagne,undefined,uv(2.5,.04));
        }
      }else if(id%4===2){
        const cloth=buf('cloth',cx,cz);
        const h=y+2.32,[x,,z]=point(-e,h,0),[X,,Z]=point(e,h,0);
        dryingRack(metal,x,z,X,Z,h,front,.69);
        const hues=[[.84,.826,.776],[.657,.08,.043],[.053,.081,.151],[.218,.384,.452]];
        for(let j=0;j<2+(id>>3&1);j++){
          const l=-1.19+((id>>4)%5)*.122+j*.647,panel=(id>>5)+j;
          rect(cloth,l,l+.632,h-.69-.092*(panel%3),h,.695,hues[((id>>2)+j)%4],undefined,
            uv(.242,1,panel%4*.25+.004));
        }
      }else if(id%6===1){
        // Rattan privacy screen, wired to the inside of the lower rail.
        rect(Q,-e+.08,e-.08,y+.057,y+.878,.851,id%5===1?shadow:[.35,.204,.092],
          [.62,.75,.99,1],uv(1,.28));
        rect(metal,-e+.08,e-.08,y+.84,y+.866,.86,gold);
      }else if((id>>6)%4===1){
        // A shelf inside the railing, fastened to a pair of uprights.
        const c=id&1?.55:-.55,l=c-.56,r=c+.56;
        span(l,r,y+.893,y+.893,.554,.89,shadow);
        rect(metal,l,r,y+.86,y+.893,.89,frame);
        for(const s of [l+.08,r-.08]){
          const t=(s+e)/(2*e)*m,j=Math.floor(t);
          const d0=section[j][1]+(t-j)*(section[j+1][1]-section[j][1]);
          metal.quad(point(s,y+.81,.57),point(s,y+.81,d0-.045),point(s,y+.893,d0-.045),
            point(s,y+.893,.57),normal(1,0),uv(),iron);
        }
        dquPlants({s:c,y:y+.893,d:.715,w:1.1,point,buf,x:cx,z:cz,dx:tx,dz:tz,rng,seed:id});
      }
    }
  }
}
