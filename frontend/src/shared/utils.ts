export const today=()=>new Date().toISOString().slice(0,10);
export const dateText=(s:string|null|undefined)=>s?new Date(s).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):'—';
export const label=(s:string)=>s.toLowerCase().replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
export const number=(n:number)=>Number(n.toFixed(2)).toLocaleString();
