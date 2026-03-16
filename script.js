'use strict';

// ── SERVICE WORKER ────────────────────────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(()=>{}));
}

// ── CONSTANTS ─────────────────────────────────────────────────
const STORE_NAMES = ['Aldi','Walmart','Target','Publix',"Trader Joe's"];

// Baseline prices [Aldi, Walmart, Target, Publix, Trader Joe's]
// Used as fallback when AI web scan is unavailable
const STORE_PRICES = {
  'Milk':              [2.95,3.40,3.89,4.29,3.69],
  'Eggs':              [2.49,2.89,3.19,3.79,3.29],
  'Egg Whites':        [3.49,3.99,4.29,4.99,4.49],
  'Bread':             [1.89,2.10,2.79,3.29,2.49],
  'Burger Bread':      [1.99,2.29,2.79,3.49,2.99],
  'Butter':            [3.49,3.99,4.49,5.29,4.29],
  'Chicken':           [3.49,3.99,4.49,5.29,4.99],
  'Chicken Bites':     [4.49,4.99,5.49,6.29,5.99],
  'Chicken Nuggets':   [3.99,4.49,4.99,5.99,5.49],
  'Chicken Taquitos':  [4.99,5.49,5.99,6.99,6.49],
  'Lean Turkey':       [3.99,4.49,4.99,5.99,5.49],
  'Lean Ground Turkey':[3.99,4.49,4.99,5.99,5.49],
  'Steak':             [8.99,9.99,10.99,13.99,11.99],
  'Salmon':            [5.99,6.99,7.99,9.99,7.99],
  'Bananas':           [0.29,0.35,0.39,0.49,0.39],
  'Banana Snack':      [1.49,1.79,1.99,2.49,1.99],
  'Apples':            [0.89,0.99,1.19,1.49,1.19],
  'Oranges':           [0.69,0.79,0.99,1.19,0.99],
  'Grapes':            [1.99,2.29,2.79,3.49,2.99],
  'Fruits':            [2.49,2.99,3.49,3.99,3.29],
  'Veggies':           [1.99,2.29,2.79,3.29,2.79],
  'Lettuce':           [1.29,1.49,1.79,2.29,1.79],
  'Broccoli':          [1.29,1.49,1.99,2.29,1.79],
  'Spinach':           [1.99,2.29,2.79,3.29,2.49],
  'Carrots':           [0.99,1.19,1.49,1.79,1.39],
  'Onions':            [0.79,0.99,1.29,1.49,1.09],
  'Garlic':            [0.49,0.69,0.89,0.99,0.79],
  'Tomatoes':          [1.29,1.49,1.89,2.29,1.79],
  'Diced Potatoes':    [1.49,1.79,1.99,2.49,1.99],
  'Russet Potatoes':   [1.99,2.29,2.79,3.29,2.79],
  'Sweet Potatoes':    [0.89,0.99,1.19,1.49,1.19],
  'Large Sweet Potato':[0.89,0.99,1.19,1.49,1.19],
  'Avocado':           [0.89,0.99,1.19,1.49,1.09],
  'Rice':              [1.99,2.39,2.99,3.49,2.79],
  'Brown Rice':        [2.29,2.69,3.19,3.79,2.99],
  'Pasta':             [0.99,1.19,1.49,1.89,1.39],
  'Elbow Pasta Noodles':[0.99,1.19,1.49,1.89,1.39],
  'Ragu Traditional Sauce':[1.89,2.19,2.79,3.29,2.79],
  'Tomato Sauce':      [0.89,1.09,1.39,1.69,1.29],
  'Beans':             [0.89,0.99,1.19,1.49,1.19],
  'Oats':              [2.29,2.79,3.19,3.79,3.09],
  'Oatmeal':           [2.29,2.79,3.19,3.79,3.09],
  'Cereal':            [2.49,2.99,3.49,3.99,3.29],
  'Nutrition Grain Bar':[3.49,3.99,4.49,5.49,4.49],
  'Waffles':           [2.49,2.79,3.19,3.99,3.29],
  'French Toast Bites':[3.49,3.99,4.49,5.29,4.49],
  'French Fries':      [2.49,2.79,3.19,3.99,3.29],
  'Cheese':            [3.99,4.49,5.29,6.29,5.49],
  'Shredded Cheese':   [2.99,3.49,3.99,4.99,4.29],
  'Sliced Cheese':     [3.49,3.99,4.49,5.49,4.79],
  'Yogurt':            [2.49,2.99,3.49,3.99,3.29],
  'Sour Cream':        [1.29,1.49,1.79,2.29,1.99],
  'Protein Shake':     [8.99,9.99,11.99,13.99,12.49],
  'Chia Seeds':        [3.49,3.99,4.99,5.99,4.49],
  'Honey':             [3.99,4.49,5.29,6.49,4.99],
  'Peanut Butter':     [2.49,2.99,3.49,4.29,3.49],
  'Jelly':             [1.99,2.29,2.79,3.29,2.79],
  'Salsa':             [1.99,2.29,2.79,3.49,2.99],
  'Tortilla':          [1.49,1.79,2.19,2.79,2.29],
  'Buffalo Sauce':     [2.49,2.79,3.29,3.99,3.29],
  'Paprika':           [1.29,1.49,1.99,2.49,1.99],
  'Cooking Oil':       [2.99,3.49,3.99,4.99,4.29],
  'Apple Sauce Pouches':[2.99,3.49,3.99,4.99,4.29],
  'Chef Boyardee':     [1.19,1.39,1.69,1.99,1.79],
  'Chips':             [1.99,2.29,2.79,3.29,2.79],
  'Crackers':          [1.69,1.99,2.49,2.99,2.29],
  'Gatorade':          [1.29,1.49,1.79,2.19,1.99],
  'Pickles':           [1.99,2.29,2.79,3.29,2.99],
  'Juice':             [2.49,2.89,3.29,3.79,3.19],
  'Coffee':            [5.99,6.99,7.99,8.99,7.49],
  'Frozen Pizza':      [3.49,3.99,4.99,5.99,4.99],
  'Ice Cream':         [2.99,3.49,4.29,5.29,4.49],
  'Toothpaste':        [1.49,1.99,2.29,2.79,2.49],
  'Shampoo':           [2.99,3.49,3.99,4.99,4.29],
  'Paper Towels':      [3.49,3.99,4.99,5.99,4.99],
  'Toilet Paper':      [4.99,5.99,6.99,7.99,6.99],
  'Dish Soap':         [1.49,1.79,2.09,2.49,1.99],
  'Laundry Detergent': [6.99,7.99,9.99,11.99,9.99],
};

const SHELF_LIFE = {
  'Milk':7,'Eggs':21,'Egg Whites':14,'Bread':7,'Burger Bread':5,
  'Butter':30,'Cheese':21,'Shredded Cheese':14,'Sliced Cheese':14,
  'Chicken':2,'Chicken Bites':3,'Chicken Nuggets':90,'Chicken Taquitos':90,
  'Lean Turkey':2,'Lean Ground Turkey':2,'Steak':3,'Salmon':2,
  'Bananas':5,'Banana Snack':7,'Apples':14,'Oranges':14,'Grapes':7,
  'Fruits':5,'Veggies':5,'Lettuce':7,'Broccoli':7,'Spinach':5,
  'Carrots':21,'Onions':30,'Garlic':60,'Tomatoes':7,
  'Diced Potatoes':5,'Russet Potatoes':30,'Sweet Potatoes':30,'Large Sweet Potato':30,
  'Avocado':4,'Sour Cream':14,'Yogurt':14,'Protein Shake':365,
  'Rice':365,'Brown Rice':365,'Pasta':365,'Elbow Pasta Noodles':365,
  'Ragu Traditional Sauce':365,'Tomato Sauce':730,'Beans':730,
  'Oats':365,'Oatmeal':365,'Cereal':90,
  'Waffles':90,'French Toast Bites':90,'French Fries':90,'Frozen Pizza':90,'Ice Cream':60,
  'Honey':730,'Peanut Butter':365,'Jelly':365,'Salsa':14,'Tortilla':14,
  'Chia Seeds':365,'Buffalo Sauce':365,'Paprika':730,'Cooking Oil':365,
  'Apple Sauce Pouches':365,'Chef Boyardee':730,'Nutrition Grain Bar':180,
  'Chips':60,'Crackers':90,'Gatorade':365,'Pickles':365,'Juice':7,
  'Coffee':180,'Toothpaste':365,'Shampoo':365,
  'Paper Towels':365,'Toilet Paper':365,'Dish Soap':365,'Laundry Detergent':365,
};

// Pre-trained category map — these never need AI to guess
const KNOWN_CATEGORIES = {
  // Dairy
  'Milk':'Dairy','Eggs':'Dairy','Egg Whites':'Dairy','Butter':'Dairy',
  'Cheese':'Dairy','Shredded Cheese':'Dairy','Sliced Cheese':'Dairy',
  'Yogurt':'Dairy','Sour Cream':'Dairy','Cream Cheese':'Dairy',
  'Half and Half':'Dairy','Heavy Cream':'Dairy','Oat Milk':'Dairy','Almond Milk':'Dairy',
  // Produce
  'Bananas':'Produce','Banana Snack':'Produce','Apples':'Produce','Oranges':'Produce',
  'Grapes':'Produce','Fruits':'Produce','Veggies':'Produce','Lettuce':'Produce',
  'Broccoli':'Produce','Spinach':'Produce','Carrots':'Produce','Onions':'Produce',
  'Garlic':'Produce','Tomatoes':'Produce','Avocado':'Produce',
  'Diced Potatoes':'Produce','Russet Potatoes':'Produce',
  'Sweet Potatoes':'Produce','Large Sweet Potato':'Produce','Peppers':'Produce',
  'Celery':'Produce','Cucumber':'Produce','Zucchini':'Produce','Mushrooms':'Produce',
  // Meat
  'Chicken':'Meat','Chicken Bites':'Meat','Lean Turkey':'Meat',
  'Lean Ground Turkey':'Meat','Steak':'Meat','Salmon':'Meat',
  'Ground Beef':'Meat','Bacon':'Meat','Sausage':'Meat','Shrimp':'Meat','Tuna':'Meat',
  // Bakery
  'Bread':'Bakery','Burger Bread':'Bakery','Tortilla':'Bakery',
  'Bagels':'Bakery','Rolls':'Bakery','Pita':'Bakery','Buns':'Bakery',
  // Grains
  'Rice':'Grains','Brown Rice':'Grains','Pasta':'Grains',
  'Elbow Pasta Noodles':'Grains','Ragu Traditional Sauce':'Grains',
  'Tomato Sauce':'Grains','Beans':'Grains','Oats':'Grains','Oatmeal':'Grains',
  'Cereal':'Grains','Peanut Butter':'Grains','Jelly':'Grains',
  'Honey':'Grains','Chia Seeds':'Grains','Chef Boyardee':'Grains',
  'Apple Sauce Pouches':'Grains','Salsa':'Grains','Pickles':'Grains',
  'Buffalo Sauce':'Grains','Paprika':'Grains','Cooking Oil':'Grains',
  // Frozen
  'Waffles':'Frozen','French Toast Bites':'Frozen','French Fries':'Frozen',
  'Chicken Nuggets':'Frozen','Chicken Taquitos':'Frozen',
  'Frozen Pizza':'Frozen','Ice Cream':'Frozen','Frozen Vegetables':'Frozen',
  // Beverages
  'Gatorade':'Beverages','Juice':'Beverages','Coffee':'Beverages',
  'Orange Juice':'Beverages','Tea':'Beverages','Water':'Beverages',
  'Protein Shake':'Beverages','Sports Drink':'Beverages',
  'Soda':'Beverages','Sparkling Water':'Beverages',
  // Snacks
  'Chips':'Snacks','Crackers':'Snacks','Nutrition Grain Bar':'Snacks',
  'Banana Snack':'Snacks','Apple Sauce Pouches':'Snacks',
  'Popcorn':'Snacks','Pretzels':'Snacks','Granola Bar':'Snacks','Nuts':'Snacks',
  // Household
  'Paper Towels':'Household','Toilet Paper':'Household',
  'Dish Soap':'Household','Laundry Detergent':'Household',
  'Trash Bags':'Household','Sponges':'Household','Aluminum Foil':'Household',
  'Plastic Wrap':'Household','Zip Bags':'Household','Cleaning Spray':'Household',
  // Personal Care
  'Toothpaste':'Personal Care','Shampoo':'Personal Care',
  'Conditioner':'Personal Care','Body Wash':'Personal Care',
  'Deodorant':'Personal Care','Razors':'Personal Care','Lotion':'Personal Care',
};

const CAT_ICONS = {
  Dairy:'🥛',Produce:'🥦',Meat:'🥩',Bakery:'🍞',
  Grains:'🌾',Frozen:'🧊',Beverages:'☕',Snacks:'🍿',
  Household:'🧹','Personal Care':'🪥',Other:'📦',
};

// ── STATE ─────────────────────────────────────────────────────
let items = [];
let history_ = [];
let activeCat = 'All';
let inventorySearch = '';
let editId = null;
let storeModeChecked = {};
let parsedBulkItems = [];
let currentDealItem = null;
let dealsCache = {};

// ── STORAGE ───────────────────────────────────────────────────
function save() {
  localStorage.setItem('fc_items',   JSON.stringify(items));
  localStorage.setItem('fc_history', JSON.stringify(history_));
}
function load() {
  try { items    = JSON.parse(localStorage.getItem('fc_items'))   || []; } catch { items = []; }
  try { history_ = JSON.parse(localStorage.getItem('fc_history')) || []; } catch { history_ = []; }
  try { dealsCache= JSON.parse(localStorage.getItem('fc_deals'))  || {}; } catch { dealsCache = {}; }
  if (!items.length) seedData();
}
function newId() {
  return (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2));
}

// ── SEED DATA ─────────────────────────────────────────────────
function seedData() {
  const now = Date.now(), D = 86400000;
  const mk = (name,cat,qty,shelf,price,store,inStock,ago) => {
    const lp = now - ago*D;
    return { id:newId(), name, category:cat, quantity:qty, shelfLife:shelf,
             price, store, inStock, lastPurchased:lp,
             expiration: inStock ? lp + shelf*D : null };
  };
  items = [
    mk('Milk','Dairy',1,7,3.40,'Walmart',true,4),
    mk('Eggs','Dairy',1,21,2.89,'Walmart',true,5),
    mk('Bread','Bakery',1,7,2.10,'Aldi',true,5),
    mk('Bananas','Produce',6,5,0.35,'Walmart',true,3),
    mk('Chicken','Meat',2,2,4.99,'Publix',true,1),
    mk('Spinach','Produce',1,5,2.29,'Aldi',true,4),
    mk('Rice','Grains',1,365,2.39,'Walmart',true,10),
    mk('Pasta','Grains',2,365,1.19,'Aldi',true,20),
    mk('Cheese','Dairy',1,21,4.49,'Walmart',true,10),
    mk('Yogurt','Dairy',2,14,2.99,'Target',true,8),
    mk('Coffee','Beverages',1,180,6.99,'Costco',true,15),
    mk('Orange Juice','Beverages',1,7,2.89,'Walmart',false,20),
    mk('Tomato Sauce','Grains',2,730,1.09,'Aldi',true,60),
    mk('Butter','Dairy',1,30,3.99,'Walmart',false,40),
    mk('Apples','Produce',4,14,0.99,'Aldi',false,20),
    mk('Cereal','Grains',1,90,2.99,'Target',true,14),
    mk('Paper Towels','Household',2,365,3.99,'Costco',true,30),
    mk('Toothpaste','Personal Care',1,365,1.99,'Aldi',true,60),
    mk('Dish Soap','Household',1,365,1.79,'Walmart',false,45),
    mk('Chips','Snacks',1,60,2.29,'Target',true,7),
  ];
  save();
}

// ── HELPERS ───────────────────────────────────────────────────
const DAY = 86400000;
function daysUntil(ts) { return ts == null ? null : Math.ceil((ts - Date.now()) / DAY); }
function fp(p)         { return p != null ? '$'+p.toFixed(2) : ''; }
function bestPrice(name){ const p = STORE_PRICES[name]; return p ? Math.min(...p) : null; }

function expiryLabel(item) {
  const d = daysUntil(item.expiration);
  if (d == null) return '';
  if (d < 0)  return 'Expired';
  if (d === 0)return 'Expires today!';
  if (d === 1)return 'Expires tomorrow';
  return `${d} days left`;
}
function expiryClass(item) {
  const d = daysUntil(item.expiration);
  if (d == null || !item.inStock) return '';
  if (d <= 0) return 'expd';
  if (d <= 5) return 'exp';
  return '';
}

function shoppingItems() { return items.filter(i => !i.inStock); }
function eatSoonItems()   {
  return items.filter(i => i.inStock && i.expiration != null && daysUntil(i.expiration) <= 5)
              .sort((a,b) => daysUntil(a.expiration) - daysUntil(b.expiration));
}

function timeOfDay() {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
}

// ── THEME ─────────────────────────────────────────────────────
function applyTheme(t) {
  document.body.classList.toggle('dark',  t === 'dark');
  document.body.classList.toggle('light', t === 'light');
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = t === 'light' ? '🌙' : '☀️';
  localStorage.setItem('fc_theme', t);
}
function toggleTheme() {
  applyTheme(document.body.classList.contains('light') ? 'dark' : 'light');
}

// ── TABS ──────────────────────────────────────────────────────
function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const sec = document.getElementById('tab-'+tab);
  const btn = document.querySelector(`.nav-btn[data-tab="${tab}"]`);
  if (sec) sec.classList.add('active');
  if (btn) btn.classList.add('active');
}

// ── BADGES ────────────────────────────────────────────────────
function updateBadges() {
  const sb = document.getElementById('shoppingBadge');
  const eb = document.getElementById('eatSoonBadge');
  const sc = shoppingItems().length;
  const ec = eatSoonItems().length;
  sb.textContent = sc; sb.style.display = sc ? 'block' : 'none';
  eb.textContent = ec; eb.style.display = ec ? 'block' : 'none';
}

// ── RENDER ALL ────────────────────────────────────────────────
function renderAll() {
  renderDashboard();
  renderInventory();
  renderShopping();
  renderEatSoon();
  renderDeals();
  updateBadges();
}

// ── DASHBOARD ─────────────────────────────────────────────────
function renderDashboard() {
  document.getElementById('timeOfDay').textContent = timeOfDay();
  document.getElementById('inStockCount').textContent = items.filter(i=>i.inStock).length;
  document.getElementById('needCount').textContent    = shoppingItems().length;
  document.getElementById('expiringSoonCount').textContent = eatSoonItems().length;

  let trip = 0;
  shoppingItems().forEach(i => { trip += (i.price || bestPrice(i.name) || 0) * (i.quantity||1); });
  document.getElementById('tripTotal').textContent = trip > 0 ? '$'+trip.toFixed(0) : '$0';

  // Eat Soon chips
  const ec = document.getElementById('eatSoonCards');
  const eat = eatSoonItems().slice(0,8);
  if (!eat.length) {
    ec.innerHTML = '<span class="empty-sm">Nothing expiring soon 🎉</span>';
  } else {
    ec.innerHTML = eat.map(i => {
      const d = daysUntil(i.expiration);
      const cls = d <= 2 ? 'ec-urgent' : 'ec-warn';
      return `<div class="eat-chip ${cls}">
        <span class="ec-name">${i.name}</span>
        <span class="ec-days">${expiryLabel(i)}</span>
      </div>`;
    }).join('');
  }

  // Shopping preview
  const sp = document.getElementById('dashShoppingPreview');
  const shop = shoppingItems().slice(0,5);
  if (!shop.length) {
    sp.innerHTML = '<p class="empty-sm">Nothing needed right now 🎉</p>';
  } else {
    sp.innerHTML = shop.map(i => `
      <div class="dash-row">
        <span class="dash-row-name">${CAT_ICONS[i.category]||'📦'} ${i.name}</span>
        <span class="dash-row-price">${i.price ? fp(i.price) : ''}</span>
      </div>`).join('') +
      (shoppingItems().length > 5 ? `<p class="empty-sm">+${shoppingItems().length-5} more</p>` : '');
  }

  // Re-render any open panels so data stays fresh
  document.querySelectorAll('.stat-panel').forEach(p => {
    if (p.style.display !== 'none') {
      const key = p.id.replace('panel-','');
      renderPanel(key);
    }
  });

  // AI suggestions
  const sg = document.getElementById('aiSuggestions');
  sg.innerHTML = generateSuggestions().map(s => `<div class="suggest-item">${s}</div>`).join('') || '<p class="empty-sm">No suggestions right now</p>';
}

// ── STAT PANELS ───────────────────────────────────────────────
let openPanel = null;

function togglePanel(key) {
  // Close all panels first
  document.querySelectorAll('.stat-panel').forEach(p => p.style.display='none');
  document.querySelectorAll('.stat-tile').forEach(t => t.classList.remove('active-panel'));

  if (openPanel === key) {
    openPanel = null; // clicking same tile closes it
    return;
  }
  openPanel = key;
  renderPanel(key);
  document.getElementById('panel-'+key).style.display='block';
  document.querySelector(`.stat-tile[data-panel="${key}"]`).classList.add('active-panel');
  // Smooth scroll so panel is visible
  setTimeout(() => {
    document.getElementById('panel-'+key).scrollIntoView({ behavior:'smooth', block:'nearest' });
  }, 50);
}

function renderPanel(key) {
  if (key === 'instock') {
    const list = items.filter(i=>i.inStock).sort((a,b)=>a.name.localeCompare(b.name));
    const el = document.getElementById('panel-instock-list');
    if (!list.length) { el.innerHTML='<p class="empty-sm">Nothing in stock yet</p>'; return; }
    el.innerHTML = list.map(i => `
      <div class="panel-row">
        <div class="panel-row-left">
          <span>${CAT_ICONS[i.category]||'📦'}</span>
          <span class="panel-row-name">${i.name}</span>
          <span class="panel-row-cat">${i.category}</span>
        </div>
        <div class="panel-row-right">
          ${i.price ? `<span class="panel-row-price">${fp(i.price)}</span>` : ''}
          <div class="panel-toggle-btn on" data-action="toggle" data-id="${i.id}" title="Mark as needed">✓</div>
        </div>
      </div>`).join('');
    attachPanelToggles(el);
  }

  if (key === 'need') {
    const list = shoppingItems().sort((a,b)=>a.name.localeCompare(b.name));
    const el = document.getElementById('panel-need-list');
    if (!list.length) { el.innerHTML='<p class="empty-sm">All stocked up! 🎉</p>'; return; }
    el.innerHTML = list.map(i => `
      <div class="panel-row">
        <div class="panel-row-left">
          <span>${CAT_ICONS[i.category]||'📦'}</span>
          <span class="panel-row-name">${i.name}</span>
          <span class="panel-row-cat">${i.category}</span>
        </div>
        <div class="panel-row-right">
          ${i.price ? `<span class="panel-row-price">${fp(i.price)}</span>` : ''}
          ${i.store ? `<span class="panel-row-store">${i.store}</span>` : ''}
          <div class="panel-toggle-btn" data-action="toggle" data-id="${i.id}" title="Mark in stock">○</div>
        </div>
      </div>`).join('');
    attachPanelToggles(el);
  }

  if (key === 'expiring') {
    const list = eatSoonItems();
    const el = document.getElementById('panel-expiring-list');
    if (!list.length) { el.innerHTML='<p class="empty-sm">Nothing expiring soon ✅</p>'; return; }
    el.innerHTML = list.map(i => {
      const d = daysUntil(i.expiration);
      const cls = d <= 0 ? 'r' : d <= 2 ? 'r' : 'a';
      return `<div class="panel-row">
        <div class="panel-row-left">
          <span>${CAT_ICONS[i.category]||'📦'}</span>
          <span class="panel-row-name">${i.name}</span>
        </div>
        <div class="panel-row-right">
          <span class="panel-row-days ${cls}">${expiryLabel(i)}</span>
          <div class="panel-toggle-btn on" data-action="toggle" data-id="${i.id}" title="Mark as needed">✓</div>
        </div>
      </div>`;
    }).join('');
    attachPanelToggles(el);
  }

  if (key === 'trip') {
    const list = shoppingItems().sort((a,b)=>a.name.localeCompare(b.name));
    const el = document.getElementById('panel-trip-list');
    if (!list.length) { el.innerHTML='<p class="empty-sm">Nothing on your list 🎉</p>'; return; }
    let total = 0;
    const rows = list.map(i => {
      const p = i.price || bestPrice(i.name) || 0;
      const lineTotal = p * (i.quantity||1);
      total += lineTotal;
      return `<div class="panel-row">
        <div class="panel-row-left">
          <span>${CAT_ICONS[i.category]||'📦'}</span>
          <span class="panel-row-name">${i.name}</span>
          ${i.quantity > 1 ? `<span class="panel-row-cat">×${i.quantity}</span>` : ''}
        </div>
        <div class="panel-row-right">
          <span class="panel-row-price">${lineTotal > 0 ? fp(lineTotal) : '—'}</span>
          ${i.store ? `<span class="panel-row-store">${i.store}</span>` : ''}
        </div>
      </div>`;
    }).join('');
    el.innerHTML = rows + `
      <div class="panel-total-row">
        <span>Estimated Total</span>
        <strong>${fp(total)}</strong>
      </div>`;
  }
}

function attachPanelToggles(container) {
  container.querySelectorAll('[data-action="toggle"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = items.find(i=>i.id===btn.dataset.id);
      if (!item) return;
      item.inStock = !item.inStock;
      item.lastPurchased = item.inStock ? Date.now() : item.lastPurchased;
      item.expiration    = item.inStock ? Date.now() + item.shelfLife * DAY : null;
      if (item.inStock) history_.push({ name:item.name, date:Date.now() });
      save();
      renderAll();
    });
  });
}

function generateSuggestions() {
  const sugg = [];
  const now = Date.now();
  items.forEach(i => {
    if (!i.inStock && i.lastPurchased) {
      const days = Math.floor((now - i.lastPurchased) / DAY);
      if (days > i.shelfLife * 0.8) sugg.push(`⏰ You usually restock <strong>${i.name}</strong> by now — it's been ${days} days.`);
    }
  });
  const urgent = eatSoonItems().filter(i => (daysUntil(i.expiration)||99) <= 2);
  if (urgent.length >= 2) sugg.push(`🍽 Use <strong>${urgent[0].name}</strong> and <strong>${urgent[1].name}</strong> soon — plan a meal tonight!`);
  else if (urgent.length === 1) sugg.push(`🍽 Your <strong>${urgent[0].name}</strong> ${expiryLabel(urgent[0]).toLowerCase()} — use it today!`);
  const shop = shoppingItems();
  if (shop.length >= 3) sugg.push(`💡 You have ${shop.length} items to buy. Aldi usually has the best prices on staples.`);
  const low = items.filter(i => i.inStock && (i.quantity||1) <= 1).slice(0,2);
  if (low.length) sugg.push(`📦 Running low on <strong>${low.map(i=>i.name).join(', ')}</strong> — consider adding extra.`);
  if (!sugg.length) sugg.push('✅ Your pantry looks great! Keep up the smart shopping.');
  return sugg.slice(0,4);
}

// ── INVENTORY ─────────────────────────────────────────────────
function renderInventory() {
  // Build category chips
  const cats = ['All', ...new Set(items.map(i=>i.category))].sort((a,b)=>a==='All'?-1:b==='All'?1:a.localeCompare(b));
  const cf = document.getElementById('categoryFilter');
  cf.innerHTML = cats.map(c => `<button class="chip${activeCat===c?' active':''}" data-cat="${c}">${c==='All'?'All':(CAT_ICONS[c]||'')+' '+c}</button>`).join('');

  // Filter
  let filtered = [...items];
  if (activeCat !== 'All') filtered = filtered.filter(i=>i.category===activeCat);
  if (inventorySearch) filtered = filtered.filter(i=>i.name.toLowerCase().includes(inventorySearch.toLowerCase()));

  // Sort out-of-stock first then by expiry
  filtered.sort((a,b)=>{
    if (a.inStock !== b.inStock) return a.inStock ? 1 : -1;
    return (daysUntil(a.expiration)??9999) - (daysUntil(b.expiration)??9999);
  });

  document.getElementById('inventoryList').innerHTML = filtered.map(i=>itemHTML(i)).join('') || '<p class="empty-sm" style="padding:20px 0;text-align:center">No items found</p>';
}

// ── SHOPPING ──────────────────────────────────────────────────
function renderShopping() {
  const shop = shoppingItems();
  const list = document.getElementById('shoppingList');
  const empty= document.getElementById('shoppingEmpty');
  if (!shop.length) { list.innerHTML=''; empty.style.display='flex'; }
  else {
    empty.style.display='none';
    list.innerHTML = shop.map(i=>itemHTML(i)).join('');
  }
  let total = 0;
  shop.forEach(i=>{ total += (i.price||bestPrice(i.name)||0)*(i.quantity||1); });
  document.getElementById('shoppingTotal').textContent = fp(total);
}

// ── EAT SOON ──────────────────────────────────────────────────
function renderEatSoon() {
  const eat = eatSoonItems();
  const list  = document.getElementById('eatSoonList');
  const empty = document.getElementById('eatSoonEmpty');
  if (!eat.length) { list.innerHTML=''; empty.style.display='flex'; }
  else { empty.style.display='none'; list.innerHTML = eat.map(i=>itemHTML(i)).join(''); }
}

// ── DEALS ─────────────────────────────────────────────────────
function renderDeals() {
  const shop  = shoppingItems();
  const list  = document.getElementById('dealsList');
  const empty = document.getElementById('dealsEmpty');
  if (!shop.length) { list.innerHTML=''; empty.style.display='flex'; return; }
  empty.style.display='none';

  let manualDeals = {};
  try { manualDeals = JSON.parse(localStorage.getItem('fc_manual_deals'))||{}; } catch {}

  list.innerHTML = shop.map(item => {
    const cached  = dealsCache[item.name];
    const manual  = manualDeals[item.name]||[];
    const prices  = STORE_PRICES[item.name];

    let rows = '';

    if (cached && cached.stores) {
      const finals = cached.stores.map(s=>s.finalPrice||s.regularPrice||0);
      const minF   = Math.min(...finals.filter(Boolean));
      rows = cached.stores.map(s => {
        const fp_ = s.finalPrice || s.regularPrice || 0;
        const isBest = fp_ === minF && fp_ > 0;
        let promo = '';
        if (s.dealType==='bogo')   promo=`<span class="promo-tag bogo">BOGO</span>`;
        else if (s.dealType==='pctoff') promo=`<span class="promo-tag pctoff">${s.dealValue}% OFF</span>`;
        else if (s.dealType==='sale')   promo=`<span class="promo-tag sale">SALE</span>`;
        const md = manual.find(m=>m.store===s.store);
        if (md) promo+=`<span class="promo-tag manual">${md.label}</span>`;
        const priceHTML = (s.dealType!=='none' && s.finalPrice && s.regularPrice)
          ? `<s style="opacity:.45;font-size:11px">$${s.regularPrice.toFixed(2)}</s> $${s.finalPrice.toFixed(2)}`
          : `$${(s.regularPrice||0).toFixed(2)}`;
        return `<div class="deal-row${isBest?' best':''}">
          <span class="deal-store">${s.store}</span>
          <span class="deal-price">${priceHTML}${isBest?'<span class="best-tag">BEST</span>':''}${promo}</span>
        </div>`;
      }).join('');
    } else if (prices) {
      const minP = Math.min(...prices);
      rows = STORE_NAMES.map((store,i) => {
        const p = prices[i];
        const isBest = p === minP;
        const md = manual.find(m=>m.store===store);
        const manTag = md ? `<span class="promo-tag manual">${md.label}</span>` : '';
        return `<div class="deal-row${isBest?' best':''}">
          <span class="deal-store">${store}</span>
          <span class="deal-price">$${p.toFixed(2)}${isBest?'<span class="best-tag">BEST</span>':''}${manTag}</span>
        </div>`;
      }).join('');
    } else {
      rows = `<p class="empty-sm">Tap "Fetch AI Deals" to load prices</p>`;
    }

    return `<div class="deal-card">
      <div class="deal-item-name">${CAT_ICONS[item.category]||'📦'} ${item.name}</div>
      ${rows}
      <button class="deal-add-btn" data-item="${item.name}">＋ Add manual deal</button>
    </div>`;
  }).join('');

  // Wire deal buttons — replace innerHTML so listeners are fresh
  list.querySelectorAll('.deal-add-btn').forEach(btn => {
    btn.addEventListener('click', () => openDealsModal(btn.dataset.item));
  });
}

// ── ITEM HTML ─────────────────────────────────────────────────
function itemHTML(item) {
  const ec    = expiryClass(item);
  const elbl  = expiryLabel(item);
  const icon  = CAT_ICONS[item.category]||'📦';
  const tags  = [];
  if (item.quantity != null) tags.push(`<span class="ic-tag">×${item.quantity}</span>`);
  if (item.store)   tags.push(`<span class="ic-tag">🏪 ${item.store}</span>`);
  if (item.price)   tags.push(`<span class="ic-tag">${fp(item.price)}</span>`);
  if (elbl) {
    const cls = ec==='expd'?'r':ec==='exp'?'a':'g';
    tags.push(`<span class="ic-tag ${cls}">⏱ ${elbl}</span>`);
  }
  return `<div class="item-card${ec?' '+ec:''}${!item.inStock?' oos':''}" data-id="${item.id}">
    <div class="ic-check${item.inStock?' on':''}" data-action="toggle" data-id="${item.id}"></div>
    <div class="ic-info">
      <div class="ic-name">${icon} ${item.name}<span class="ic-badge">${item.category}</span></div>
      <div class="ic-meta">${tags.join('')}</div>
    </div>
    <div class="ic-actions">
      <button class="ic-btn" data-action="edit"   data-id="${item.id}">✏️</button>
      <button class="ic-btn" data-action="delete" data-id="${item.id}">🗑</button>
    </div>
  </div>`;
}

// ── ITEM EVENTS — single delegated listener per list ─────────
// Called once on init; uses event delegation so no duplication
function wireList(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.addEventListener('click', handleItemClick);
}

function handleItemClick(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id     = btn.dataset.id;
  const action = btn.dataset.action;
  const item   = items.find(i=>i.id===id);
  if (!item) return;

  if (action === 'toggle') {
    item.inStock = !item.inStock;
    item.lastPurchased = item.inStock ? Date.now() : item.lastPurchased;
    item.expiration    = item.inStock ? Date.now() + item.shelfLife * DAY : null;
    if (item.inStock)  history_.push({ name:item.name, date:Date.now() });
    save();
    renderAll();

  } else if (action === 'edit') {
    openEditModal(item);

  } else if (action === 'delete') {
    if (confirm(`Delete "${item.name}"?`)) {
      items = items.filter(i=>i.id!==id);
      save();
      renderAll();
    }
  }
}

// ── MODALS ────────────────────────────────────────────────────
function openModal()  { document.getElementById('modalBackdrop').style.display='flex'; }
function closeModal() { document.getElementById('modalBackdrop').style.display='none'; }

function resetModalFields() {
  document.getElementById('itemName').value='';
  document.getElementById('itemCategory').value='Produce';
  document.getElementById('itemQty').value='1';
  document.getElementById('itemShelfLife').value='';
  document.getElementById('itemPrice').value='';
  document.getElementById('itemStore').value='';
  document.getElementById('itemInStock').checked=true;
  document.getElementById('editItemId').value='';
  document.getElementById('aiPriceBar').style.display='none';
  document.getElementById('aiPriceResults').innerHTML='';
}

function openAddModal() {
  editId=null;
  resetModalFields();
  document.getElementById('modalTitle').textContent='Add Item';
  openModal();
  setTimeout(()=>document.getElementById('itemName').focus(), 400);
}

function openEditModal(item) {
  editId=item.id;
  resetModalFields();
  document.getElementById('modalTitle').textContent='Edit Item';
  document.getElementById('itemName').value=item.name;
  document.getElementById('itemCategory').value=item.category;
  document.getElementById('itemQty').value=item.quantity||1;
  document.getElementById('itemShelfLife').value=item.shelfLife||'';
  document.getElementById('itemPrice').value=item.price||'';
  document.getElementById('itemStore').value=item.store||'';
  document.getElementById('itemInStock').checked=!!item.inStock;
  document.getElementById('editItemId').value=item.id;
  openModal();
}

function saveItem() {
  const name    = document.getElementById('itemName').value.trim();
  const cat     = document.getElementById('itemCategory').value;
  const qty     = parseInt(document.getElementById('itemQty').value)||1;
  const shelf   = parseInt(document.getElementById('itemShelfLife').value)||SHELF_LIFE[name]||7;
  const price   = parseFloat(document.getElementById('itemPrice').value)||null;
  const store   = document.getElementById('itemStore').value;
  const inStock = document.getElementById('itemInStock').checked;
  if (!name) { alert('Please enter an item name.'); return; }

  if (editId) {
    const item = items.find(i=>i.id===editId);
    if (item) {
      const wasIn = item.inStock;
      Object.assign(item, {name,category:cat,quantity:qty,shelfLife:shelf,price,store,inStock});
      if (inStock && !wasIn) { item.lastPurchased=Date.now(); item.expiration=Date.now()+shelf*DAY; }
      else if (!inStock)     { item.expiration=null; }
    }
  } else {
    items.unshift({
      id:newId(), name, category:cat, quantity:qty, shelfLife:shelf,
      price, store, inStock,
      lastPurchased: inStock ? Date.now() : null,
      expiration:    inStock ? Date.now()+shelf*DAY : null,
    });
  }
  save(); closeModal(); renderAll();
}

// ── AI PRICE LOOKUP ───────────────────────────────────────────
let aiDebounce = null;

function triggerAIPriceLookup(name) {
  clearTimeout(aiDebounce);
  const bar = document.getElementById('aiPriceBar');
  const results = document.getElementById('aiPriceResults');
  if (name.length < 3) { bar.style.display='none'; return; }
  document.getElementById('itemPrice').value='';
  document.getElementById('itemStore').value='';
  bar.style.display='block';
  results.innerHTML='';
  document.getElementById('aiSpinner').style.display='inline-block';
  document.getElementById('aiPriceMsg').textContent=`Looking up prices for "${name}"…`;
  aiDebounce = setTimeout(()=>fetchAIPrice(name), 900);
}

async function fetchAIPrice(name) {
  const spinner = document.getElementById('aiSpinner');
  const msg     = document.getElementById('aiPriceMsg');
  const results = document.getElementById('aiPriceResults');

  const renderPriceRows = (storesObj) => {
    const vals = Object.values(storesObj);
    const minP = Math.min(...vals);
    const cheap = Object.entries(storesObj).sort((a,b)=>a[1]-b[1])[0];
    document.getElementById('itemPrice').value = cheap[1].toFixed(2);
    document.getElementById('itemStore').value = cheap[0];
    results.innerHTML = Object.entries(storesObj).map(([store,price]) => {
      const isBest = price === minP;
      return `<div class="ai-store-row${isBest?' best2':''}" data-store="${store}" data-price="${price}">
        <span class="ai-store-name">${store}</span>
        <span class="ai-store-price">$${price.toFixed(2)}${isBest?'<span class="best-tag" style="margin-left:5px">BEST</span>':''}</span>
      </div>`;
    }).join('');
    results.querySelectorAll('.ai-store-row').forEach(row => {
      row.addEventListener('click', () => {
        results.querySelectorAll('.ai-store-row').forEach(r=>r.classList.remove('sel'));
        row.classList.add('sel');
        document.getElementById('itemPrice').value = parseFloat(row.dataset.price).toFixed(2);
        document.getElementById('itemStore').value = row.dataset.store;
      });
    });
  };

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514', max_tokens: 800,
        tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        system: `You are a grocery price assistant with web search. Search for the current retail price of the grocery item at these US stores: Aldi (aldi.us), Walmart (walmart.com), Target (target.com), Publix (publix.com), Trader Joe's (traderjoes.com). After searching, return ONLY a JSON object with a "stores" key mapping store names to prices. No markdown. Example: {"stores":{"Aldi":2.49,"Walmart":2.99,"Target":3.29,"Publix":3.79,"Trader Joe's":3.19}}`,
        messages: [{ role: 'user', content: `Search for current price of "${name}" at Aldi, Walmart, Target, Publix, and Trader Joe's. Return JSON only.` }]
      })
    });
    const data = await res.json();
    const text = (data.content||[]).filter(b=>b.type==='text').map(b=>b.text||'').join('');
    const jsonMatch = text.replace(/```json|```/g,'').match(/\{[\s\S]+\}/);
    if (!jsonMatch) throw new Error('no json');
    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.stores) throw new Error('bad');
    spinner.style.display = 'none';
    msg.textContent = '\uD83C\uDF10 Live prices found — tap to select your store:';
    renderPriceRows(parsed.stores);
  } catch {
    // Fallback to baseline
    const prices = STORE_PRICES[name];
    if (prices) {
      spinner.style.display = 'none';
      msg.textContent = 'Baseline prices — tap to select your store:';
      const storesObj = {};
      STORE_NAMES.forEach((s,i) => { storesObj[s] = prices[i]; });
      renderPriceRows(storesObj);
    } else {
      spinner.style.display = 'none';
      msg.innerHTML = `<span style="color:var(--c3)">\u26A0\uFE0F Couldn't fetch prices — enter manually below</span>`;
    }
  }
}

// ── STORE MODE ────────────────────────────────────────────────
function openStoreMode() {
  storeModeChecked={};
  const shop = shoppingItems();
  const list = document.getElementById('storeModeList');
  if (!shop.length) {
    list.innerHTML='<div class="empty-state"><div class="empty-emoji">🎉</div><p>Nothing to buy!</p></div>';
  } else {
    list.innerHTML = shop.map(i=>`
      <div class="store-item" data-id="${i.id}">
        <div class="store-check" data-id="${i.id}"></div>
        <div>
          <div class="store-item-name">${CAT_ICONS[i.category]||'📦'} ${i.name}</div>
          <div class="store-item-meta">${i.price?fp(i.price):''}${i.store?' · '+i.store:''}</div>
        </div>
      </div>`).join('');

    list.querySelectorAll('.store-check').forEach(btn=>{
      btn.addEventListener('click',()=>{
        const id = btn.dataset.id;
        storeModeChecked[id] = !storeModeChecked[id];
        btn.classList.toggle('on', storeModeChecked[id]);
        btn.closest('.store-item').classList.toggle('done', storeModeChecked[id]);
        updateStoreTotal();
      });
    });
  }
  updateStoreTotal();
  document.getElementById('storeModeOverlay').style.display='flex';
}

function updateStoreTotal() {
  let total=0;
  shoppingItems().forEach(i=>{ if(!storeModeChecked[i.id]) total+=(i.price||bestPrice(i.name)||0)*(i.quantity||1); });
  document.getElementById('storeModeTotal').textContent=fp(total);
}

function closeStoreMode() {
  Object.entries(storeModeChecked).forEach(([id,checked])=>{
    if (checked) {
      const item=items.find(i=>i.id===id);
      if (item) {
        item.inStock=true; item.lastPurchased=Date.now();
        item.expiration=Date.now()+item.shelfLife*DAY;
        history_.push({name:item.name,date:Date.now()});
      }
    }
  });
  save(); renderAll();
  document.getElementById('storeModeOverlay').style.display='none';
}

// ── BULK PASTE ────────────────────────────────────────────────
function openBulkModal() {
  document.getElementById('bulkStep1').style.display='block';
  document.getElementById('bulkStep2').style.display='none';
  document.getElementById('bulkLoading').style.display='none';
  document.getElementById('bulkPasteInput').value='';
  document.getElementById('bulkBackdrop').style.display='flex';
  setTimeout(()=>document.getElementById('bulkPasteInput').focus(),400);
}
function closeBulkModal() { document.getElementById('bulkBackdrop').style.display='none'; }

async function parseBulkList() {
  const text = document.getElementById('bulkPasteInput').value.trim();
  if (!text) { alert('Please paste a grocery list first.'); return; }
  document.getElementById('bulkStep1').style.display='none';
  document.getElementById('bulkLoading').style.display='block';

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({
        model:'claude-sonnet-4-20250514', max_tokens:1500,
        system:`You are a grocery list parser. Return ONLY a valid JSON array, no markdown, no explanation.
Each item must have: name (string), quantity (number, default 1), category (string).

Category rules — always assign the most specific match:
- Dairy: milk, eggs, cheese, butter, yogurt, cream, sour cream, cream cheese, half and half, oat milk, almond milk, any milk alternative
- Produce: any fresh fruit or vegetable — bananas, apples, oranges, spinach, broccoli, lettuce, tomatoes, carrots, onions, garlic, peppers, berries, grapes, avocado
- Meat: chicken, beef, pork, turkey, fish, salmon, shrimp, ground beef, bacon, sausage, steak, lamb
- Bakery: bread, bagels, muffins, rolls, tortillas, pita, croissants, cake, cookies, buns
- Grains: rice, pasta, oatmeal, cereal, flour, quinoa, beans, lentils, canned goods, soup, tomato sauce, crackers
- Frozen: frozen pizza, ice cream, frozen vegetables, frozen meals, waffles, frozen fruit
- Beverages: juice, OJ, orange juice, soda, water, coffee, tea, sports drinks, wine, beer, any drink
- Snacks: chips, popcorn, pretzels, nuts, granola bars, candy, chocolate, trail mix
- Household: paper towels, toilet paper, dish soap, laundry detergent, trash bags, cleaning supplies, sponges, aluminum foil, plastic wrap, zip bags
- Personal Care: toothpaste, shampoo, conditioner, body wash, deodorant, razors, lotion, soap

Smart parsing rules:
- "OJ" or "orange juice" → name:"Orange Juice", category:"Beverages"
- "milk" → category:"Dairy"
- "2 dozen eggs" → name:"Eggs", quantity:2, category:"Dairy"
- "TP" or "toilet paper" → name:"Toilet Paper", category:"Household"
- "LaCroix" or "sparkling water" → category:"Beverages"
- Abbreviations and shorthand: expand them to full proper names
- Never use "Other" if you can reasonably guess the category`,
        messages:[{role:'user',content:`Parse this grocery list into JSON:\n${text}`}]
      })
    });
    const data = await res.json();
    const raw  = data.content?.map(b=>b.text||'').join('')||'[]';
    parsedBulkItems = JSON.parse(raw.replace(/```json|```/g,'').trim());
    if (!Array.isArray(parsedBulkItems)) throw new Error();
    // Ensure each item has inStock field defaulting to false
    parsedBulkItems = parsedBulkItems.map(p => {
      // Override category with known map if available (case-insensitive lookup)
      const knownKey = Object.keys(KNOWN_CATEGORIES).find(k => k.toLowerCase() === p.name.toLowerCase());
      const category = knownKey ? KNOWN_CATEGORIES[knownKey] : (p.category || 'Other');
      // Normalize name to proper case from known map if found
      const name = knownKey || p.name;
      return { ...p, name, category, inStock: p.inStock ?? false };
    });
  } catch {
    parsedBulkItems = text.split(/[\n,]+/)
      .map(l=>l.replace(/^[-•*\d.]\s*/,'').trim()).filter(l=>l.length>1)
      .map(name => {
        const knownKey = Object.keys(KNOWN_CATEGORIES).find(k=>k.toLowerCase()===name.toLowerCase());
        return { name: knownKey||name, quantity:1, category: knownKey?KNOWN_CATEGORIES[knownKey]:'Other', inStock:false };
      });
  }

  document.getElementById('bulkLoading').style.display='none';
  renderBulkPreview();
  document.getElementById('bulkStep2').style.display='block';
}

function renderBulkPreview() {
  const cats = ['Dairy','Produce','Meat','Bakery','Grains','Frozen','Beverages','Snacks','Household','Personal Care','Other'];
  const container = document.getElementById('bulkParsedList');

  container.innerHTML = parsedBulkItems.map((item,i)=>`
    <div class="bulk-row" data-i="${i}">
      <div class="bulk-row-top">
        <input class="bulk-name" type="text" value="${item.name}" data-f="name" data-i="${i}" placeholder="Item name"/>
        <button class="bulk-del" data-remove="${i}">✕</button>
      </div>
      <div class="bulk-row-bottom">
        <input class="bulk-qty" type="number" value="${item.quantity||1}" min="1" data-f="quantity" data-i="${i}" placeholder="Qty"/>
        <select class="bulk-cat" data-f="category" data-i="${i}">
          ${cats.map(c=>`<option${item.category===c?' selected':''}>${c}</option>`).join('')}
        </select>
        <label class="bulk-toggle" title="${item.inStock?'In Stock':'Need to Buy'}">
          <input type="checkbox" data-f="inStock" data-i="${i}" ${item.inStock?'checked':''}/>
          <span class="bulk-toggle-track"><span class="bulk-toggle-thumb"></span></span>
          <span class="bulk-toggle-lbl" data-i="${i}">${item.inStock?'✓ Have it':'Need it'}</span>
        </label>
      </div>
    </div>`).join('');

  container.querySelectorAll('input[type="text"], input[type="number"], select').forEach(el=>{
    el.addEventListener('change',()=>{
      const i=parseInt(el.dataset.i), f=el.dataset.f;
      parsedBulkItems[i][f] = f==='quantity' ? parseInt(el.value)||1 : el.value;
    });
  });

  container.querySelectorAll('input[type="checkbox"]').forEach(el=>{
    el.addEventListener('change',()=>{
      const i=parseInt(el.dataset.i);
      parsedBulkItems[i].inStock = el.checked;
      const lbl = container.querySelector(`.bulk-toggle-lbl[data-i="${i}"]`);
      if (lbl) lbl.textContent = el.checked ? '✓ Have it' : 'Need it';
    });
  });

  container.querySelectorAll('[data-remove]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      parsedBulkItems.splice(parseInt(btn.dataset.remove),1);
      renderBulkPreview();
    });
  });
}

function saveBulkItems() {
  parsedBulkItems.forEach(p=>{
    const inStock = !!p.inStock;
    const shelf   = SHELF_LIFE[p.name] || 7;
    items.unshift({
      id:newId(), name:p.name, category:p.category||'Other',
      quantity:p.quantity||1, shelfLife:shelf,
      price:null, store:'', inStock,
      lastPurchased: inStock ? Date.now() : null,
      expiration:    inStock ? Date.now() + shelf * DAY : null,
    });
  });
  save(); renderAll(); closeBulkModal();
}

// ── BACKUP / EXPORT ───────────────────────────────────────────
function exportJSON() {
  const blob = new Blob([JSON.stringify({version:1,exported:new Date().toISOString(),items,history_},null,2)],{type:'application/json'});
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href=url; a.download=`sahai-backup-${new Date().toISOString().slice(0,10)}.json`; a.click();
  URL.revokeObjectURL(url);
}

function exportText() {
  const lines=['SAHAI Grocery Backup — '+new Date().toLocaleDateString(),''];
  const inStock=items.filter(i=>i.inStock), need=items.filter(i=>!i.inStock);
  if (inStock.length) { lines.push('IN STOCK:'); inStock.forEach(i=>lines.push(`  • ${i.name} ×${i.quantity}`)); lines.push(''); }
  if (need.length)    { lines.push('SHOPPING LIST:'); need.forEach(i=>lines.push(`  • ${i.name}${i.price?' ~'+fp(i.price):''}`)); }
  navigator.clipboard.writeText(lines.join('\n')).then(()=>{
    const el=document.getElementById('copyConfirm');
    el.style.display='block'; setTimeout(()=>el.style.display='none',2500);
  });
}

function importJSON(e) {
  const file=e.target.files[0]; if(!file) return;
  const st=document.getElementById('importStatus');
  const reader=new FileReader();
  reader.onload=ev=>{
    try {
      const data=JSON.parse(ev.target.result);
      if (!data.items||!Array.isArray(data.items)) throw new Error();
      const existing=new Set(items.map(i=>i.name.toLowerCase()));
      let added=0;
      data.items.forEach(item=>{ if(!existing.has(item.name.toLowerCase())){ items.push(item); added++; } });
      save(); renderAll();
      st.style.display='block'; st.style.color='var(--g)'; st.textContent=`✅ Restored! ${added} new items added.`;
    } catch {
      st.style.display='block'; st.style.color='var(--r)'; st.textContent='❌ Invalid file. Please use a SAHAI JSON backup.';
    }
  };
  reader.readAsText(file); e.target.value='';
}

function clearAllData() {
  if (!confirm('This will delete ALL your pantry items, shopping list, and history. Are you sure?')) return;
  if (!confirm('Last chance — delete everything and start fresh?')) return;
  items=[]; history_=[];
  localStorage.removeItem('fc_items');
  localStorage.removeItem('fc_history');
  localStorage.removeItem('fc_deals');
  localStorage.removeItem('fc_manual_deals');
  dealsCache={};
  renderAll();
  document.getElementById('backupBackdrop').style.display='none';
}

// ── DEALS ─────────────────────────────────────────────────────
const STORE_SEARCH_URLS = {
  'Publix':      'https://www.publix.com/savings/weekly-ad',
  'Walmart':     'https://www.walmart.com/cp/food/976759',
  'Target':      'https://www.target.com/c/grocery/-/N-5xt1a',
  'Aldi':        'https://www.aldi.us/en/weekly-specials/',
  "Trader Joe's":'https://www.traderjoes.com/home/products/category/food',
};

async function fetchAIDeals() {
  const shop = shoppingItems();
  if (!shop.length) { alert('Add items to your shopping list first.'); return; }
  const btn = document.getElementById('fetchDealsBtn');
  btn.disabled = true; btn.textContent = '⏳ Scanning store sites…';

  const names = shop.slice(0,12).map(i=>i.name);

  // Build the web_search tool config so Claude scans the actual store pages
  const storeContext = Object.entries(STORE_SEARCH_URLS)
    .map(([store, url]) => `${store}: ${url}`).join('\n');

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 3000,
        tools: [{
          type: 'web_search_20250305',
          name: 'web_search'
        }],
        system: `You are a grocery price and deals assistant. You have access to web search. 
Search each of these store websites for current prices and deals on the requested grocery items:
${storeContext}

Search for prices at each store for the items listed. Look for:
- Current regular prices
- Weekly ad deals, BOGO offers, % off promotions, sale prices
- Any special promotions

After searching, return ONLY a valid JSON object (no markdown, no explanation).
Structure: keys are item names, values have a "stores" array.
Each store entry: { "store": string, "regularPrice": number, "dealType": "none"|"bogo"|"pctoff"|"sale", "dealValue": number|null, "finalPrice": number, "dealLabel": string }
For BOGO: finalPrice = regularPrice/2. For pctoff: finalPrice = regularPrice*(1-dealValue/100). For sale: finalPrice = dealValue.
If you cannot find a price, estimate based on typical US grocery prices for that store.`,
        messages: [{
          role: 'user',
          content: `Search these store websites for current prices and deals on these grocery items: ${names.join(', ')}\n\nStore URLs to search:\n${storeContext}\n\nReturn results as JSON only.`
        }]
      })
    });

    const data = await res.json();
    // Collect all text content blocks (web search returns multiple)
    const text = (data.content || [])
      .filter(b => b.type === 'text')
      .map(b => b.text || '')
      .join('');

    const clean = text.replace(/```json|```/g, '').trim();
    // Find JSON object in the response
    const jsonMatch = clean.match(/\{[\s\S]+\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    const parsed = JSON.parse(jsonMatch[0]);

    const now = Date.now();
    Object.entries(parsed).forEach(([name, val]) => {
      dealsCache[name] = { ...val, fetched: now, source: 'web' };
    });
    localStorage.setItem('fc_deals', JSON.stringify(dealsCache));

  } catch(err) {
    console.error('Deals fetch error', err);
    // Fallback: use baseline prices with AI estimation only
    await fetchAIDealsFallback(names);
  }

  btn.disabled = false; btn.textContent = '✨ Fetch AI Deals';
  document.getElementById('dealsLastUpdated').textContent = '🌐 Live scan — ' + new Date().toLocaleTimeString();
  renderDeals();
}

// Fallback if web scan fails — pure AI estimation
async function fetchAIDealsFallback(names) {
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514', max_tokens: 2000,
        system: `You are a grocery deals assistant. Return ONLY valid JSON (no markdown). For each item provide estimated current deals at US grocery stores. Structure: object where keys are item names, values have "stores" array. Each store entry: {store, regularPrice, dealType:"none"|"bogo"|"pctoff"|"sale", dealValue:number|null, finalPrice:number}. Be realistic. Include: Aldi, Walmart, Target, Publix, "Trader Joe's".`,
        messages: [{ role: 'user', content: `Estimate current prices and deals for: ${names.join(', ')}` }]
      })
    });
    const data = await res.json();
    const raw = data.content?.map(b=>b.text||'').join('')||'{}';
    const parsed = JSON.parse(raw.replace(/```json|```/g,'').trim());
    const now = Date.now();
    Object.entries(parsed).forEach(([name,val])=>{ dealsCache[name]={...val,fetched:now,source:'ai'}; });
    localStorage.setItem('fc_deals', JSON.stringify(dealsCache));
  } catch(e) { console.error('Fallback deals error', e); }
}

function openDealsModal(itemName) {
  currentDealItem=itemName;
  document.getElementById('dealsModalTitle').textContent=`🏷 Deals — ${itemName}`;
  document.getElementById('manualDealValue').value='';
  updateManualDealLabel();

  let manual={};
  try { manual=JSON.parse(localStorage.getItem('fc_manual_deals'))||{}; } catch {}
  const existing=manual[itemName]||[];
  const mc=document.getElementById('dealsModalContent');
  mc.innerHTML = existing.length
    ? `<div style="margin-bottom:12px">
        <p class="hint">Saved manual deals:</p>
        ${existing.map((d,i)=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;background:var(--bg3);border-radius:10px;margin-bottom:6px;font-size:13px;font-weight:700">
          <span style="color:var(--c2)">${d.store} — ${d.label}</span>
          <button style="background:none;border:none;color:var(--r);cursor:pointer;font-size:18px;font-weight:900" data-del="${i}">✕</button>
        </div>`).join('')}
      </div>`
    : '';

  mc.querySelectorAll('[data-del]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      existing.splice(parseInt(btn.dataset.del),1);
      manual[itemName]=existing;
      localStorage.setItem('fc_manual_deals',JSON.stringify(manual));
      renderDeals(); openDealsModal(itemName);
    });
  });
  document.getElementById('dealsBackdrop').style.display='flex';
}

function updateManualDealLabel() {
  const type=document.getElementById('manualDealType').value;
  const wrap=document.getElementById('manualDealValueWrap');
  const lbl =document.getElementById('manualDealValueLabel');
  if (type==='bogo') wrap.style.display='none';
  else { wrap.style.display='block'; lbl.textContent=type==='pctoff'?'Percent Off (%)':'Sale Price ($)'; }
}

function saveManualDeal() {
  if (!currentDealItem) return;
  const store=document.getElementById('manualDealStore').value;
  const type =document.getElementById('manualDealType').value;
  const value=parseFloat(document.getElementById('manualDealValue').value);
  let label='';
  if (type==='bogo') label='BOGO';
  else if (type==='pctoff'){ if(!value){ alert('Enter a percentage.'); return; } label=`${value}% OFF`; }
  else { if(!value){ alert('Enter a sale price.'); return; } label=`SALE $${value.toFixed(2)}`; }
  let manual={};
  try { manual=JSON.parse(localStorage.getItem('fc_manual_deals'))||{}; } catch {}
  if (!manual[currentDealItem]) manual[currentDealItem]=[];
  manual[currentDealItem].push({store,type,value,label});
  localStorage.setItem('fc_manual_deals',JSON.stringify(manual));
  renderDeals(); openDealsModal(currentDealItem);
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  load();
  const savedTheme = localStorage.getItem('fc_theme') || 'dark';
  applyTheme(savedTheme);

  // Wire delegated item listeners BEFORE first render
  wireList('inventoryList');
  wireList('shoppingList');
  wireList('eatSoonList');

  renderAll();

  // Theme
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);

  // Stat tile expand panels
  document.querySelectorAll('.stat-tile[data-panel]').forEach(tile => {
    tile.addEventListener('click', () => togglePanel(tile.dataset.panel));
  });

  // Panel close buttons
  document.querySelectorAll('.panel-close[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('panel-'+btn.dataset.close).style.display='none';
      document.querySelector(`.stat-tile[data-panel="${btn.dataset.close}"]`).classList.remove('active-panel');
      openPanel = null;
    });
  });

  // Select All / Unselect All (Pantry tab)
  document.getElementById('selectAllBtn').addEventListener('click', () => {
    items.forEach(i => {
      if (!i.inStock) {
        i.inStock = true;
        i.lastPurchased = Date.now();
        i.expiration = Date.now() + i.shelfLife * DAY;
        history_.push({ name:i.name, date:Date.now() });
      }
    });
    save(); renderAll();
    const hint = document.getElementById('selectAllHint');
    hint.textContent = `✅ All ${items.length} items marked in stock`;
    setTimeout(() => hint.textContent='', 3000);
  });

  document.getElementById('deselectAllBtn').addEventListener('click', () => {
    if (!confirm('Mark ALL items as out of stock / needed?')) return;
    items.forEach(i => { i.inStock=false; i.expiration=null; });
    save(); renderAll();
    const hint = document.getElementById('selectAllHint');
    hint.textContent = `☐ All items moved to shopping list`;
    setTimeout(() => hint.textContent='', 3000);
  });

  // Nav — bottom tabs
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // See-all links (dashboard cards)
  document.addEventListener('click', e=>{
    const b=e.target.closest('.link-btn[data-tab]');
    if (b) switchTab(b.dataset.tab);
  });

  // Add modal
  document.getElementById('openAddModal').addEventListener('click', openAddModal);
  document.getElementById('cancelModal').addEventListener('click', closeModal);
  document.getElementById('saveItem').addEventListener('click', saveItem);
  document.getElementById('modalBackdrop').addEventListener('click', e=>{ if(e.target.id==='modalBackdrop') closeModal(); });
  document.getElementById('itemName').addEventListener('keydown', e=>{ if(e.key==='Enter') saveItem(); });

  // AI price lookup on name input
  document.getElementById('itemName').addEventListener('input', e=>{
    const name=e.target.value.trim();
    if (SHELF_LIFE[name] && !document.getElementById('itemShelfLife').value)
      document.getElementById('itemShelfLife').value=SHELF_LIFE[name];
    triggerAIPriceLookup(name);
  });

  // Store mode
  document.getElementById('storeModeBtn').addEventListener('click', openStoreMode);
  document.getElementById('closeStoreMode').addEventListener('click', closeStoreMode);

  // Inventory search
  document.getElementById('inventorySearch').addEventListener('input', e=>{ inventorySearch=e.target.value; renderInventory(); });

  // Category filter (delegated)
  document.getElementById('categoryFilter').addEventListener('click', e=>{
    const c=e.target.closest('.chip');
    if (c) { activeCat=c.dataset.cat; renderInventory(); }
  });

  // Clear checked
  document.getElementById('clearCheckedBtn').addEventListener('click',()=>{
    if (!confirm('Remove all checked (in-stock) items from list view?')) return;
    save(); renderAll();
  });

  // Bulk paste
  document.getElementById('openBulkModal').addEventListener('click', openBulkModal);
  document.getElementById('cancelBulkModal').addEventListener('click', closeBulkModal);
  document.getElementById('bulkBackdrop').addEventListener('click', e=>{ if(e.target.id==='bulkBackdrop') closeBulkModal(); });
  document.getElementById('parseBulkBtn').addEventListener('click', parseBulkList);
  document.getElementById('bulkBackBtn').addEventListener('click',()=>{
    document.getElementById('bulkStep2').style.display='none';
    document.getElementById('bulkStep1').style.display='block';
  });
  document.getElementById('bulkSaveAllBtn').addEventListener('click', saveBulkItems);

  // Backup modal
  document.getElementById('openBackupModal').addEventListener('click',()=>document.getElementById('backupBackdrop').style.display='flex');
  document.getElementById('closeBackupModal').addEventListener('click',()=>document.getElementById('backupBackdrop').style.display='none');
  document.getElementById('backupBackdrop').addEventListener('click', e=>{ if(e.target.id==='backupBackdrop') document.getElementById('backupBackdrop').style.display='none'; });
  document.getElementById('exportJsonBtn').addEventListener('click', exportJSON);
  document.getElementById('exportTextBtn').addEventListener('click', exportText);
  document.getElementById('importFileInput').addEventListener('change', importJSON);
  document.getElementById('clearAllDataBtn').addEventListener('click', clearAllData);

  // Deals
  document.getElementById('fetchDealsBtn').addEventListener('click', fetchAIDeals);
  document.getElementById('closeDealsModal').addEventListener('click',()=>document.getElementById('dealsBackdrop').style.display='none');
  document.getElementById('dealsBackdrop').addEventListener('click', e=>{ if(e.target.id==='dealsBackdrop') document.getElementById('dealsBackdrop').style.display='none'; });
  document.getElementById('manualDealType').addEventListener('change', updateManualDealLabel);
  document.getElementById('saveManualDeal').addEventListener('click', saveManualDeal);
});
