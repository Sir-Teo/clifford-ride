// 山泉居, facing the star garden. The outer pane on each side has
// horizontal opening lights. See docs/shan-court-windows.md.
export const courtFace=(s,sign)=>s.source===5448&&s.row==='court'&&s.type==='M'&&
  s.glazed&&s.entry===-1&&s.levels===6&&sign===-1;

const pitch=2.96,alloy='#d7d9d4',chalk='#f3f0e9';
const pane=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
export function courtWindows({quad},s,compact){
  if(!courtFace(s,-1))return;
  const front=x=>s.depth/2+s.reachBack-1.39*(x/s.bow)**2;
  const p=(x,y,offset)=>[-x,y,-front(x)-offset];
  const sheet=(l,r,y,Y,d,c,m='white',uv,id)=>
    quad(m,[p(l,y,d),p(r,y,d),p(r,Y,d),p(l,Y,d)],c,uv,id);
  const base=5*pitch;
  if(compact){
    // The compact wall follows eight chords. Bring the glass forward
    // enough for the wider lights to clear the original wall throughout.
    const w=s.bow,j=1.59;
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const a=j+(w-j)*i/3,b=j+(w-j)*(i+1)/3;
        const [l,r]=side>0?[a,b]:[-b,-a];
        sheet(l,r,base,6*pitch,.056,[.064,.151,.15],'dquPane',pane,s.seed+i);
        for(const h of i===2?[.21,.74,1.34,1.94,2.54,2.805]:[.21,2.805])
          sheet(l,r,base+h,base+h+.047,.092,alloy,'metal');
        if(i)sheet(side*a-.035,side*a+.035,base,6*pitch,.11,alloy,'metal');
        sheet(l,r,base-.196,base+.028,.113,chalk);
        sheet(l,r,6*pitch-.095,6*pitch+.012,.109,'#75a59d','metal');
      }
      for(const x of [side*(j-.014),side*(w-.079)])
        sheet(x-.091,x+.091,base,6*pitch,.121,chalk);
    }
    // Shadow behind the parapet stands in for the deep stair recess.
    for(let i=0;i<3;i++){
      const l=j*(2*i/3-1),r=l+2*j/3;
      sheet(l,r,base+.89,6*pitch,.056,'#464844','plain');
      sheet(l,r,base-.196,base+.9,.102,chalk);
      sheet(l,r,base+.894,base+.96,.128,'#cecdc6');
      sheet(l,r,6*pitch-.165,6*pitch,.102,chalk);
    }
  }

  // A short curved drying rail under the east bay. The compact balcony
  // has 30 cm between the shell and the guard, the full one is deeper.
  const d=compact?.136:-.49,y=base-.563;
  for(const x of [-5.32,-2.87])sheet(x-.015,x+.015,y,base-.128,d,alloy,'metal');
  const wash=['#283733','#263143','#72323b','#b83d4b','#622b3c'];
  for(const [i,c] of wash.entries()){
    const l=-5.37+i*.51,r=l+.51,x=(l+r)/2,t=[1,2,0,1,3][i]*.25;
    sheet(l,r,y-.018,y+.022,d,alloy,'metal');
    const hem=y-[.67,.91,.71,.84,.83][i];
    for(const k of [-1,0]){
      const at=(n,h)=>p(x+n*.23,h,d+(n?0:.054)+(y-h)*.034);
      const a=t+(k+1)*.125;
      quad('cloth',[at(k,hem),at(k+1,hem),at(k+1,y),at(k,y)],c,
        [[a,.001],[a+.125,.001],[a+.125,.999],[a,.999]]);
    }
  }
}
