// ====== CONFIGURADO YA ======
const API_URL = 'https://script.google.com/macros/s/AKfycbyISXI4CK0tjcWn8x5fFHbJoSagXnL9u4SSTB062Vg3KoESPldPI7WT3IkBTf7tulc/exec';
const API_SECRET = ''; // opcional si lo configuras en el backend

const sleep = (ms)=> new Promise(r=>setTimeout(r,ms));
function ensureOnline(){ if(!navigator.onLine){ alert('No hay conexión. Conéctate a Internet para guardar cambios.'); return false; } return true; }

const cards = document.getElementById('cards');
const tpl = document.getElementById('cardTpl');
const modal = document.getElementById('eventModal');
const form = document.getElementById('eventForm');
const evName = document.getElementById('evName');
const evDate = document.getElementById('evDate');
const evImage = document.getElementById('evImage');
const preview = document.getElementById('preview');
const btnResetImg = document.getElementById('btnResetImg');
const btnNew = document.getElementById('btnNew');
const btnSync = document.getElementById('btnSync');
const netBadge = document.getElementById('netBadge');
let editingId = null;

const DEFAULT_IMG = 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"800\" height=\"500\"><rect width=\"800\" height=\"500\" fill=\"#1d75ff\"/></svg>`);

async function apiList(){ const r = await fetch(API_URL); const j = await r.json(); return j.data||[]; }
async function apiCreate(o){ if(!ensureOnline()) return; const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});return r.json();}
async function apiUpdate(o){ if(!ensureOnline()) return; const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...o,method:'PUT'})});return r.json();}
async function apiDelete(o){ if(!ensureOnline()) return; const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...o,method:'DELETE'})});return r.json();}

function updateNetBadge(){
  if(!netBadge) return;
  if(navigator.onLine){ netBadge.textContent='En línea'; netBadge.classList.add('online'); netBadge.classList.remove('offline'); btnNew?.classList.remove('btn-disabled'); btnSync?.classList.remove('btn-disabled'); }
  else{ netBadge.textContent='Sin conexión'; netBadge.classList.add('offline'); netBadge.classList.remove('online'); btnNew?.classList.add('btn-disabled'); }
}
window.addEventListener('online',()=>{updateNetBadge();render();});
window.addEventListener('offline',()=>{updateNetBadge();});
updateNetBadge();

async function render(){
  const events = (await apiList()).sort((a,b)=> new Date(a.date)-new Date(b.date));
  cards.innerHTML='';
  for(const ev of events){
    const node=tpl.content.firstElementChild.cloneNode(true);
    node.dataset.id=ev.id;
    node.querySelector('.card-img').src=ev.image||DEFAULT_IMG;
    node.querySelector('.card-title').textContent=ev.name;
    const d=new Date(ev.date+'T12:00:00');
    node.querySelector('.card-sub').textContent=isFinite(d)?d.toLocaleDateString('es-MX',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}):ev.date;
    node.querySelector('.edit').addEventListener('click',()=>{editingId=ev.id;evName.value=ev.name;evDate.value=ev.date;preview.src=ev.image||DEFAULT_IMG;document.getElementById('modalTitle').textContent='Editar evento';modal.showModal();});
    node.querySelector('.del').addEventListener('click',async()=>{if(!ensureOnline())return;await apiDelete({id:ev.id});render();});
    cards.appendChild(node);
  }
}

function resetForm(){editingId=null;form.reset();preview.src=DEFAULT_IMG;document.getElementById('modalTitle').textContent='Nuevo evento';}
btnNew.addEventListener('click',()=>{resetForm();const d=new Date();d.setDate(d.getDate()+7);evDate.valueAsDate=d;modal.showModal();});
evImage.addEventListener('change',e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=ev=>preview.src=ev.target.result;r.readAsDataURL(f);});
btnResetImg.addEventListener('click',()=>{evImage.value='';preview.src=DEFAULT_IMG;});

form.addEventListener('submit',async e=>{e.preventDefault();if(!ensureOnline())return;const payload={name:evName.value.trim(),date:evDate.value,image:(preview.src||'').startsWith('data:')?preview.src:''};if(editingId){await apiUpdate({id:editingId,...payload});}else{await apiCreate(payload);}modal.close();await render();});

btnSync?.addEventListener('click',async()=>{btnSync.classList.add('btn-disabled');try{await render();}finally{btnSync.classList.remove('btn-disabled');}});

async function loop(){while(true){try{await render();}catch(_){}await sleep(8000);}} loop();
