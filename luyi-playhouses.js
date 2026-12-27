// The paired gatehouses on the play terraces of 绿怡东路. Y is the
// absolute finished grade. At zero yaw the paired arches face south.
export function playhouses({box,buf,lin,solid},x,y,z,yaw=0,third=false){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const pt=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v];
  const dir=(u,h,v)=>[c*u+s*v,h,-s*u+c*v];
  const block=(u,h,v,w,H,d,col)=>box('plain',...pt(u,h,v),w,H,d,col,yaw);
  const batch=buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const straw='#f3dfac',teal='#138667',red='#a1374c';
  const towers=[[-1.25,2.08,2.45,1.18,teal],[1.05,2.48,2.73,1.61,straw]];
  if(third)towers.push([3.32,2.02,2.44,1.16,teal]);
  for(const [u,w,H,h,colour]of towers){
    const a=w/2,r=a-.364,p=H-r-.167;
    const project=(dx,dh,dv)=>pt(u+dx,dh,dv);
    for(let i=0;i<4;i++){
      const nx=[0,1,0,-1][i],nz=[1,0,-1,0][i];
      const pos=(t,h,d)=>project(t*nz+d*nx,h,d*nz-t*nx);
      const norm=(t,h,d)=>dir(t*nz+d*nx,h,d*nz-t*nx);
      const color=lin(i%2?straw:colour);
      const X=u+(a-.18)*(nx+nz),Z=(a-.18)*(nz-nx);
      block(X,-.063,Z,.366,H+.063,.366,colour);
      block(X,-.118,Z,.432,.292,.432,'#95876d');
      const [A,,B]=pt(X,0,Z);
      solid(A,B,.425,.425,yaw);
      // Crown and curved underside of each opening run through the wall.
      for(let j=0;j<14;j++){
        const f=j*Math.PI/14,b=(j+1)*Math.PI/14,m=(b+f)/2;
        const point=(t,d)=>pos(Math.cos(t)*r,p+r*Math.sin(t),d);
        for(const d of [a,a-.36]){
          const q=[point(b,d),point(f,d),pos(Math.cos(f)*r,H,d),pos(Math.cos(b)*r,H,d)];
          batch.quad(...q,norm(0,0,d===a?1:-1),uv,color);
        }
        batch.quad(point(f,a),point(f,a-.36),point(b,a-.36),point(b,a),
          norm(-Math.cos(m),-Math.sin(m),0),uv,lin('#ceb981'));
      }
      const R=a+.061,l=Math.hypot(h,R),n=norm(0,R/l,h/l);
      const make=(A,B,C,col)=>{
        const k=batch.nv;
        for(const [i,v]of [A,B,C].entries())batch.v(...v,...n,...uv[i],...lin(col));
        batch.tri(k,k+1,k+2);
      };
      const face=(d,lip,shift)=>{
        const e=shift+R-lip*R/h;
        return [pos(-d,H+lip,e),pos(d,H+lip,e),pos(0,H+h-lip,shift+lip*R/h)];
      };
      make(...face(R,0,0),straw);
      make(...face(R-.199,.102,.016),red);
    }
    block(u,H-.079,0,w+.126,.12,w+.126,straw);
    block(u,H+h-.037,0,.112,.099,.112,straw);
  }
}
