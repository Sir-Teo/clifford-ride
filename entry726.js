// Stop above the drop at the 钟屏岔道 approach. On the west side
// the line passes behind the obstacles beside the street junction.
const east={offset:5,mix:1,turn:.035},west={...east,offset:6.375};
export const entry726=(d,side)=>side>0?east:west;
export const onEntry726=d=>d>=5&&d<=97.5;
