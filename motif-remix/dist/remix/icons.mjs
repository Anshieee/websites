const defs={
 mix:'<ellipse rx="6.8" ry="6.8" cx="9" cy="12"/><ellipse rx="6.8" ry="6.8" cx="15" cy="12"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 link:'M10 13.8a4.8 4.8 0 0 0 6.8 0l3.1-3.1a4.8 4.8 0 0 0-6.8-6.8l-1.7 1.7M14 10.2a4.8 4.8 0 0 0-6.8 0l-3.1 3.1a4.8 4.8 0 0 0 6.8 6.8l1.7-1.7',
 save:'M12 2v13m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 down:'m6 9 6 6 6-6',prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',
 shuffle:'M3 6h2c6 0 8 12 14 12h2m-4-4 4 4-4 4M3 18h2c2 0 3-1 5-3m4-6c2-2 3-3 5-3h2m-4-4 4 4-4 4',
 swap:'M3 7h17l-4-4m5 14H4l4 4',
 sliders:'<path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
 desktop:'<rect x="2.5" y="4" width="19" height="13" rx="1.8"/><path d="M12 17v4m-5 0h10"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 19h2"/>',
 pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8Z',
 expand:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
 close:'M5 5l14 14M5 19 19 5',check:'M4 12l6 6L20 6',
 drag:'M9 12h6M6 9l-3 3 3 3m12-6 3 3-3 3',
 grab:'M8 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-12 5l-5-6a1.6 1.6 0 0 1 2-2l3 2Z',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
 menu:'M3 8h18M3 16h18',audio:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
 reset:'M3 10A9 9 0 1 1 5 18M3 4v6h6'
}
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='pause'?2.6:1.7)+'" stroke-linecap="round" stroke-linejoin="round">'+(defs[name].startsWith('<')?defs[name]:'<path d="'+defs[name]+'"/>')+'</svg>'
export function monogram(id){
 let shape=''
 for(let i=0;i<6;i++){
   if(id==='silk')shape+='<path d="M1 '+(17+i*3)+'Q11 '+(-2+i*3)+' 21 '+(13+i*3)+'T41 '+(10+i*3)+'"/>'
   else if(['tunnel','flower','eclipse','disc','clock'].includes(id))shape+='<ellipse cx="21" cy="20" rx="18" ry="8" transform="rotate('+i*30+' 21 20)"/>'
   else if(['maze','terrain','flap','pleat','city'].includes(id))shape+='<rect x="'+(2+6*i)+'" y="'+(4+i%3*5)+'" width="5" height="23" fill="currentColor" stroke="none"/>'
   else shape+='<path d="M'+(2+i*6)+' 7l6 4v23l-6-4Z"/>'
 }
 return '<svg class="sign" aria-hidden="true" viewBox="0 0 42 40" fill="none" stroke="currentColor" stroke-width="1.65">'+shape+'</svg>'
}
