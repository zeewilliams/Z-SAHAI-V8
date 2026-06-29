'use strict';

// ── SERVICE WORKER ────────────────────────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(()=>{}));
}

// ── STORE / NUTRITION DATA ────────────────────────────────────
const STORE_NAMES = ['Aldi','Walmart','Target','Publix',"Trader Joe's"];

// Category → SVG icon id
const CAT_ICON = {
  Dairy:'i-droplet', Produce:'i-leaf', Meat:'i-meat', Bakery:'i-bread',
  Grains:'i-grain', Frozen:'i-snow', Beverages:'i-cup', Snacks:'i-snack',
  Household:'i-home2', 'Personal Care':'i-care', Other:'i-box',
};

// Known categories (expanded from prior versions)
const KNOWN_CATEGORIES = {
  'Milk':'Dairy','Eggs':'Dairy','Egg Whites':'Dairy','Butter':'Dairy','Cheese':'Dairy',
  'Shredded Cheese':'Dairy','Sliced Cheese':'Dairy','Yogurt':'Dairy','Sour Cream':'Dairy',
  'Cream Cheese':'Dairy','Greek Yogurt':'Dairy','Cottage Cheese':'Dairy',
  'Bananas':'Produce','Banana':'Produce','Apples':'Produce','Oranges':'Produce','Grapes':'Produce',
  'Fruits':'Produce','Veggies':'Produce','Lettuce':'Produce','Broccoli':'Produce','Spinach':'Produce',
  'Carrots':'Produce','Onions':'Produce','Garlic':'Produce','Tomatoes':'Produce','Avocado':'Produce',
  'Sweet Potatoes':'Produce','Sweet Potato':'Produce','Russet Potatoes':'Produce','Potatoes':'Produce','Peppers':'Produce',
  'Chicken':'Meat','Chicken Breast':'Meat','Chicken Bites':'Meat','Chicken Nuggets':'Meat',
  'Lean Turkey':'Meat','Lean Ground Turkey':'Meat','Ground Turkey':'Meat','Steak':'Meat',
  'Salmon':'Meat','Ground Beef':'Meat','Bacon':'Meat','Sausage':'Meat','Shrimp':'Meat','Tuna':'Meat',
  'Bread':'Bakery','Burger Bread':'Bakery','Tortilla':'Bakery','Bagels':'Bakery','Rolls':'Bakery',
  'Rice':'Grains','Brown Rice':'Grains','White Rice':'Grains','Pasta':'Grains','Oats':'Grains',
  'Oatmeal':'Grains','Cereal':'Grains','Beans':'Grains','Quinoa':'Grains','Tomato Sauce':'Grains',
  'Peanut Butter':'Grains','Jelly':'Grains','Honey':'Grains','Chia Seeds':'Grains',
  'Waffles':'Frozen','French Toast Bites':'Frozen','French Fries':'Frozen','Frozen Pizza':'Frozen',
  'Ice Cream':'Frozen','Chicken Taquitos':'Frozen',
  'Gatorade':'Beverages','Juice':'Beverages','Orange Juice':'Beverages','Coffee':'Beverages',
  'Water':'Beverages','Tea':'Beverages','Protein Shake':'Beverages','Soda':'Beverages',
  'Chips':'Snacks','Crackers':'Snacks','Granola Bar':'Snacks','Nutrition Grain Bar':'Snacks',
  'Popcorn':'Snacks','Pretzels':'Snacks','Nuts':'Snacks',
  'Paper Towels':'Household','Toilet Paper':'Household','Dish Soap':'Household',
  'Laundry Detergent':'Household','Trash Bags':'Household',
  'Toothpaste':'Personal Care','Shampoo':'Personal Care','Conditioner':'Personal Care',
  'Body Wash':'Personal Care','Deodorant':'Personal Care',
};

const SHELF_LIFE = {
  'Milk':7,'Eggs':21,'Egg Whites':14,'Bread':7,'Butter':30,'Cheese':21,
  'Chicken':2,'Chicken Breast':2,'Ground Beef':2,'Ground Turkey':2,'Lean Ground Turkey':2,'Salmon':2,'Steak':3,
  'Bananas':5,'Apples':14,'Oranges':14,'Grapes':7,'Spinach':5,'Broccoli':7,'Lettuce':7,
  'Carrots':21,'Tomatoes':7,'Onions':30,'Potatoes':30,'Sweet Potatoes':30,'Avocado':4,'Garlic':60,
  'Rice':365,'Brown Rice':365,'Pasta':365,'Oats':365,'Oatmeal':365,'Cereal':90,'Beans':730,
  'Yogurt':14,'Greek Yogurt':14,'Sour Cream':14,'Ice Cream':60,'Frozen Pizza':90,'Waffles':90,
  'Coffee':180,'Juice':7,'Orange Juice':7,'Chips':60,'Crackers':90,'Tomato Sauce':730,
  'Peanut Butter':365,'Honey':730,'Toothpaste':365,'Shampoo':365,'Paper Towels':365,
  'Toilet Paper':365,'Dish Soap':365,'Laundry Detergent':365,
};

// Baseline nutrition (protein, carbs, fat, calories per common serving)
const NUTRITION = {
  'Chicken':       {serving:'8 oz', protein:40, carbs:0,  fat:8,  calories:280},
  'Chicken Breast':{serving:'8 oz', protein:40, carbs:0,  fat:8,  calories:280},
  'Salmon':        {serving:'6 oz', protein:34, carbs:0,  fat:22, calories:350},
  'Steak':         {serving:'8 oz', protein:46, carbs:0,  fat:30, calories:460},
  'Ground Beef':   {serving:'4 oz', protein:21, carbs:0,  fat:15, calories:240},
  'Ground Turkey': {serving:'4 oz', protein:22, carbs:0,  fat:8,  calories:170},
  'Lean Ground Turkey':{serving:'4 oz', protein:24, carbs:0, fat:4, calories:150},
  'Eggs':          {serving:'1 egg', protein:6,  carbs:1,  fat:5,  calories:70},
  'Egg Whites':    {serving:'3 tbsp',protein:5,  carbs:0,  fat:0,  calories:25},
  'Milk':          {serving:'1 cup', protein:8,  carbs:12, fat:5,  calories:120},
  'Greek Yogurt':  {serving:'1 cup', protein:20, carbs:9,  fat:0,  calories:130},
  'Yogurt':        {serving:'1 cup', protein:9,  carbs:17, fat:4,  calories:150},
  'Cheese':        {serving:'1 oz',  protein:7,  carbs:1,  fat:9,  calories:110},
  'Rice':          {serving:'1 cup', protein:4,  carbs:45, fat:0,  calories:205},
  'Brown Rice':    {serving:'1 cup', protein:5,  carbs:45, fat:2,  calories:215},
  'Pasta':         {serving:'2 oz',  protein:7,  carbs:42, fat:1,  calories:200},
  'Oats':          {serving:'1/2 cup',protein:5, carbs:27, fat:3,  calories:150},
  'Oatmeal':       {serving:'1/2 cup',protein:5, carbs:27, fat:3,  calories:150},
  'Bread':         {serving:'1 slice',protein:4, carbs:15, fat:1,  calories:80},
  'Peanut Butter': {serving:'2 tbsp',protein:8,  carbs:6,  fat:16, calories:190},
  'Bananas':       {serving:'1 med', protein:1,  carbs:27, fat:0,  calories:105},
  'Apples':        {serving:'1 med', protein:0,  carbs:25, fat:0,  calories:95},
  'Sweet Potatoes':{serving:'1 med', protein:2,  carbs:26, fat:0,  calories:112},
  'Broccoli':      {serving:'1 cup', protein:3,  carbs:6,  fat:0,  calories:31},
  'Spinach':       {serving:'1 cup', protein:1,  carbs:1,  fat:0,  calories:7},
  'Protein Shake': {serving:'1 btl', protein:30, carbs:5,  fat:2,  calories:160},
  'Beans':         {serving:'1/2 cup',protein:7, carbs:20, fat:0,  calories:110},
};

const STORE_PRICES = {
  'Milk':[2.95,3.40,3.89,4.29,3.69],'Eggs':[2.49,2.89,3.19,3.79,3.29],
  'Bread':[1.89,2.10,2.79,3.29,2.49],'Chicken':[3.49,3.99,4.49,5.29,4.99],
  'Chicken Breast':[3.49,3.99,4.49,5.29,4.99],'Salmon':[5.99,6.99,7.99,9.99,7.99],
  'Bananas':[0.29,0.35,0.39,0.49,0.39],'Apples':[0.89,0.99,1.19,1.49,1.19],
  'Rice':[1.99,2.39,2.99,3.49,2.79],'Pasta':[0.99,1.19,1.49,1.89,1.39],
  'Cheese':[3.99,4.49,5.29,6.29,5.49],'Yogurt':[2.49,2.99,3.49,3.99,3.29],
  'Greek Yogurt':[3.99,4.49,4.99,5.99,4.79],'Oats':[2.29,2.79,3.19,3.79,3.09],
  'Eggs':[2.49,2.89,3.19,3.79,3.29],'Ground Turkey':[3.99,4.49,4.99,5.99,5.49],
  'Lean Ground Turkey':[3.99,4.49,4.99,5.99,5.49],'Sweet Potatoes':[0.89,0.99,1.19,1.49,1.19],
  'Broccoli':[1.29,1.49,1.99,2.29,1.79],'Spinach':[1.99,2.29,2.79,3.29,2.49],
  'Peanut Butter':[2.49,2.99,3.49,4.29,3.49],'Protein Shake':[8.99,9.99,11.99,13.99,12.49],
  'Coffee':[5.99,6.99,7.99,8.99,7.49],'Chips':[1.99,2.29,2.79,3.29,2.79],
};

// ── STATE ─────────────────────────────────────────────────────
let items=[], history_=[], openPanel=null, activeCat='All', searchTerm='';
let editId=null, storeChecked={}, parsedBulk=[], scanStream=null, scanLoop=null;
let macroGoals={protein:0,calories:0,carbs:0,fat:0}, weeklyBudget=0;

const DAY=86400000;

// ── STORAGE ───────────────────────────────────────────────────
function save() {
  localStorage.setItem('s_items', JSON.stringify(items));
  localStorage.setItem('s_history', JSON.stringify(history_));
}
function load() {
  try { items = JSON.parse(localStorage.getItem('s_items'))||[]; } catch { items=[]; }
  try { history_ = JSON.parse(localStorage.getItem('s_history'))||[]; } catch { history_=[]; }
  try { macroGoals = JSON.parse(localStorage.getItem('s_macros'))||{protein:150,calories:2000,carbs:200,fat:65}; } catch { macroGoals={protein:150,calories:2000,carbs:200,fat:65}; }
  try { weeklyBudget = parseFloat(localStorage.getItem('s_budget'))||150; } catch { weeklyBudget=150; }
  if (!items.length) seed();
}
function newId(){ return crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2); }

// ── SEED ──────────────────────────────────────────────────────
function seed() {
  const now=Date.now();
  const mk=(name,cat,qty,shelf,price,store,inStock,ago,nut)=>{
    const lp=now-ago*DAY;
    return {id:newId(),name,category:cat,quantity:qty,shelfLife:shelf,price,store,inStock,
            lastPurchased:lp,expiration:inStock?lp+shelf*DAY:null,
            protein:nut?.protein||null,carbs:nut?.carbs||null,fat:nut?.fat||null,
            calories:nut?.calories||null,serving:nut?.serving||null};
  };
  items=[
    mk('Chicken Breast','Meat',2,2,4.99,'Publix',true,1,NUTRITION['Chicken Breast']),
    mk('Eggs','Dairy',2,21,2.89,'Walmart',true,5,NUTRITION['Eggs']),
    mk('Greek Yogurt','Dairy',4,14,4.49,'Aldi',true,3,NUTRITION['Greek Yogurt']),
    mk('Brown Rice','Grains',1,365,2.69,'Walmart',true,10,NUTRITION['Brown Rice']),
    mk('Salmon','Meat',1,2,7.99,'Publix',true,1,NUTRITION['Salmon']),
    mk('Bananas','Produce',6,5,0.35,'Walmart',true,3,NUTRITION['Bananas']),
    mk('Spinach','Produce',1,5,2.29,'Aldi',true,4,NUTRITION['Spinach']),
    mk('Sweet Potatoes','Produce',4,30,0.99,'Aldi',true,8,NUTRITION['Sweet Potatoes']),
    mk('Oats','Grains',1,365,2.79,'Walmart',true,14,NUTRITION['Oats']),
    mk('Peanut Butter','Grains',1,365,2.99,'Aldi',true,20,NUTRITION['Peanut Butter']),
    mk('Protein Shake','Beverages',6,365,9.99,'Costco',true,7,NUTRITION['Protein Shake']),
    mk('Milk','Dairy',1,7,3.40,'Walmart',false,9,NUTRITION['Milk']),
    mk('Ground Turkey','Meat',1,2,4.49,'Walmart',false,12,NUTRITION['Ground Turkey']),
    mk('Broccoli','Produce',2,7,1.49,'Aldi',false,10,NUTRITION['Broccoli']),
    mk('Bread','Bakery',1,7,2.10,'Aldi',false,9,NUTRITION['Bread']),
  ];
  save();
}

// ── HELPERS ───────────────────────────────────────────────────
function daysUntil(ts){ return ts==null?null:Math.ceil((ts-Date.now())/DAY); }
function fp(p){ return p!=null?'$'+p.toFixed(2):''; }
function bestPrice(name){ const p=STORE_PRICES[name]; return p?Math.min(...p):null; }
function catIcon(cat){ return CAT_ICON[cat]||'i-box'; }

function expiryLabel(it){
  const d=daysUntil(it.expiration);
  if(d==null)return ''; if(d<0)return 'Expired';
  if(d===0)return 'Today'; if(d===1)return 'Tomorrow'; return d+' days';
}
function expiryClass(it){
  const d=daysUntil(it.expiration);
  if(d==null||!it.inStock)return ''; if(d<=0)return 'expd'; if(d<=5)return 'exp'; return '';
}
function shoppingItems(){ return items.filter(i=>!i.inStock); }
function inStockItems(){ return items.filter(i=>i.inStock); }
function eatSoon(){
  return items.filter(i=>i.inStock&&i.expiration!=null&&daysUntil(i.expiration)<=5)
              .sort((a,b)=>daysUntil(a.expiration)-daysUntil(b.expiration));
}
function timeOfDay(){ const h=new Date().getHours(); return h<12?'morning':h<17?'afternoon':'evening'; }
function svgIc(id){ return `<svg class="ic"><use href="#${id}"/></svg>`; }

// ── TABS ──────────────────────────────────────────────────────
function switchTab(t){
  document.querySelectorAll('.tab').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('tab-'+t)?.classList.add('active');
  document.querySelector(`.nav-btn[data-tab="${t}"]`)?.classList.add('active');
}

// ── BADGES ────────────────────────────────────────────────────
function updateDots(){
  const ld=document.getElementById('listDot'), ed=document.getElementById('eatDot');
  ld.style.display = shoppingItems().length?'block':'none';
  ed.style.display = eatSoon().length?'block':'none';
}

// ── RENDER ALL ────────────────────────────────────────────────
function renderAll(){
  renderHome(); renderPantry(); renderShopping(); renderEatSoon(); renderInsights(); updateDots();
}

// ── HOME ──────────────────────────────────────────────────────
function renderHome(){
  document.getElementById('timeOfDay').textContent=timeOfDay();
  document.getElementById('inStockCount').textContent=inStockItems().length;
  document.getElementById('needCount').textContent=shoppingItems().length;
  document.getElementById('expiringSoonCount').textContent=eatSoon().length;

  let trip=0; shoppingItems().forEach(i=>{trip+=(i.price||bestPrice(i.name)||0)*(i.quantity||1);});
  document.getElementById('tripTotal').textContent=trip>0?'$'+trip.toFixed(0):'$0';

  // Macro ring — protein available in pantry vs goal
  let proteinAvail=0, calAvail=0;
  inStockItems().forEach(i=>{
    if(i.protein) proteinAvail += i.protein*(i.quantity||1);
    if(i.calories) calAvail += i.calories*(i.quantity||1);
  });
  document.getElementById('proteinAvail').textContent=Math.round(proteinAvail)+'g';
  document.getElementById('calorieAvail').textContent=Math.round(calAvail).toLocaleString();
  document.getElementById('proteinGoalDisp').textContent=(macroGoals.protein||0)+'g';

  const ring=document.getElementById('proteinRing');
  const circ=327;
  const pct=macroGoals.protein>0?Math.min(proteinAvail/macroGoals.protein,1):0;
  ring.style.strokeDashoffset=circ*(1-pct);

  // Suggestions
  document.getElementById('aiSuggestions').innerHTML =
    suggestions().map(s=>`<div class="suggest">${s}</div>`).join('') || '<p class="empty-sm">No suggestions</p>';

  // Re-render open panel
  if(openPanel) renderPanel(openPanel);
}

function suggestions(){
  const s=[]; const now=Date.now();
  const urgent=eatSoon().filter(i=>(daysUntil(i.expiration)||9)<=2);
  if(urgent.length>=2) s.push(`Use <strong>${urgent[0].name}</strong> and <strong>${urgent[1].name}</strong> soon — they expire within 2 days.`);
  else if(urgent.length===1) s.push(`<strong>${urgent[0].name}</strong> expires ${expiryLabel(urgent[0]).toLowerCase()} — plan a meal around it.`);

  // Protein goal check
  let proteinAvail=0; inStockItems().forEach(i=>{ if(i.protein) proteinAvail+=i.protein*(i.quantity||1); });
  if(macroGoals.protein>0){
    if(proteinAvail < macroGoals.protein) s.push(`Your pantry has <strong>${Math.round(proteinAvail)}g protein</strong> — below your ${macroGoals.protein}g goal. Consider restocking protein.`);
    else s.push(`You have <strong>${Math.round(proteinAvail)}g protein</strong> available — enough to hit your daily goal.`);
  }

  items.forEach(i=>{
    if(!i.inStock && i.lastPurchased){
      const d=Math.floor((now-i.lastPurchased)/DAY);
      if(d>i.shelfLife*0.8) s.push(`You usually restock <strong>${i.name}</strong> by now — it's been ${d} days.`);
    }
  });
  const shop=shoppingItems();
  if(shop.length>=3) s.push(`You have ${shop.length} items to buy. Aldi tends to be cheapest for staples.`);
  if(!s.length) s.push('Your kitchen is well stocked. Nice work.');
  return s.slice(0,4);
}

// ── STAT PANELS ───────────────────────────────────────────────
function togglePanel(key){
  const panel=document.getElementById('statPanel');
  document.querySelectorAll('.stat').forEach(t=>t.classList.remove('on'));
  if(openPanel===key){ openPanel=null; panel.style.display='none'; return; }
  openPanel=key;
  document.querySelector(`.stat[data-panel="${key}"]`)?.classList.add('on');
  renderPanel(key);
  panel.style.display='block';
  setTimeout(()=>panel.scrollIntoView({behavior:'smooth',block:'nearest'}),50);
}

function renderPanel(key){
  const title=document.getElementById('panelTitle');
  const body=document.getElementById('panelBody');
  let list=[], titleTxt='';

  if(key==='instock'){ list=inStockItems().sort((a,b)=>a.name.localeCompare(b.name)); titleTxt='In Stock'; }
  if(key==='need'){ list=shoppingItems().sort((a,b)=>a.name.localeCompare(b.name)); titleTxt='Need to Buy'; }
  if(key==='expiring'){ list=eatSoon(); titleTxt='Expiring Soon'; }
  if(key==='trip'){ list=shoppingItems().sort((a,b)=>a.name.localeCompare(b.name)); titleTxt='Next Trip Breakdown'; }
  title.textContent=titleTxt;

  if(!list.length){ body.innerHTML='<p class="empty-sm">Nothing here</p>'; return; }

  if(key==='trip'){
    let total=0;
    body.innerHTML = list.map(i=>{
      const p=(i.price||bestPrice(i.name)||0)*(i.quantity||1); total+=p;
      return `<div class="prow"><div class="prow-left"><span class="prow-name">${i.name}</span>${i.quantity>1?`<span class="prow-meta">×${i.quantity}</span>`:''}</div>
        <div class="prow-right"><span class="prow-price">${p>0?fp(p):'—'}</span></div></div>`;
    }).join('') + `<div class="ptotal"><span>Estimated Total</span><strong>${fp(total)}</strong></div>`;
    return;
  }

  body.innerHTML = list.map(i=>{
    const right = key==='expiring'
      ? `<span class="prow-days ${daysUntil(i.expiration)<=2?'r':'a'}">${expiryLabel(i)}</span>`
      : (i.price?`<span class="prow-price">${fp(i.price)}</span>`:'');
    const togOn = i.inStock;
    return `<div class="prow">
      <div class="prow-left">${svgIc(catIcon(i.category))}<span class="prow-name">${i.name}</span></div>
      <div class="prow-right">${right}
        <div class="mini-toggle ${togOn?'on':''}" data-toggle="${i.id}">${svgIc('i-check')}</div>
      </div></div>`;
  }).join('');

  body.querySelectorAll('[data-toggle]').forEach(b=>{
    b.addEventListener('click',()=>toggleStock(b.dataset.toggle));
  });
}

// ── PANTRY ────────────────────────────────────────────────────
function renderPantry(){
  // chips
  const cats=['All',...new Set(items.map(i=>i.category))].sort((a,b)=>a==='All'?-1:b==='All'?1:a.localeCompare(b));
  document.getElementById('categoryFilter').innerHTML=cats.map(c=>
    `<button class="chip ${activeCat===c?'active':''}" data-cat="${c}">${c==='All'?'All':svgIc(catIcon(c))+c}</button>`
  ).join('');

  let pool=[...items];
  if(activeCat!=='All') pool=pool.filter(i=>i.category===activeCat);
  if(searchTerm) pool=pool.filter(i=>i.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const inStock=pool.filter(i=>i.inStock).sort((a,b)=>(daysUntil(a.expiration)??9999)-(daysUntil(b.expiration)??9999));
  const need=pool.filter(i=>!i.inStock).sort((a,b)=>a.name.localeCompare(b.name));

  document.getElementById('inStockSectionCount').textContent=inStock.length;
  document.getElementById('needSectionCount').textContent=need.length;

  const isEl=document.getElementById('inStockList'), neEl=document.getElementById('needList');
  document.getElementById('inStockEmpty').style.display=inStock.length?'none':'block';
  document.getElementById('needEmpty').style.display=need.length?'none':'block';
  isEl.innerHTML=inStock.map(i=>itemCard(i)).join('');
  neEl.innerHTML=need.map(i=>itemCard(i)).join('');
}

function itemCard(it){
  const ec=expiryClass(it);
  const statusCls=it.inStock?'in':'need';
  const macros=[];
  if(it.protein) macros.push(`<span class="macro-pill">${it.protein}g protein</span>`);

  const meta=[];
  if(it.quantity>1) meta.push(`<span class="meta">×${it.quantity}</span>`);
  if(it.serving) meta.push(`<span class="meta">${it.serving}</span>`);
  if(it.price) meta.push(`<span class="meta">${fp(it.price)}</span>`);
  if(it.inStock && expiryLabel(it)) {
    const c=ec==='expd'?'r':ec==='exp'?'a':'g';
    meta.push(`<span class="meta ${c}">${expiryLabel(it)}</span>`);
  }

  return `<div class="item ${it.inStock?'in':'need'} ${ec}" data-id="${it.id}">
    <div class="item-ic">${svgIc(catIcon(it.category))}</div>
    <div class="item-body">
      <div class="item-top">
        <span class="item-name">${it.name}</span>
        <span class="status-pill ${statusCls}">${it.inStock?'Have':'Need'}</span>
      </div>
      <div class="item-meta">${meta.join('')}${macros.join('')}</div>
    </div>
    <div class="item-actions">
      <label class="switch"><input type="checkbox" ${it.inStock?'checked':''} data-toggle="${it.id}"/><span class="switch-track"><span class="switch-thumb"></span></span></label>
      <button class="act" data-edit="${it.id}">${svgIc('i-edit')}</button>
      <button class="act" data-del="${it.id}">${svgIc('i-trash')}</button>
    </div>
  </div>`;
}

// ── SHOPPING ──────────────────────────────────────────────────
function renderShopping(){
  const shop=shoppingItems();
  const list=document.getElementById('shoppingList'), empty=document.getElementById('shoppingEmpty');
  if(!shop.length){ list.innerHTML=''; empty.style.display='flex'; }
  else { empty.style.display='none'; list.innerHTML=shop.map(i=>itemCard(i)).join(''); }
  let total=0; shop.forEach(i=>{total+=(i.price||bestPrice(i.name)||0)*(i.quantity||1);});
  document.getElementById('shoppingTotal').textContent=fp(total);
}

// ── EAT SOON ──────────────────────────────────────────────────
function renderEatSoon(){
  const eat=eatSoon();
  const list=document.getElementById('eatSoonList'), empty=document.getElementById('eatSoonEmpty');
  if(!eat.length){ list.innerHTML=''; empty.style.display='flex'; }
  else { empty.style.display='none'; list.innerHTML=eat.map(i=>itemCard(i)).join(''); }
}

// ── INSIGHTS ──────────────────────────────────────────────────
function renderInsights(){
  // Budget — spent = sum of purchases in last 7 days
  const now=Date.now();
  let spent=0;
  history_.forEach(h=>{ if(now-h.date<=7*DAY){ const it=items.find(i=>i.name===h.name); spent += it?.price||bestPrice(h.name)||0; }});
  // Simpler: estimate spent from in-stock items bought in last 7 days
  spent=0;
  items.forEach(i=>{ if(i.inStock&&i.lastPurchased&&now-i.lastPurchased<=7*DAY) spent+=(i.price||0)*(i.quantity||1); });

  const fill=document.getElementById('budgetFill');
  const pct=weeklyBudget>0?Math.min(spent/weeklyBudget*100,100):0;
  fill.style.width=pct+'%';
  fill.classList.toggle('over', spent>weeklyBudget);
  document.getElementById('budgetSpent').textContent=fp(spent)+' spent';
  document.getElementById('budgetGoal').textContent='of '+fp(weeklyBudget);

  // Category spend
  const catTotals={};
  items.forEach(i=>{ if(i.price){ catTotals[i.category]=(catTotals[i.category]||0)+i.price*(i.quantity||1); }});
  const maxCat=Math.max(...Object.values(catTotals),1);
  const csEl=document.getElementById('categorySpend');
  const sorted=Object.entries(catTotals).sort((a,b)=>b[1]-a[1]);
  csEl.innerHTML = sorted.length? sorted.map(([cat,val])=>`
    <div class="cat-spend-row">
      <span class="cat-spend-name">${cat}</span>
      <div class="cat-spend-bar"><div class="cat-spend-fill" style="width:${val/maxCat*100}%"></div></div>
      <span class="cat-spend-val">${fp(val)}</span>
    </div>`).join('') : '<p class="empty-sm">No spending data yet</p>';

  // Macro snapshot
  let tp=0,tc=0,tf=0,tcal=0;
  inStockItems().forEach(i=>{
    const q=i.quantity||1;
    if(i.protein)tp+=i.protein*q; if(i.carbs)tc+=i.carbs*q;
    if(i.fat)tf+=i.fat*q; if(i.calories)tcal+=i.calories*q;
  });
  document.getElementById('macroGrid').innerHTML=`
    <div class="macro-box"><div class="macro-box-num">${Math.round(tp)}g</div><div class="macro-box-lbl">Protein Available</div></div>
    <div class="macro-box"><div class="macro-box-num">${Math.round(tcal).toLocaleString()}</div><div class="macro-box-lbl">Calories Available</div></div>
    <div class="macro-box"><div class="macro-box-num">${Math.round(tc)}g</div><div class="macro-box-lbl">Carbs Available</div></div>
    <div class="macro-box"><div class="macro-box-num">${Math.round(tf)}g</div><div class="macro-box-lbl">Fat Available</div></div>`;

  // Restock predictions
  const preds=[];
  items.forEach(i=>{
    if(i.lastPurchased){
      const elapsed=Math.floor((now-i.lastPurchased)/DAY);
      const cycle=i.shelfLife;
      if(i.inStock && elapsed>cycle*0.7){
        const daysLeft=Math.max(cycle-elapsed,0);
        preds.push({name:i.name,sub:daysLeft<=0?'Likely out now':`~${daysLeft} days left`,id:i.id});
      }
    }
  });
  const rEl=document.getElementById('restockList');
  rEl.innerHTML = preds.length? preds.slice(0,6).map(p=>`
    <div class="restock-row">
      <div class="restock-info"><div class="restock-name">${p.name}</div><div class="restock-sub">${p.sub}</div></div>
      <button class="restock-add" data-restock="${p.id}">Add to List</button>
    </div>`).join('') : '<p class="empty-sm">Nothing predicted to run out soon</p>';
  rEl.querySelectorAll('[data-restock]').forEach(b=>{
    b.addEventListener('click',()=>{
      const it=items.find(i=>i.id===b.dataset.restock);
      if(it){ it.inStock=false; it.expiration=null; save(); renderAll(); }
    });
  });
}

// ── TOGGLE STOCK ──────────────────────────────────────────────
function toggleStock(id){
  const it=items.find(i=>i.id===id); if(!it)return;
  it.inStock=!it.inStock;
  it.lastPurchased=it.inStock?Date.now():it.lastPurchased;
  it.expiration=it.inStock?Date.now()+it.shelfLife*DAY:null;
  if(it.inStock) history_.push({name:it.name,date:Date.now()});
  save(); renderAll();
}

// ── ITEM ACTIONS (delegated) ──────────────────────────────────
function wireItemEvents(){
  document.querySelector('.main').addEventListener('change',e=>{
    const tog=e.target.closest('input[data-toggle]');
    if(tog){ toggleStock(tog.dataset.toggle); }
  });
  document.querySelector('.main').addEventListener('click',e=>{
    const edit=e.target.closest('[data-edit]');
    const del=e.target.closest('[data-del]');
    if(edit){ const it=items.find(i=>i.id===edit.dataset.edit); if(it)openEdit(it); return; }
    if(del){ const it=items.find(i=>i.id===del.dataset.del); if(it&&confirm(`Delete "${it.name}"?`)){ items=items.filter(x=>x.id!==it.id); save(); renderAll(); } return; }
  });
}

// ── MODAL ─────────────────────────────────────────────────────
function resetModal(){
  ['itemName','itemShelfLife','itemPrice','itemServing','itemProtein','itemCarbs','itemFat','itemCalories'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('itemCategory').value='Meat';
  document.getElementById('itemQty').value='1';
  document.getElementById('itemStore').value='';
  document.getElementById('itemInStock').checked=true;
  document.getElementById('editItemId').value='';
  document.getElementById('aiPriceBar').style.display='none';
  document.getElementById('aiPriceResults').innerHTML='';
  document.getElementById('nutriAiTag').style.display='none';
}
function openAdd(){ editId=null; resetModal(); document.getElementById('modalTitle').textContent='Add Item'; document.getElementById('modalBackdrop').style.display='flex'; setTimeout(()=>document.getElementById('itemName').focus(),350); }
function openEdit(it){
  editId=it.id; resetModal();
  document.getElementById('modalTitle').textContent='Edit Item';
  document.getElementById('itemName').value=it.name;
  document.getElementById('itemCategory').value=it.category;
  document.getElementById('itemQty').value=it.quantity||1;
  document.getElementById('itemShelfLife').value=it.shelfLife||'';
  document.getElementById('itemPrice').value=it.price||'';
  document.getElementById('itemStore').value=it.store||'';
  document.getElementById('itemServing').value=it.serving||'';
  document.getElementById('itemProtein').value=it.protein||'';
  document.getElementById('itemCarbs').value=it.carbs||'';
  document.getElementById('itemFat').value=it.fat||'';
  document.getElementById('itemCalories').value=it.calories||'';
  document.getElementById('itemInStock').checked=!!it.inStock;
  document.getElementById('editItemId').value=it.id;
  document.getElementById('modalBackdrop').style.display='flex';
}
function closeModal(){ document.getElementById('modalBackdrop').style.display='none'; }

function saveItem(){
  const g=id=>document.getElementById(id).value;
  const name=g('itemName').trim();
  if(!name){ alert('Enter an item name.'); return; }
  const shelf=parseInt(g('itemShelfLife'))||SHELF_LIFE[name]||7;
  const inStock=document.getElementById('itemInStock').checked;
  const data={
    name, category:g('itemCategory'), quantity:parseInt(g('itemQty'))||1,
    shelfLife:shelf, price:parseFloat(g('itemPrice'))||null, store:g('itemStore'),
    serving:g('itemServing')||null, protein:parseFloat(g('itemProtein'))||null,
    carbs:parseFloat(g('itemCarbs'))||null, fat:parseFloat(g('itemFat'))||null,
    calories:parseFloat(g('itemCalories'))||null, inStock,
  };
  if(editId){
    const it=items.find(i=>i.id===editId);
    if(it){ const wasIn=it.inStock; Object.assign(it,data);
      if(inStock&&!wasIn){ it.lastPurchased=Date.now(); it.expiration=Date.now()+shelf*DAY; }
      else if(!inStock){ it.expiration=null; } }
  } else {
    items.unshift({id:newId(),...data,lastPurchased:inStock?Date.now():null,expiration:inStock?Date.now()+shelf*DAY:null});
  }
  save(); closeModal(); renderAll();
}

// ── AI PRICE + NUTRITION LOOKUP ───────────────────────────────
let aiDebounce=null;
function triggerLookup(name){
  clearTimeout(aiDebounce);
  if(name.length<3){ document.getElementById('aiPriceBar').style.display='none'; return; }
  // Auto-fill from known data first
  if(SHELF_LIFE[name] && !document.getElementById('itemShelfLife').value) document.getElementById('itemShelfLife').value=SHELF_LIFE[name];
  if(KNOWN_CATEGORIES[name]) document.getElementById('itemCategory').value=KNOWN_CATEGORIES[name];
  if(NUTRITION[name]){ fillNutrition(NUTRITION[name], false); }
  aiDebounce=setTimeout(()=>aiLookup(name),900);
}

function fillNutrition(n, aiTag){
  if(!document.getElementById('itemServing').value) document.getElementById('itemServing').value=n.serving||'';
  if(!document.getElementById('itemProtein').value) document.getElementById('itemProtein').value=n.protein||'';
  if(!document.getElementById('itemCarbs').value) document.getElementById('itemCarbs').value=n.carbs||'';
  if(!document.getElementById('itemFat').value) document.getElementById('itemFat').value=n.fat||'';
  if(!document.getElementById('itemCalories').value) document.getElementById('itemCalories').value=n.calories||'';
  if(aiTag) document.getElementById('nutriAiTag').style.display='inline-block';
}

async function aiLookup(name){
  const bar=document.getElementById('aiPriceBar'), spin=document.getElementById('aiSpinner');
  const msg=document.getElementById('aiPriceMsg'), res=document.getElementById('aiPriceResults');
  bar.style.display='block'; spin.style.display='inline-block'; res.innerHTML='';
  msg.textContent=`Looking up ${name}…`;
  try {
    const r=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        model:'claude-sonnet-4-20250514',max_tokens:700,
        tools:[{type:'web_search_20250305',name:'web_search'}],
        system:`You are a grocery assistant. Search for the item's price and nutrition. Return ONLY JSON: {"stores":{"Aldi":n,"Walmart":n,"Target":n,"Publix":n,"Trader Joe's":n},"nutrition":{"serving":"8 oz","protein":n,"carbs":n,"fat":n,"calories":n}}. No markdown.`,
        messages:[{role:'user',content:`Find current price at Aldi, Walmart, Target, Publix, Trader Joe's and the nutrition facts (protein, carbs, fat, calories per serving) for "${name}". Return JSON only.`}]
      })
    });
    const data=await r.json();
    const text=(data.content||[]).filter(b=>b.type==='text').map(b=>b.text||'').join('');
    const m=text.replace(/```json|```/g,'').match(/\{[\s\S]+\}/);
    if(!m) throw new Error();
    const parsed=JSON.parse(m[0]);

    if(parsed.nutrition) fillNutrition(parsed.nutrition, true);

    if(parsed.stores){
      spin.style.display='none';
      msg.textContent='Live prices found — tap to select:';
      const vals=Object.values(parsed.stores), minP=Math.min(...vals);
      const cheap=Object.entries(parsed.stores).sort((a,b)=>a[1]-b[1])[0];
      if(!document.getElementById('itemPrice').value){ document.getElementById('itemPrice').value=cheap[1].toFixed(2); document.getElementById('itemStore').value=cheap[0]; }
      res.innerHTML=Object.entries(parsed.stores).map(([s,p])=>{
        const best=p===minP;
        return `<div class="ai-store-row ${best?'best':''}" data-store="${s}" data-price="${p}"><span class="ai-store-name">${s}</span><span class="ai-store-price">$${p.toFixed(2)}${best?'<span class="best-tag">BEST</span>':''}</span></div>`;
      }).join('');
      res.querySelectorAll('.ai-store-row').forEach(row=>{
        row.addEventListener('click',()=>{
          res.querySelectorAll('.ai-store-row').forEach(x=>x.classList.remove('sel'));
          row.classList.add('sel');
          document.getElementById('itemPrice').value=parseFloat(row.dataset.price).toFixed(2);
          document.getElementById('itemStore').value=row.dataset.store;
        });
      });
    } else { spin.style.display='none'; msg.textContent='Nutrition filled. Enter price manually.'; }
  } catch {
    spin.style.display='none';
    const prices=STORE_PRICES[name];
    if(prices){
      msg.textContent='Baseline prices — tap to select:';
      const minP=Math.min(...prices);
      if(!document.getElementById('itemPrice').value){ document.getElementById('itemPrice').value=minP.toFixed(2); document.getElementById('itemStore').value=STORE_NAMES[prices.indexOf(minP)]; }
      res.innerHTML=STORE_NAMES.map((s,i)=>{
        const p=prices[i],best=p===minP;
        return `<div class="ai-store-row ${best?'best':''}" data-store="${s}" data-price="${p}"><span class="ai-store-name">${s}</span><span class="ai-store-price">$${p.toFixed(2)}${best?'<span class="best-tag">BEST</span>':''}</span></div>`;
      }).join('');
      res.querySelectorAll('.ai-store-row').forEach(row=>{
        row.addEventListener('click',()=>{
          res.querySelectorAll('.ai-store-row').forEach(x=>x.classList.remove('sel'));
          row.classList.add('sel');
          document.getElementById('itemPrice').value=parseFloat(row.dataset.price).toFixed(2);
          document.getElementById('itemStore').value=row.dataset.store;
        });
      });
    } else { msg.innerHTML='<span style="color:var(--c3)">Enter price and nutrition manually.</span>'; }
  }
}

// ── BARCODE SCANNER ───────────────────────────────────────────
async function openScanner(){
  document.getElementById('scanOverlay').style.display='flex';
  document.getElementById('scanStatus').textContent='Starting camera…';
  const video=document.getElementById('scanVideo');
  try {
    scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    video.srcObject=scanStream; await video.play();
    document.getElementById('scanStatus').textContent='Point your camera at a barcode';
    startBarcodeDetection(video);
  } catch(err) {
    document.getElementById('scanStatus').textContent='Camera access denied. Type the barcode below instead.';
  }
}

function startBarcodeDetection(video){
  if('BarcodeDetector' in window){
    const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128']});
    scanLoop=setInterval(async()=>{
      try {
        const codes=await detector.detect(video);
        if(codes.length){ const code=codes[0].rawValue; stopScanner(); lookupBarcode(code); }
      } catch {}
    },500);
  } else {
    document.getElementById('scanStatus').textContent='Live scan not supported on this browser — type the barcode below.';
  }
}

function stopScanner(){
  if(scanLoop){ clearInterval(scanLoop); scanLoop=null; }
  if(scanStream){ scanStream.getTracks().forEach(t=>t.stop()); scanStream=null; }
}
function closeScanner(){ stopScanner(); document.getElementById('scanOverlay').style.display='none'; }

async function lookupBarcode(code){
  document.getElementById('scanStatus').textContent=`Looking up ${code}…`;
  try {
    const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json`);
    const data=await r.json();
    if(data.status===1 && data.product){
      const p=data.product;
      const name=p.product_name||p.generic_name||'Unknown Product';
      const n=p.nutriments||{};
      closeScanner();
      // open add modal pre-filled
      openAdd();
      document.getElementById('itemName').value=name;
      // category guess
      const cat=guessCategoryFromText((p.categories||'')+' '+name);
      document.getElementById('itemCategory').value=cat;
      // nutrition (per serving if available, else per 100g)
      const serving=p.serving_size||'100 g';
      document.getElementById('itemServing').value=serving;
      if(n.proteins_serving||n.proteins_100g) document.getElementById('itemProtein').value=Math.round(n.proteins_serving||n.proteins_100g);
      if(n.carbohydrates_serving||n.carbohydrates_100g) document.getElementById('itemCarbs').value=Math.round(n.carbohydrates_serving||n.carbohydrates_100g);
      if(n.fat_serving||n.fat_100g) document.getElementById('itemFat').value=Math.round(n.fat_serving||n.fat_100g);
      if(n['energy-kcal_serving']||n['energy-kcal_100g']) document.getElementById('itemCalories').value=Math.round(n['energy-kcal_serving']||n['energy-kcal_100g']);
      document.getElementById('nutriAiTag').style.display='inline-block';
      // trigger price lookup
      triggerLookup(name);
    } else {
      document.getElementById('scanStatus').textContent='Product not found. Try typing the name manually.';
      setTimeout(()=>{ closeScanner(); openAdd(); },1500);
    }
  } catch {
    document.getElementById('scanStatus').textContent='Lookup failed. Add manually.';
    setTimeout(()=>{ closeScanner(); openAdd(); },1500);
  }
}

function guessCategoryFromText(txt){
  txt=txt.toLowerCase();
  const map=[['dairy|milk|cheese|yogurt|butter|cream','Dairy'],['meat|chicken|beef|pork|fish|salmon|turkey|seafood','Meat'],
    ['fruit|vegetable|produce|fresh','Produce'],['bread|bakery|bagel|tortilla','Bakery'],
    ['rice|pasta|cereal|grain|oat|bean','Grains'],['frozen|ice cream','Frozen'],
    ['beverage|drink|juice|soda|water|coffee|tea','Beverages'],['snack|chip|cracker|candy','Snacks'],
    ['paper|cleaning|household|detergent','Household'],['shampoo|soap|toothpaste|personal','Personal Care']];
  for(const [pat,cat] of map){ if(new RegExp(pat).test(txt)) return cat; }
  return 'Other';
}

// ── STORE MODE ────────────────────────────────────────────────
function openStoreMode(){
  storeChecked={};
  const shop=shoppingItems();
  const list=document.getElementById('storeModeList');
  if(!shop.length){ list.innerHTML='<div class="empty"><div class="empty-ic">'+svgIc('i-check')+'</div><p>Nothing to buy</p></div>'; }
  else list.innerHTML=shop.map(i=>`
    <div class="store-item" data-id="${i.id}">
      <div class="store-check" data-check="${i.id}">${svgIc('i-check')}</div>
      <div><div class="store-item-name">${i.name}</div><div class="store-item-meta">${i.price?fp(i.price):''}${i.store?' · '+i.store:''}</div></div>
    </div>`).join('');
  list.querySelectorAll('[data-check]').forEach(b=>{
    b.addEventListener('click',()=>{
      const id=b.dataset.check; storeChecked[id]=!storeChecked[id];
      b.classList.toggle('on',storeChecked[id]);
      b.closest('.store-item').classList.toggle('done',storeChecked[id]);
      updateStoreTotal();
    });
  });
  updateStoreTotal();
  document.getElementById('storeModeOverlay').style.display='flex';
}
function updateStoreTotal(){
  let t=0; shoppingItems().forEach(i=>{ if(!storeChecked[i.id]) t+=(i.price||bestPrice(i.name)||0)*(i.quantity||1); });
  document.getElementById('storeModeTotal').textContent=fp(t);
}
function closeStoreMode(){
  Object.entries(storeChecked).forEach(([id,c])=>{ if(c){ const it=items.find(i=>i.id===id); if(it){ it.inStock=true; it.lastPurchased=Date.now(); it.expiration=Date.now()+it.shelfLife*DAY; history_.push({name:it.name,date:Date.now()}); }}});
  save(); renderAll();
  document.getElementById('storeModeOverlay').style.display='none';
}

// ── BULK ──────────────────────────────────────────────────────
function openBulk(){
  document.getElementById('bulkStep1').style.display='block';
  document.getElementById('bulkStep2').style.display='none';
  document.getElementById('bulkLoading').style.display='none';
  document.getElementById('bulkPasteInput').value='';
  document.getElementById('bulkBackdrop').style.display='flex';
}
function closeBulk(){ document.getElementById('bulkBackdrop').style.display='none'; }

async function parseBulk(){
  const text=document.getElementById('bulkPasteInput').value.trim();
  if(!text){ alert('Paste a list first.'); return; }
  document.getElementById('bulkStep1').style.display='none';
  document.getElementById('bulkLoading').style.display='block';
  try {
    const r=await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        model:'claude-sonnet-4-20250514',max_tokens:1500,
        system:`Parse grocery list to JSON array. ONLY the array. Each: {name,quantity,category}. Categories: Dairy,Produce,Meat,Bakery,Grains,Frozen,Beverages,Snacks,Household,"Personal Care",Other. Expand abbreviations (OJ→Orange Juice). Assign correct category confidently.`,
        messages:[{role:'user',content:`Parse:\n${text}`}]
      })
    });
    const data=await r.json();
    const raw=data.content?.map(b=>b.text||'').join('')||'[]';
    parsedBulk=JSON.parse(raw.replace(/```json|```/g,'').trim());
    if(!Array.isArray(parsedBulk)) throw new Error();
  } catch {
    parsedBulk=text.split(/[\n,]+/).map(l=>l.replace(/^[-•*\d.]\s*/,'').trim()).filter(l=>l.length>1).map(name=>({name,quantity:1,category:'Other'}));
  }
  parsedBulk=parsedBulk.map(p=>{
    const k=Object.keys(KNOWN_CATEGORIES).find(x=>x.toLowerCase()===p.name.toLowerCase());
    return {...p, name:k||p.name, category:k?KNOWN_CATEGORIES[k]:(p.category||'Other'), inStock:p.inStock??false};
  });
  document.getElementById('bulkLoading').style.display='none';
  renderBulkPreview();
  document.getElementById('bulkStep2').style.display='block';
}

function renderBulkPreview(){
  const cats=['Dairy','Produce','Meat','Bakery','Grains','Frozen','Beverages','Snacks','Household','Personal Care','Other'];
  const c=document.getElementById('bulkParsedList');
  c.innerHTML=parsedBulk.map((it,i)=>`
    <div class="bulk-row">
      <div class="bulk-row-top">
        <input type="text" value="${it.name}" data-f="name" data-i="${i}"/>
        <button class="bulk-del" data-rm="${i}">${svgIc('i-close')}</button>
      </div>
      <div class="bulk-row-bot">
        <input class="bulk-qty" type="number" value="${it.quantity||1}" min="1" data-f="quantity" data-i="${i}"/>
        <select class="bulk-cat" data-f="category" data-i="${i}">${cats.map(x=>`<option ${it.category===x?'selected':''}>${x}</option>`).join('')}</select>
        <label class="bulk-tog sw-sm"><input type="checkbox" data-f="inStock" data-i="${i}" ${it.inStock?'checked':''}/><span class="sw-sm-track"><span class="sw-sm-thumb"></span></span></label>
        <span class="bulk-tog-lbl" data-lbl="${i}">${it.inStock?'Have it':'Need it'}</span>
      </div>
    </div>`).join('');
  c.querySelectorAll('input[type="text"],input[type="number"],select').forEach(el=>{
    el.addEventListener('change',()=>{ const i=+el.dataset.i,f=el.dataset.f; parsedBulk[i][f]=f==='quantity'?(+el.value||1):el.value; });
  });
  c.querySelectorAll('input[type="checkbox"]').forEach(el=>{
    el.addEventListener('change',()=>{ const i=+el.dataset.i; parsedBulk[i].inStock=el.checked; c.querySelector(`[data-lbl="${i}"]`).textContent=el.checked?'Have it':'Need it'; });
  });
  c.querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click',()=>{ parsedBulk.splice(+b.dataset.rm,1); renderBulkPreview(); }));
}

function saveBulk(){
  parsedBulk.forEach(p=>{
    const inStock=!!p.inStock, shelf=SHELF_LIFE[p.name]||7, n=NUTRITION[p.name]||{};
    items.unshift({id:newId(),name:p.name,category:p.category||'Other',quantity:p.quantity||1,
      shelfLife:shelf,price:null,store:'',serving:n.serving||null,protein:n.protein||null,
      carbs:n.carbs||null,fat:n.fat||null,calories:n.calories||null,inStock,
      lastPurchased:inStock?Date.now():null,expiration:inStock?Date.now()+shelf*DAY:null});
  });
  save(); renderAll(); closeBulk();
}

// ── BACKUP ────────────────────────────────────────────────────
function exportJSON(){
  const blob=new Blob([JSON.stringify({version:2,exported:new Date().toISOString(),items,history_,macroGoals,weeklyBudget},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob); const a=document.createElement('a');
  a.href=url; a.download=`sahai-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url);
}
function exportText(){
  const lines=['S.A.H.A.I Backup — '+new Date().toLocaleDateString(),''];
  const inS=inStockItems(),need=shoppingItems();
  if(inS.length){ lines.push('IN STOCK:'); inS.forEach(i=>lines.push(`  • ${i.name} ×${i.quantity}${i.protein?' ('+i.protein+'g protein)':''}`)); lines.push(''); }
  if(need.length){ lines.push('NEED TO BUY:'); need.forEach(i=>lines.push(`  • ${i.name}${i.price?' ~'+fp(i.price):''}`)); }
  navigator.clipboard.writeText(lines.join('\n')).then(()=>{ const e=document.getElementById('copyConfirm'); e.style.display='block'; setTimeout(()=>e.style.display='none',2500); });
}
function importJSON(e){
  const file=e.target.files[0]; if(!file)return;
  const st=document.getElementById('importStatus'); const reader=new FileReader();
  reader.onload=ev=>{
    try {
      const d=JSON.parse(ev.target.result);
      if(!d.items||!Array.isArray(d.items)) throw new Error();
      const ex=new Set(items.map(i=>i.name.toLowerCase())); let added=0;
      d.items.forEach(it=>{ if(!ex.has(it.name.toLowerCase())){ items.push(it); added++; }});
      if(d.macroGoals) macroGoals=d.macroGoals;
      if(d.weeklyBudget) weeklyBudget=d.weeklyBudget;
      localStorage.setItem('s_macros',JSON.stringify(macroGoals));
      localStorage.setItem('s_budget',weeklyBudget);
      save(); renderAll();
      st.style.display='block'; st.style.color='var(--green)'; st.textContent=`Restored — ${added} new items added.`;
    } catch { st.style.display='block'; st.style.color='var(--red)'; st.textContent='Invalid backup file.'; }
  };
  reader.readAsText(file); e.target.value='';
}
function clearAll(){
  if(!confirm('Delete ALL data and start fresh?'))return;
  if(!confirm('Last chance — this cannot be undone. Continue?'))return;
  items=[]; history_=[];
  ['s_items','s_history','s_deals','s_manual_deals'].forEach(k=>localStorage.removeItem(k));
  renderAll(); document.getElementById('backupBackdrop').style.display='none';
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded',()=>{
  load();
  wireItemEvents();
  renderAll();

  document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));

  // stat tiles
  document.querySelectorAll('.stat[data-panel]').forEach(t=>t.addEventListener('click',()=>togglePanel(t.dataset.panel)));
  document.getElementById('panelClose').addEventListener('click',()=>{ document.getElementById('statPanel').style.display='none'; document.querySelectorAll('.stat').forEach(t=>t.classList.remove('on')); openPanel=null; });

  // add/edit modal
  document.getElementById('openAddModal').addEventListener('click',openAdd);
  document.getElementById('cancelModal').addEventListener('click',closeModal);
  document.getElementById('saveItem').addEventListener('click',saveItem);
  document.getElementById('modalBackdrop').addEventListener('click',e=>{ if(e.target.id==='modalBackdrop')closeModal(); });
  document.getElementById('itemName').addEventListener('input',e=>triggerLookup(e.target.value.trim()));

  // scanner
  document.getElementById('openScanBtn').addEventListener('click',openScanner);
  document.getElementById('scanInlineBtn').addEventListener('click',openScanner);
  document.getElementById('closeScan').addEventListener('click',closeScanner);
  document.getElementById('manualBarcodeBtn').addEventListener('click',()=>{ const c=document.getElementById('manualBarcode').value.trim(); if(c)lookupBarcode(c); });

  // store mode
  document.getElementById('storeModeBtn').addEventListener('click',openStoreMode);
  document.getElementById('closeStoreMode').addEventListener('click',closeStoreMode);

  // pantry search + select all
  document.getElementById('pantrySearch').addEventListener('input',e=>{ searchTerm=e.target.value; renderPantry(); });
  document.getElementById('categoryFilter').addEventListener('click',e=>{ const c=e.target.closest('.chip'); if(c){ activeCat=c.dataset.cat; renderPantry(); }});
  document.getElementById('selectAllBtn').addEventListener('click',()=>{ items.forEach(i=>{ if(!i.inStock){ i.inStock=true; i.lastPurchased=Date.now(); i.expiration=Date.now()+i.shelfLife*DAY; }}); save(); renderAll(); });
  document.getElementById('deselectAllBtn').addEventListener('click',()=>{ if(!confirm('Mark ALL items as needed?'))return; items.forEach(i=>{ i.inStock=false; i.expiration=null; }); save(); renderAll(); });
  document.getElementById('clearCheckedBtn').addEventListener('click',()=>{ renderAll(); });

  // macro goals
  document.getElementById('editMacroGoals').addEventListener('click',()=>{
    document.getElementById('goalProtein').value=macroGoals.protein||'';
    document.getElementById('goalCalories').value=macroGoals.calories||'';
    document.getElementById('goalCarbs').value=macroGoals.carbs||'';
    document.getElementById('goalFat').value=macroGoals.fat||'';
    document.getElementById('macroBackdrop').style.display='flex';
  });
  document.getElementById('cancelMacro').addEventListener('click',()=>document.getElementById('macroBackdrop').style.display='none');
  document.getElementById('macroBackdrop').addEventListener('click',e=>{ if(e.target.id==='macroBackdrop')document.getElementById('macroBackdrop').style.display='none'; });
  document.getElementById('saveMacro').addEventListener('click',()=>{
    macroGoals={protein:+document.getElementById('goalProtein').value||0,calories:+document.getElementById('goalCalories').value||0,carbs:+document.getElementById('goalCarbs').value||0,fat:+document.getElementById('goalFat').value||0};
    localStorage.setItem('s_macros',JSON.stringify(macroGoals));
    document.getElementById('macroBackdrop').style.display='none'; renderAll();
  });

  // budget
  document.getElementById('editBudgetBtn').addEventListener('click',()=>{ document.getElementById('budgetInput').value=weeklyBudget||''; document.getElementById('budgetBackdrop').style.display='flex'; });
  document.getElementById('cancelBudget').addEventListener('click',()=>document.getElementById('budgetBackdrop').style.display='none');
  document.getElementById('budgetBackdrop').addEventListener('click',e=>{ if(e.target.id==='budgetBackdrop')document.getElementById('budgetBackdrop').style.display='none'; });
  document.getElementById('saveBudget').addEventListener('click',()=>{ weeklyBudget=+document.getElementById('budgetInput').value||0; localStorage.setItem('s_budget',weeklyBudget); document.getElementById('budgetBackdrop').style.display='none'; renderInsights(); });

  // bulk
  document.getElementById('openBulkModal').addEventListener('click',openBulk);
  document.getElementById('cancelBulkModal').addEventListener('click',closeBulk);
  document.getElementById('bulkBackdrop').addEventListener('click',e=>{ if(e.target.id==='bulkBackdrop')closeBulk(); });
  document.getElementById('parseBulkBtn').addEventListener('click',parseBulk);
  document.getElementById('bulkBackBtn').addEventListener('click',()=>{ document.getElementById('bulkStep2').style.display='none'; document.getElementById('bulkStep1').style.display='block'; });
  document.getElementById('bulkSaveAllBtn').addEventListener('click',saveBulk);

  // backup
  document.getElementById('openBackupModal').addEventListener('click',()=>document.getElementById('backupBackdrop').style.display='flex');
  document.getElementById('closeBackupModal').addEventListener('click',()=>document.getElementById('backupBackdrop').style.display='none');
  document.getElementById('backupBackdrop').addEventListener('click',e=>{ if(e.target.id==='backupBackdrop')document.getElementById('backupBackdrop').style.display='none'; });
  document.getElementById('exportJsonBtn').addEventListener('click',exportJSON);
  document.getElementById('exportTextBtn').addEventListener('click',exportText);
  document.getElementById('importFileInput').addEventListener('change',importJSON);
  document.getElementById('clearAllDataBtn').addEventListener('click',clearAll);
});
