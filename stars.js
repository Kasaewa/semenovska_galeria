// gwiazdki (złote i szare) w tle – wg identyfikacji wizualnej
(()=>{const s=document.getElementById('sky');if(!s)return;
const star=c=>`<svg viewBox="-10 -10 20 20"><path d="M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z" fill="${c}"/></svg>`;
const n=innerWidth<600?16:28;
for(let i=0;i<n;i++){const e=document.createElement('span');e.className='star';
const c=Math.random()<.6?'#B5922E':'#A8A49C',sz=6+Math.random()*12;
e.innerHTML=star(c);e.style.width=e.style.height=sz+'px';
e.style.left=Math.random()*97+'%';e.style.top=Math.random()*97+'%';e.style.animationDelay=(Math.random()*5)+'s';e.style.animationDuration=(2.5+Math.random()*3)+'s';s.appendChild(e)}})();
