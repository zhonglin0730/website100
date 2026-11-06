export function exposure(aperture,seconds,iso){const multiplier=(seconds*iso/(aperture*aperture))/(0.008*100/16);return {multiplier,stops:Math.log2(multiplier)};}
