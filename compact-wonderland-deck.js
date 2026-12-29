// Use the podium's existing compactRoof batch and ribbed sheet. Its
// upper surface closes at the parapet, 95 cm above the full deck.
import {deckPlan} from './wonderland-deck.js';
import {westRing} from './wonderland-west-plan.js';

const flat=Array(4).fill([.15,.15]),up=[0,1,0];
export function compactWonderlandDeck(mall,tops,{buf,lin,inside}){
  const roof={p:westRing(mall.p,true)};
  const towers=tops.filter(t=>t.st===2&&t.floors===33&&inside(roof.p,...t.p[0]));
  if(towers.length!==24)return;
  const b=buf('compactRoof',...mall.p[0]),y=mall.top;
  const rim=lin('#ddd6c7'),metal=lin('#777776'),tint=lin('#a9988c');
  const leaf=lin('#80975b'),shadow=lin('#384c2f'),vent=lin('#525b5d');
  for(const {kind,x,z,w,d} of deckPlan(roof,towers)){
    const a=x-w/2,c=z-d/2,e=x+w/2,f=z+d/2;
    const plate=(l,n,r,s,h,col)=>b.quad([l,y+h,n],[l,y+h,s],[r,y+h,s],[r,y+h,n],up,flat,col);
    if(kind==='bed'){
      // A clipped crown with a shaded lower edge, eight shared vertices.
      const k=b.nv;
      for(const [i,j] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
        b.v(x+i*w/2,y,z+j*d/2,0,1,0,.15,.15,...shadow);
        b.v(x+i*(w/2-.34),y+1.08,z+j*(d/2-.28),0,1,0,.15,.15,...leaf);
      }
      for(let i=0;i<8;i+=2){
        const u=k+i,v=k+(i+2)%8;
        b.tri(u,v,v+1,u,v+1,u+1);
      }
      b.tri(k+1,k+3,k+5,k+1,k+5,k+7);
      continue;
    }
    const light=kind==='rooflight',h=y+(light?.58:1.74);
    for(const s of [-1,1]){
      const Z=z+s*d/2,X=x+s*w/2;
      b.quad([a,y,Z],[e,y,Z],[e,h,Z],[a,h,Z],[0,0,s],flat,metal);
      b.quad([X,y,c],[X,y,f],[X,h,f],[X,h,c],[s,0,0],flat,metal);
      if(!light)continue;
      const top=h+1.25,n=Math.hypot(d/2,1.25),u=Math.ceil(w/2.5)/16;
      // Three courses of panels per pitch, aligned with the full ribs.
      b.quad([a,h,Z],[e,h,Z],[e,top,z],[a,top,z],[0,d/(2*n),s*1.25/n],
        [[0,0],[u,0],[u,.375],[0,.375]],tint);
      const k=b.nv;
      for(const [Y,v] of [[h,c],[top,z],[h,f]])b.v(X,Y,v,s,0,0,.15,.15,...rim);
      b.tri(k,k+1,k+2);
    }
    if(light){
      plate(a,z-.225,e,z+.225,1.93,rim);
    }else{
      plate(a,c,e,f,1.74,rim);
      for(let i=-2;i<=2;i++){
        const u=x+3.65*i;
        for(const j of [-.92,.92])plate(u-.78,z+j-.73,u+.78,z+j+.73,1.8,vent);
      }
    }
  }
}
