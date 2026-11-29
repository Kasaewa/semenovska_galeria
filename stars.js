// gwiazdki (złote i szare) + małe kryształki w tle – wg identyfikacji wizualnej
(()=>{const s=document.getElementById('sky');if(!s)return;
const star=c=>`<svg viewBox="-10 -10 20 20"><path d="M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z" fill="${c}"/></svg>`;
const crys=c=>`<svg viewBox="-12 -16 24 32" fill="none" stroke="${c}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"><path d="M0,-14 L7,-6 L5,12 L-5,12 L-7,-6 Z"/><path d="M-7,-6 L7,-6"/><path d="M0,-14 L-2,-6 L-3,12"/><path d="M0,-14 L2,-6 L3,12"/></svg>`;
const n=innerWidth<600?16:28;
for(let i=0;i<n;i++){const e=document.createElement('span');e.className='star';
const c=Math.random()<.6?'#B5922E':'#A8A49C',isC=Math.random()<.18,sz=isC?16+Math.random()*8:6+Math.random()*12;
e.innerHTML=isC?crys(c):star(c);e.style.width=sz+'px';e.style.height=(isC?sz*1.33:sz)+'px';
e.style.left=Math.random()*97+'%';e.style.top=Math.random()*97+'%';e.style.animationDelay=(Math.random()*5)+'s';e.style.animationDuration=(4+Math.random()*3)+'s';s.appendChild(e)}})();
