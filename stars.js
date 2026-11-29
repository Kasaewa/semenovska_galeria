// gwiazdki (złote i szare) rozsiane wzdłuż całej strony – przewijają się razem z treścią
(()=>{const s=document.getElementById('sky');if(!s)return;
const star=c=>`<svg viewBox="-10 -10 20 20"><path d="M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z" fill="${c}"/></svg>`;
const add=()=>{const e=document.createElement('span');e.className='star';
  const c=Math.random()<.6?'#B5922E':'#A8A49C',sz=6+Math.random()*12;
  e.innerHTML=star(c);e.style.width=e.style.height=sz+'px';
  e.style.left=Math.random()*97+'%';e.style.top=Math.random()*99+'%';
  e.style.animationDelay=(Math.random()*5)+'s';e.style.animationDuration=(2.5+Math.random()*3)+'s';s.appendChild(e)};
// ok. na każde 1000 px wysokości strony (na telefonie 14, na komputerze 20)
const fill=()=>{const per=innerWidth<600?14:20,need=Math.round(document.body.scrollHeight/1000*per);
  while(s.children.length<need)add()};
fill();new ResizeObserver(fill).observe(document.body);})();
