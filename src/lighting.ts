// The same directional light budget is used throughout play. Studio has a
// tighter shadow frustum and a soft directional fill instead of a new shadow.
export type StudioLighting = 'cinematic'|'daylight';
export function lightProfile(studio:boolean,mode:StudioLighting='cinematic') {
 const warm=studio&&mode==='cinematic';
 return {
  ambient:studio?.29:.62, hemisphere:studio?.95:1.42,
  sky:warm?'#fff1db':'#fff6e8', ground:warm?'#b2a69c':'#a4b9d0',
  key:warm?'#ffe3c0':'#fff8ef', keyIntensity:studio?2.45:2.48,
  keyPosition: (studio?[-3,4.5,5]:[-5,9,7]) as [number,number,number],
  rim:warm?'#ffd096':'#e9f2ff', rimIntensity:studio?1.55:.84,
  fill:warm?'#d9ebff':'#f1f7ff', fillIntensity:studio?.62:0,
  shadowExtent:studio?2:9, shadowNormalBias:studio?.009:.025
 };
}
