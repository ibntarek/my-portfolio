// Colours used inside the WebGL scenes (the page colours live in styles/theme.css).
// Edit here to restyle the 3D parts in dark / light mode.
export const HERO3D = {
  dark: { plug: '#02070A' },                                   // body colour comes from --primary
  light: { body: '#EAF1FF', plate: '#2A5BE0', plug: '#06195A' }, // white-blue shield on the deep-blue hero
}
export const WORK3D = {
  dark: { tile: '#0E1E2B', fade: '#02070A', particles: '#8FD8FF', particleOpacity: 0.55, stage: 0.3 },
  light: { tile: '#173F9E', fade: '#DCE8FF', particles: '#09318D', particleOpacity: 0.35, stage: 0.34 },
}
