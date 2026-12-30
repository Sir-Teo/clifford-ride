// Opposite the rising boom at 129, the low rail protects the scooter
// noses. See both directions of the gate in docs/yiyun-street.md.
export function scooterRail(W,mount){
  const {box,point,solid}=mount(W,615.48,-26.15);
  for(const u of [-.65,.65]){
    const [x,y,z]=point(u,0,0);
    const foot=W.ground(x,z)+.17-y;
    box(u,foot,0,.113,.023,.113,'#996129','metal');
    box(u,foot,0,.05,.762-foot,.05,'#c78639','metal');
  }
  // Continuous silver edges and three red reflectors, visible from
  // both sides of the drive.
  box(0,.743,0,1.88,.09,.058,'#e0ddd0','metal');
  for(const u of [-.775,0,.775])box(u,.754,0,.298,.068,.065,'#9c302a','metal');
  solid(1.88,.113);
}
