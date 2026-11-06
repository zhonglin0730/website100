export function parseWidth(raw){const n=Number(raw);return raw!==''&&Number.isFinite(n)&&n>=60&&n<=300?n:null;}
export function fits(width,minimum){return width>=minimum;}
