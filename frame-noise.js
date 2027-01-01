// Stochastic shading picks one sample a pixel and lets the temporal filter
// average the choices. Without that filter the index stays at zero, which
// gives a fixed dither instead of boiling grain.
export const frameNoise={value:0};
// Interleaved gradient noise, rotated each frame by the golden ratio.
export const noiseGLSL=`
  uniform int frameNoise;
  float grain(vec2 pixel,float k){
    pixel+=5.588238*float(frameNoise)+k*17.31;
    return fract(52.9829189*fract(dot(pixel,vec2(.06711056,.00583715))));
  }
`;
