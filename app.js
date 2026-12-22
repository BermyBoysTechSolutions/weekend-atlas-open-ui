const places = [
  {name:'Alpine Lake', type:'Mountains', art:'alpine', text:'Pine trails and still water beneath a jagged mountain skyline.', plan:'Walk the lakeside loop at sunrise, then stop for a picnic by the water.'},
  {name:'Copper Canyon', type:'Desert', art:'canyon', text:'Warm sandstone ridges and long views across the desert.', plan:'Follow the marked rim trail in the morning and watch the rock change color at dusk.'},
  {name:'Coastal Bluff', type:'Coast', art:'coast', text:'Wind swept cliffs and a bright stretch of open ocean.', plan:'Take the coastal path to the overlook and spend the afternoon by the cove.'}
];
const categories = ['All places','Mountains','Desert','Coast'];
const enhanced = document.body.classList.contains('enhanced');
let current = 'All places';
let selected = null;
let saved = [];
try { saved = JSON.parse(localStorage.getItem('atlas-saved-open-ui') || '[]'); } catch {}
const filters = document.querySelector('#filters');
const cards = document.querySelector('#cards');
const dialog = document.querySelector('#details');
const status = document.querySelector('#status');
let featured = 0;
const featureTabs = document.querySelector('#feature-tabs');
featureTabs.innerHTML = places.map((p,i)=>'<button aria-pressed="'+(i===0)+'">0'+(i+1)+' · '+p.name+'</button>').join('');
function showFeature(index){
  featured=(index+places.length)%places.length;
  const place=places[featured];
  const image=document.querySelector('#feature-image');
  image.src='art/'+place.art+'.svg';
  document.querySelector('#feature-title').textContent=place.name;
  document.querySelector('#feature-text').textContent=place.text;
  featureTabs.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',i===featured));
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    image.animate([{opacity:.5,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],{duration:380,easing:'ease-out'});
  }
}
featureTabs.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>showFeature(i));
document.querySelector('#prev').onclick=()=>showFeature(featured-1);
document.querySelector('#next').onclick=()=>showFeature(featured+1);
function renderFilters(){
  if(enhanced){
    filters.className='pills';
    filters.innerHTML=categories.map(c=>'<button aria-pressed="'+(c===current)+'">'+c+'</button>').join('');
    filters.querySelectorAll('button').forEach(b=>b.onclick=()=>{current=b.textContent;renderFilters();renderCards();filters.querySelector('[aria-pressed=true]').focus()});
  }else{
    filters.innerHTML='<label>Filter <select>'+categories.map(c=>'<option>'+c+'</option>').join('')+'</select></label>';
    filters.querySelector('select').onchange=e=>{current=e.target.value;renderCards()};
  }
}
function renderCards(){
  const visible=places.filter(p=>current==='All places'||p.type===current);
  cards.innerHTML=visible.map(p=>'<article class="card"><img src="art/'+p.art+'.svg" alt=""><div class="card-body"><span class="tag">'+p.type+'</span><h3>'+p.name+'</h3><p>'+p.text+'</p><button data-place="'+p.art+'">View guide →</button></div></article>').join('');
  cards.querySelectorAll('button').forEach(b=>b.onclick=()=>openGuide(places.find(p=>p.art===b.dataset.place),b));
  status.textContent=visible.length+' '+(visible.length===1?'place':'places')+' shown';
}
let opener=null;
function openGuide(p,button){
  selected=p;opener=button;
  document.querySelector('#detail-content').innerHTML='<img class="detail-art" src="art/'+p.art+'.svg" alt=""><p class="tag">'+p.type+'</p><h2>'+p.name+'</h2><p>'+p.text+'</p><p>'+p.plan+'</p><button class="save" aria-pressed="'+saved.includes(p.art)+'">'+(saved.includes(p.art)?'Saved ✓':'Save for later')+'</button>';
  const save=dialog.querySelector('.save');
  save.onclick=()=>{saved=saved.includes(p.art)?saved.filter(x=>x!==p.art):[...saved,p.art];try{localStorage.setItem('atlas-saved-open-ui',JSON.stringify(saved))}catch{}save.textContent=saved.includes(p.art)?'Saved ✓':'Save for later';save.setAttribute('aria-pressed',saved.includes(p.art))};
  dialog.showModal();
  if(enhanced && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const from=button.closest('.card').querySelector('img').getBoundingClientRect();
    const to=dialog.querySelector('.detail-art').getBoundingClientRect();
    const ghost=dialog.querySelector('.detail-art').cloneNode();
    ghost.className='flight';ghost.style.cssText='left:'+to.x+'px;top:'+to.y+'px;width:'+to.width+'px;height:'+to.height+'px';
    dialog.appendChild(ghost);
    const animation=ghost.animate([{transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale('+(from.width/to.width)+','+(from.height/to.height)+')',opacity:.85},{transform:'none',opacity:1}],{duration:330,easing:'cubic-bezier(.2,.75,.25,1)'});
    animation.finished.then(()=>ghost.remove(),()=>ghost.remove());
  }
}
dialog.querySelector('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{if(opener)opener.focus()});
renderFilters();renderCards();
