// Minimal JS: fetch + search + category filters + sort
const API = 'https://fakestoreapi.com/products';
const grid = document.getElementById('grid');
const chips = document.getElementById('category-chips');
const searchInput = document.getElementById('search');
const resultsCount = document.getElementById('results-count');
const empty = document.getElementById('empty');
const sortSelect = document.getElementById('sort-select');
const refreshBtn = document.getElementById('refresh');
const year = document.getElementById('year');

let products = [];
let categories = [];
let activeCategory = 'all';

year.textContent = new Date().getFullYear();

async function init(){
  try{
    resultsCount.textContent = 'Loading products...';
    const [pRes, cRes] = await Promise.all([
      fetch(API),
      fetch('https://fakestoreapi.com/products/categories')
    ]);
    products = await pRes.json();
    categories = await cRes.json();
    categories.unshift('all');
    renderChips();
    renderGrid(products);
    resultsCount.textContent = `${products.length} products`;
  }catch(err){
    console.error(err);
    resultsCount.textContent = 'Failed to load products';
    grid.innerHTML = '<p style="color:var(--muted)">Unable to fetch products. Try Refresh.</p>';
  }
}

function renderChips(){
  chips.innerHTML = '';
  categories.forEach(cat=>{
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = cat === 'all' ? 'All' : capitalize(cat);
    btn.dataset.cat = cat;
    if(cat === 'all') btn.classList.add('active');
    btn.addEventListener('click', onChipClick);
    chips.appendChild(btn);
  });
}

function onChipClick(e){
  const btn = e.currentTarget;
  const cat = btn.dataset.cat;
  // toggle active
  Array.from(chips.children).forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeCategory = cat;
  applyFilters();
}

function applyFilters(){
  const q = (searchInput.value || '').trim().toLowerCase();
  let filtered = products.slice();
  if(activeCategory && activeCategory !== 'all'){
    filtered = filtered.filter(p => p.category === activeCategory);
  }
  if(q){
    filtered = filtered.filter(p => (p.title + ' ' + p.description + ' ' + p.category).toLowerCase().includes(q));
  }
  // sort
  const sort = sortSelect.value;
  if(sort === 'price-asc') filtered.sort((a,b)=>a.price - b.price);
  if(sort === 'price-desc') filtered.sort((a,b)=>b.price - a.price);

  renderGrid(filtered);
  resultsCount.textContent = `${filtered.length} result${filtered.length !== 1 ? 's' : ''}`;
}

function renderGrid(items){
  grid.innerHTML = '';
  if(!items.length){
    empty.hidden = false;
    return;
  } else {
    empty.hidden = true;
  }
  const frag = document.createDocumentFragment();
  items.forEach(p=>{
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="media">
        <img loading="lazy" src="${p.image}" alt="${escapeHtml(p.title)} — product image" />
      </div>
      <h3>${escapeHtml(p.title)}</h3>
      <div class="category">${escapeHtml(p.category)}</div>
      <div class="price">₹${Math.round(p.price * 82)}</div>
      <div class="cta">
        <a class="btn" href="#" data-id="${p.id}">Buy</a>
        <a class="link" href="#" data-id="${p.id}">Details</a>
      </div>
    `;
    frag.appendChild(card);
  });
  grid.appendChild(frag);
}

function escapeHtml(s){ return String(s).replace(/[&<>"]/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]))}
function capitalize(s){ return s.replace(/\b\w/g, m => m.toUpperCase())}

searchInput.addEventListener('input', debounce(applyFilters, 250));
sortSelect.addEventListener('change', applyFilters);
refreshBtn.addEventListener('click', async () => { refreshBtn.disabled = true; await init(); refreshBtn.disabled = false; });

function debounce(fn, ms){ let t; return (...a)=>{ clearTimeout(t); t = setTimeout(()=>fn(...a), ms); }}

// initialize
init();
