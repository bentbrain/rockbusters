/**
 * The two shapes that make up Karl's mouth, drawn in the 500 by 500 space of
 * public/assets/karl.png. An openness of 0 matches the drawing.
 */
export function getMouthPaths(openness: number) {
  const drop = openness * 30;
  const y = (value: number, share = 1) => (value + drop * share).toFixed(1);

  return {
    inside: `M203 370.5C215 357 235 348 253 342L255 350C258 360 264 369 271 ${y(376.5, 0.5)}C255 ${y(369.5)} 225 ${y(366)} 203 370.5Z`,
    lip: `M271 ${y(376.5, 0.5)}C278 ${y(379, 0.8)} 282 ${y(384)} 280 ${y(388)}C274 ${y(398)} 235 ${y(402)} 203 ${y(393.5)}C235 ${y(398)} 268 ${y(396)} 273 ${y(383)}C273.5 ${y(380, 0.8)} 272 ${y(378, 0.6)} 271 ${y(376.5, 0.5)}Z`,
  };
}

/** How far a mouth track has Karl's mouth open, from 0 to 1. */
export function getMouthOpenness(track: string, seconds: number, rate: number) {
  const level = Number(track.charAt(Math.floor(seconds * rate)));
  return level / 9;
}
