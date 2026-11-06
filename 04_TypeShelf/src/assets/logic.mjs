export function fontCss(heading,body){return 'h1, h2, h3 {\n  font-family: '+heading+';\n}\n\nbody {\n  font-family: '+body+';\n  line-height: 1.6;\n}';}
export function sampleText(raw){return raw.trim().slice(0,120)||'Your words belong here.';}
