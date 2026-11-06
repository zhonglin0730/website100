export function download(name,text,type='text/plain;charset=utf-8'){
  const url=URL.createObjectURL(new Blob([text],{type}));
  const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
export function xml(value){return String(value).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));}
export function readLocal(key,validate,fallback){
  try{const raw=localStorage.getItem(key);if(raw===null)return fallback;const value=JSON.parse(raw);return validate(value)?value:fallback;}catch{return fallback;}
}
export function writeLocal(key,value,status){
  try{localStorage.setItem(key,JSON.stringify(value));return true;}
  catch{if(status)status.textContent='Your changes work here, but this browser cannot save them after you leave.';return false;}
}
