// Thèmes de fête des « jeux ». Chaque thème s'affiche tout seul entre ses deux dates (incluses), puis disparaît.
// Ce fichier ne lit ni n'écrit les étoiles ou les réglages de l'appli : il ajoute seulement un décor sur l'accueil.
// Le supprimer ne casse rien. Pour ajouter un thème : une ligne dans THEMES (dates au format mois*100+jour) et sa fonction.
{
const d=new Date(),m=d.getMonth()+1,j=d.getDate(),auj=m*100+j,an=d.getFullYear(),jour=an+'-'+m+'-'+j;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const app=document.getElementById('app');
if(app){

// ---------- Outils ----------
// Le prénom est lu à l'écran (titre de l'accueil), jamais écrit dans ce fichier.
const prenom=()=>{const h=app.querySelector('h1');return h?h.textContent.replace(/^Les jeux (de |d')/,'').trim():''};
// La voix suit le bouton « Son » et la voix choisie dans l'appli.
const parle=t=>{try{const b=document.querySelector('[data-act="mute"]');if(b&&/non/.test(b.textContent))return;
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=.95;
 let uri=null;try{uri=localStorage.getItem('jeux-voix')}catch(e){}
 const v=speechSynthesis.getVoices().filter(x=>/^fr/i.test(x.lang));u.voice=v.find(x=>x.voiceURI===uri)||v[0]||null;speechSynthesis.speak(u)}catch(e){}};
const lit=k=>{try{return JSON.parse(localStorage.getItem('jeux-fete-'+k)||'null')}catch(e){return null}};
const garde=(k,v)=>{try{localStorage.setItem('jeux-fete-'+k,JSON.stringify(v))}catch(e){}};

// c : {fond, or, encre (texte sur le fond), carte, carteNuit} ; frise : couleurs des fanions
const style=(c)=>{const s=document.createElement('style');s.textContent=`
#app .pill{background:${c.fond};color:${c.encre}}
#app h1{background:${c.fond};color:${c.encre};border-radius:22px;padding:14px 18px;margin-top:10px}
#app h1 span{color:${c.or}}
.fvoeu{display:inline-block;font:700 19px/1.2 Fredoka,sans-serif;background:${c.fond};color:${c.or};border-radius:999px;padding:6px 14px;margin:12px 0 0}
.ffrise{display:block;width:100%;height:24px;margin-bottom:-6px}
.ffrise circle{animation:fbr 2.4s ease-in-out infinite alternate}.ffrise circle:nth-child(2n){animation-delay:-1.2s}
@keyframes fbr{from{opacity:.45}to{opacity:1}}
.fcar{background:light-dark(${c.carte},${c.carteNuit});color:light-dark(#1B1F4B,#FFF8DC);border-radius:24px;padding:16px;margin:0 0 18px;text-align:center}
.fcar h2{font:700 24px/1.15 Fredoka,sans-serif;margin:4px 0 6px}.fcar p{margin:6px 0;font-size:17px}
.fcar>svg{width:100%;max-width:320px;display:block;margin:0 auto;overflow:visible}
.fcar .go{font-size:22px;padding:12px 32px;margin:8px 0}
.fob{cursor:pointer;-webkit-tap-highlight-color:transparent}.fob:focus{outline:none}.fob:focus-visible .halo{opacity:1}.fob .halo{opacity:0}
.fob .av,.fob .ap{transition:opacity .4s}.fob .ap{opacity:0}.fob.fait .av{opacity:0}.fob.fait .ap{opacity:1}
.fconf{position:fixed;top:-14px;pointer-events:none;z-index:1;animation:fch linear infinite}
@keyframes fch{to{transform:translate(30px,110vh) rotate(720deg)}}
@media (prefers-reduced-motion:reduce){.ffrise circle,.fconf{animation:none!important}.fconf{display:none}}`;document.head.append(s)};
const frise=co=>{let b='';for(let i=0;i<16;i++){const x=12+i*24.5;b+=`<circle cx="${x}" cy="${10+Math.sin(i*.8)*4}" r="6" fill="${co[i%co.length]}"/>`}
 return`<svg class="ffrise" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 Q100 22 200 8 T400 8" fill="none" stroke="#2E8B57" stroke-width="2"/>${b}</svg>`};
const fanions=co=>{let f='';for(let i=0;i<16;i++)f+=`<path d="M${i*25} 0h25v4L${i*25+12.5} 22L${i*25} 4z" fill="${co[i%co.length]}"/>`;return`<svg class="ffrise" viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true">${f}</svg>`};
let conf=false;const confettis=co=>{if(calme||conf)return;conf=true;for(let i=0;i<20;i++){const f=document.createElement('i'),t=5+Math.random()*6,s=8+Math.random()*8;f.className='fconf';f.setAttribute('aria-hidden','true');f.style.cssText=`left:${Math.random()*100}vw;width:${t}px;height:${t*(i%2?1:.5)}px;background:${co[i%co.length]};border-radius:${i%3?'1px':'50%'};opacity:.85;animation-duration:${s}s;animation-delay:-${Math.random()*s}s`;document.body.append(f)}};

// Le décor se remet à chaque retour sur l'accueil (l'appli redessine son écran).
const surAccueil=pose=>{const essai=()=>{const w=app.querySelector('.worlds');if(!w||app.querySelector('.fcar'))return;try{pose(w)}catch(e){console.error(e)}};
 new MutationObserver(essai).observe(app,{childList:true});essai()};
const carte=(w,h)=>{const e=document.createElement('div');e.className='fcar';e.innerHTML=h;w.before(e);return e};
const voeu=t=>{const h=app.querySelector('h1');if(h)h.insertAdjacentHTML('beforebegin','<p class="fvoeu" aria-hidden="false"></p>'),h.previousElementSibling.textContent=t};

// Objets à toucher : [x, y, dessin avant, dessin après]. Chaque toucher parle ; la fin parle aussi.
const toucher=(w,cle,titre,vb,fond,objets,nom,intro,dires,fin)=>{
 let vu=[];const o=lit(cle);if(o&&o.j===jour&&Array.isArray(o.p))vu=o.p.filter(x=>x>=0&&x<objets.length);
 const e=carte(w,'<svg viewBox="'+vb+'" role="group" aria-label="'+titre+'">'+fond+objets.map((q,i)=>`<g class="fob" data-i="${i}" role="button" tabindex="0" aria-label="${nom} ${i+1}" transform="translate(${q[0]} ${q[1]})"><circle class="halo" r="32" fill="none" stroke="currentColor" stroke-width="3"/><circle r="32" fill="transparent"/><g class="av">${q[2]}</g><g class="ap">${q[3]}</g></g>`).join('')+'</svg><h2>'+titre+'</h2><p class="fz" aria-live="polite"></p>'),z=e.querySelector('.fz');
 const montre=dit=>{e.querySelectorAll('.fob').forEach(x=>x.classList.toggle('fait',vu.includes(+x.dataset.i)));
  const t=vu.length===objets.length?fin:vu.length?dires[(vu.length-1)%dires.length]:intro;z.textContent=t;if(dit)parle(t)};
 const prend=x=>{const i=+x.dataset.i;if(vu.includes(i))return;vu.push(i);garde(cle,{j:jour,p:vu});montre(true)};
 const v=e.querySelector('svg');v.addEventListener('click',q=>{const x=q.target.closest('.fob');if(x)prend(x)});
 v.addEventListener('keydown',q=>{if(q.key!=='Enter'&&q.key!==' ')return;const x=q.target.closest('.fob');if(x){q.preventDefault();prend(x)}});montre(false)};

// ---------- Noël : un cadeau par jour ----------
const D={etoile:'<polygon points="60,10 72,44 108,45 79,66 90,100 60,80 30,100 41,66 12,45 48,44" fill="#FFD60A" stroke="#E8A000" stroke-width="3"/>',
 coeur:'<path d="M60 102 C20 76 8 52 18 32 C28 12 52 16 60 36 C68 16 92 12 102 32 C112 52 100 76 60 102Z" fill="#E63946"/>',
 cloche:'<path d="M60 14 C36 14 34 42 32 60 C30 76 20 80 20 86 H100 C100 80 90 76 88 60 C86 42 84 14 60 14Z" fill="#FFC300"/><circle cx="60" cy="96" r="9" fill="#E8A000"/><circle cx="60" cy="12" r="6" fill="#E63946"/>',
 boule:'<circle cx="60" cy="64" r="40" fill="#1E6FD9"/><path d="M22 58 C42 70 78 46 98 58" stroke="#FFD60A" stroke-width="7" fill="none"/><rect x="53" y="14" width="14" height="12" rx="2" fill="#B0B7C3"/>',
 sucre:'<path d="M70 106 V44 C70 16 38 16 38 40" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M70 106 V44 C70 16 38 16 38 40" stroke="#E63946" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="8 8"/>',
 sapin:'<rect x="53" y="92" width="14" height="16" fill="#8B5A2B"/><polygon points="60,10 92,52 76,52 100,86 20,86 44,52 28,52" fill="#2E8B57"/><circle cx="48" cy="62" r="5" fill="#E63946"/><circle cx="72" cy="70" r="5" fill="#FFD60A"/><circle cx="60" cy="44" r="5" fill="#1E6FD9"/>',
 bougie:'<rect x="44" y="46" width="32" height="62" rx="4" fill="#E63946"/><path d="M60 42 C48 30 56 18 60 10 C64 18 72 30 60 42Z" fill="#FFA41B"/>',
 lune:'<path d="M74 14 A46 46 0 1 0 74 106 A36 36 0 1 1 74 14Z" fill="#FFE97A"/><circle cx="96" cy="30" r="4" fill="#FFD60A"/><circle cx="100" cy="70" r="3" fill="#FFD60A"/>'};
const CAD={1224:['etoile',"Une étoile toute brillante ! Ce soir, chante une chanson de Noël avec ta famille."],
 1225:['coeur',"Joyeux Noël ! Va faire un gros câlin à quelqu'un que tu aimes."],
 1226:['cloche',"Ding, dong ! Saute trois fois en comptant : un, deux, trois !"],
 1227:['boule',"Une boule de Noël bleue ! Cherche quelque chose de bleu autour de toi."],
 1228:['sucre',"Un sucre d'orge rouge et blanc ! Dessine-le sur une feuille."],
 1229:['sapin',"Un petit sapin ! Lève tes bras comme les branches du sapin."],
 1230:['bougie',"Une bougie ! Souffle très fort, comme pour l'éteindre."],
 1231:['lune',"C'est la dernière nuit de l'année ! Fais un vœu pour la nouvelle année."],
 101:['etoile',"Bonne année ! Fais un bisou à toute ta famille."]};
const noel=()=>{style({fond:'#B3172E',or:'#FFD60A',encre:'#FFFFFF',carte:'#E6F4EC',carteNuit:'#123D2D'});
 surAccueil(w=>{app.insertAdjacentHTML('afterbegin',frise(['#FFD60A','#2DB84D','#FFFFFF','#FF8A66','#1E6FD9']));
  const p=prenom();voeu(m===1?'Bonne année '+p+' !':'Joyeux Noël '+p+' !');
  const c=CAD[auj]||CAD[1225],ouvert=(lit('noel')||{}).j===jour;
  const e=carte(w,`<svg viewBox="0 0 120 120" style="max-width:150px" aria-hidden="true"><g class="boite"><rect x="20" y="52" width="80" height="58" rx="5" fill="#B3172E"/><rect x="53" y="52" width="14" height="58" fill="#FFD60A"/><g class="couv" style="transition:transform .6s;transform-origin:20px 50px"><rect x="14" y="38" width="92" height="18" rx="5" fill="#D62839"/><rect x="53" y="38" width="14" height="18" fill="#FFD60A"/><path d="M60 38Q36 8 30 24T60 38Q84 8 90 24T60 38z" fill="#FFD60A" stroke="#D9A520" stroke-width="2"/></g></g><g class="dans" style="display:none">${D[c[0]]}</g></svg><h2>Ton cadeau du jour</h2><p class="fz" aria-live="polite"></p><button class="go" type="button">Ouvrir</button>`);
  const z=e.querySelector('.fz'),b=e.querySelector('.go');
  const ouvre=dit=>{e.querySelector('.boite').style.display='none';e.querySelector('.dans').style.display='';b.hidden=true;z.textContent=c[1]+(m===1?'':' Un autre cadeau t\'attend demain.');if(dit)parle(c[1])};
  if(ouvert)ouvre(false);else{z.textContent='Un cadeau t\'attend. Touche « Ouvrir » !';b.onclick=()=>{garde('noel',{j:jour});
   const cv=e.querySelector('.couv');if(!calme)cv.style.transform='translate(-6px,-18px) rotate(-24deg)';setTimeout(()=>ouvre(true),calme?0:650)}}})};

// ---------- Galette des rois : une part cache la fève ----------
const galette=()=>{style({fond:'#26388F',or:'#FFC93C',encre:'#FFFFFF',carte:'#FFF1CF',carteNuit:'#3D3010'});
 surAccueil(w=>{app.insertAdjacentHTML('afterbegin',fanions(['#FFC93C','#FFFFFF']));voeu("C'est la galette des rois !");
  const fe=(j*5+m)%6;let vu={j:jour,p:[]};const o=lit('galette');if(o&&o.j===jour&&Array.isArray(o.p))vu={j:jour,p:o.p.filter(x=>x>=0&&x<6)};
  const pt=(a,r)=>[(100+r*Math.cos(a)).toFixed(1),(100+r*Math.sin(a)).toFixed(1)].join(' ');let g='';
  for(let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/2,b=a+Math.PI/3,sl=`M100 100L${pt(a,94)}A94 94 0 0 1 ${pt(b,94)}z`;
   g+=`<g class="fob" data-i="${i}" role="button" tabindex="0" aria-label="Part ${i+1}"><clipPath id="fgc${i}"><path d="${sl}"/></clipPath><g clip-path="url(#fgc${i})"><circle cx="100" cy="100" r="94" fill="#D98A26"/><circle cx="100" cy="100" r="84" fill="#EEB04A"/><circle cx="100" cy="100" r="50" fill="#F4C164"/><circle cx="100" cy="100" r="89" fill="none" stroke="#B56A17" stroke-width="10" stroke-dasharray="3 9"/></g><path class="bord" d="${sl}" fill="none" stroke="#FFF6E0" stroke-width="3" stroke-linejoin="round"/></g>`}
  const cou='<g transform="translate(100 100)"><path d="M-46 18 L-52 -26 L-26 -2 L0 -34 L26 -2 L52 -26 L46 18Z" fill="#FFC93C" stroke="#D9A520" stroke-width="4"/><circle cx="-26" cy="4" r="5" fill="#E63946"/><circle cx="0" cy="2" r="5" fill="#1E6FD9"/><circle cx="26" cy="4" r="5" fill="#2DB84D"/></g>';
  const e=carte(w,'<svg viewBox="0 0 200 200" role="group" aria-label="Galette en six parts"><circle cx="100" cy="100" r="99" fill="#FFF"/>'+g+'<g class="cou" style="display:none">'+cou+'</g></svg><h2>Qui aura la fève ?</h2><p class="fz" aria-live="polite"></p>'),z=e.querySelector('.fz');
  const montre=dit=>{e.querySelectorAll('.fob').forEach(x=>{const p=vu.p.includes(+x.dataset.i);x.style.opacity=p?0:1;x.style.pointerEvents=p?'none':''});
   const gagne=vu.p.includes(fe);let t;
   if(gagne){e.querySelector('.cou').style.display='';e.querySelectorAll('.fob').forEach(x=>{x.style.pointerEvents='none';x.tabIndex=-1});t='Tu as trouvé la fève ! Tu portes la couronne ! Une nouvelle galette t\'attend demain.';if(dit)confettis(['#FFC93C','#FFFFFF','#E63946','#1E6FD9'])}
   else t=vu.p.length?'Pas de fève dans cette part. Prends-en une autre !':'Touche une part de galette. Une seule cache la fève.';
   z.textContent=t;if(dit)parle(gagne?'Tu as trouvé la fève ! Tu portes la couronne !':t)};
  const prend=x=>{const i=+x.dataset.i;if(vu.p.includes(i)||vu.p.includes(fe))return;vu.p.push(i);garde('galette',vu);montre(true)};
  const v=e.querySelector('svg');v.addEventListener('click',q=>{const x=q.target.closest('.fob');if(x)prend(x)});
  v.addEventListener('keydown',q=>{if(q.key!=='Enter'&&q.key!==' ')return;const x=q.target.closest('.fob');if(x){q.preventDefault();prend(x)}});montre(false)})};

// ---------- Carnaval : qui se cache derrière le masque ? ----------
const carnaval=()=>{const cendres=auj===jmd(P,-46),co=['#FFD23F','#FF5DA2','#3FD0C9','#FFFFFF','#FF8A3D'];
 style({fond:cendres?'#2A2A33':'#6E1A93',or:'#FFD23F',encre:'#FFFFFF',carte:'#F7E6FB',carteNuit:'#3A1D4A'});
 surAccueil(w=>{app.insertAdjacentHTML('afterbegin',fanions(cendres?['#FFFFFF','#111118']:co));voeu(cendres?"Vaval s'en va. À l'année prochaine !":"C'est le Carnaval !");if(!cendres)confettis(co);
  const mas=(c1,c2)=>`<path d="M-28-8Q-14-20 0-9Q14-20 28-8Q27 14 9 12Q2 11 0 5Q-2 11-9 12Q-27 14-28-8z" fill="${c1}" stroke="#3A1263" stroke-width="2"/><ellipse cx="-12" cy="-1" rx="7" ry="5" fill="#fff"/><ellipse cx="12" cy="-1" rx="7" ry="5" fill="#fff"/><path d="M0-10Q-6-30-14-30M0-10Q0-32 0-34M0-10Q6-30 14-30" stroke="${c2}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  const tete=c=>`<circle r="22" fill="${c}"/><circle cx="-8" cy="-4" r="3" fill="#1B1B1B"/><circle cx="8" cy="-4" r="3" fill="#1B1B1B"/><path d="M-10 6Q0 16 10 6" fill="none" stroke="#1B1B1B" stroke-width="3" stroke-linecap="round"/><circle cx="-14" cy="5" r="4" fill="#FF8FA3" opacity=".7"/><circle cx="14" cy="5" r="4" fill="#FF8FA3" opacity=".7"/>`;
  toucher(w,'carnaval','Qui se cache derrière ?','0 0 300 90','',[[50,50,mas('#FF5DA2','#FFD23F'),tete('#FFD23F')],[150,50,mas('#3FD0C9','#FF8A3D'),tete('#7FD8BE')],[250,50,mas('#FFD23F','#3FD0C9'),tete('#FFB3C6')]],'Masque','Touche un masque pour voir qui se cache !',
   ['Coucou ! Me voilà !','Bouh ! Tu m\'as trouvé !','Ha ha ! C\'était moi !'],'Bravo ! Tu as trouvé tout le monde. Bon Carnaval !')})};

// ---------- Pâques : la chasse aux œufs ----------
const paquesT=()=>{style({fond:'#22744A',or:'#FFE27A',encre:'#FFFFFF',carte:'#E9F7E4',carteNuit:'#1C3D2B'});
 surAccueil(w=>{app.insertAdjacentHTML('afterbegin',fanions(['#FFE27A','#FFB3CF','#FFFFFF','#A5DCFF']));voeu('Joyeuses Pâques !');
  const oeuf=(c,t)=>`<path d="M0-24C14-24 19-2 19 6A19 17 0 0 1-19 6C-19-2-14-24 0-24z" fill="${c}" stroke="#1D4A30" stroke-width="2"/><path d="M-18 2l6-6 6 6 6-6 6 6 6-6 6 6" fill="none" stroke="${t}" stroke-width="4" stroke-linejoin="round"/>`,
   pou='<path d="M-19 6l6-5 6 5 6-5 6 5 6-5 8 5A19 17 0 0 1-19 6z" fill="#fff" stroke="#1D4A30" stroke-width="2"/><circle cy="-8" r="13" fill="#FFD23F"/><circle cx="-5" cy="-10" r="2" fill="#222"/><circle cx="5" cy="-10" r="2" fill="#222"/><path d="M-4-5h8l-4 6z" fill="#FF8A3D"/>';
  toucher(w,'paques','La chasse aux œufs','0 0 340 100','<path d="M0 78Q85 60 170 78T340 78V100H0z" fill="#6CC07A"/>',[[45,52,oeuf('#FFB3CF','#fff'),pou],[128,58,oeuf('#A5DCFF','#FFE27A'),pou],[212,58,oeuf('#FFE27A','#FF8A3D'),pou],[295,52,oeuf('#D9B8FF','#fff'),pou]],'Œuf','Touche les quatre œufs pour les faire éclore !',
   ['Un poussin ! Ça fait un.','Encore un poussin ! Ça fait deux.','Et de trois !'],'Quatre poussins ! Bravo, tu les as tous trouvés !')})};

// ---------- 27 mai : sobre, sans jeu ni animation ----------
const memoire=()=>{style({fond:'#2B2320',or:'#F0C27A',encre:'#FFFFFF',carte:'#F1E9E2',carteNuit:'#2F2723'});
 surAccueil(w=>{voeu('27 mai. Se souvenir.');
  carte(w,"<h2>27 mai 1848</h2><p>Ce jour-là, l'esclavage est aboli en Guadeloupe. La liberté a aussi été gagnée par celles et ceux qui ont résisté.</p><p><b>Pour les parents :</b> une histoire, une chanson ou le son du ka suffisent pour en parler avec un petit, avec des mots de son âge.</p>")})};

// ---------- Fête des mères : un bouquet qui éclot ----------
const mamans=()=>{style({fond:'#A8325F',or:'#FFE3A3',encre:'#FFFFFF',carte:'#FDEAF1',carteNuit:'#47202F'});
 surAccueil(w=>{app.insertAdjacentHTML('afterbegin',fanions(['#FFFFFF','#FFE3A3','#FFC2D8']));voeu('Bonne fête des mamans !');
  const tige='<path d="M0 44V8M0 30Q-14 26-16 14M0 34Q14 30 16 18" stroke="#3B8F55" stroke-width="4" fill="none" stroke-linecap="round"/>',bout=tige+'<path d="M-8 8Q-10-12 0-16Q10-12 8 8z" fill="#C94277"/>',
   fle=c=>tige+[0,60,120,180,240,300].map(r=>`<ellipse cy="-13" rx="8" ry="12" fill="${c}" transform="rotate(${r})"/>`).join('')+'<circle r="7" fill="#FFD23F"/>';
  toucher(w,'mamans','Un bouquet pour maman','0 0 300 110','',[[60,45,bout,fle('#E8558F')],[150,38,bout,fle('#FF9D5C')],[240,45,bout,fle('#A66BE0')]],'Fleur','Touche chaque fleur pour la faire éclore !',
   ['Une fleur rose !','Une fleur orange !'],"Le bouquet est prêt ! Va dire « je t'aime » à maman, ou à la personne que tu aimes.")})};

// ---------- Dates qui changent chaque année ----------
const paques=y=>{const a=y%19,b=y/100|0,c=y%100,k=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c/4|0)-k-c%4)%7,n=(a+11*k+22*l)/451|0,q=k+l-7*n+114;return new Date(y,(q/31|0)-1,q%31+1)};
const jmd=(x,n)=>{const e=new Date(x.getFullYear(),x.getMonth(),x.getDate()+n);return(e.getMonth()+1)*100+e.getDate()};
// Fête des mères : dernier dimanche de mai, ou premier dimanche de juin si c'est la Pentecôte.
const meres=y=>{const e=new Date(y,4,31);e.setDate(31-e.getDay());return jmd(e,0)===jmd(paques(y),49)?jmd(e,7):jmd(e,0)};
const P=paques(an);

const THEMES=[
 [1224,101,noel],                   // du 24 décembre au 1er janvier
 [102,110,galette],                 // du 2 au 10 janvier
 [jmd(P,-57),jmd(P,-46),carnaval],  // dix jours avant Mardi gras, jusqu'au mercredi des Cendres
 [jmd(P,-2),jmd(P,1),paquesT],      // du Vendredi saint au lundi de Pâques
 [527,527,memoire],                 // abolition de l'esclavage en Guadeloupe
 [meres(an),meres(an),mamans]];     // fête des mères
const t=THEMES.find(([a,b])=>a<=b?auj>=a&&auj<=b:auj>=a||auj<=b);
if(t)try{t[2]()}catch(e){console.error(e)}
}
}
