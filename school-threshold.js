const ivory='#f3f0e7',silver='#abafab',red='#753634',teal='#168282';
// Shared details from the 2018 CA passage at 00:18–22. Teal doors,
// scuffed burgundy frames, brushed kick plates, low sockets and stops.
export function threshold({box,panel,cyl},d){
  const {x,z}=d,art=d.id==='calligraphy',w=d.half??(art?1:.88),face=d.h?-1:1;
  const block=(u,y,v,a,h,t,c,m='plain')=>box(m,x+face*u,y,z+face*v,a,h,t,c);
  block(0,0,.142,w*2,.01,.34,silver);
  for(const s of [-1,1]){
    block(s*w,0,.174,.074,2.475,.353,art?'#644430':red);
    block(s*w,.018,.354,.076,.154,.02,'#9d8c79');
    block(s*w,2.37,.354,.074,.046,.02,'#9d7864');
    if(art)continue;
    // Both leaves park against the wall so a lens can pass the jamb.
    block(s*1.335,.026,.397,.868,2.359,.072,teal);
    block(s*1.335,.044,.438,.861,.183,.021,'#b8bfbd','metal');
    block(s*1.529,1.168,.439,.21,.91,.024,'#615752');
    block(s*1.529,1.19,.455,.176,.86,.012,'#a7c0c2','metal');
    block(s*1.655,.917,.486,.063,.083,.119,silver,'metal');
    block(s*1.593,.968,.543,.179,.04,.045,silver,'metal');
    for(let i=0;i<3;i++)block(s*.907,.192+i*.952,.438,.025,.12,.019,silver);
    cyl('plain',x+face*s*1.768,.002,z+face*.449,.042,.071,'#3b3a35',7,.046,2);
  }
  block(0,2.417,.174,w*2+.083,.085,.353,art?'#644430':red);
  block(0,2.502,.169,w*2+.085,.837,.219,ivory);
  if(!art){
    block(1.995,.294,.329,.13,.118,.013,'#cdcabc');
    for(const s of [-1,1])panel('plain',x+face*1.995+s*.02,.351,z+face*.338,.009,.026,d.h,'#423f3c');
  }
}
