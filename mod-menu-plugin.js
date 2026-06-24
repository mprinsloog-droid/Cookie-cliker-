/* =========================================================
 MOD MENU PLUGIN v4 - FIXED & WORKING
 Access: Skill Tree (100 HC) OR Secret Code "1580"
 ========================================================= */
(function() {
 'use strict';

 const API = window.CookieAPI;
 if (!API) return;
 API.log('Mod Menu Plugin v4 loading...');

 const UNLOCK_COST = 100;
 const UNLOCK_ID = 'mod_menu_unlock';
 const SECRET_CODE = '1580';

 // Register unlock in skill tree
 API.on('gameReady', () => {
 if (window.SkillTreePlugin?.tree) {
 const tree = window.SkillTreePlugin.tree;
 if (!tree.find(s => s.id === UNLOCK_ID)) {
 tree.push({
 id: UNLOCK_ID, name: 'Mod Menu Access', icon: '🎮',
 cost: UNLOCK_COST,
 desc: 'Unlocks the GTA-style Mod Menu',
 x: 1000, y: 200, requires: ['endless_book'],
 effect: { type: 'unlockModMenu', value: 1 }
 });
 window.SkillTreePlugin.state.purchased[UNLOCK_ID] = false;
 }
 }
 });

 function isUnlocked() {
 return window.SkillTreePlugin?.state?.purchased?.[UNLOCK_ID] === true ||
 API.getPluginData('mod-menu').forceUnlocked === true;
 }

 /* =========================================================
 MOD STATE
 ========================================================= */
 const ModState = {
 open: false,
 category: 'player',
 cheatsActive: false,
 cheats: {
 godMode: false, infiniteCookies: false, megaClick: false,
 autoClick: false, autoClickSpeed: 10,
 fastForward: false, fastForwardSpeed: 10,
 goldenRain: false, alwaysLucky: false,
 freeBuildings: false,
 rainbowMode: false, matrixMode: false, discoMode: false,
 giantCookie: false, tinyCookie: false,
 cpsMultiplier: 1,
 clickMultiplier: 1,
 antiIdle: false,
 debugOverlay: false,
 },
 cookieTheme: 'classic',
 cookieSize: 1,
 backgroundTheme: 'default',
 };

 API.onLoad(() => {
 const saved = API.getPluginData('mod-menu');
 if (saved.cheats) Object.assign(ModState.cheats, saved.cheats);
 if (saved.forceUnlocked) API.getPluginData('mod-menu').forceUnlocked = true;
 if (saved.cookieTheme) ModState.cookieTheme = saved.cookieTheme;
 if (saved.cookieSize) ModState.cookieSize = saved.cookieSize;
 if (saved.backgroundTheme) ModState.backgroundTheme = saved.backgroundTheme;
 applyCookieTheme();
 applyCookieSize();
 applyBackgroundTheme();
 });

 API.onSave(() => {
 if (ModState.cheatsActive) return;
 const data = API.getPluginData('mod-menu');
 data.cheats = ModState.cheats;
 data.cookieTheme = ModState.cookieTheme;
 data.cookieSize = ModState.cookieSize;
 data.backgroundTheme = ModState.backgroundTheme;
 });

 /* =========================================================
 SAVE BLOCKING
 ========================================================= */
 let originalSaveGame = null;
 let originalSaveToSlot = null;
 let saveBlockActive = false;

 function activateCheats() {
 if (ModState.cheatsActive) return;
 ModState.cheatsActive = true;
 blockAllSaves();
 showCheatWarning();
 API.notify('⚠️ CHEATS ACTIVATED - All saving disabled! Restart game to save again.', 'error', 8000);
 }

 function blockAllSaves() {
 if (saveBlockActive) return;
 saveBlockActive = true;

 if (window.GameUI && !originalSaveGame) {
 originalSaveGame = window.GameUI.saveGame;
 window.GameUI.saveGame = function() {
 if (ModState.cheatsActive) {
 this.notify('🚫 SAVE BLOCKED - Cheats are active!', 'error', 3000);
 return false;
 }
 return originalSaveGame.apply(this, arguments);
 };
 }

 if (!originalSaveToSlot) {
 originalSaveToSlot = API.saveToSlot.bind(API);
 API.saveToSlot = function(slot) {
 if (ModState.cheatsActive) {
 API.notify('🚫 SAVE BLOCKED - Cheats are active!', 'error', 3000);
 return false;
 }
 return originalSaveToSlot(slot);
 };
 }

 try {
 const originalSetItem = localStorage.setItem.bind(localStorage);
 localStorage.setItem = function(key, value) {
 if (ModState.cheatsActive && (key === 'cookieClickerSave' || key.startsWith('cookieClickerSave_slot_'))) {
 return;
 }
 return originalSetItem(key, value);
 };
 } catch(e) {}

 API.addHook('beforeSave', () => {
 if (ModState.cheatsActive) {
 API.notify('🚫 SAVE BLOCKED - Cheats are active!', 'error', 2000);
 return false;
 }
 }, 1000);

 window.addEventListener('beforeunload', (e) => {
 if (ModState.cheatsActive) {
 e.preventDefault();
 e.returnValue = 'You have active cheats. Your progress will NOT be saved.';
 return e.returnValue;
 }
 }, { capture: true });

 document.addEventListener('visibilitychange', (e) => {
 if (document.hidden && ModState.cheatsActive) {
 e.stopImmediatePropagation();
 }
 }, { capture: true });

 const topSaveBtn = document.getElementById('top-save-btn');
 if (topSaveBtn) {
 topSaveBtn.disabled = true;
 topSaveBtn.style.opacity = '0.4';
 topSaveBtn.style.filter = 'grayscale(1)';
 topSaveBtn.title = 'Save disabled - Cheats active';
 }
 }

 function showCheatWarning() {
 let banner = document.getElementById('mod-cheat-banner');
 if (!banner) {
 banner = document.createElement('div');
 banner.id = 'mod-cheat-banner';
 document.body.appendChild(banner);
 }
 banner.innerHTML = `⚠️ CHEATS ACTIVE • ALL SAVING DISABLED • RESTART GAME TO SAVE AGAIN`;
 banner.style.display = 'flex';
 }

 /* =========================================================
 COOKIE THEME SYSTEM
 ========================================================= */
 function applyCookieTheme() {
 if (window.SquishyCookiePlugin) {
 window.SquishyCookiePlugin.setTheme(ModState.cookieTheme);
 }
 }

 function applyCookieSize() {
 const cookie = document.getElementById('cookie');
 if (cookie) {
 cookie.style.transform = `scale(${ModState.cookieSize})`;
 }
 }

 function applyBackgroundTheme() {
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;

 const existing = document.getElementById('mod-bg-theme');
 if (existing) existing.remove();

 if (ModState.backgroundTheme === 'default') return;

 const themes = {
 'space': 'linear-gradient(180deg, #000 0%, #000033 50%, #191970 100%)',
 'underwater': 'linear-gradient(180deg, #006994 0%, #003366 50%, #001a33 100%)',
 'forest': 'linear-gradient(180deg, #228B22 0%, #006400 50%, #003300 100%)',
 'sunset': 'linear-gradient(180deg, #FF4500 0%, #FF8C00 30%, #FFD700 70%, #87CEEB 100%)',
 'candy': 'linear-gradient(180deg, #FFB6C1 0%, #FF69B4 50%, #FF1493 100%)',
 'matrix': 'linear-gradient(180deg, #000 0%, #001a00 50%, #000 100%)',
 'lavender': 'linear-gradient(180deg, #E6E6FA 0%, #B19CD9 50%, #9370DB 100%)',
 'midnight': 'linear-gradient(180deg, #191970 0%, #000033 50%, #000 100%)',
 'fire': 'linear-gradient(180deg, #8B0000 0%, #FF4500 50%, #FFD700 100%)',
 };

 if (themes[ModState.backgroundTheme]) {
 const style = document.createElement('style');
 style.id = 'mod-bg-theme';
 style.textContent = `#tab-cookie { background: ${themes[ModState.backgroundTheme]} !important; }`;
 document.head.appendChild(style);
 }
 }

 /* =========================================================
 CHEAT IMPLEMENTATIONS
 ========================================================= */
 function applyCheats() {
 API.addHook('beforeBuyBuilding', (data) => {
 if (ModState.cheats.freeBuildings) { data.cost = 0; activateCheats(); }
 return data;
 });
 API.addHook('beforeAddCookies', (amount) => {
 if (ModState.cheats.infiniteCookies) { activateCheats(); return amount * 1000; }
 return amount;
 });
 API.addHook('calculateClickPower', (power) => {
 let result = power;
 if (ModState.cheats.megaClick) { activateCheats(); result *= 1000000; }
 result *= ModState.cheats.clickMultiplier;
 if (ModState.cheats.clickMultiplier > 1) activateCheats();
 return result;
 });
 API.addHook('calculateCPS', (cps) => {
 let result = cps * ModState.cheats.cpsMultiplier;
 if (ModState.cheats.cpsMultiplier > 1) activateCheats();
 return result;
 });
 }

 let autoClickInterval = null;
 function updateAutoClick() {
 if (autoClickInterval) clearInterval(autoClickInterval);
 if (ModState.cheats.autoClick) {
 activateCheats();
 autoClickInterval = setInterval(() => {
 const cookie = document.getElementById('cookie');
 if (cookie) {
 const rect = cookie.getBoundingClientRect();
 API.doClick(rect.left + rect.width/2, rect.top + rect.height/2);
 }
 }, 1000 / ModState.cheats.autoClickSpeed);
 }
 }

 let fastForwardInterval = null;
 function updateFastForward() {
 if (fastForwardInterval) clearInterval(fastForwardInterval);
 if (ModState.cheats.fastForward) {
 activateCheats();
 fastForwardInterval = setInterval(() => {
 const gain = API.getCPS() * ModState.cheats.fastForwardSpeed;
 if (gain > 0) API.addCookies(gain);
 }, 1000);
 }
 }

 let goldenRainInterval = null;
 function updateGoldenRain() {
 if (goldenRainInterval) clearInterval(goldenRainInterval);
 if (ModState.cheats.goldenRain) {
 activateCheats();
 goldenRainInterval = setInterval(() => {
 if (window.GameUI) window.GameUI.spawnGoldenCookie();
 }, 2000);
 }
 }

 let antiIdleInterval = null;
 function updateAntiIdle() {
 if (antiIdleInterval) clearInterval(antiIdleInterval);
 if (ModState.cheats.antiIdle) {
 activateCheats();
 antiIdleInterval = setInterval(() => {
 const event = new Event('mousemove');
 document.dispatchEvent(event);
 }, 30000);
 }
 }

 let debugOverlay = null;
 function updateDebugOverlay() {
 if (debugOverlay) {
 debugOverlay.remove();
 debugOverlay = null;
 }
 if (ModState.cheats.debugOverlay) {
 activateCheats();
 debugOverlay = document.createElement('div');
 debugOverlay.id = 'mod-debug-overlay';
 debugOverlay.style.cssText = `
 position: fixed;
 top: calc(56px + env(safe-area-inset-top));
 left: 8px;
 background: rgba(0,0,0,0.8);
 color: #0f0;
 padding: 8px;
 border-radius: 6px;
 font-family: monospace;
 font-size: 10px;
 z-index: 1500;
 pointer-events: none;
 border: 1px solid #0f0;
 line-height: 1.4;
 `;
 document.body.appendChild(debugOverlay);
 setInterval(() => {
 if (!ModState.cheats.debugOverlay) return;
 const S = API.getState();
 debugOverlay.innerHTML = `
 FPS: ${window.PerformanceOptimizer?.getFPS?.() || 60}<br>
 Cookies: ${API.formatNumber(S.cookies)}<br>
 CPS: ${API.formatNumber(S.cps)}<br>
 Click: ${API.formatNumber(API.getClickPower())}<br>
 Buildings: ${Object.values(S.buildings).reduce((a,b)=>a+b.count,0)}<br>
 Plugins: ${window.__loadedPlugins?.length || 0}<br>
 Cheats: ${ModState.cheatsActive ? 'YES' : 'NO'}
 `;
 }, 500);
 }
 }

 function updateVisuals() {
 document.body.classList.toggle('mod-rainbow', ModState.cheats.rainbowMode);
 document.body.classList.toggle('mod-matrix', ModState.cheats.matrixMode);
 document.body.classList.toggle('mod-disco', ModState.cheats.discoMode);
 if (ModState.cheats.rainbowMode || ModState.cheats.matrixMode || ModState.cheats.discoMode) {
 activateCheats();
 }
 }

 applyCheats();

 /* =========================================================
 UI
 ========================================================= */
 const ModUI = {
 initialized: false,

 init() {
 if (this.initialized) return;
 this.initialized = true;

 API.addStyle(`
 #mod-cheat-banner {
 display: none;
 position: fixed;
 top: calc(48px + env(safe-area-inset-top));
 left: 0; right: 0;
 background: linear-gradient(90deg, #ff0040 0%, #8b0000 50%, #ff0040 100%);
 background-size: 200% 100%;
 color: #fff;
 padding: 8px 14px;
 font-family: 'Impact', sans-serif;
 font-size: 12px;
 letter-spacing: 1.5px;
 text-transform: uppercase;
 text-align: center;
 z-index: 999;
 box-shadow: 0 0 20px rgba(255,0,64,0.6);
 animation: cheatBannerSlide 3s linear infinite;
 align-items: center;
 justify-content: center;
 }
 @keyframes cheatBannerSlide {
 0% { background-position: 0% 50%; }
 100% { background-position: 200% 50%; }
 }

 #mod-menu-toggle {
 position: fixed;
 bottom: calc(140px + env(safe-area-inset-bottom));
 right: 12px;
 width: 50px; height: 50px;
 border-radius: 50%;
 background: linear-gradient(135deg, #ff0080 0%, #7928ca 100%);
 border: 2px solid #fff;
 color: #fff;
 font-size: 22px;
 display: none;
 align-items: center;
 justify-content: center;
 box-shadow: 0 0 20px rgba(255,0,128,0.6), 0 4px 12px rgba(0,0,0,0.5);
 cursor: pointer;
 z-index: 160;
 animation: mayoPulse 2s ease-in-out infinite;
 }
 #mod-menu-toggle.unlocked { display: flex; }
 @keyframes mayoPulse {
 0%, 100% { box-shadow: 0 0 20px rgba(255,0,128,0.6), 0 4px 12px rgba(0,0,0,0.5); }
 50% { box-shadow: 0 0 35px rgba(255,0,128,0.9), 0 4px 12px rgba(0,0,0,0.5); }
 }

 #mod-menu-overlay {
 display: none;
 position: fixed;
 inset: 0;
 background: rgba(0,0,0,0.7);
 backdrop-filter: blur(6px);
 z-index: 3000;
 align-items: center;
 justify-content: center;
 }
 #mod-menu-overlay.active { display: flex; }

 #mod-menu {
 width: min(420px, 95vw);
 max-height: 85vh;
 background: linear-gradient(135deg, rgba(20,10,30,0.97) 0%, rgba(40,20,60,0.97) 100%);
 border: 2px solid #ff0080;
 border-radius: 12px;
 box-shadow: 0 0 40px rgba(255,0,128,0.4), 0 0 80px rgba(121,40,202,0.3);
 overflow: hidden;
 display: flex;
 flex-direction: column;
 animation: mayoSlide 0.3s ease-out;
 font-family: 'Arial', sans-serif;
 }
 @keyframes mayoSlide {
 from { transform: scale(0.8) translateY(-30px); opacity: 0; }
 to { transform: scale(1) translateY(0); opacity: 1; }
 }

 .mod-header {
 background: linear-gradient(90deg, #ff0080 0%, #7928ca 50%, #00d4ff 100%);
 background-size: 200% 100%;
 padding: 14px 18px;
 border-bottom: 2px solid #fff;
 position: relative;
 overflow: hidden;
 animation: headerGradient 3s linear infinite;
 }
 @keyframes headerGradient {
 0% { background-position: 0% 50%; }
 100% { background-position: 200% 50%; }
 }
 .mod-title {
 font-family: 'Impact', 'Arial Black', sans-serif;
 font-size: 24px;
 font-weight: 900;
 color: #fff;
 text-shadow: 2px 2px 0 #000, 0 0 10px rgba(255,255,255,0.8);
 letter-spacing: 3px;
 text-transform: uppercase;
 }
 .mod-subtitle {
 font-size: 10px;
 color: rgba(255,255,255,0.9);
 letter-spacing: 2px;
 text-transform: uppercase;
 margin-top: 2px;
 }
 .mod-close {
 position: absolute;
 top: 10px; right: 10px;
 width: 28px; height: 28px;
 background: rgba(0,0,0,0.5);
 border: 1px solid #fff;
 border-radius: 50%;
 color: #fff;
 font-size: 16px;
 font-weight: bold;
 cursor: pointer;
 display: flex;
 align-items: center;
 justify-content: center;
 }
 .mod-close:active { transform: scale(0.9); }

 .mod-categories {
 display: flex;
 background: rgba(0,0,0,0.5);
 border-bottom: 1px solid rgba(255,0,128,0.5);
 overflow-x: auto;
 scrollbar-width: none;
 }
 .mod-categories::-webkit-scrollbar { display: none; }
 .mod-cat-btn {
 flex-shrink: 0;
 padding: 10px 12px;
 background: transparent;
 border: none;
 color: rgba(255,255,255,0.6);
 font-size: 10px;
 font-weight: bold;
 text-transform: uppercase;
 letter-spacing: 1px;
 cursor: pointer;
 border-bottom: 2px solid transparent;
 transition: all 0.2s;
 white-space: nowrap;
 }
 .mod-cat-btn.active {
 color: #fff;
 border-bottom-color: #ff0080;
 background: linear-gradient(180deg, rgba(255,0,128,0.2) 0%, transparent 100%);
 text-shadow: 0 0 8px rgba(255,0,128,0.8);
 }

 .mod-options {
 flex: 1;
 overflow-y: auto;
 padding: 10px;
 max-height: 55vh;
 }
 .mod-option {
 display: flex;
 justify-content: space-between;
 align-items: center;
 padding: 10px 12px;
 margin-bottom: 6px;
 background: rgba(255,255,255,0.05);
 border: 1px solid rgba(255,0,128,0.3);
 border-radius: 6px;
 transition: all 0.15s;
 gap: 10px;
 }
 .mod-option:hover {
 background: rgba(255,0,128,0.1);
 border-color: #ff0080;
 }
 .mod-option-label {
 color: #fff;
 font-size: 13px;
 font-weight: 600;
 display: flex;
 align-items: center;
 gap: 8px;
 flex: 1;
 min-width: 0;
 }
 .mod-option-label .opt-icon { font-size: 18px; flex-shrink: 0; }
 .mod-option-desc {
 color: rgba(255,255,255,0.5);
 font-size: 10px;
 margin-top: 2px;
 }

 .mod-toggle {
 position: relative;
 width: 48px; height: 24px;
 background: rgba(0,0,0,0.5);
 border: 1px solid rgba(255,255,255,0.3);
 border-radius: 12px;
 cursor: pointer;
 transition: all 0.2s;
 flex-shrink: 0;
 }
 .mod-toggle::after {
 content: "";
 position: absolute;
 top: 2px; left: 2px;
 width: 18px; height: 18px;
 background: #fff;
 border-radius: 50%;
 transition: all 0.2s;
 }
 .mod-toggle.on {
 background: linear-gradient(90deg, #ff0080 0%, #7928ca 100%);
 border-color: #ff0080;
 box-shadow: 0 0 10px rgba(255,0,128,0.6);
 }
 .mod-toggle.on::after { left: 26px; }

 .mod-slider-wrap {
 display: flex;
 align-items: center;
 gap: 8px;
 flex-shrink: 0;
 }
 .mod-slider {
 width: 100px; height: 4px;
 background: rgba(255,255,255,0.2);
 border-radius: 2px;
 position: relative;
 cursor: pointer;
 }
 .mod-slider-fill {
 position: absolute;
 top: 0; left: 0;
 height: 100%;
 background: linear-gradient(90deg, #ff0080, #7928ca);
 border-radius: 2px;
 }
 .mod-slider-thumb {
 position: absolute;
 top: 50%;
 width: 14px; height: 14px;
 background: #fff;
 border: 2px solid #ff0080;
 border-radius: 50%;
 transform: translate(-50%, -50%);
 }
 .mod-slider-value {
 color: #ff0080;
 font-size: 11px;
 font-weight: bold;
 min-width: 30px;
 text-align: right;
 }

 .mod-action-btn {
 padding: 6px 14px;
 background: linear-gradient(135deg, #ff0080 0%, #7928ca 100%);
 border: 1px solid #fff;
 border-radius: 4px;
 color: #fff;
 font-size: 11px;
 font-weight: bold;
 text-transform: uppercase;
 cursor: pointer;
 flex-shrink: 0;
 }
 .mod-action-btn:active { transform: scale(0.95); }
 .mod-action-btn.danger {
 background: linear-gradient(135deg, #ff0040 0%, #8b0000 100%);
 }

 .mod-theme-grid {
 display: grid;
 grid-template-columns: repeat(3, 1fr);
 gap: 6px;
 margin-top: 8px;
 }
 .mod-theme-btn {
 padding: 8px 4px;
 background: rgba(0,0,0,0.4);
 border: 2px solid rgba(255,255,255,0.2);
 border-radius: 6px;
 color: #fff;
 font-size: 10px;
 cursor: pointer;
 text-align: center;
 transition: all 0.2s;
 }
 .mod-theme-btn.active {
 border-color: #ffd700;
 background: rgba(255,215,0,0.2);
 box-shadow: 0 0 10px rgba(255,215,0,0.5);
 }
 .mod-theme-btn .theme-preview {
 width: 30px; height: 30px;
 border-radius: 50%;
 margin: 0 auto 4px;
 border: 1px solid rgba(255,255,255,0.3);
 }
 .mod-theme-btn:active { transform: scale(0.95); }

 .mod-footer {
 padding: 8px 14px;
 background: rgba(0,0,0,0.5);
 border-top: 1px solid rgba(255,0,128,0.3);
 color: rgba(255,255,255,0.5);
 font-size: 10px;
 text-align: center;
 }

 body.mod-rainbow #cookie {
 animation: mayoRainbow 3s linear infinite !important;
 }
 @keyframes mayoRainbow {
 0% { filter: hue-rotate(0deg); }
 100% { filter: hue-rotate(360deg); }
 }
 body.mod-matrix #tab-cookie { background: #000 !important; }
 body.mod-disco #tab-cookie { animation: mayoDisco 0.5s linear infinite !important; }
 @keyframes mayoDisco {
 0% { background: #ff0080; }
 25% { background: #00d4ff; }
 50% { background: #7928ca; }
 75% { background: #00ff88; }
 100% { background: #ff0080; }
 }

 #secret-code-input {
 position: fixed;
 bottom: calc(76px + env(safe-area-inset-bottom));
 left: 12px;
 width: 40px; height: 40px;
 background: transparent;
 border: none;
 color: transparent;
 caret-color: transparent;
 z-index: 50;
 opacity: 0.01;
 }
 `);

 // Toggle button
 const toggle = document.createElement('button');
 toggle.id = 'mod-menu-toggle';
 toggle.innerHTML = '🎮';
 toggle.title = 'Mod Menu';
 toggle.addEventListener('click', () => this.toggle());
 document.body.appendChild(toggle);

 // Secret code input
 const codeInput = document.createElement('input');
 codeInput.id = 'secret-code-input';
 codeInput.type = 'text';
 codeInput.autocomplete = 'off';
 document.body.appendChild(codeInput);

 codeInput.addEventListener('input', (e) => {
 if (e.target.value === SECRET_CODE) {
 API.getPluginData('mod-menu').forceUnlocked = true;
 API.notify('🎮 Secret code accepted! Mod Menu unlocked!', 'success', 5000);
 e.target.value = '';
 this.checkUnlock();
 this.toggle();
 } else if (e.target.value.length > 4) {
 e.target.value = '';
 }
 });

 // Menu overlay
 const overlay = document.createElement('div');
 overlay.id = 'mod-menu-overlay';
 overlay.innerHTML = `
 <div id="mod-menu">
 <div class="mod-header">
 <div class="mod-title">MAYO MENU</div>
 <div class="mod-subtitle">Cookie Clicker Edition v4.0</div>
 <button class="mod-close" id="mod-close-btn">✕</button>
 </div>
 <div class="mod-categories" id="mod-categories"></div>
 <div class="mod-options" id="mod-options"></div>
 <div class="mod-footer" id="mod-status">READY • UNLOCKED</div>
 </div>
 `;
 document.body.appendChild(overlay);

 overlay.addEventListener('click', (e) => {
 if (e.target.id === 'mod-menu-overlay') this.close();
 });
 document.getElementById('mod-close-btn').addEventListener('click', () => this.close());

 this.renderCategories();
 this.checkUnlock();
 setInterval(() => this.checkUnlock(), 1000);
 this.addToHamburgerMenu();
 },

 addToHamburgerMenu() {
 const waitForMenu = () => {
 const menu = document.getElementById('mobile-menu');
 if (!menu) { setTimeout(waitForMenu, 200); return; }
 const firstBtn = menu.querySelector('.mobile-menu-btn');
 if (firstBtn && !document.getElementById('mod-menu-hamburger-btn')) {
 const btn = document.createElement('button');
 btn.id = 'mod-menu-hamburger-btn';
 btn.className = 'mobile-menu-btn';
 btn.innerHTML = '🎮 Mod Menu <span style="opacity:0.6;font-size:11px">(Locked)</span>';
 btn.style.background = 'linear-gradient(180deg, #ff0080 0%, #7928ca 100%)';
 btn.style.borderColor = '#fff';
 btn.addEventListener('click', () => {
 document.getElementById('mobile-menu-overlay').classList.remove('active');
 setTimeout(() => {
 if (!isUnlocked()) {
 API.notify(`🔒 Mod Menu locked. Unlock via skill tree (${UNLOCK_COST} HC) or enter code "${SECRET_CODE}".`, 'error', 5000);
 return;
 }
 this.toggle();
 }, 200);
 });
 firstBtn.parentNode.insertBefore(btn, firstBtn);

 setInterval(() => {
 const btn = document.getElementById('mod-menu-hamburger-btn');
 if (btn) {
 btn.innerHTML = isUnlocked()
 ? '🎮 Mod Menu <span style="opacity:0.7;font-size:11px">(Unlocked)</span>'
 : '🎮 Mod Menu <span style="opacity:0.6;font-size:11px">(Locked)</span>';
 }
 }, 1000);
 }
 };
 waitForMenu();
 },

 checkUnlock() {
 const toggle = document.getElementById('mod-menu-toggle');
 if (!toggle) return;
 toggle.classList.toggle('unlocked', isUnlocked());
 },

 toggle() {
 if (!isUnlocked()) {
 API.notify(`🔒 Mod Menu locked. Unlock via skill tree (${UNLOCK_COST} HC) or enter code "${SECRET_CODE}".`, 'error', 5000);
 return;
 }
 ModState.open = !ModState.open;
 document.getElementById('mod-menu-overlay').classList.toggle('active', ModState.open);
 if (ModState.open) {
 this.renderOptions();
 if (ModState.cheatsActive) {
 this.updateStatus('⚠️ CHEATS ACTIVE - SAVE DISABLED');
 }
 }
 },

 close() {
 ModState.open = false;
 document.getElementById('mod-menu-overlay').classList.remove('active');
 if (ModState.cheatsActive) {
 API.notify('⚠️ Game must be restarted to enable saving again.', 'error', 6000);
 }
 },

 categories: [
 { id: 'player', name: '👤 Player' },
 { id: 'world', name: '🌍 World' },
 { id: 'golden', name: '✨ Golden' },
 { id: 'buildings', name: '🏛️ Buildings' },
 { id: 'cookie', name: '🍪 Cookie' },
 { id: 'visual', name: '🎨 Visual' },
 { id: 'tools', name: '🛠️ Tools' },
 ],

 renderCategories() {
 const container = document.getElementById('mod-categories');
 if (!container) return;
 container.innerHTML = '';
 this.categories.forEach(cat => {
 const btn = document.createElement('button');
 btn.className = 'mod-cat-btn' + (cat.id === ModState.category ? ' active' : '');
 btn.textContent = cat.name;
 btn.addEventListener('click', () => {
 ModState.category = cat.id;
 this.renderCategories();
 this.renderOptions();
 });
 container.appendChild(btn);
 });
 },

 renderOptions() {
 const container = document.getElementById('mod-options');
 if (!container) return;
 container.innerHTML = '';

 const options = this.getOptionsForCategory(ModState.category);
 options.forEach(opt => {
 const row = document.createElement('div');
 row.className = 'mod-option';

 const label = document.createElement('div');
 label.style.flex = '1';
 label.style.minWidth = '0';
 label.innerHTML = `
 <div class="mod-option-label"><span class="opt-icon">${opt.icon}</span> ${opt.name}</div>
 ${opt.desc ? `<div class="mod-option-desc">${opt.desc}</div>` : ''}
 `;
 row.appendChild(label);

 const control = document.createElement('div');
 control.style.display = 'flex';
 control.style.alignItems = 'center';
 control.style.gap = '8px';
 control.style.flexShrink = '0';

 if (opt.type === 'toggle') {
 const toggle = document.createElement('div');
 toggle.className = 'mod-toggle' + (ModState.cheats[opt.key] ? ' on' : '');
 toggle.addEventListener('click', () => {
 ModState.cheats[opt.key] = !ModState.cheats[opt.key];
 toggle.classList.toggle('on', ModState.cheats[opt.key]);
 if (opt.onChange) opt.onChange(ModState.cheats[opt.key]);
 this.updateStatus(`${opt.name}: ${ModState.cheats[opt.key] ? 'ON' : 'OFF'}`);
 });
 control.appendChild(toggle);
 } else if (opt.type === 'slider') {
 const wrap = document.createElement('div');
 wrap.className = 'mod-slider-wrap';
 const slider = document.createElement('div');
 slider.className = 'mod-slider';
 const fill = document.createElement('div');
 fill.className = 'mod-slider-fill';
 const thumb = document.createElement('div');
 thumb.className = 'mod-slider-thumb';
 slider.appendChild(fill);
 slider.appendChild(thumb);
 const valueLabel = document.createElement('div');
 valueLabel.className = 'mod-slider-value';

 const updateSlider = (percent) => {
 const val = opt.min + (opt.max - opt.min) * percent;
 const displayVal = opt.step === 1 ? Math.round(val) : val.toFixed(2);
 if (opt.key) {
 ModState.cheats[opt.key] = displayVal;
 } else if (opt.stateKey) {
 ModState[opt.stateKey] = displayVal;
 }
 fill.style.width = (percent * 100) + '%';
 thumb.style.left = (percent * 100) + '%';
 valueLabel.textContent = displayVal + (opt.suffix || '');
 if (opt.onChange) opt.onChange(displayVal);
 };
 const initialPercent = ((opt.key ? ModState.cheats[opt.key] : ModState[opt.stateKey]) - opt.min) / (opt.max - opt.min);
 updateSlider(initialPercent);
 slider.addEventListener('click', (e) => {
 const rect = slider.getBoundingClientRect();
 const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
 updateSlider(percent);
 });
 wrap.appendChild(slider);
 wrap.appendChild(valueLabel);
 control.appendChild(wrap);
 } else if (opt.type === 'button') {
 const btn = document.createElement('button');
 btn.className = 'mod-action-btn' + (opt.danger ? ' danger' : '');
 btn.textContent = opt.label;
 btn.addEventListener('click', () => {
 opt.action();
 this.updateStatus(opt.label + ' executed');
 });
 control.appendChild(btn);
 } else if (opt.type === 'themeGrid') {
 control.remove();
 row.style.flexDirection = 'column';
 row.style.alignItems = 'stretch';
 const grid = document.createElement('div');
 grid.className = 'mod-theme-grid';
 opt.themes.forEach(theme => {
 const btn = document.createElement('button');
 btn.className = 'mod-theme-btn' + (ModState[opt.stateKey] === theme.id ? ' active' : '');
 const preview = theme.preview || '#888';
 btn.innerHTML = `
 <div class="theme-preview" style="background:${preview}"></div>
 ${theme.name}
 `;
 btn.addEventListener('click', () => {
 ModState[opt.stateKey] = theme.id;
 if (opt.onChange) opt.onChange(theme.id);
 grid.querySelectorAll('.mod-theme-btn').forEach(b => b.classList.remove('active'));
 btn.classList.add('active');
 this.updateStatus(`${opt.name}: ${theme.name}`);
 });
 grid.appendChild(btn);
 });
 row.appendChild(grid);
 }

 if (opt.type !== 'themeGrid') {
 row.appendChild(control);
 }
 container.appendChild(row);
 });
 },

 getOptionsForCategory(cat) {
 const cookieThemes = window.SquishyCookiePlugin?.listThemes?.() || [
 { id: 'classic', name: 'Classic' },
 ];

 const themePreviews = {
 classic: 'radial-gradient(circle, #e8b888, #6b4423)',
 golden: 'radial-gradient(circle, #ffd700, #8b6914)',
 rainbow: 'conic-gradient(red, orange, yellow, green, blue, indigo, violet)',
 galaxy: 'radial-gradient(circle, #a020f0, #000033)',
 lava: 'radial-gradient(circle, #ff4500, #2a0000)',
 ice: 'radial-gradient(circle, #e0ffff, #191970)',
 neon: 'radial-gradient(circle, #00ffff, #000)',
 candy: 'radial-gradient(circle, #ff69b4, #c71585)',
 zombie: 'radial-gradient(circle, #556b2f, #1a2a1a)',
 chocolate: 'radial-gradient(circle, #3e2723, #0a0503)',
 pixel: 'repeating-linear-gradient(0deg, #c89060 0 8px, #a07040 8px 16px)',
 cosmic: 'radial-gradient(circle, #000099, #000)',
 };

 const opts = {
 player: [
 { key: 'godMode', name: 'God Mode', icon: '🛡️', desc: 'Cannot lose cookies', type: 'toggle' },
 { key: 'infiniteCookies', name: 'Infinite Cookies', icon: '♾️', desc: '1000x cookie gain', type: 'toggle' },
 { key: 'megaClick', name: 'Mega Click', icon: '💥', desc: '1,000,000x click power', type: 'toggle' },
 { key: 'clickMultiplier', name: 'Click Multiplier', icon: '👆', desc: 'Multiply click power', type: 'slider', min: 1, max: 1000, step: 1 },
 { key: 'cpsMultiplier', name: 'CPS Multiplier', icon: '⚡', desc: 'Multiply all CpS', type: 'slider', min: 1, max: 1000, step: 1 },
 { key: 'autoClick', name: 'Auto Clicker', icon: '🤖', desc: 'Automatically clicks', type: 'toggle', onChange: () => updateAutoClick() },
 { key: 'autoClickSpeed', name: 'Click Speed', icon: '⚡', desc: 'Clicks per second', type: 'slider', min: 1, max: 100, step: 1, onChange: () => updateAutoClick() },
 { key: 'antiIdle', name: 'Anti-Idle', icon: '🔓', desc: 'Prevent idle timeout', type: 'toggle', onChange: () => updateAntiIdle() },
 { key: 'debugOverlay', name: 'Debug Overlay', icon: '🐛', desc: 'Show debug info', type: 'toggle', onChange: () => updateDebugOverlay() },
 ],
 world: [
 { key: 'fastForward', name: 'Fast Forward', icon: '⏩', desc: 'Speed up time', type: 'toggle', onChange: () => updateFastForward() },
 { key: 'fastForwardSpeed', name: 'FF Speed', icon: '🚀', desc: 'Multiplier', type: 'slider', min: 2, max: 100, step: 1 },
 { type: 'button', name: 'Add 1M Cookies', icon: '💰', label: 'ADD', action: () => { API.addCookies(1000000); activateCheats(); } },
 { type: 'button', name: 'Add 1B Cookies', icon: '💎', label: 'ADD', action: () => { API.addCookies(1000000000); activateCheats(); } },
 { type: 'button', name: 'Add 1T Cookies', icon: '🌟', label: 'ADD', action: () => { API.addCookies(1000000000000); activateCheats(); } },
 { type: 'button', name: 'Add 1Qa Cookies', icon: '💫', label: 'ADD', action: () => { API.addCookies(1e15); activateCheats(); } },
 ],
 golden: [
 { key: 'goldenRain', name: 'Golden Rain', icon: '🌧️', desc: 'Constant golden cookies', type: 'toggle', onChange: () => updateGoldenRain() },
 { key: 'alwaysLucky', name: 'Always Lucky', icon: '🍀', desc: 'Always get lucky', type: 'toggle' },
 { type: 'button', name: 'Spawn Golden', icon: '✨', label: 'SPAWN', action: () => window.GameUI?.spawnGoldenCookie() },
 { type: 'button', name: 'Click Golden', icon: '👆', label: 'CLICK', action: () => API.clickGoldenCookie() },
 { type: 'button', name: 'Spawn 10 Goldens', icon: '🌟', label: 'SPAWN 10', action: () => {
 for (let i = 0; i < 10; i++) setTimeout(() => window.GameUI?.spawnGoldenCookie(), i * 200);
 activateCheats();
 }},
 { type: 'button', name: 'Trigger Frenzy', icon: '🔥', label: 'FRENZY', action: () => {
 API.registerEffect({ name: 'Frenzy', type: 'cps', multiplier: 7, duration: 77000, icon: '🔥' });
 activateCheats();
 }},
 ],
 buildings: [
 { key: 'freeBuildings', name: 'Free Buildings', icon: '🆓', desc: 'All buildings cost 0', type: 'toggle' },
 { type: 'button', name: 'Max All Buildings', icon: '🏛️', label: 'MAX', action: () => {
 API.listBuildings().forEach(b => { window.CookieState.buildings[b.id].count = 100; });
 API.recalculateCPS();
 window.GameUI?.refreshAll();
 activateCheats();
 }},
 { type: 'button', name: '+10 Each', icon: '➕', label: 'ADD', action: () => {
 API.listBuildings().forEach(b => { window.CookieState.buildings[b.id].count += 10; });
 API.recalculateCPS();
 window.GameUI?.refreshAll();
 activateCheats();
 }},
 { type: 'button', name: '+100 Each', icon: '⏫', label: 'ADD', action: () => {
 API.listBuildings().forEach(b => { window.CookieState.buildings[b.id].count += 100; });
 API.recalculateCPS();
 window.GameUI?.refreshAll();
 activateCheats();
 }},
 ],
 cookie: [
 {
 name: 'Cookie Theme', icon: '🎨', desc: 'Change cookie appearance',
 type: 'themeGrid', stateKey: 'cookieTheme',
 themes: cookieThemes.map(t => ({
 id: t.id,
 name: t.name,
 preview: themePreviews[t.id] || '#888'
 })),
 onChange: (themeId) => {
 ModState.cookieTheme = themeId;
 applyCookieTheme();
 }
 },
 {
 name: 'Cookie Size', icon: '📏', desc: 'Scale the cookie',
 type: 'slider', stateKey: 'cookieSize',
 min: 0.3, max: 3, step: 0.1, suffix: 'x',
 onChange: (val) => {
 ModState.cookieSize = val;
 applyCookieSize();
 }
 },
 {
 name: 'Background', icon: '🖼️', desc: 'Change background theme',
 type: 'themeGrid', stateKey: 'backgroundTheme',
 themes: [
 { id: 'default', name: 'Default', preview: 'linear-gradient(180deg, #87ceeb, #fff8e7)' },
 { id: 'space', name: 'Space', preview: 'linear-gradient(180deg, #000, #191970)' },
 { id: 'underwater', name: 'Ocean', preview: 'linear-gradient(180deg, #006994, #001a33)' },
 { id: 'forest', name: 'Forest', preview: 'linear-gradient(180deg, #228B22, #003300)' },
 { id: 'sunset', name: 'Sunset', preview: 'linear-gradient(180deg, #FF4500, #87CEEB)' },
 { id: 'candy', name: 'Candy', preview: 'linear-gradient(180deg, #FFB6C1, #FF1493)' },
 { id: 'matrix', name: 'Matrix', preview: 'linear-gradient(180deg, #000, #001a00)' },
 { id: 'lavender', name: 'Lavender', preview: 'linear-gradient(180deg, #E6E6FA, #9370DB)' },
 { id: 'midnight', name: 'Midnight', preview: 'linear-gradient(180deg, #191970, #000)' },
 { id: 'fire', name: 'Fire', preview: 'linear-gradient(180deg, #8B0000, #FFD700)' },
 ],
 onChange: (themeId) => {
 ModState.backgroundTheme = themeId;
 applyBackgroundTheme();
 }
 },
 ],
 visual: [
 { key: 'rainbowMode', name: 'Rainbow Mode', icon: '🌈', desc: 'Cookie cycles colors', type: 'toggle', onChange: () => updateVisuals() },
 { key: 'matrixMode', name: 'Matrix Mode', icon: '💚', desc: 'Green matrix', type: 'toggle', onChange: () => updateVisuals() },
 { key: 'discoMode', name: 'Disco Mode', icon: '🕺', desc: 'Dance floor', type: 'toggle', onChange: () => updateVisuals() },
 ],
 tools: [
 { type: 'button', name: 'Recalculate CPS', icon: '⚡', label: 'RECALC', action: () => API.recalculateCPS() },
 { type: 'button', name: 'Refresh UI', icon: '🔄', label: 'REFRESH', action: () => window.GameUI?.refreshAll() },
 { type: 'button', name: 'Unlock All Achievements', icon: '🏆', label: 'UNLOCK', action: () => {
 API.listAchievements().forEach(a => API.unlockAchievement(a.id));
 activateCheats();
 }},
 { type: 'button', name: 'Unlock All Upgrades', icon: '✨', label: 'UNLOCK', action: () => {
 API.listUpgrades().forEach(u => {
 if (!window.CookieState.upgrades[u.id].purchased) {
 API.buyUpgrade(u.id);
 }
 });
 activateCheats();
 }},
 { type: 'button', name: 'Reset All Cheats', icon: '🗑️', label: 'RESET', danger: true, action: () => {
 Object.keys(ModState.cheats).forEach(k => {
 if (typeof ModState.cheats[k] === 'boolean') ModState.cheats[k] = false;
 });
 updateAutoClick(); updateFastForward(); updateGoldenRain(); updateVisuals();
 updateAntiIdle(); updateDebugOverlay();
 this.renderOptions();
 this.updateStatus('Cheats reset');
 }},
 ],
 };
 return opts[cat] || [];
 },

 updateStatus(msg) {
 const status = document.getElementById('mod-status');
 if (status) status.textContent = msg;
 },
 };

 ModUI.init();
 API.log('Mod Menu Plugin v4 initialized');

 window.ModMenuPlugin = {
 state: ModState,
 toggle: () => ModUI.toggle(),
 isUnlocked: isUnlocked,
 forceUnlock: () => { API.getPluginData('mod-menu').forceUnlocked = true; ModUI.checkUnlock(); },
 setCookieTheme: (theme) => {
 ModState.cookieTheme = theme;
 applyCookieTheme();
 },
 setBackground: (bg) => {
 ModState.backgroundTheme = bg;
 applyBackgroundTheme();
 }
 };

})();