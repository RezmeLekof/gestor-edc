// ====== CONFIGURA AQUÍ ======
const API_URL = 'https://script.google.com/macros/s/AKfycbyISXI4CK0tjcWn8x5fFHbJoSagXnL9u4SSTB062Vg3KoESPldPI7WT3IkBTf7tulc/exec'; // <- pega la URL de Apps Script (Deploy → Web app)
const API_SECRET = ''; // (opcional) si lo defines en script properties del backend

// ====== Utilidades ======
const sleep = (ms)=> new Promise(r=>setTimeout(r,ms));

// ====== DOM refs ======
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
let editingId = null;

const DEFAULT_IMG = 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"800\" height=\"500\"><rect width=\"800\" height=\"500\" fill=\"#1d75ff\"/></svg>`);

// ====== API ======
async function apiList(){
  const r = await fetch(API_URL, { method:'GET' });
  const j = await r.json(); return j.data || [];
}
async function apiCreate({name,date,image}){
  const r = await fetch(API_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({name,date,image, api_secret:API_SECRET}) });
  return r.json();
}
async function apiUpdate({id,name,date,image}){
  const r = await fetch(API_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({method:'PUT', id,name,date,image, api_secret:API_SECRET}) });
  return r.json();
}
async function apiDelete({id}){
  const r = await fetch(API_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({method:'DELETE', id, api_secret:API_SECRET}) });
  return r.json();
}

// ====== Render ======
async function render(){
  const events = (await apiList()).sort((a,b)=> new Date(a.date)-new Date(b.date));
  cards.innerHTML = '';
  for(const ev of events){
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.dataset.id = ev.id;
    node.querySelector('.card-img').src = ev.image || DEFAULT_IMG;
    node.querySelector('.card-title').textContent = ev.name;
    const d = new Date(ev.date+'T12:00:00');
    node.querySelector('.card-sub').textContent = isFinite(d) ? d.toLocaleDateString('es-MX',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}) : ev.date;

    node.querySelector('.edit').addEventListener('click', ()=>{
      editingId = ev.id;
      evName.value = ev.name;
      evDate.value = ev.date;
      preview.src = ev.image || DEFAULT_IMG;
      document.getElementById('modalTitle').textContent = 'Editar evento';
      modal.showModal();
    });
    node.querySelector('.del').addEventListener('click', async ()=>{
      await apiDelete({id: ev.id}); render();
    });

    cards.appendChild(node);
  }
}

// ====== Form ======
function resetForm(){
  editingId=null; form.reset(); preview.src = DEFAULT_IMG; document.getElementById('modalTitle').textContent = 'Nuevo evento';
}
btnNew.addEventListener('click',()=>{
  resetForm();
  const d = new Date(); d.setDate(d.getDate()+7); evDate.valueAsDate = d;
  modal.showModal();
});
evImage.addEventListener('change',(e)=>{
  const f = e.target.files?.[0]; if(!f) return;
  const reader = new FileReader(); reader.onload = ev => preview.src = ev.target.result; reader.readAsDataURL(f);
});
btnResetImg.addEventListener('click',()=>{ evImage.value=''; preview.src = DEFAULT_IMG; });

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const payload = { name: evName.value.trim(), date: evDate.value, image: (preview.src||'').startsWith('data:') ? preview.src : '' };
  if(editingId){ await apiUpdate({id:editingId, ...payload}); }
  else{ await apiCreate(payload); }
  modal.close(); await render();
});

// ====== Polling (cada 8s) ======
async function loop(){
  while(true){ try{ await render(); }catch(_){} await sleep(8000); }
}
loop();
