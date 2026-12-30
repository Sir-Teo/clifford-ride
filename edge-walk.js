// Both pavements on the western approach fit the same line between
// kerb and trees. Share it across frames, directions and conversations.
const pavement={offset:5,mix:1,turn:.035};
export function edgeWalk(d,side){
  return pavement;
}
