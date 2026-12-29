/* ================= SAUVEGARDE : transférer sa progression d'un appareil à l'autre ================= */
const SV={P:'casinolab.',pend:null};
function svExport(){const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(SV.P))d[k.slice(SV.P.length)]=localStorage.getItem(k)}
 return JSON.stringify({app:'casinolab',v:1,date:new Date().toISOString(),data:d})}
function svParse(t){let o;try{o=JSON.parse(t.trim())}catch(e){throw Error('Ce texte n’est pas une sauvegarde complète : copiez-le en entier, sans rien changer.')}
 if(!o||o.app!=='casinolab'||!o.data||typeof o.data!=='object')throw Error('Ce n’est pas une sauvegarde Casino Lab.');
 const K=Object.keys(o.data);if(!K.length)throw Error('Cette sauvegarde est vide.');
 for(const k of K){if(typeof o.data[k]!=='string')throw Error('Sauvegarde abîmée.');try{JSON.parse(o.data[k])}catch(e){throw Error('Sauvegarde abîmée.')}}return o}
function svApply(o){const old=svExport(),wipe=()=>{for(const k of Object.keys(localStorage))if(k.startsWith(SV.P))localStorage.removeItem(k)},put=d=>{for(const k in d)localStorage.setItem(SV.P+k,d[k])};
 try{wipe();put(o.data)}catch(e){wipe();put(JSON.parse(old).data);throw Error('Pas assez de place dans ce navigateur : rien n’a été changé.')}}
function initSauvegarde(){const msg=(t,bad)=>{const m=$('#svMsg');m.textContent=t;m.className=bad?'neg':'pos'},ta=$('#svTxt'),go=$('#svGo');
 const reset=()=>{SV.pend=null;go.textContent='Restaurer';go.classList.remove('pri')};
 $('#svCopy').onclick=async()=>{reset();let t;try{t=svExport()}catch(e){return msg('Ce navigateur bloque l’enregistrement des données.',true)}ta.value=t;
  try{await navigator.clipboard.writeText(t);msg('Sauvegarde copiée. Collez-la dans ce même cadre sur l’autre appareil, puis « Restaurer ».')}catch(e){ta.focus();ta.select();msg('La sauvegarde est sélectionnée dans le cadre : copiez-la vous-même.')}};
 $('#svFile').onclick=()=>{reset();try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([svExport()],{type:'application/json'}));a.download='casino-lab-sauvegarde-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);msg('Fichier demandé. S’il n’apparaît pas dans vos téléchargements, utilisez « Copier ».')}catch(e){msg('Téléchargement impossible ici : utilisez « Copier ».',true)}};
 $('#svOpen').onchange=async e=>{reset();const f=e.target.files[0];if(!f)return;ta.value=await f.text();e.target.value='';msg('Fichier chargé : appuyez sur « Restaurer ».')};
 if(window.claude||self!==top)$('#svFile').hidden=true; /* téléchargement bloqué dans Claude */
 ta.oninput=reset;
 go.onclick=()=>{try{if(!SV.pend){SV.pend=svParse(ta.value);go.textContent='Confirmer le remplacement';go.classList.add('pri');const d=new Date(SV.pend.date);return msg(`Sauvegarde${isNaN(d)?'':' du '+d.toLocaleString('fr-FR')} : elle remplacera la progression de cet appareil.`)}
  svApply(SV.pend);reset();msg('Progression restaurée. Si la page ne se recharge pas, rechargez-la.');setTimeout(()=>location.reload(),600)}catch(e){reset();msg(e.message,true)}}}
