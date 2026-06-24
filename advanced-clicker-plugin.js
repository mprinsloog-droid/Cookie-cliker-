/* =========================================================
 ADVANCED CLICKER PLUGIN
 Systems: Crumb Physics, Ingredient Market, Infinite Grid, Chrono Mini-Game
 ========================================================= */
(function() {
 'use strict';

 const API = window.CookieAPI;
 if (!API) { console.error('[AdvancedClicker] CookieAPI not available'); return; }
 API.log('Advanced Clicker Plugin loading...');

 /* =========================================================
 MAIN PLUGIN CLASS
 ========================================================= */
 class AdvancedClickerPlugin {
 constructor() {
 this.initialized = false;

 // Canvas references
 this.crumbCanvas = null;
 this.gridCanvas = null;
 this.miniGameCanvas = null;

 // Physics & rendering
 this.particles = [];
 this.maxParticles = 200;
 this.gravity = 500;
 this.airResistance = 0.98;
 this.bounceDamping = 0.7;

 // Ingredient market
 this.ingredients = {
 sugar: { name: 'Sugar', icon: '🍬', price: 10, inventory: 0, lastPrice: 10, history: [] },
 flour: { name: 'Flour', icon: '🌾', price: 8, inventory: 0, lastPrice: 8, history: [] },
 cocoa: { name: 'Cocoa', icon: '🍫', price: 15, inventory: 0, lastPrice: 15, history: [] },
 butter: { name: 'Butter', icon: '🧈', price: 12, inventory: 0, lastPrice: 12, history: [] }
 };
 this.marketEvents = [
 { name: "Cocoa Supply Shortage", ingredient: "cocoa", multiplier: 2.5, duration: 120, desc: "Drought in cocoa bean regions!" },
 { name: "Sugar Rush", ingredient: "sugar", multiplier: 0.4, duration: 90, desc: "Massive sugar surplus!" },
 { name: "Butter Crisis", ingredient: "butter", multiplier: 3.0, duration: 150, desc: "Dairy farms struggling!" },
 { name: "Flour Famine", ingredient: "flour", multiplier: 2.2, duration: 100, desc: "Wheat blight spreads!" },
 { name: "Golden Harvest", ingredient: "flour", multiplier: 0.3, duration: 60, desc: "Record wheat harvest!" },
 { name: "Chocolate Boom", ingredient: "cocoa", multiplier: 0.5, duration: 80, desc: "New cocoa plantations open!" }
 ];
 this.activeMarketEvent = null;
 this.lastMarketUpdate = Date.now();
 this.marketUpdateInterval = 60000;
 this.hoardingBonusApplied = 1;

 // Infinite grid system
 this.buildingsGrid = new Map();
 this.cameraX = 0;
 this.cameraY = 0;
 this.zoom = 1;
 this.isDragging = false;
 this.dragStartX = 0;
 this.dragStartY = 0;
 this.buildingTypes = {
 'Grandma': { color: '#FFB6C1', production: 1, icon: '👵', cost: 100 },
 'Oven': { color: '#FFA500', production: 5, icon: '🔥', cost: 500 },
 'Factory': { color: '#87CEEB', production: 20, icon: '🏭', cost: 2000 },
 'Mine': { color: '#A9A9A9', production: 10, icon: '⛏️', cost: 1000 }
 };
 this.gridCpS = 0;
 this.gridPanelOpen = false;
 this.selectedBuildingType = 'Grandma';

 // Time machine system
 this.chronoGlitch = null;
 this.glitchTimer = 0;
 this.miniGameActive = false;
 this.miniGameScore = 0;
 this.basketX = 0;
 this.fallingItems = [];
 this.miniGameDuration = 15000;
 this.miniGameEndTime = 0;
 this.chronoMultiplier = 1;
 this.chronoMultiplierEndTime = 0;

 // Animation
 this.lastTime = performance.now();
 this.animationId = null;
 }

 init() {
 if (this.initialized) return;
 this.createCanvases();
 this.setupEventListeners();
 this.setupAPIHooks();
 this.createUI();
 this.startGameLoop();
 this.initialized = true;
 API.log('Advanced Clicker Plugin initialized');
 }

 /* =========================================================
 CANVAS SETUP
 ========================================================= */
 createCanvases() {
 // Crumb physics canvas (overlay)
 this.crumbCanvas = document.createElement('canvas');
 this.crumbCanvas.id = 'adv-crumb-canvas';
 this.crumbCanvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:999;opacity:0.9;';
 document.body.appendChild(this.crumbCanvas);

 // Mini-game canvas (initially hidden)
 this.miniGameCanvas = document.createElement('canvas');
 this.miniGameCanvas.id = 'adv-mini-game-canvas';
 this.miniGameCanvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.85);display:none;z-index:2500;';
 document.body.appendChild(this.miniGameCanvas);

 this.resizeCanvases();
 }

 resizeCanvases() {
 if (this.crumbCanvas) {
 this.crumbCanvas.width = window.innerWidth;
 this.crumbCanvas.height = window.innerHeight;
 }
 if (this.miniGameCanvas) {
 this.miniGameCanvas.width = window.innerWidth;
 this.miniGameCanvas.height = window.innerHeight;
 }
 }

 /* =========================================================
 API HOOKS - Integrate with existing game
 ========================================================= */
 setupAPIHookups() {
 // Spawn crumbs on cookie click
 API.on('cookieClicked', (data) => {
 const rect = document.getElementById('tab-cookie')?.getBoundingClientRect();
 if (rect) {
 this.spawnCrumbs(rect.left + data.x, rect.top + data.y);
 }
 });

 // Apply hoarding bonus + grid CpS + chrono multiplier to CPS calculation
 API.addHook('calculateCPS', (cps) => {
 let total = cps;
 total *= this.hoardingBonusApplied;
 total += this.gridCpS;
 total *= this.chronoMultiplier;
 return total;
 }, -200);

 // Save/load plugin data
 API.onSave(() => {
 const data = API.getPluginData('advanced-clicker');
 data.ingredients = this.ingredients;
 data.buildingsGrid = Array.from(this.buildingsGrid.entries());
 data.cameraX = this.cameraX;
 data.cameraY = this.cameraY;
 data.zoom = this.zoom;
 });

 API.onLoad(() => {
 const data = API.getPluginData('advanced-clicker');
 if (data.ingredients) {
 Object.keys(data.ingredients).forEach(k => {
 if (this.ingredients[k]) {
 this.ingredients[k].price = data.ingredients[k].price || this.ingredients[k].price;
 this.ingredients[k].inventory = data.ingredients[k].inventory || 0;
 this.ingredients[k].lastPrice = data.ingredients[k].lastPrice || this.ingredients[k].lastPrice;
 }
 });
 }
 if (data.buildingsGrid) {
 this.buildingsGrid = new Map(data.buildingsGrid);
 this.recalculateGridCpS();
 }
 if (data.cameraX !== undefined) this.cameraX = data.cameraX;
 if (data.cameraY !== undefined) this.cameraY = data.cameraY;
 if (data.zoom !== undefined) this.zoom = data.zoom;
 this.refreshMarketUI();
 this.refreshGridUI();
 });
 }

 /* =========================================================
 EVENT LISTENERS
 ========================================================= */
 setupEventListeners() {
 window.addEventListener('resize', () => this.resizeCanvases());

 // Mini-game controls
 this.miniGameCanvas.addEventListener('mousemove', (e) => {
 if (!this.miniGameActive) return;
 const rect = this.miniGameCanvas.getBoundingClientRect();
 this.basketX = e.clientX - rect.left;
 });
 this.miniGameCanvas.addEventListener('touchmove', (e) => {
 if (!this.miniGameActive) return;
 e.preventDefault();
 const rect = this.miniGameCanvas.getBoundingClientRect();
 this.basketX = e.touches[0].clientX - rect.left;
 }, { passive: false });

 // Keyboard controls for mini-game
 document.addEventListener('keydown', (e) => {
 if (!this.miniGameActive) return;
 if (e.key === 'ArrowLeft') this.basketX = Math.max(40, this.basketX - 30);
 if (e.key === 'ArrowRight') this.basketX = Math.min(this.miniGameCanvas.width - 40, this.basketX + 30);
 });
 }

 /* =========================================================
 UI CREATION
 ========================================================= */
 createUI() {
 API.addStyle(`
 /* Market Panel */
 #adv-market-panel {
 position: fixed;
 bottom: calc(140px + env(safe-area-inset-bottom));
 left: 12px;
 width: min(320px, 85vw);
 max-height: 60vh;
 background: linear-gradient(135deg, #3d2817 0%, #1a0f08 100%);
 border: 2px solid #c9a96e;
 border-radius: 12px;
 padding: 12px;
 z-index: 155;
 box-shadow: 0 4px 15px rgba(0,0,0,0.6);
 overflow-y: auto;
 display: none;
 }
 #adv-market-panel.open { display: block; animation: advSlideIn 0.3s ease-out; }
 @keyframes advSlideIn {
 from { transform: translateY(20px); opacity: 0; }
 to { transform: translateY(0); opacity: 1; }
 }
 #adv-market-panel h3 {
 color: #ffd700;
 font-family: 'Cinzel', serif;
 font-size: 16px;
 text-align: center;
 margin-bottom: 10px;
 text-shadow: 0 0 8px rgba(255,215,0,0.4);
 }
 .adv-ingredient-row {
 display: grid;
 grid-template-columns: 32px 1fr auto auto;
 gap: 6px;
 align-items: center;
 padding: 8px;
 margin-bottom: 6px;
 background: rgba(255,255,255,0.05);
 border: 1px solid rgba(201,169,110,0.3);
 border-radius: 6px;
 }
 .adv-ingredient-row .icon { font-size: 22px; text-align: center; }
 .adv-ingredient-row .info { font-size: 11px; color: #f5e6c8; line-height: 1.3; }
 .adv-ingredient-row .info .name { color: #ffd700; font-weight: bold; font-size: 12px; }
 .adv-ingredient-row .info .price { color: #7cb342; }
 .adv-ingredient-row .info .inv { color: #c9a96e; }
 .adv-ingredient-row .info .event { color: #e57373; font-size: 10px; font-style: italic; }
 .adv-btn-group { display: flex; gap: 4px; }
 .adv-btn {
 padding: 4px 8px;
 background: linear-gradient(180deg, #8b6f47 0%, #4a2f1a 100%);
 border: 1px solid #c9a96e;
 border-radius: 4px;
 color: #ffd700;
 font-size: 10px;
 font-weight: bold;
 cursor: pointer;
 white-space: nowrap;
 }
 .adv-btn:active { transform: scale(0.95); }
 .adv-btn.sell { background: linear-gradient(180deg, #c0392b 0%, #8b2020 100%); }
 .adv-market-event-banner {
 background: linear-gradient(90deg, #c0392b 0%, #8b2020 100%);
 color: #fff;
 padding: 6px 10px;
 border-radius: 6px;
 font-size: 11px;
 text-align: center;
 margin-bottom: 8px;
 font-weight: bold;
 animation: advEventPulse 2s ease-in-out infinite;
 }
 @keyframes advEventPulse {
 0%, 100% { opacity: 1; }
 50% { opacity: 0.7; }
 }
 .adv-hoarding-info {
 background: rgba(124,179,66,0.15);
 border: 1px solid rgba(124,179,66,0.4);
 border-radius: 6px;
 padding: 8px;
 margin-top: 8px;
 font-size: 11px;
 color: #7cb342;
 text-align: center;
 }

 /* Grid Panel */
 #adv-grid-panel {
 position: fixed;
 top: calc(56px + env(safe-area-inset-top));
 right: 12px;
 width: min(340px, 90vw);
 height: min(400px, 50vh);
 background: linear-gradient(135deg, #2a1848 0%, #0a0520 100%);
 border: 2px solid #c9a96e;
 border-radius: 12px;
 padding: 10px;
 z-index: 156;
 box-shadow: 0 4px 15px rgba(0,0,0,0.6);
 display: none;
 flex-direction: column;
 }
 #adv-grid-panel.open { display: flex; animation: advSlideIn 0.3s ease-out; }
 #adv-grid-panel h3 {
 color: #ffd700;
 font-family: 'Cinzel', serif;
 font-size: 14px;
 text-align: center;
 margin-bottom: 6px;
 }
 #adv-grid-canvas-wrap {
 flex: 1;
 border: 1px solid #c9a96e;
 border-radius: 6px;
 overflow: hidden;
 cursor: grab;
 position: relative;
 min-height: 200px;
 }
 #adv-grid-canvas-wrap:active { cursor: grabbing; }
 #adv-grid-canvas-wrap canvas { width: 100%; height: 100%; display: block; }
 .adv-building-selector {
 display: flex;
 gap: 4px;
 margin-top: 8px;
 flex-wrap: wrap;
 }
 .adv-building-btn {
 flex: 1;
 min-width: 60px;
 padding: 6px 4px;
 background: linear-gradient(180deg, #8b6f47 0%, #4a2f1a 100%);
 border: 2px solid #c9a96e;
 border-radius: 6px;
 color: #ffd700;
 font-size: 10px;
 cursor: pointer;
 text-align: center;
 transition: all 0.15s;
 }
 .adv-building-btn.selected {
 background: linear-gradient(180deg, #7cb342 0%, #4a7c3a 100%);
 border-color: #fff;
 box-shadow: 0 0 8px rgba(124,179,66,0.6);
 }
 .adv-building-btn .icon { font-size: 18px; display: block; }
 .adv-grid-info {
 font-size: 10px;
 color: #c9a96e;
 text-align: center;
 margin-top: 6px;
 }

 /* Chrono glitch */
 .adv-chrono-glitch {
 position: fixed;
 font-size: 50px;
 cursor: pointer;
 z-index: 1600;
 animation: advGlitchPulse 0.4s infinite alternate, advGlitchFloat 3s ease-in-out infinite;
 filter: drop-shadow(0 0 15px #00ffff) drop-shadow(0 0 30px #ff00ff);
 user-select: none;
 }
 @keyframes advGlitchPulse {
 0% { transform: scale(1) skewX(0deg); }
 25% { transform: scale(1.1) skewX(5deg); }
 50% { transform: scale(0.95) skewX(-3deg); }
 75% { transform: scale(1.15) skewX(2deg); }
 100% { transform: scale(1.05) skewX(-5deg); }
 }
 @keyframes advGlitchFloat {
 0%, 100% { filter: drop-shadow(0 0 15px #00ffff) drop-shadow(0 0 30px #ff00ff) hue-rotate(0deg); }
 50% { filter: drop-shadow(0 0 25px #ff00ff) drop-shadow(0 0 50px #00ffff) hue-rotate(180deg); }
 }

 /* Chrono boost banner */
 #adv-chrono-banner {
 position: fixed;
 top: calc(96px + env(safe-area-inset-top));
 left: 50%;
 transform: translateX(-50%);
 background: linear-gradient(90deg, #00ffff, #ff00ff, #00ffff);
 background-size: 200% 100%;
 color: #000;
 padding: 8px 20px;
 border-radius: 20px;
 font-family: 'Cinzel', serif;
 font-weight: 900;
 font-size: 14px;
 z-index: 1500;
 box-shadow: 0 0 20px rgba(0,255,255,0.6);
 animation: advChronoBanner 2s linear infinite;
 display: none;
 }
 #adv-chrono-banner.active { display: block; }
 @keyframes advChronoBanner {
 0% { background-position: 0% 50%; }
 100% { background-position: 200% 50%; }
 }

 /* Toggle buttons */
 #adv-toggle-market, #adv-toggle-grid {
 position: fixed;
 width: 44px; height: 44px;
 border-radius: 50%;
 border: 2px solid #c9a96e;
 color: #ffd700;
 font-size: 20px;
 display: flex;
 align-items: center;
 justify-content: center;
 cursor: pointer;
 z-index: 154;
 box-shadow: 0 2px 8px rgba(0,0,0,0.5);
 }
 #adv-toggle-market {
 bottom: calc(80px + env(safe-area-inset-bottom));
 left: 12px;
 background: linear-gradient(135deg, #8b6f47 0%, #4a2f1a 100%);
 }
 #adv-toggle-grid {
 top: calc(56px + env(safe-area-inset-top));
 right: 12px;
 background: linear-gradient(135deg, #6a3fb5 0%, #3d1f7a 100%);
 }
 `);

 // Create toggle buttons
 const marketToggle = document.createElement('button');
 marketToggle.id = 'adv-toggle-market';
 marketToggle.innerHTML = '🍬';
 marketToggle.title = 'Ingredient Market';
 marketToggle.addEventListener('click', () => this.toggleMarketPanel());
 document.body.appendChild(marketToggle);

 const gridToggle = document.createElement('button');
 gridToggle.id = 'adv-toggle-grid';
 gridToggle.innerHTML = '🗺️';
 gridToggle.title = 'Bakery Floor Grid';
 gridToggle.addEventListener('click', () => this.toggleGridPanel());
 document.body.appendChild(gridToggle);

 // Market panel
 const marketPanel = document.createElement('div');
 marketPanel.id = 'adv-market-panel';
 marketPanel.innerHTML = `
 <h3>🍬 Ingredient Market</h3>
 <div id="adv-market-event-area"></div>
 <div id="adv-ingredient-list"></div>
 <div class="adv-hoarding-info" id="adv-hoarding-info">Hold ingredients for CpS bonus!</div>
 `;
 document.body.appendChild(marketPanel);

 // Grid panel
 const gridPanel = document.createElement('div');
 gridPanel.id = 'adv-grid-panel';
 gridPanel.innerHTML = `
 <h3>🗺️ Bakery Floor</h3>
 <div id="adv-grid-canvas-wrap"></div>
 <div class="adv-building-selector" id="adv-building-selector"></div>
 <div class="adv-grid-info" id="adv-grid-info">Tap grid to place • Drag to pan</div>
 `;
 document.body.appendChild(gridPanel);

 // Chrono banner
 const chronoBanner = document.createElement('div');
 chronoBanner.id = 'adv-chrono-banner';
 document.body.appendChild(chronoBanner);

 // Create grid canvas
 this.gridCanvas = document.createElement('canvas');
 this.gridCanvas.width = 320;
 this.gridCanvas.height = 220;
 document.getElementById('adv-grid-canvas-wrap').appendChild(this.gridCanvas);

 // Building selector buttons
 const selector = document.getElementById('adv-building-selector');
 Object.keys(this.buildingTypes).forEach(type => {
 const btn = document.createElement('button');
 btn.className = 'adv-building-btn' + (type === this.selectedBuildingType ? ' selected' : '');
 btn.dataset.type = type;
 btn.innerHTML = `<span class="icon">${this.buildingTypes[type].icon}</span>${type}<br><small>🍪${this.buildingTypes[type].cost}</small>`;
 btn.addEventListener('click', () => {
 this.selectedBuildingType = type;
 selector.querySelectorAll('.adv-building-btn').forEach(b => b.classList.remove('selected'));
 btn.classList.add('selected');
 });
 selector.appendChild(btn);
 });

 // Grid interactions
 this.setupGridInteractions();

 // Add to hamburger menu
 this.addToHamburgerMenu();
 }

 addToHamburgerMenu() {
 const waitForMenu = () => {
 const menu = document.getElementById('mobile-menu');
 if (!menu) { setTimeout(waitForMenu, 200); return; }
 const firstBtn = menu.querySelector('.mobile-menu-btn');
 if (firstBtn) {
 const marketBtn = document.createElement('button');
 marketBtn.className = 'mobile-menu-btn';
 marketBtn.innerHTML = '🍬 Ingredient Market';
 marketBtn.style.background = 'linear-gradient(180deg, #8b6f47 0%, #4a2f1a 100%)';
 marketBtn.addEventListener('click', () => {
 document.getElementById('mobile-menu-overlay').classList.remove('active');
 setTimeout(() => this.toggleMarketPanel(), 200);
 });
 firstBtn.parentNode.insertBefore(marketBtn, firstBtn.nextSibling);

 const gridBtn = document.createElement('button');
 gridBtn.className = 'mobile-menu-btn';
 gridBtn.innerHTML = '🗺️ Bakery Floor Grid';
 gridBtn.style.background = 'linear-gradient(180deg, #6a3fb5 0%, #3d1f7a 100%)';
 gridBtn.addEventListener('click', () => {
 document.getElementById('mobile-menu-overlay').classList.remove('active');
 setTimeout(() => this.toggleGridPanel(), 200);
 });
 marketBtn.parentNode.insertBefore(gridBtn, marketBtn.nextSibling);
 }
 };
 waitForMenu();
 }

 /* =========================================================
 PANEL TOGGLES
 ========================================================= */
 toggleMarketPanel() {
 const panel = document.getElementById('adv-market-panel');
 panel.classList.toggle('open');
 if (panel.classList.contains('open')) this.refreshMarketUI();
 }

 toggleGridPanel() {
 const panel = document.getElementById('adv-grid-panel');
 panel.classList.toggle('open');
 this.gridPanelOpen = panel.classList.contains('open');
 if (this.gridPanelOpen) this.refreshGridUI();
 }

 /* =========================================================
 SYSTEM 1: CRUMB PHYSICS
 ========================================================= */
 spawnCrumbs(x, y) {
 const particleCount = 10 + Math.floor(Math.random() * 6);

 for (let i = 0; i < particleCount; i++) {
 const types = ['crumb', 'chocolate', 'sprinkle'];
 const type = types[Math.floor(Math.random() * types.length)];

 let size, color;
 switch (type) {
 case 'crumb':
 size = 2 + Math.random() * 3;
 color = `rgb(${180 + Math.floor(Math.random() * 50)}, ${120 + Math.floor(Math.random() * 50)}, ${80 + Math.floor(Math.random() * 40)})`;
 break;
 case 'chocolate':
 size = 3 + Math.random() * 4;
 color = `rgb(${80 + Math.floor(Math.random() * 40)}, ${40 + Math.floor(Math.random() * 30)}, ${20 + Math.floor(Math.random() * 20)})`;
 break;
 case 'sprinkle':
 size = 2 + Math.random() * 2;
 const colors = ['#FF5733', '#33FF57', '#3357FF', '#F3FF33', '#FF33F3'];
 color = colors[Math.floor(Math.random() * colors.length)];
 break;
 }

 const angle = Math.random() * Math.PI * 2;
 const speed = 100 + Math.random() * 200;
 const vx = Math.cos(angle) * speed;
 const vy = Math.sin(angle) * speed - 150;

 this.particles.push({
 x, y, vx, vy, size, color, type,
 mass: size / 5,
 settled: false,
 age: 0,
 maxAge: 10 + Math.random() * 5
 });
 }

 if (this.particles.length > this.maxParticles) {
 this.particles.sort((a, b) => a.age - b.age);
 this.particles.splice(0, this.particles.length - this.maxParticles);
 }
 }

 updateCrumbPhysics(dt) {
 const width = this.crumbCanvas.width;
 const height = this.crumbCanvas.height;

 for (let i = this.particles.length - 1; i >= 0; i--) {
 const p = this.particles[i];

 if (p.settled) {
 p.age += dt;
 if (p.age > p.maxAge) this.particles.splice(i, 1);
 continue;
 }

 p.vy += this.gravity * dt;
 p.vx *= Math.pow(this.airResistance, dt * 60);
 p.vy *= Math.pow(this.airResistance, dt * 60);

 p.x += p.vx * dt;
 p.y += p.vy * dt;

 if (p.x - p.size < 0) {
 p.x = p.size;
 p.vx = -p.vx * this.bounceDamping;
 } else if (p.x + p.size > width) {
 p.x = width - p.size;
 p.vx = -p.vx * this.bounceDamping;
 }

 if (p.y + p.size > height) {
 p.y = height - p.size;
 p.vy = -p.vy * this.bounceDamping;
 if (Math.abs(p.vy) < 50) {
 p.vy = 0;
 p.vx = 0;
 p.settled = true;
 }
 }

 p.age += dt;
 if (p.age > p.maxAge) this.particles.splice(i, 1);
 }
 }

 renderCrumbCanvas() {
 const ctx = this.crumbCanvas.getContext('2d');
 ctx.clearRect(0, 0, this.crumbCanvas.width, this.crumbCanvas.height);

 for (const p of this.particles) {
 const alpha = Math.max(0, 1 - (p.age / p.maxAge));
 ctx.globalAlpha = alpha;
 ctx.fillStyle = p.color;

 if (p.type === 'sprinkle') {
 ctx.fillRect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
 } else {
 ctx.beginPath();
 ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
 ctx.fill();
 }
 }
 ctx.globalAlpha = 1;
 }

 /* =========================================================
 SYSTEM 2: INGREDIENT MARKET
 ========================================================= */
 updateIngredientMarket(dt) {
 const now = Date.now();

 if (now - this.lastMarketUpdate > this.marketUpdateInterval) {
 this.lastMarketUpdate = now;

 if (this.activeMarketEvent && now > this.activeMarketEvent.endTime) {
 API.notify(`Market event ended: ${this.activeMarketEvent.name}`, 'info');
 this.activeMarketEvent = null;
 }

 if (Math.random() < 0.25 && !this.activeMarketEvent) {
 const event = this.marketEvents[Math.floor(Math.random() * this.marketEvents.length)];
 this.activeMarketEvent = { ...event, endTime: now + event.duration * 1000 };
 API.notify(`📈 ${event.name}: ${event.desc}`, 'info', 5000);
 }

 for (const [name, ing] of Object.entries(this.ingredients)) {
 const momentum = (ing.price - ing.lastPrice) / ing.lastPrice;
 const change = (Math.random() - 0.5) * 0.2 + momentum * 0.3;
 let newPrice = ing.price * (1 + change);

 if (this.activeMarketEvent && this.activeMarketEvent.ingredient === name) {
 newPrice *= this.activeMarketEvent.multiplier;
 }

 ing.lastPrice = ing.price;
 ing.price = Math.max(1, Math.min(ing.price * 5, newPrice));
 ing.history.push(ing.price);
 if (ing.history.length > 20) ing.history.shift();
 }

 this.refreshMarketUI();
 }

 // Calculate hoarding bonus
 let bonus = 1;
 bonus += this.ingredients.sugar.inventory * 0.001;
 bonus += this.ingredients.flour.inventory * 0.0005;
 bonus += this.ingredients.cocoa.inventory * 0.0015;
 bonus += this.ingredients.butter.inventory * 0.0008;
 this.hoardingBonusApplied = bonus;
 }

 refreshMarketUI() {
 const list = document.getElementById('adv-ingredient-list');
 if (!list) return;
 list.innerHTML = '';

 const cookies = API.getCookies();

 for (const [key, ing] of Object.entries(this.ingredients)) {
 const trend = ing.price > ing.lastPrice ? '📈' : ing.price < ing.lastPrice ? '📉' : '➡️';
 const isEvent = this.activeMarketEvent && this.activeMarketEvent.ingredient === key;
 const canBuy = cookies >= ing.price;
 const canSell = ing.inventory > 0;

 const row = document.createElement('div');
 row.className = 'adv-ingredient-row';
 row.innerHTML = `
 <div class="icon">${ing.icon}</div>
 <div class="info">
 <div class="name">${ing.name} ${trend}</div>
 <div class="price">🍪 ${API.formatNumber(Math.round(ing.price))}</div>
 <div class="inv">Owned: ${ing.inventory}</div>
 ${isEvent ? `<div class="event">⚡ ${this.activeMarketEvent.name}</div>` : ''}
 </div>
 <div class="adv-btn-group">
 <button class="adv-btn" data-action="buy" data-type="${key}" ${canBuy?'':'disabled'} style="${canBuy?'':'opacity:0.4'}">Buy</button>
 <button class="adv-btn" data-action="buy10" data-type="${key}" ${cookies>=ing.price*10?'':'disabled'} style="${cookies>=ing.price*10?'':'opacity:0.4'}">x10</button>
 </div>
 <div class="adv-btn-group">
 <button class="adv-btn sell" data-action="sell" data-type="${key}" ${canSell?'':'disabled'} style="${canSell?'':'opacity:0.4'}">Sell</button>
 <button class="adv-btn sell" data-action="sellall" data-type="${key}" ${canSell?'':'disabled'} style="${canSell?'':'opacity:0.4'}">All</button>
 </div>
 `;
 list.appendChild(row);
 }

 list.querySelectorAll('[data-action]').forEach(btn => {
 btn.addEventListener('click', () => {
 const action = btn.dataset.action;
 const type = btn.dataset.type;
 if (action === 'buy') this.buyIngredient(type, 1);
 else if (action === 'buy10') this.buyIngredient(type, 10);
 else if (action === 'sell') this.sellIngredient(type, 1);
 else if (action === 'sellall') this.sellIngredient(type, this.ingredients[type].inventory);
 this.refreshMarketUI();
 });
 });

 // Event banner
 const eventArea = document.getElementById('adv-market-event-area');
 if (this.activeMarketEvent) {
 const timeLeft = Math.max(0, Math.ceil((this.activeMarketEvent.endTime - Date.now()) / 1000));
 eventArea.innerHTML = `<div class="adv-market-event-banner">⚡ ${this.activeMarketEvent.name} (${timeLeft}s)</div>`;
 } else {
 eventArea.innerHTML = '';
 }

 // Hoarding info
 const hoardingInfo = document.getElementById('adv-hoarding-info');
 const bonusPercent = ((this.hoardingBonusApplied - 1) * 100).toFixed(2);
 hoardingInfo.innerHTML = `🎯 Hoarding Bonus: <b>+${bonusPercent}% CpS</b>`;
 }

 buyIngredient(type, amount) {
 const ing = this.ingredients[type];
 if (!ing) return false;
 const cost = Math.round(ing.price * amount);
 if (API.getCookies() < cost) {
 API.notify(`Not enough cookies! Need 🍪${API.formatNumber(cost)}`, 'error');
 return false;
 }
 if (!API.spendCookies(cost)) return false;
 ing.inventory += amount;
 API.notify(`Bought ${amount} ${ing.name} for 🍪${API.formatNumber(cost)}`, 'success');
 API.recalculateCPS();
 return true;
 }

 sellIngredient(type, amount) {
 const ing = this.ingredients[type];
 if (!ing || ing.inventory < amount) return false;
 const value = Math.round(ing.price * amount);
 ing.inventory -= amount;
 API.addCookies(value);
 API.notify(`Sold ${amount} ${ing.name} for 🍪${API.formatNumber(value)}`, 'success');
 API.recalculateCPS();
 return true;
 }

 /* =========================================================
 SYSTEM 3: INFINITE GRID
 ========================================================= */
 setupGridInteractions() {
 const wrap = document.getElementById('adv-grid-canvas-wrap');
 let startX = 0, startY = 0, startCamX = 0, startCamY = 0;
 let hasMoved = false;

 const onDown = (clientX, clientY) => {
 this.isDragging = true;
 hasMoved = false;
 startX = clientX;
 startY = clientY;
 startCamX = this.cameraX;
 startCamY = this.cameraY;
 };

 const onMove = (clientX, clientY) => {
 if (!this.isDragging) return;
 const dx = clientX - startX;
 const dy = clientY - startY;
 if (Math.abs(dx) > 3 || Math.abs(dy) > 3) hasMoved = true;
 const tileSize = 20 * this.zoom;
 this.cameraX = startCamX - dx / tileSize;
 this.cameraY = startCamY - dy / tileSize;
 };

 const onUp = (clientX, clientY) => {
 if (!this.isDragging) return;
 this.isDragging = false;
 if (!hasMoved) {
 // Tap to place building
 const rect = this.gridCanvas.getBoundingClientRect();
 const x = clientX - rect.left;
 const y = clientY - rect.top;
 const tileSize = 20 * this.zoom;
 const gridX = Math.round((x - this.gridCanvas.width/2) / tileSize + this.cameraX);
 const gridY = Math.round((y - this.gridCanvas.height/2) / tileSize + this.cameraY);
 this.placeBuilding(gridX, gridY, this.selectedBuildingType);
 }
 };

 wrap.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
 wrap.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
 wrap.addEventListener('mouseup', e => onUp(e.clientX, e.clientY));
 wrap.addEventListener('mouseleave', () => { this.isDragging = false; });

 wrap.addEventListener('touchstart', e => {
 e.preventDefault();
 onDown(e.touches[0].clientX, e.touches[0].clientY);
 }, { passive: false });
 wrap.addEventListener('touchmove', e => {
 e.preventDefault();
 onMove(e.touches[0].clientX, e.touches[0].clientY);
 }, { passive: false });
 wrap.addEventListener('touchend', e => {
 onUp(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
 });

 wrap.addEventListener('wheel', e => {
 e.preventDefault();
 const delta = e.deltaY > 0 ? 0.9 : 1.1;
 this.zoom = Math.max(0.3, Math.min(3, this.zoom * delta));
 }, { passive: false });
 }

 placeBuilding(x, y, buildingType) {
 const key = `${x},${y}`;
 if (this.buildingsGrid.has(key)) {
 API.notify('Tile occupied!', 'error');
 return false;
 }
 const typeData = this.buildingTypes[buildingType];
 if (!typeData) return false;

 const distance = Math.sqrt(x*x + y*y);
 const cost = Math.ceil(typeData.cost * (1 + distance * 0.05));

 if (API.getCookies() < cost) {
 API.notify(`Need 🍪${API.formatNumber(cost)} for ${buildingType}!`, 'error');
 return false;
 }
 if (!API.spendCookies(cost)) return false;

 const building = {
 type: buildingType,
 x, y,
 production: typeData.production,
 synergyBonus: 1,
 flatBonus: 0
 };

 this.buildingsGrid.set(key, building);
 this.calculateSynergies(x, y);
 this.recalculateGridCpS();
 API.recalculateCPS();
 API.notify(`Placed ${buildingType} at (${x},${y})`, 'success');
 return true;
 }

 calculateSynergies(x, y) {
 const directions = [[0,1],[1,0],[0,-1],[-1,0]];
 const centerKey = `${x},${y}`;
 const center = this.buildingsGrid.get(centerKey);
 if (!center) return;

 // Reset all synergies first (full recalculation for accuracy)
 for (const b of this.buildingsGrid.values()) {
 b.synergyBonus = 1;
 b.flatBonus = 0;
 }

 // Apply synergies
 for (const [key, b] of this.buildingsGrid.entries()) {
 const [bx, by] = key.split(',').map(Number);
 for (const [dx, dy] of directions) {
 const nk = `${bx+dx},${by+dy}`;
 const n = this.buildingsGrid.get(nk);
 if (!n) continue;

 if ((b.type === 'Grandma' && n.type === 'Oven') ||
 (b.type === 'Oven' && n.type === 'Grandma')) {
 b.synergyBonus = Math.max(b.synergyBonus, 1.25);
 }
 if (b.type === 'Factory' && n.type === 'Mine') {
 b.flatBonus += 50;
 }
 }
 }
 }

 recalculateGridCpS() {
 let total = 0;
 for (const b of this.buildingsGrid.values()) {
 total += b.production * b.synergyBonus + (b.flatBonus || 0);
 }
 this.gridCpS = total;
 this.refreshGridUI();
 }

 refreshGridUI() {
 const info = document.getElementById('adv-grid-info');
 if (info) {
 info.innerHTML = `Buildings: ${this.buildingsGrid.size} • Grid CpS: <b>${API.formatNumber(this.gridCpS)}</b> • Camera: (${this.cameraX.toFixed(1)}, ${this.cameraY.toFixed(1)})`;
 }
 }

 renderGridCanvas() {
 if (!this.gridPanelOpen) return;
 const ctx = this.gridCanvas.getContext('2d');
 const w = this.gridCanvas.width;
 const h = this.gridCanvas.height;
 const tileSize = 20 * this.zoom;

 ctx.fillStyle = '#1a0f08';
 ctx.fillRect(0, 0, w, h);

 const startX = Math.floor(this.cameraX - w/(2*tileSize));
 const endX = Math.ceil(this.cameraX + w/(2*tileSize));
 const startY = Math.floor(this.cameraY - h/(2*tileSize));
 const endY = Math.ceil(this.cameraY + h/(2*tileSize));

 // Grid lines
 ctx.strokeStyle = '#3d2817';
 ctx.lineWidth = 1;
 for (let x = startX; x <= endX; x++) {
 const sx = (x - this.cameraX) * tileSize + w/2;
 ctx.beginPath();
 ctx.moveTo(sx, 0);
 ctx.lineTo(sx, h);
 ctx.stroke();
 }
 for (let y = startY; y <= endY; y++) {
 const sy = (y - this.cameraY) * tileSize + h/2;
 ctx.beginPath();
 ctx.moveTo(0, sy);
 ctx.lineTo(w, sy);
 ctx.stroke();
 }

 // Origin marker
 const ox = -this.cameraX * tileSize + w/2;
 const oy = -this.cameraY * tileSize + h/2;
 ctx.fillStyle = 'rgba(255,215,0,0.3)';
 ctx.fillRect(ox - tileSize/2, oy - tileSize/2, tileSize, tileSize);

 // Buildings
 for (const [key, b] of this.buildingsGrid.entries()) {
 const [bx, by] = key.split(',').map(Number);
 const sx = (bx - this.cameraX) * tileSize + w/2;
 const sy = (by - this.cameraY) * tileSize + h/2;

 if (sx < -tileSize || sx > w + tileSize || sy < -tileSize || sy > h + tileSize) continue;

 const td = this.buildingTypes[b.type];
 ctx.fillStyle = td.color;
 ctx.fillRect(sx - tileSize/2 + 2, sy - tileSize/2 + 2, tileSize - 4, tileSize - 4);

 if (b.synergyBonus > 1) {
 ctx.strokeStyle = '#ffd700';
 ctx.lineWidth = 2;
 ctx.strokeRect(sx - tileSize/2 + 2, sy - tileSize/2 + 2, tileSize - 4, tileSize - 4);
 }

 if (tileSize > 15) {
 ctx.fillStyle = '#000';
 ctx.font = `${Math.max(8, tileSize * 0.6)}px Arial`;
 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';
 ctx.fillText(td.icon, sx, sy);
 }
 }
 }

 /* =========================================================
 SYSTEM 4: CHRONO GLITCHES & MINI-GAME
 ========================================================= */
 updateChronoGlitch(dt) {
 if (this.miniGameActive) return;

 this.glitchTimer += dt;
 const shouldSpawn =
 (this.glitchTimer > 180 && Math.random() < 0.002) ||
 (this.buildingsGrid.size > 10 && Math.random() < 0.001);

 if (shouldSpawn && !this.chronoGlitch) {
 this.spawnChronoGlitch();
 this.glitchTimer = 0;
 }

 if (this.chronoGlitch) {
 this.chronoGlitch.age += dt;
 if (this.chronoGlitch.age > 15) {
 this.removeChronoGlitch();
 }
 }

 const now = Date.now();
 if (this.chronoMultiplier > 1 && now > this.chronoMultiplierEndTime) {
 this.chronoMultiplier = 1;
 API.recalculateCPS();
 document.getElementById('adv-chrono-banner').classList.remove('active');
 API.notify('Chrono boost ended', 'info');
 }
 }

 spawnChronoGlitch() {
 const x = 50 + Math.random() * (window.innerWidth - 150);
 const y = 100 + Math.random() * (window.innerHeight - 250);

 const el = document.createElement('div');
 el.className = 'adv-chrono-glitch';
 el.textContent = '🌀';
 el.style.left = x + 'px';
 el.style.top = y + 'px';
 el.addEventListener('click', () => this.startMiniGame());
 el.addEventListener('touchstart', (e) => {
 e.preventDefault();
 this.startMiniGame();
 }, { passive: false });

 document.body.appendChild(el);
 this.chronoGlitch = { element: el, age: 0 };
 API.notify('⚡ Chrono-Glitch appeared! Tap it!', 'info', 3000);
 }

 removeChronoGlitch() {
 if (this.chronoGlitch && this.chronoGlitch.element) {
 this.chronoGlitch.element.remove();
 }
 this.chronoGlitch = null;
 }

 startMiniGame() {
 if (this.miniGameActive) return;
 this.removeChronoGlitch();
 this.miniGameActive = true;
 this.miniGameScore = 0;
 this.fallingItems = [];
 this.miniGameEndTime = Date.now() + this.miniGameDuration;
 this.basketX = this.miniGameCanvas.width / 2;
 this.miniGameCanvas.style.display = 'block';
 }

 updateMiniGame(dt) {
 if (!this.miniGameActive) return;

 if (Date.now() >= this.miniGameEndTime) {
 this.endMiniGame();
 return;
 }

 if (Math.random() < 0.08) {
 this.fallingItems.push({
 x: Math.random() * this.miniGameCanvas.width,
 y: -20,
 vy: 200 + Math.random() * 150,
 type: Math.random() < 0.75 ? 'good' : 'bad'
 });
 }

 for (let i = this.fallingItems.length - 1; i >= 0; i--) {
 const item = this.fallingItems[i];
 item.y += item.vy * dt;

 const basketY = this.miniGameCanvas.height - 50;
 if (item.y >= basketY && item.y <= basketY + 30 &&
 Math.abs(item.x - this.basketX) < 50) {
 if (item.type === 'good') {
 this.miniGameScore += 10;
 } else {
 this.miniGameScore = Math.max(0, this.miniGameScore - 15);
 }
 this.fallingItems.splice(i, 1);
 continue;
 }

 if (item.y > this.miniGameCanvas.height + 30) {
 this.fallingItems.splice(i, 1);
 }
 }
 }

 renderMiniGameCanvas() {
 if (!this.miniGameActive) return;
 const ctx = this.miniGameCanvas.getContext('2d');
 const w = this.miniGameCanvas.width;
 const h = this.miniGameCanvas.height;

 ctx.clearRect(0, 0, w, h);
 ctx.fillStyle = 'rgba(0,0,0,0.85)';
 ctx.fillRect(0, 0, w, h);

 // Title
 ctx.fillStyle = '#00ffff';
 ctx.font = 'bold 28px Cinzel, serif';
 ctx.textAlign = 'center';
 ctx.fillText('⚡ CHRONO GLITCH ⚡', w/2, 50);

 // Timer
 const timeLeft = Math.max(0, (this.miniGameEndTime - Date.now()) / 1000);
 ctx.fillStyle = timeLeft < 5 ? '#ff5555' : '#ffd700';
 ctx.font = 'bold 22px Cinzel, serif';
 ctx.fillText(`Time: ${timeLeft.toFixed(1)}s`, w/2, 90);

 // Score
 ctx.fillStyle = '#7cb342';
 ctx.font = 'bold 26px Cinzel, serif';
 ctx.fillText(`Score: ${this.miniGameScore}`, w/2, 130);

 // Instructions
 ctx.fillStyle = '#c9a96e';
 ctx.font = '14px Merriweather, serif';
 ctx.fillText('Catch 🍫 Good chips • Avoid ⚫ Burnt chips', w/2, 160);
 ctx.fillText('Move: Mouse/Touch or ← →', w/2, 180);

 // Falling items
 for (const item of this.fallingItems) {
 if (item.type === 'good') {
 ctx.fillStyle = '#8B4513';
 ctx.beginPath();
 ctx.arc(item.x, item.y, 12, 0, Math.PI * 2);
 ctx.fill();
 ctx.fillStyle = '#D2691E';
 ctx.beginPath();
 ctx.arc(item.x - 3, item.y - 3, 4, 0, Math.PI * 2);
 ctx.fill();
 } else {
 ctx.fillStyle = '#000';
 ctx.beginPath();
 ctx.arc(item.x, item.y, 12, 0, Math.PI * 2);
 ctx.fill();
 ctx.strokeStyle = '#ff0000';
 ctx.lineWidth = 2;
 ctx.stroke();
 ctx.fillStyle = '#ff0000';
 ctx.font = 'bold 14px Arial';
 ctx.fillText('✕', item.x, item.y + 5);
 }
 }

 // Basket
 const basketY = h - 50;
 ctx.fillStyle = '#FFD700';
 ctx.fillRect(this.basketX - 40, basketY, 80, 25);
 ctx.strokeStyle = '#8B4513';
 ctx.lineWidth = 3;
 ctx.strokeRect(this.basketX - 40, basketY, 80, 25);
 ctx.fillStyle = '#8B4513';
 ctx.font = 'bold 14px Arial';
 ctx.textAlign = 'center';
 ctx.fillText('🧺', this.basketX, basketY + 18);
 }

 endMiniGame() {
 this.miniGameActive = false;
 this.miniGameCanvas.style.display = 'none';

 const multiplier = 1 + (this.miniGameScore * 0.05);
 const duration = Math.max(10, this.miniGameScore);

 if (multiplier > 1) {
 this.chronoMultiplier = multiplier;
 this.chronoMultiplierEndTime = Date.now() + duration * 1000;
 API.recalculateCPS();

 const banner = document.getElementById('adv-chrono-banner');
 banner.textContent = `⚡ CHRONO BOOST: ${multiplier.toFixed(2)}x CpS for ${duration}s ⚡`;
 banner.classList.add('active');

 API.notify(`🌀 Chrono Boost! ${multiplier.toFixed(2)}x CpS for ${duration}s!`, 'success', 5000);
 } else {
 API.notify('Mini-game ended - better luck next time!', 'info');
 }

 this.fallingItems = [];
 }

 /* =========================================================
 GAME LOOP
 ========================================================= */
 startGameLoop() {
 const loop = (time) => {
 const dt = Math.min(0.1, (time - this.lastTime) / 1000);
 this.lastTime = time;

 this.updateCrumbPhysics(dt);
 this.updateIngredientMarket(dt);
 this.updateChronoGlitch(dt);
 this.updateMiniGame(dt);

 this.renderCrumbCanvas();
 this.renderGridCanvas();
 this.renderMiniGameCanvas();

 this.animationId = requestAnimationFrame(loop);
 };
 this.animationId = requestAnimationFrame(loop);
 }

 destroy() {
 if (this.animationId) cancelAnimationFrame(this.animationId);
 if (this.crumbCanvas) this.crumbCanvas.remove();
 if (this.miniGameCanvas) this.miniGameCanvas.remove();
 this.removeChronoGlitch();
 document.getElementById('adv-market-panel')?.remove();
 document.getElementById('adv-grid-panel')?.remove();
 document.getElementById('adv-toggle-market')?.remove();
 document.getElementById('adv-toggle-grid')?.remove();
 document.getElementById('adv-chrono-banner')?.remove();
 }
 }

 /* =========================================================
 INIT
 ========================================================= */
 const plugin = new AdvancedClickerPlugin();

 // Override to fix typo in setup
 const originalInit = plugin.init.bind(plugin);
 plugin.init = function() {
 this.setupAPIHookups();
 originalInit();
 };

 // Wait for game ready
 API.on('gameReady', () => {
 setTimeout(() => plugin.init(), 500);
 });

 window.AdvancedClickerPlugin = plugin;
 API.log('Advanced Clicker Plugin loaded');

})();