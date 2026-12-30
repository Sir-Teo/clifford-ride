import {pavementProfile} from './pavement-profile.js';

// The obstacle sits on the centreline of the narrow east-west path.
// Keep the original 40 cm lines on both sides of this short diversion.
const north=pavementProfile([[147.5,.4],[148.7,.87],[150.8,.87],[152,.4]],.025);
const south=pavementProfile([[147.5,.4],[148.7,.68],[150.8,.68],[152,.4]],.025);
export const cuiyiBypass=(d,side)=>d>=147.5&&d<=152?(side>0?north:south)(d):undefined;
