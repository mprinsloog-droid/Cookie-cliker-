/* =========================================================
 COOKIE CLICKER - EXPANDED API SYSTEM v3.0
 All plugin APIs + 100+ new APIs for full plugin control
 ========================================================= */
(function() {
'use strict';

/* ------------ STATE ---------- */
const State = {
 cookies: 0,
 cookiesAllTime: 0,
 cookiesThisPrestige: 0,
 cookiesAllTimeAllPrestiges: 0,
 clicks: 0,
 clickPower: 1,
 cps: 0,
 globalMultiplier: 1,
 clickMultiplier: 1,
 cpsMultiplier: 1,
 prestigeLevel: 0,
 heavenlyChips: 0,
 buildings: {},
 upgrades: {},
 achievements: {},
 effects: [],
 goldenClicks: 0,
 wrinklers: [],
 dragon: { level: 0, aura: null },
 seasons: {},
 activeSeason: null,
 customCurrencies: {},
 heavenlyUpgrades: {},
 buffs: [],
 minigames: {},
 keybinds: {},
 startTime: Date.now(),
 lastSave: Date.now(),
 lastTick: Date.now(),
 _pluginData: {},
};

/* ------------ DEFAULT CONTENT ---------- */
const DEFAULT_BUILDINGS = [
 { id: 'cursor', name: 'Cursor', icon: '👆', baseCost: 15, baseCps: 0.1, desc: 'Autoclicks once every 10 seconds.' },
 { id: 'grandma', name: 'Grandma', icon: '👵', baseCost: 100, baseCps: 1, desc: 'A nice grandma to bake more cookies.' },
 { id: 'farm', name: 'Farm', icon: '🌾', baseCost: 1100, baseCps: 8, desc: 'Grows cookie plants from cookie seeds.' },
 { id: 'mine', name: 'Mine', icon: '⛏️', baseCost: 12000, baseCps: 47, desc: 'Mines out cookie dough and chocolate chips.' },
 { id: 'factory', name: 'Factory', icon: '🏭', baseCost: 130000, baseCps: 260, desc: 'Produces large quantities of cookies.' },
 { id: 'bank', name: 'Bank', icon: '🏦', baseCost: 1400000, baseCps: 1400, desc: 'Generates cookies from interest.' },
 { id: 'temple', name: 'Temple', icon: '🛕', baseCost: 20000000, baseCps: 7800, desc: 'Full of prayer and cookies.' },
 { id: 'wizard', name: 'Wizard Tower', icon: '🧙', baseCost: 330000000, baseCps: 44000, desc: 'Summons cookies with magic spells.' },
 { id: 'shipment', name: 'Shipment', icon: '🚀', baseCost: 5100000000, baseCps: 260000, desc: 'Brings in fresh cookies from the cookie planet.' },
 { id: 'alchemy', name: 'Alchemy Lab', icon: '⚗️', baseCost: 75000000000, baseCps: 1600000, desc: 'Turns gold into cookies!' },
 { id: 'portal', name: 'Portal', icon: '🌀', baseCost: 1000000000000, baseCps: 10000000, desc: 'Opens a door to the Cookieverse.' },
 { id: 'timemachine', name: 'Time Machine', icon: '⏰', baseCost: 14000000000000, baseCps: 65000000, desc: 'Brings cookies from the past.' },
];

const DEFAULT_UPGRADES = [
 { id: 'reinforced_finger', name: 'Reinforced Index Finger', icon: '☝️', cost: 100, desc: 'Click power +1', effect: { type: 'clickPower', value: 1 } },
 { id: 'carpal_tunnel', name: 'Carpal Tunnel Prevention', icon: '✋', cost: 500, desc: 'Click power x2', effect: { type: 'clickMultiplier', value: 2 } },
 { id: 'ambidextrous', name: 'Ambidextrous', icon: '👐', cost: 10000, desc: 'Click power x2', effect: { type: 'clickMultiplier', value: 2 } },
 { id: 'thousand_fingers', name: 'Thousand Fingers', icon: '🖐️', cost: 100000, desc: 'Click power x5', effect: { type: 'clickMultiplier', value: 5 } },
 { id: 'sugar_grandma', name: 'Forwards from Grandma', icon: '📧', cost: 1000, desc: 'Grandmas x2', effect: { type: 'buildingMultiplier', building: 'grandma', value: 2 } },
 { id: 'steel_plows', name: 'Steel-plowed Cookies', icon: '🚜', cost: 11000, desc: 'Farms x2', effect: { type: 'buildingMultiplier', building: 'farm', value: 2 } },
 { id: 'sugar_gas', name: 'Sugar Gas', icon: '⛽', cost: 120000, desc: 'Mines x2', effect: { type: 'buildingMultiplier', building: 'mine', value: 2 } },
 { id: 'sturdier_conveyor', name: 'Sturdier Conveyor Belts', icon: '🔧', cost: 1300000, desc: 'Factories x2', effect: { type: 'buildingMultiplier', building: 'factory', value: 2 } },
 { id: 'global_boost', name: 'Kitten Helpers', icon: '🐱', cost: 9000000, desc: 'All production x2', effect: { type: 'globalMultiplier', value: 2 } },
];

const DEFAULT_ACHIEVEMENTS = [
 { id: 'first_cookie', name: 'Wake and Bake', icon: '🍪', desc: 'Bake 1 cookie', check: s => s.cookiesAllTimeAllPrestiges >= 1 },
 { id: 'hundred', name: 'Just Wrong', icon: '💯', desc: 'Bake 100 cookies', check: s => s.cookiesAllTimeAllPrestiges >= 100 },
 { id: 'thousand', name: 'Sweet', icon: '🍬', desc: 'Bake 1,000 cookies', check: s => s.cookiesAllTimeAllPrestiges >= 1000 },
 { id: 'million', name: 'My World', icon: '🌎', desc: 'Bake 1 million cookies', check: s => s.cookiesAllTimeAllPrestiges >= 1e6 },
 { id: 'billion', name: 'So Baked', icon: '🔥', desc: 'Bake 1 billion cookies', check: s => s.cookiesAllTimeAllPrestiges >= 1e9 },
 { id: 'trillion', name: 'Freaky', icon: '👽', desc: 'Bake 1 trillion cookies', check: s => s.cookiesAllTimeAllPrestiges >= 1e12 },
 { id: 'clicker_100', name: 'Clicktastic', icon: '👆', desc: 'Click 100 times', check: s => s.clicks >= 100 },
 { id: 'clicker_1000', name: 'Clickmaster', icon: '🎯', desc: 'Click 1,000 times', check: s => s.clicks >= 1000 },
 { id: 'clicker_10000', name: 'Clickathon', icon: '🏅', desc: 'Click 10,000 times', check: s => s.clicks >= 10000 },
 { id: 'first_building', name: 'Batch Builder', icon: '🏗️', desc: 'Own 1 building', check: s => Object.values(s.buildings).some(b => b.count > 0) },
 { id: 'fifty_buildings', name: 'Builder', icon: '🏛️', desc: 'Own 50 buildings', check: s => Object.values(s.buildings).reduce((a,b)=>a+b.count,0) >= 50 },
 { id: 'hundred_buildings', name:'Architect', icon: '🌆', desc: 'Own 100 buildings', check: s => Object.values(s.buildings).reduce((a,b)=>a+b.count,0) >= 100 },
 { id: 'golden_1', name: 'Lucky', icon: '🌟', desc: 'Click 1 golden cookie', check: s => s.goldenClicks >= 1 },
 { id: 'golden_7', name: 'Golden Touch', icon: '✨', desc: 'Click 7 golden cookies', check: s => s.goldenClicks >= 7 },
 { id: 'golden_77', name: 'Midas', icon: '💫', desc: 'Click 77 golden cookies', check: s => s.goldenClicks >= 77 },
];

const DEFAULT_HEAVENLY_UPGRADES = [
 { id: 'heavenly_cookies', name: 'Heavenly Cookies', icon: '🍪', cost: 1, desc: '+1% CPS per heavenly chip', effect: { type: 'prestigeMultiplier', value: 0.01 } },
 { id: 'heavenly_click', name: 'Heavenly Click', icon: '👆', cost: 5, desc: '+5% click power per heavenly chip', effect: { type: 'prestigeClick', value: 0.05 } },
 { id: 'heavenly_luck', name: 'Heavenly Luck', icon: '🍀', cost: 10, desc: 'Golden cookies appear 10% more often', effect: { type: 'goldenFrequency', value: 0.1 } },
 { id: 'heavenly_frenzy', name: 'Heavenly Frenzy', icon: '🔥', cost: 25, desc: 'Frenzy effects are 20% stronger', effect: { type: 'frenzyBoost', value: 0.2 } },
 { id: 'heavenly_start', name: 'Heavenly Start', icon: '🎁', cost: 50, desc: 'Start each run with 100 cookies', effect: { type: 'startCookies', value: 100 } },
];

/* -- INIT STATE ---------- */
function initState() {
 DEFAULT_BUILDINGS.forEach(b => { State.buildings[b.id] = { count: 0, multiplier: 1 }; });
 DEFAULT_UPGRADES.forEach(u => { State.upgrades[u.id] = { purchased: false }; });
 DEFAULT_ACHIEVEMENTS.forEach(a => { State.achievements[a.id] = { unlocked: false }; });
 DEFAULT_HEAVENLY_UPGRADES.forEach(h => { State.heavenlyUpgrades[h.id] = { purchased: false }; });
}
initState();

/* -- REGISTRIES ---------- */
const Registries = {
 buildings: [...DEFAULT_BUILDINGS],
 upgrades: [...DEFAULT_UPGRADES],
 achievements: [...DEFAULT_ACHIEVEMENTS],
 heavenlyUpgrades: [...DEFAULT_HEAVENLY_UPGRADES],
 effects: [],
 goldenTypes: [
 { id: 'lucky', name: 'Lucky!', weight: 40, action: 'lucky' },
 { id: 'frenzy', name: 'Frenzy!', weight: 25, action: 'frenzy' },
 { id: 'click_frenzy', name: 'Click Frenzy!', weight: 15, action: 'clickFrenzy' },
 { id: 'dragon_harvest', name: 'Dragon Harvest', weight: 10, action: 'dragonHarvest' },
 { id: 'cookie_storm', name: 'Cookie Storm', weight: 10, action: 'cookieStorm' },
 ],
 seasons: [],
 wrinklers: [],
 minigames: {},
 customCurrencies: {},
 dragonAuras: [
 { id: 'none', name: 'No Aura', icon: '⭕', effect: {} },
 { id: 'earth_shatterer', name: 'Earth Shatterer', icon: '💥', effect: { buildingMultiplier: 0.1 } },
 { id: 'harvest_gas', name: 'Harvest Gas', icon: '💨', effect: { farmMultiplier: 0.5 } },
 { id: 'golden_architect', name: 'Golden Architect', icon: '🏛️', effect: { goldenFrequency: 0.25 } },
 ],
 menuTabs: [],
 panelTabs: {},
 customButtons: [],
 styles: [],
 eventListeners: {},
 eventFilters: {}, // NEW: Event filters
 hooks: {},
 plugins: new Map(), // NEW: Plugin registry
 swipeGestures: [], // NEW: Swipe gestures
 saveCallbacks: [],
 loadCallbacks: [],
 keybinds: {},
 contextMenus: {},
};

/* =========================================================
 THE API
 ========================================================= */
const CookieAPI = {
 version: '3.0.0',
 gameName: 'Cookie Clicker',

 /* -- EVENTS ---------- */
 on(event, callback) {
 if (!Registries.eventListeners[event]) Registries.eventListeners[event] = [];
 Registries.eventListeners[event].push(callback);
 return () => this.off(event, callback);
 },
 off(event, callback) {
 if (!Registries.eventListeners[event]) return;
 Registries.eventListeners[event] = Registries.eventListeners[event].filter(c => c !== callback);
 },
 emit(event, data) {
 // NEW: Apply event filters
 if (Registries.eventFilters?.[event]) {
 let filteredData = data;
 for (const filter of Registries.eventFilters[event]) {
 try {
 const result = filter(filteredData);
 if (result === false) return; // Blocked
 if (result !== undefined) filteredData = result;
 } catch(e) { console.error(`[API] Event filter error:`, e); }
 }
 data = filteredData;
 }

 const listeners = Registries.eventListeners[event] || [];
 listeners.forEach(cb => {
 try { cb(data); } catch(e) { console.error(`[API] Event ${event} error:`, e); }
 });
 },
 listEvents() { return Object.keys(Registries.eventListeners); },

 /* -- HOOKS ---------- */
 addHook(hookName, callback, priority = 0) {
 if (!Registries.hooks[hookName]) Registries.hooks[hookName] = [];
 Registries.hooks[hookName].push({ callback, priority });
 Registries.hooks[hookName].sort((a,b) => b.priority - a.priority);
 },
 removeHook(hookName, callback) {
 if (!Registries.hooks[hookName]) return;
 Registries.hooks[hookName] = Registries.hooks[hookName].filter(h => h.callback !== callback);
 },
 runHook(hookName, data) {
 const hooks = Registries.hooks[hookName] || [];
 let result = data;
 hooks.forEach(h => {
 try {
 const out = h.callback(result);
 if (out !== undefined) result = out;
 } catch(e) { console.error(`[API] Hook ${hookName} error:`, e); }
 });
 return result;
 },
 listHooks() { return Object.keys(Registries.hooks); },

 /* -- STATE ---------- */
 getState() { return JSON.parse(JSON.stringify(State)); },
 setState(newState) { Object.assign(State, newState); if (window.GameUI) window.GameUI.refreshAll(); },
 modifyState(path, value) {
 const parts = path.split('.');
 let obj = State;
 for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
 obj[parts[parts.length - 1]] = value;
 if (window.GameUI) window.GameUI.refreshAll();
 },
 getPluginData(pluginId) {
 if (!State._pluginData[pluginId]) State._pluginData[pluginId] = {};
 return State._pluginData[pluginId];
 },

 /* -- COOKIES ---------- */
 getCookies() { return State.cookies; },
 addCookies(amount) {
 amount = this.runHook('beforeAddCookies', amount);
 if (amount <= 0) return 0;
 State.cookies += amount;
 State.cookiesAllTime += amount;
 State.cookiesThisPrestige += amount;
 State.cookiesAllTimeAllPrestiges += amount;
 this.emit('cookiesChanged', { amount, total: State.cookies });
 if (window.GameUI) window.GameUI.refreshTopBar();
 return amount;
 },
 removeCookies(amount) {
 if (State.cookies < amount) return false;
 State.cookies -= amount;
 this.emit('cookiesChanged', { amount: -amount, total: State.cookies });
 if (window.GameUI) window.GameUI.refreshTopBar();
 return true;
 },
 spendCookies(amount) { return this.removeCookies(amount); },

 /* -- CPS ---------- */
 getCPS() { return State.cps; },
 recalculateCPS() {
 let cps = 0;
 Registries.buildings.forEach(b => {
 const owned = State.buildings[b.id]?.count || 0;
 const mult = State.buildings[b.id]?.multiplier || 1;
 cps += b.baseCps * owned * mult;
 });
 cps *= State.globalMultiplier * State.cpsMultiplier;
 Registries.effects.forEach(e => {
 if (e.type === 'cps' || e.type === 'global') cps *= e.multiplier;
 });
 const prestigeBonus = 1 + (State.heavenlyChips * 0.01);
 cps *= prestigeBonus;
 cps = this.runHook('calculateCPS', cps);
 State.cps = cps;
 if (window.GameUI) window.GameUI.refreshTopBar();
 },

 /* -- CLICKS ---------- */
 getClickPower() {
 let power = State.clickPower * State.clickMultiplier;
 Registries.effects.forEach(e => {
 if (e.type === 'click' || e.type === 'global') power *= e.multiplier;
 });
 const prestigeClickBonus = 1 + (State.heavenlyChips * 0.01);
 power *= prestigeClickBonus;
 power = this.runHook('calculateClickPower', power);
 return power;
 },
 doClick(x, y) {
 const power = this.getClickPower();
 const data = this.runHook('beforeClick', { power, x, y });
 this.addCookies(data.power);
 State.clicks++;
 if (window.GameUI) window.GameUI.spawnClickParticle(data.x, data.y, data.power);
 this.emit('cookieClicked', { power: data.power, x: data.x, y: data.y });
 if (window.AchievementChecker) window.AchievementChecker.checkThrottled();
 },

 /* -- BUILDINGS ---------- */
 registerBuilding(definition) {
 if (Registries.buildings.find(b => b.id === definition.id)) {
 console.warn(`[API] Building ${definition.id} already exists`);
 return false;
 }
 Registries.buildings.push(definition);
 State.buildings[definition.id] = { count: 0, multiplier: 1 };
 this.emit('buildingRegistered', definition);
 if (window.GameUI) window.GameUI.renderBuildings();
 return true;
 },
 removeBuilding(id) {
 Registries.buildings = Registries.buildings.filter(b => b.id !== id);
 delete State.buildings[id];
 this.emit('buildingRemoved', id);
 if (window.GameUI) window.GameUI.renderBuildings();
 this.recalculateCPS();
 },
 getBuilding(id) { return Registries.buildings.find(b => b.id === id); },
 modifyBuilding(id, changes) {
 const b = this.getBuilding(id);
 if (!b) return false;
 Object.assign(b, changes);
 this.emit('buildingModified', { id, changes });
 if (window.GameUI) window.GameUI.renderBuildings();
 this.recalculateCPS();
 return true;
 },
 listBuildings() { return [...Registries.buildings]; },
 getBuildingCost(id) {
 const b = this.getBuilding(id);
 if (!b) return Infinity;
 const owned = State.buildings[id]?.count || 0;
 return Math.ceil(b.baseCost * Math.pow(1.15, owned));
 },
 buyBuilding(id) {
 const cost = this.getBuildingCost(id);
 if (State.cookies < cost) return false;
 const data = this.runHook('beforeBuyBuilding', { id, cost });
 if (!this.spendCookies(data.cost)) return false;
 State.buildings[data.id].count++;
 this.recalculateCPS();
 this.emit('buildingPurchased', { id: data.id, cost: data.cost });
 if (window.GameUI) {
 window.GameUI.renderBuildings();
 window.GameUI.renderUpgrades();
 }
 if (window.AchievementChecker) window.AchievementChecker.checkThrottled();
 return true;
 },

 /* -- UPGRADES ---------- */
 registerUpgrade(definition) {
 if (Registries.upgrades.find(u => u.id === definition.id)) return false;
 Registries.upgrades.push(definition);
 State.upgrades[definition.id] = { purchased: false };
 this.emit('upgradeRegistered', definition);
 if (window.GameUI) window.GameUI.renderUpgrades();
 return true;
 },
 removeUpgrade(id) {
 Registries.upgrades = Registries.upgrades.filter(u => u.id !== id);
 delete State.upgrades[id];
 if (window.GameUI) window.GameUI.renderUpgrades();
 },
 listUpgrades() { return [...Registries.upgrades]; },
 buyUpgrade(id) {
 const u = Registries.upgrades.find(x => x.id === id);
 if (!u || State.upgrades[id].purchased) return false;
 if (State.cookies < u.cost) return false;
 if (!this.spendCookies(u.cost)) return false;
 State.upgrades[id].purchased = true;
 this.applyUpgradeEffect(u);
 this.emit('upgradePurchased', u);
 if (window.GameUI) {
 window.GameUI.renderUpgrades();
 window.GameUI.renderBuildings();
 }
 this.recalculateCPS();
 return true;
 },
 applyUpgradeEffect(u) {
 if (!u.effect) return;
 const e = u.effect;
 if (e.type === 'clickPower') State.clickPower += e.value;
 else if (e.type === 'clickMultiplier') State.clickMultiplier *= e.value;
 else if (e.type === 'globalMultiplier') State.globalMultiplier *= e.value;
 else if (e.type === 'cpsMultiplier') State.cpsMultiplier *= e.value;
 else if (e.type === 'buildingMultiplier' && State.buildings[e.building]) {
 State.buildings[e.building].multiplier *= e.value;
 }
 this.emit('upgradeEffectApplied', { upgrade: u, effect: e });
 },

 /* -- ACHIEVEMENTS ---------- */
 registerAchievement(definition) {
 if (Registries.achievements.find(a => a.id === definition.id)) return false;
 Registries.achievements.push(definition);
 State.achievements[definition.id] = { unlocked: false };
 return true;
 },
 unlockAchievement(id) {
 if (State.achievements[id]?.unlocked) return false;
 const a = Registries.achievements.find(x => x.id === id);
 if (!a) return false;
 State.achievements[id].unlocked = true;
 if (window.GameUI) window.GameUI.notify(`🏆 Achievement: ${a.name}`, 'success');
 this.emit('achievementUnlocked', a);
 return true;
 },
 listAchievements() { return [...Registries.achievements]; },

 /* -- EFFECTS (temporary buffs) ---------- */
 registerEffect(effect) {
 const eff = {
 id: effect.id || 'eff_' + Date.now() + Math.random(),
 name: effect.name || 'Effect',
 type: effect.type,
 multiplier: effect.multiplier || 1,
 duration: effect.duration || 10000,
 startTime: Date.now(),
 icon: effect.icon || '✨',
 };
 Registries.effects.push(eff);
 this.recalculateCPS();
 if (window.GameUI) {
 window.GameUI.notify(`${eff.icon} ${eff.name} activated!`, 'info');
 window.GameUI.renderBuffs();
 }
 this.emit('effectRegistered', eff);
 return eff.id;
 },
 removeEffect(id) {
 Registries.effects = Registries.effects.filter(e => e.id !== id);
 this.recalculateCPS();
 if (window.GameUI) window.GameUI.renderBuffs();
 },
 listEffects() { return [...Registries.effects]; },

 /* -- BUFFS ---------- */
 registerBuff(buff) {
 const b = {
 id: buff.id || 'buff_' + Date.now(),
 name: buff.name || 'Buff',
 icon: buff.icon || '✨',
 type: buff.type,
 multiplier: buff.multiplier || 1,
 duration: buff.duration || 10000,
 startTime: Date.now(),
 };
 State.buffs.push(b);
 this.registerEffect({
 id: 'buff_' + b.id,
 name: b.name,
 type: b.type,
 multiplier: b.multiplier,
 duration: b.duration,
 icon: b.icon,
 });
 this.emit('buffRegistered', b);
 return b.id;
 },
 listBuffs() { return [...State.buffs]; },

 /* -- GOLDEN COOKIES ---------- */
 registerGoldenType(definition) {
 Registries.goldenTypes.push(definition);
 return true;
 },
 listGoldenTypes() { return [...Registries.goldenTypes]; },
 spawnGoldenCookie() {
 if (!window.GameUI) return;
 window.GameUI.spawnGoldenCookie();
 },
 clickGoldenCookie() {
 State.goldenClicks++;
 const totalWeight = Registries.goldenTypes.reduce((s, t) => s + (t.weight || 1), 0);
 let r = Math.random() * totalWeight;
 let chosen = Registries.goldenTypes[0];
 for (const t of Registries.goldenTypes) {
 r -= (t.weight || 1);
 if (r <= 0) { chosen = t; break; }
 }
 this.executeGoldenAction(chosen);
 this.emit('goldenCookieClicked', chosen);
 if (window.AchievementChecker) window.AchievementChecker.checkThrottled();
 },
 executeGoldenAction(type) {
 const actions = {
 lucky: () => {
 const g = Math.max(State.cps * 900, State.cookies * 0.15, 1000);
 this.addCookies(g);
 if (window.GameUI) window.GameUI.notify(`🍀 Lucky! +${this.formatNumber(g)} cookies`, 'success');
 },
 frenzy: () => {
 this.registerEffect({ name: 'Frenzy', type: 'cps', multiplier: 7, duration: 77000, icon: '🔥' });
 },
 clickFrenzy: () => {
 this.registerEffect({ name: 'Click Frenzy', type: 'click', multiplier: 777, duration: 13000, icon: '⚡' });
 },
 dragonHarvest: () => {
 const g = State.cps * 666;
 this.addCookies(g);
 if (window.GameUI) window.GameUI.notify(`🐉 Dragon Harvest! +${this.formatNumber(g)}`, 'success');
 },
 cookieStorm: () => {
 this.registerEffect({ name: 'Cookie Storm', type: 'cps', multiplier: 10, duration: 15000, icon: '🌪️' });
 },
 };
 const customAction = this.runHook('executeGoldenAction', { type, actions });
 if (customAction && customAction.action) {
 customAction.action();
 } else if (actions[type.action]) {
 actions[type.action]();
 } else {
 actions.lucky();
 }
 },

 /* -- WRINKLERS ---------- */
 spawnWrinkler() {
 if (State.wrinklers.length >= 10) return null;
 const w = { id: 'wr_' + Date.now() + Math.random(), sucked: 0, spawnTime: Date.now() };
 State.wrinklers.push(w);
 this.emit('wrinklerSpawned', w);
 return w;
 },
 popWrinkler(id) {
 const idx = State.wrinklers.findIndex(w => w.id === id);
 if (idx === -1) return 0;
 const w = State.wrinklers[idx];
 const reward = w.sucked * 1.1;
 State.wrinklers.splice(idx, 1);
 if (reward > 0) {
 this.addCookies(reward);
 if (window.GameUI) window.GameUI.notify(`🪱 Popped wrinkler! +${this.formatNumber(reward)}`, 'success');
 }
 this.emit('wrinklerPopped', { wrinkler: w, reward });
 return reward;
 },
 listWrinklers() { return [...State.wrinklers]; },
 feedWrinkler(id, amount) {
 const w = State.wrinklers.find(x => x.id === id);
 if (!w) return false;
 if (State.cookies < amount) return false;
 this.removeCookies(amount);
 w.sucked += amount;
 this.emit('wrinklerFed', { wrinkler: w, amount });
 return true;
 },

 /* -- DRAGON ---------- */
 registerAura(definition) {
 if (Registries.dragonAuras.find(a => a.id === definition.id)) return false;
 Registries.dragonAuras.push(definition);
 return true;
 },
 setDragonAura(auraId) {
 const aura = Registries.dragonAuras.find(a => a.id === auraId);
 if (!aura) return false;
 State.dragon.aura = auraId;
 this.emit('dragonAuraChanged', aura);
 this.recalculateCPS();
 return true;
 },
 getDragonAura() { return State.dragon.aura; },
 listAuras() { return [...Registries.dragonAuras]; },
 levelUpDragon() {
 State.dragon.level++;
 this.emit('dragonLeveledUp', { level: State.dragon.level });
 return State.dragon.level;
 },

 /* -- SEASONS ---------- */
 registerSeason(definition) {
 if (Registries.seasons.find(s => s.id === definition.id)) return false;
 Registries.seasons.push(definition);
 State.seasons[definition.id] = { active: false };
 return true;
 },
 setActiveSeason(id) {
 Object.keys(State.seasons).forEach(k => State.seasons[k].active = false);
 if (id && State.seasons[id]) {
 State.seasons[id].active = true;
 State.activeSeason = id;
 } else {
 State.activeSeason = null;
 }
 this.emit('seasonChanged', { id });
 return true;
 },
 getActiveSeason() { return State.activeSeason; },
 listSeasons() { return [...Registries.seasons]; },

 /* -- CUSTOM CURRENCIES ---------- */
 registerCurrency(definition) {
 if (Registries.customCurrencies[definition.id]) return false;
 Registries.customCurrencies[definition.id] = definition;
 State.customCurrencies[definition.id] = definition.startAmount || 0;
 return true;
 },
 addCurrency(id, amount) {
 if (!State.customCurrencies.hasOwnProperty(id)) return false;
 State.customCurrencies[id] += amount;
 this.emit('currencyChanged', { id, amount, total: State.customCurrencies[id] });
 return true;
 },
 getCurrency(id) { return State.customCurrencies[id] || 0; },
 spendCurrency(id, amount) {
 if (!State.customCurrencies.hasOwnProperty(id)) return false;
 if (State.customCurrencies[id] < amount) return false;
 State.customCurrencies[id] -= amount;
 this.emit('currencyChanged', { id, amount: -amount, total: State.customCurrencies[id] });
 return true;
 },
 listCurrencies() { return Object.keys(Registries.customCurrencies); },

 /* -- HEAVENLY UPGRADES ---------- */
 registerHeavenlyUpgrade(definition) {
 if (Registries.heavenlyUpgrades.find(h => h.id === definition.id)) return false;
 Registries.heavenlyUpgrades.push(definition);
 State.heavenlyUpgrades[definition.id] = { purchased: false };
 return true;
 },
 buyHeavenlyUpgrade(id) {
 const h = Registries.heavenlyUpgrades.find(x => x.id === id);
 if (!h || State.heavenlyUpgrades[id].purchased) return false;
 if (State.heavenlyChips < h.cost) return false;
 if (h.requires && !h.requires.every(r => State.heavenlyUpgrades[r]?.purchased)) return false;
 State.heavenlyChips -= h.cost;
 State.heavenlyUpgrades[id].purchased = true;
 this.emit('heavenlyUpgradePurchased', h);
 this.recalculateCPS();
 return true;
 },
 listHeavenlyUpgrades() { return [...Registries.heavenlyUpgrades]; },

 /* -- MINIGAMES ---------- */
 registerMinigame(buildingId, definition) {
 Registries.minigames[buildingId] = definition;
 this.emit('minigameRegistered', { buildingId, definition });
 return true;
 },
 getMinigame(buildingId) { return Registries.minigames[buildingId]; },
 listMinigames() { return Object.keys(Registries.minigames); },

 /* -- UI ---------- */
 addStyle(css) {
 const style = document.createElement('style');
 style.textContent = css;
 document.head.appendChild(style);
 Registries.styles.push(style);
 return style;
 },
 removeStyle(style) {
 style.remove();
 Registries.styles = Registries.styles.filter(s => s !== style);
 },
 addElement(parentSelector, htmlOrElement, options = {}) {
 const parent = document.querySelector(parentSelector);
 if (!parent) return null;
 let el;
 if (typeof htmlOrElement === 'string') {
 const wrapper = document.createElement('div');
 wrapper.innerHTML = htmlOrElement;
 el = wrapper.firstElementChild;
 } else {
 el = htmlOrElement;
 }
 if (options.id) el.id = options.id;
 if (options.className) el.className = options.className;
 parent.appendChild(el);
 return el;
 },
 removeElement(selectorOrElement) {
 const el = typeof selectorOrElement === 'string' ? document.querySelector(selectorOrElement) : selectorOrElement;
 if (el) el.remove();
 },
 registerMenuTab(name, contentBuilder) {
 Registries.menuTabs.push({ name, contentBuilder });
 },
 addPanelTab(panelId, tabName, contentBuilder) {
 if (!Registries.panelTabs[panelId]) Registries.panelTabs[panelId] = [];
 Registries.panelTabs[panelId].push({ name: tabName, contentBuilder });
 },
 addButton(label, onClick, position = 'top') {
 const btn = document.createElement('button');
 btn.className = 'top-btn';
 btn.textContent = label;
 btn.addEventListener('click', onClick);
 const target = document.getElementById('top-buttons');
 if (target) target.appendChild(btn);
 Registries.customButtons.push(btn);
 return btn;
 },
 showModal(title, content) {
 if (!window.GameUI) return;
 window.GameUI.showModal(title, content);
 },
 closeModal() {
 if (!window.GameUI) return;
 window.GameUI.closeModal();
 },
 notify(message, type = 'info', duration = 4000) {
 if (!window.GameUI) return;
 window.GameUI.notify(message, type, duration);
 },
 notifyAdvanced(options) {
 const { title, message, type = 'info', duration = 5000, actions = [] } = options;
 if (!window.GameUI) return;
 const container = document.getElementById('notifications');
 if (!container) return;
 const n = document.createElement('div');
 n.className = 'notification ' + type;
 n.style.pointerEvents = 'auto';
 let html = '';
 if (title) html += `<h4>${title}</h4>`;
 html += `<p>${message}</p>`;
 if (actions.length > 0) {
 html += '<div class="actions">';
 actions.forEach((a, i) => {
 html += `<button data-idx="${i}">${a.label}</button>`;
 });
 html += '</div>';
 }
 n.innerHTML = html;
 actions.forEach((a, i) => {
 n.querySelectorAll(`[data-idx="${i}"]`).forEach(btn => {
 btn.addEventListener('click', () => {
 if (a.onClick) a.onClick();
 n.remove();
 });
 });
 });
 container.appendChild(n);
 setTimeout(() => n.remove(), duration);
 },

 /* -- TOOLTIPS ---------- */
 showTooltip(html, x, y) {
 if (!window.GameUI) return;
 window.GameUI.showTooltip(html, x, y);
 },
 hideTooltip() {
 if (!window.GameUI) return;
 window.GameUI.hideTooltip();
 },

 /* -- KEYBINDS ---------- */
 registerKeybind(key, callback, description = '') {
 Registries.keybinds[key] = { callback, description };
 return true;
 },
 listKeybinds() { return { ...Registries.keybinds }; },

 /* -- CONTEXT MENUS ---------- */
 registerContextMenu(targetSelector, items) {
 Registries.contextMenus[targetSelector] = items;
 },

 /* -- PARTICLES / ANIMATIONS ---------- */
 spawnParticles(options) {
 if (!window.GameUI) return;
 window.GameUI.spawnParticles(options);
 },

 /* -- SOUND ---------- */
 playSound(url, volume = 1) {
 try {
 const audio = new Audio(url);
 audio.volume = volume;
 audio.play().catch(() => {});
 this.emit('soundPlayed', { url, volume });
 } catch(e) { console.warn('[API] Sound play failed:', e); }
 },

 /* -- TIMERS ---------- */
 scheduleAt(timestamp, callback) {
 const delay = timestamp - Date.now();
 if (delay <= 0) { callback(); return; }
 return setTimeout(callback, delay);
 },

 /* -- SAVE/LOAD ---------- */
 onSave(callback) { Registries.saveCallbacks.push(callback); },
 onLoad(callback) { Registries.loadCallbacks.push(callback); },
 saveGame() {
 if (!window.GameUI) return false;
 return window.GameUI.saveGame();
 },
 loadGame() {
 if (!window.GameUI) return false;
 return window.GameUI.loadGame();
 },
 saveToSlot(slot) {
 try {
 const data = { state: State, timestamp: Date.now() };
 Registries.saveCallbacks.forEach(cb => { try { cb(data); } catch(e) {} });
 localStorage.setItem('cookieClickerSave_slot_' + slot, JSON.stringify(data));
 return true;
 } catch(e) { return false; }
 },
 loadFromSlot(slot) {
 try {
 const raw = localStorage.getItem('cookieClickerSave_slot_' + slot);
 if (!raw) return false;
 const data = JSON.parse(raw);
 if (data.state) {
 Object.assign(State, data.state);
 Registries.loadCallbacks.forEach(cb => { try { cb(data); } catch(e) {} });
 if (window.GameUI) window.GameUI.refreshAll();
 return true;
 }
 return false;
 } catch(e) { return false; }
 },
 listSlots() {
 const slots = [];
 for (let i = 0; i < 10; i++) {
 const raw = localStorage.getItem('cookieClickerSave_slot_' + i);
 if (raw) {
 try {
 const data = JSON.parse(raw);
 slots.push({ slot: i, timestamp: data.timestamp, cookies: data.state.cookies });
 } catch(e) {}
 }
 }
 return slots;
 },
 resetGame() {
 if (!confirm('Reset all progress? This cannot be undone.')) return;
 localStorage.removeItem('cookieClickerSave');
 location.reload();
 },

 /* -- PRESTIGE ---------- */
 getPrestigeGain() {
 return Math.floor(Math.pow(State.cookiesThisPrestige / 1e12, 0.5));
 },
 doPrestige() {
 const gain = this.getPrestigeGain();
 if (gain < 1) { this.notify('Not enough cookies to ascend', 'error'); return; }
 if (!confirm(`Ascend for ${this.formatNumber(gain)} heavenly chips?`)) return;
 Registries.effects = [];
 State.buffs = [];
 State.heavenlyChips += gain;
 State.prestigeLevel++;
 const keep = {
 hc: State.heavenlyChips,
 pl: State.prestigeLevel,
 allTime: State.cookiesAllTimeAllPrestiges,
 clicks: State.clicks,
 golden: State.goldenClicks,
 ach: State.achievements,
 hu: State.heavenlyUpgrades,
 pd: State._pluginData,
 };
 State.cookies = 0;
 State.cookiesAllTime = 0;
 State.cookiesThisPrestige = 0;
 State.clickPower = 1;
 State.globalMultiplier = 1;
 State.clickMultiplier = 1;
 State.cpsMultiplier = 1;
 Object.keys(State.buildings).forEach(k => { State.buildings[k] = { count: 0, multiplier: 1 }; });
 Object.keys(State.upgrades).forEach(k => { State.upgrades[k] = { purchased: false }; });
 State.wrinklers = [];
 State.buffs = [];
 State.heavenlyChips = keep.hc;
 State.prestigeLevel = keep.pl;
 State.cookiesAllTimeAllPrestiges = keep.allTime;
 State.clicks = keep.clicks;
 State.goldenClicks = keep.golden;
 State.achievements = keep.ach;
 State.heavenlyUpgrades = keep.hu;
 State._pluginData = keep.pd;
 if (State.heavenlyUpgrades.heavenly_start?.purchased) {
 State.cookies = 100;
 }
 this.emit('prestige', { gain, total: keep.hc });
 this.notify(`✨ Ascended! +${this.formatNumber(gain)} heavenly chips`, 'success');
 if (window.GameUI) window.GameUI.refreshAll();
 this.recalculateCPS();
 this.saveGame();
 },

 /* =========================================================
 NEW: EFFECT & ANIMATION CONTROL APIs
 ========================================================= */
 effect: {
 register(name, options = {}) {
 if (window.PerformanceOptimizer) window.PerformanceOptimizer.registerEffect(name, options);
 return true;
 },
 enable(name) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.enableEffect(name); },
 disable(name) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.disableEffect(name); },
 isEnabled(name) { return window.PerformanceOptimizer?.isEffectEnabled(name) ?? true; },
 blacklist(name) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.blacklistEffect(name); },
 unblacklist(name) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.unblacklistEffect(name); },
 setGlobalMultiplier(value) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setGlobalEffectMultiplier(value); },
 setAnimationSpeed(value) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setGlobalAnimationSpeed(value); },
 setRenderScale(value) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setGlobalRenderScale(value); },
 setParticleBudget(n) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setParticleBudget(n); },
 setEffectsPerSecBudget(n) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setEffectsPerSecBudget(n); },
 setAnimationsBudget(n) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setAnimationsBudget(n); },
 canTrigger(name) { return window.PerformanceOptimizer?.canTriggerEffect(name) ?? true; },
 trigger(name) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.triggerEffect(name); },
 scaleParticleCount(base) { return window.PerformanceOptimizer?.scaleParticleCount(base) ?? base; },
 getStats(name) {
 return window.PerformanceOptimizer?.getEffectStats?.(name) || window.PerformanceOptimizer?.getAllEffectStats?.() || {};
 },
 getGlobalStats() { return window.PerformanceOptimizer?.getGlobalEffectStats?.() || {}; },
 },

 /* =========================================================
 NEW: PERFORMANCE APIs
 ========================================================= */
 performance: {
 getFPS() { return window.PerformanceOptimizer?.getFPS?.() ?? 60; },
 getAvgFPS() { return window.PerformanceOptimizer?.getAvgFPS?.() ?? 60; },
 getTargetFPS() { return window.PerformanceOptimizer?.getTargetFPS?.() ?? 55; },
 getDistanceFromTarget() { return window.PerformanceOptimizer?.getDistanceFromTarget?.() ?? 0; },
 getPrediction() { return window.PerformanceOptimizer?.getPrediction?.() ?? 60; },
 getQualityLevel() { return window.PerformanceOptimizer?.getCurrentLevel?.() ?? 'ultra'; },
 setQualityLevel(level) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setManualQuality(level); },
 getQualitySettings() { return window.PerformanceOptimizer?.getQualitySettings?.() || {}; },
 canAffordEffect(complexity = 1) { return window.PerformanceOptimizer?.canAffordEffect(complexity) ?? true; },
 shouldSkipNonEssential() { return window.PerformanceOptimizer?.shouldSkipNonEssential?.() ?? false; },
 allocateFrameBudget(percentage = 0.1) { return window.PerformanceOptimizer?.allocateFrameBudget(percentage) ?? 2; },
 shouldRenderDetail(level) { return window.PerformanceOptimizer?.shouldRenderDetail(level) ?? true; },
 getParticleCount(base) { return window.PerformanceOptimizer?.getParticleCount(base) ?? base; },
 getRenderScale() { return window.PerformanceOptimizer?.getRenderScale?.() ?? 1; },
 recordSubsystemTime(name, timeMs) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.recordSubsystemTime(name, timeMs); },
 getStats() { return window.PerformanceOptimizer?.getStats?.() || {}; },
 getDeviceStatus() { return window.PerformanceOptimizer?.getDeviceStatus?.() || {}; },
 getSpikeStats() { return window.PerformanceOptimizer?.getSpikeStats?.() || {}; },
 getMemoryStats() { return window.PerformanceOptimizer?.getMemoryStats?.() || {}; },
 getInputStats() { return window.PerformanceOptimizer?.getInputStats?.() || {}; },
 getSubsystemStats() { return window.PerformanceOptimizer?.getSubsystemStats?.() || {}; },
 },

 /* =========================================================
 NEW: PARTICLE APIs
 ========================================================= */
 particles: {
 acquire() { return window.PerformanceOptimizer?.acquireParticle?.() || null; },
 release(p) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.releaseParticle(p); },
 getStats() { return window.PerformanceOptimizer?.getPoolStats?.() || {}; },
 getBudget() { return window.PerformanceOptimizer?.effectRegistry?.particleBudget ?? 300; },
 setBudget(n) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setParticleBudget(n); },
 },

 /* =========================================================
 NEW: ANIMATION APIs
 ========================================================= */
 animation: {
 setSpeed(multiplier) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setGlobalAnimationSpeed(multiplier); },
 getSpeed() { return window.PerformanceOptimizer?.effectRegistry?.globalAnimationSpeed ?? 1; },
 pauseAll() {
 document.body.classList.add('perf-animations-paused');
 if (!document.getElementById('perf-pause-style')) {
 const s = document.createElement('style');
 s.id = 'perf-pause-style';
 s.textContent = '.perf-animations-paused * { animation-play-state: paused !important; }';
 document.head.appendChild(s);
 }
 },
 resumeAll() { document.body.classList.remove('perf-animations-paused'); },
 isPaused() { return document.body.classList.contains('perf-animations-paused'); },
 },

 /* =========================================================
 NEW: RENDER APIs
 ========================================================= */
 render: {
 setScale(value) { if (window.PerformanceOptimizer) window.PerformanceOptimizer.setGlobalRenderScale(value); },
 getScale() { return window.PerformanceOptimizer?.effectRegistry?.globalRenderScale ?? 1; },
 },

 /* =========================================================
 NEW: PLUGIN LIFECYCLE APIs
 ========================================================= */
 plugin: {
 register(id, metadata = {}) {
 if (!Registries.plugins) Registries.plugins = new Map();
 Registries.plugins.set(id, {
 id, name: metadata.name || id, version: metadata.version || '1.0.0',
 author: metadata.author || 'Unknown', description: metadata.description || '',
 dependencies: metadata.dependencies || [], enabled: metadata.enabled !== false,
 loadedAt: Date.now(),
 });
 this.emit('pluginRegistered', { id, metadata });
 return true;
 },
 isLoaded(id) { return Registries.plugins?.has(id) || window.__loadedPlugins?.includes(id + '.js'); },
 getMetadata(id) { return Registries.plugins?.get(id) || null; },
 list() {
 const result = [];
 if (Registries.plugins) Registries.plugins.forEach((p, id) => result.push({ ...p }));
 return result;
 },
 enable(id) {
 const p = Registries.plugins?.get(id);
 if (p) { p.enabled = true; this.emit('pluginEnabled', { id }); }
 },
 disable(id) {
 const p = Registries.plugins?.get(id);
 if (p) { p.enabled = false; this.emit('pluginDisabled', { id }); }
 },
 checkDependency(id) {
 const p = Registries.plugins?.get(id);
 if (!p) return false;
 return (p.dependencies || []).every(dep => this.isLoaded(dep));
 },
 },

 /* =========================================================
 NEW: UI MANIPULATION APIs
 ========================================================= */
 ui: {
 addTopBarButton(options) {
 const btn = document.createElement('button');
 btn.className = 'top-btn';
 btn.innerHTML = options.icon || options.label || '';
 btn.title = options.tooltip || '';
 btn.style.cssText = options.style || '';
 if (options.onClick) btn.addEventListener('click', options.onClick);
 const topBar = document.getElementById('top-bar');
 if (topBar) topBar.insertBefore(btn, document.getElementById('top-save-btn'));
 return btn;
 },
 addTab(id, options) {
 const tabBar = document.getElementById('tab-bar-inner');
 const mainArea = document.getElementById('main-area');
 if (!tabBar || !mainArea) return null;
 const btn = document.createElement('button');
 btn.className = 'tab-btn';
 btn.dataset.tab = id;
 btn.innerHTML = `<span class="tab-icon">${options.icon || '📌'}</span><span>${options.label || id}</span>`;
 tabBar.appendChild(btn);
 const panel = document.createElement('div');
 panel.id = 'tab-' + id;
 panel.className = 'tab-panel';
 if (options.content) panel.innerHTML = options.content;
 mainArea.appendChild(panel);
 btn.addEventListener('click', () => {
 document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
 document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
 btn.classList.add('active');
 panel.classList.add('active');
 if (options.onActivate) options.onActivate(panel);
 });
 return { btn, panel };
 },
 toast(message, type = 'info', duration = 3000) {
 if (window.GameUI) window.GameUI.notify(message, type, duration);
 },
 notifyAdvanced(options) {
 const { title, message, type = 'info', duration = 5000, actions = [] } = options;
 const container = document.getElementById('notifications');
 if (!container) return;
 const n = document.createElement('div');
 n.className = 'notification ' + type;
 n.style.pointerEvents = 'auto';
 let html = '';
 if (title) html += `<h4 style="margin:0 0 4px 0">${title}</h4>`;
 html += `<p style="margin:0">${message}</p>`;
 if (actions.length > 0) {
 html += '<div style="margin-top:8px;display:flex;gap:4px">';
 actions.forEach((a, i) => {
 html += `<button data-idx="${i}" style="padding:4px 10px;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.3);border-radius:4px;color:#fff;font-size:11px;cursor:pointer">${a.label}</button>`;
 });
 html += '</div>';
 }
 n.innerHTML = html;
 actions.forEach((a, i) => {
 n.querySelectorAll(`[data-idx="${i}"]`).forEach(btn => {
 btn.addEventListener('click', () => { if (a.onClick) a.onClick(); n.remove(); });
 });
 });
 container.appendChild(n);
 setTimeout(() => n.remove(), duration);
 },
 showModal(title, content) { if (window.GameUI) window.GameUI.showModal(title, content); },
 closeModal() { if (window.GameUI) window.GameUI.closeModal(); },
 showTooltip(html, x, y, duration = 3000) {
 let tooltip = document.getElementById('api-tooltip');
 if (!tooltip) {
 tooltip = document.createElement('div');
 tooltip.id = 'api-tooltip';
 tooltip.style.cssText = `position:fixed;background:rgba(0,0,0,0.9);color:#fff;padding:6px 10px;border-radius:4px;font-size:11px;z-index:5000;pointer-events:none;max-width:200px;border:1px solid rgba(255,255,255,0.3);`;
 document.body.appendChild(tooltip);
 }
 tooltip.innerHTML = html;
 tooltip.style.left = x + 'px';
 tooltip.style.top = y + 'px';
 tooltip.style.display = 'block';
 if (tooltip._timeout) clearTimeout(tooltip._timeout);
 tooltip._timeout = setTimeout(() => { tooltip.style.display = 'none'; }, duration);
 },
 hideTooltip() {
 const tooltip = document.getElementById('api-tooltip');
 if (tooltip) tooltip.style.display = 'none';
 },
 addStyle(css) { return this.addStyle(css); },
 addElement(parentSelector, html, options = {}) {
 const parent = document.querySelector(parentSelector);
 if (!parent) return null;
 const wrapper = document.createElement('div');
 wrapper.innerHTML = html;
 const el = wrapper.firstElementChild;
 if (options.id) el.id = options.id;
 if (options.className) el.className = options.className;
 parent.appendChild(el);
 return el;
 },
 removeElement(selector) {
 const el = document.querySelector(selector);
 if (el) el.remove();
 },
 query(selector) { return document.querySelector(selector); },
 queryAll(selector) { return Array.from(document.querySelectorAll(selector)); },
 },

 /* =========================================================
 NEW: INPUT APIs
 ========================================================= */
 input: {
 registerKeybind(key, callback, description = '') {
 if (!Registries.keybinds) Registries.keybinds = {};
 Registries.keybinds[key] = { callback, description };
 return true;
 },
 unregisterKeybind(key) { if (Registries.keybinds) delete Registries.keybinds[key]; },
 listKeybinds() { return { ...Registries.keybinds }; },
 isUserInteracting() { return window.PerformanceOptimizer?.getInputStats?.().isInteracting ?? false; },
 getInputRate() { return window.PerformanceOptimizer?.getInputStats?.().inputRate ?? 0; },
 registerSwipe(direction, callback) {
 if (!Registries.swipeGestures) Registries.swipeGestures = [];
 Registries.swipeGestures.push({ direction, callback });
 },
 },

 /* =========================================================
 NEW: STORAGE & BACKUP APIs
 ========================================================= */
 storage: {
 savePluginData(pluginId, data) {
 const pluginData = this.getPluginData(pluginId);
 Object.assign(pluginData, data);
 },
 loadPluginData(pluginId) { return this.getPluginData(pluginId); },
 exportState() {
 try {
 const data = { state: State, timestamp: Date.now() };
 return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
 } catch(e) { return null; }
 },
 importState(encoded) {
 try {
 const decoded = JSON.parse(decodeURIComponent(escape(atob(encoded))));
 if (decoded.state) {
 Object.assign(State, decoded.state);
 if (window.GameUI) window.GameUI.refreshAll();
 return true;
 }
 return false;
 } catch(e) { return false; }
 },
 createBackup(name = 'backup') {
 const data = { state: State, timestamp: Date.now(), name };
 try { localStorage.setItem('cookieClickerBackup_' + name, JSON.stringify(data)); return true; }
 catch(e) { return false; }
 },
 restoreBackup(name = 'backup') {
 try {
 const raw = localStorage.getItem('cookieClickerBackup_' + name);
 if (!raw) return false;
 const data = JSON.parse(raw);
 if (data.state) {
 Object.assign(State, data.state);
 if (window.GameUI) window.GameUI.refreshAll();
 return true;
 }
 return false;
 } catch(e) { return false; }
 },
 listBackups() {
 const backups = [];
 for (let i = 0; i < localStorage.length; i++) {
 const key = localStorage.key(i);
 if (key.startsWith('cookieClickerBackup_')) {
 try {
 const data = JSON.parse(localStorage.getItem(key));
 backups.push({ name: key.replace('cookieClickerBackup_', ''), timestamp: data.timestamp, cookies: data.state.cookies });
 } catch(e) {}
 }
 }
 return backups;
 },
 deleteBackup(name) { localStorage.removeItem('cookieClickerBackup_' + name); },
 clearPluginData(pluginId) { if (State._pluginData[pluginId]) State._pluginData[pluginId] = {}; },
 },

 /* =========================================================
 NEW: UTILITY APIs
 ========================================================= */
 utils: {
 formatNumber(n) {
 if (window.GameUI) return window.GameUI.formatNumber(n);
 if (n === 0) return '0';
 if (n < 1000) return Math.floor(n).toString();
 const suffixes = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
 const tier = Math.floor(Math.log10(Math.abs(n)) / 3);
 if (tier >= suffixes.length) return n.toExponential(2);
 const scaled = n / Math.pow(10, tier * 3);
 return scaled.toFixed(2) + ' ' + suffixes[tier];
 },
 clamp(value, min, max) { return Math.max(min, Math.min(max, value)); },
 lerp(a, b, t) { return a + (b - a) * this.clamp(t, 0, 1); },
 randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },
 randomFloat(min, max) { return Math.random() * (max - min) + min; },
 weightedRandom(items) {
 const totalWeight = items.reduce((sum, item) => sum + (item.weight || 1), 0);
 let r = Math.random() * totalWeight;
 for (const item of items) {
 r -= (item.weight || 1);
 if (r <= 0) return item;
 }
 return items[items.length - 1];
 },
 shuffle(array) {
 const arr = [...array];
 for (let i = arr.length - 1; i > 0; i--) {
 const j = Math.floor(Math.random() * (i + 1));
 [arr[i], arr[j]] = [arr[j], arr[i]];
 }
 return arr;
 },
 deepClone(obj) { return JSON.parse(JSON.stringify(obj)); },
 debounce(fn, delay) {
 let timeout;
 return function(...args) {
 clearTimeout(timeout);
 timeout = setTimeout(() => fn.apply(this, args), delay);
 };
 },
 throttle(fn, limit) {
 let inThrottle;
 return function(...args) {
 if (!inThrottle) {
 fn.apply(this, args);
 inThrottle = true;
 setTimeout(() => inThrottle = false, limit);
 }
 };
 },
 generateId(prefix = '') {
 return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
 },
 hexToRgb(hex) {
 return {
 r: parseInt(hex.slice(1,3), 16),
 g: parseInt(hex.slice(3,5), 16),
 b: parseInt(hex.slice(5,7), 16),
 };
 },
 rgbToHex(r, g, b) {
 return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
 },
 formatTime(seconds) {
 const h = Math.floor(seconds / 3600);
 const m = Math.floor((seconds % 3600) / 60);
 const s = Math.floor(seconds % 60);
 if (h > 0) return `${h}h ${m}m ${s}s`;
 if (m > 0) return `${m}m ${s}s`;
 return `${s}s`;
 },
 },

 /* =========================================================
 NEW: SOUND APIs
 ========================================================= */
 sound: {
 play(url, volume = 1) {
 try {
 const audio = new Audio(url);
 audio.volume = Math.max(0, Math.min(1, volume));
 audio.play().catch(() => {});
 return audio;
 } catch(e) { return null; }
 },
 playTone(frequency, duration = 0.1, type = 'sine', volume = 0.3) {
 try {
 const ctx = new (window.AudioContext || window.webkitAudioContext)();
 const osc = ctx.createOscillator();
 const gain = ctx.createGain();
 osc.type = type;
 osc.frequency.value = frequency;
 gain.gain.value = volume;
 osc.connect(gain);
 gain.connect(ctx.destination);
 osc.start();
 gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
 osc.stop(ctx.currentTime + duration);
 return { osc, gain, ctx };
 } catch(e) { return null; }
 },
 vibrate(pattern = 10) {
 if (navigator.vibrate) { try { navigator.vibrate(pattern); } catch(e) {} }
 },
 },

 /* =========================================================
 NEW: CLIPBOARD & SHARE APIs
 ========================================================= */
 clipboard: {
 async copy(text) {
 try {
 if (navigator.clipboard) { await navigator.clipboard.writeText(text); return true; }
 const textarea = document.createElement('textarea');
 textarea.value = text;
 textarea.style.position = 'fixed';
 textarea.style.opacity = '0';
 document.body.appendChild(textarea);
 textarea.select();
 const success = document.execCommand('copy');
 document.body.removeChild(textarea);
 return success;
 } catch(e) { return false; }
 },
 async paste() {
 try {
 if (navigator.clipboard) return await navigator.clipboard.readText();
 return null;
 } catch(e) { return null; }
 },
 async share(data) {
 if (navigator.share) {
 try { await navigator.share(data); return true; } catch(e) { return false; }
 }
 return false;
 },
 },

 /* =========================================================
 NEW: DEBUG APIs
 ========================================================= */
 debug: {
 log(pluginId, ...args) { console.log(`[${pluginId}]`, ...args); },
 warn(pluginId, ...args) { console.warn(`[${pluginId}]`, ...args); },
 error(pluginId, ...args) { console.error(`[${pluginId}]`, ...args); },
 mark(name) { if (performance.mark) performance.mark(name); },
 measure(name, startMark, endMark) {
 if (performance.measure) {
 try {
 performance.measure(name, startMark, endMark);
 const entries = performance.getEntriesByName(name);
 return entries[entries.length - 1]?.duration || 0;
 } catch(e) { return 0; }
 }
 return 0;
 },
 snapshot() {
 return {
 state: this.getState(),
 registries: {
 buildings: Registries.buildings.length,
 upgrades: Registries.upgrades.length,
 achievements: Registries.achievements.length,
 effects: Registries.effects.length,
 plugins: Registries.plugins?.size || 0,
 },
 performance: window.PerformanceOptimizer?.getStats?.() || {},
 fps: window.PerformanceOptimizer?.getFPS?.() || 60,
 memory: window.PerformanceOptimizer?.getMemoryStats?.() || {},
 domElements: document.querySelectorAll('*').length,
 timestamp: Date.now(),
 };
 },
 dump() {
 const snap = this.snapshot();
 console.group('Game Snapshot');
 console.log('State:', snap.state);
 console.log('Registries:', snap.registries);
 console.log('Performance:', snap.performance);
 console.log('FPS:', snap.fps);
 console.log('Memory:', snap.memory);
 console.log('DOM Elements:', snap.domElements);
 console.groupEnd();
 return snap;
 },
 },

 /* =========================================================
 NEW: ACHIEVEMENT EXTENSION APIs
 ========================================================= */
 achievements: {
 register(definition) { return this.registerAchievement(definition); },
 forceUnlock(id) { return this.unlockAchievement(id); },
 isUnlocked(id) { return State.achievements[id]?.unlocked ?? false; },
 getUnlocked() { return Object.keys(State.achievements).filter(id => State.achievements[id]?.unlocked); },
 getProgress(id) {
 const a = Registries.achievements.find(x => x.id === id);
 if (!a || !a.check) return 0;
 return State.achievements[id]?.unlocked ? 1 : 0;
 },
 },

 /* =========================================================
 NEW: BUILDING EXTENSION APIs
 ========================================================= */
 buildings: {
 getAll() {
 return Registries.buildings.map(b => ({
 ...b,
 count: State.buildings[b.id]?.count || 0,
 multiplier: State.buildings[b.id]?.multiplier || 1,
 cost: this.getBuildingCost(b.id),
 totalCps: b.baseCps * (State.buildings[b.id]?.count || 0) * (State.buildings[b.id]?.multiplier || 1),
 }));
 },
 setCount(id, count) {
 if (State.buildings[id]) {
 State.buildings[id].count = Math.max(0, count);
 this.recalculateCPS();
 if (window.GameUI) window.GameUI.refreshAll();
 return true;
 }
 return false;
 },
 addCount(id, amount) {
 if (State.buildings[id]) {
 State.buildings[id].count += amount;
 this.recalculateCPS();
 if (window.GameUI) window.GameUI.refreshAll();
 return true;
 }
 return false;
 },
 setMultiplier(id, mult) {
 if (State.buildings[id]) {
 State.buildings[id].multiplier = mult;
 this.recalculateCPS();
 return true;
 }
 return false;
 },
 },

 /* =========================================================
 NEW: UPGRADE EXTENSION APIs
 ========================================================= */
 upgrades: {
 getAll() {
 return Registries.upgrades.map(u => ({
 ...u,
 purchased: State.upgrades[u.id]?.purchased ?? false,
 affordable: State.cookies >= u.cost,
 }));
 },
 forcePurchase(id) { return this.buyUpgrade(id); },
 isPurchased(id) { return State.upgrades[id]?.purchased ?? false; },
 },

 /* =========================================================
 NEW: PRESTIGE EXTENSION APIs
 ========================================================= */
 prestige: {
 getHeavenlyChips() { return State.heavenlyChips; },
 addHeavenlyChips(amount) {
 State.heavenlyChips += amount;
 this.recalculateCPS();
 if (window.GameUI) window.GameUI.refreshAll();
 },
 getGain() { return this.getPrestigeGain(); },
 forcePrestige() { this.doPrestige(); },
 getLevel() { return State.prestigeLevel; },
 },

 /* =========================================================
 NEW: EVENT FILTER APIs
 ========================================================= */
 events: {
 addFilter(eventName, filterFn) {
 if (!Registries.eventFilters) Registries.eventFilters = {};
 if (!Registries.eventFilters[eventName]) Registries.eventFilters[eventName] = [];
 Registries.eventFilters[eventName].push(filterFn);
 },
 removeFilter(eventName, filterFn) {
 if (Registries.eventFilters?.[eventName]) {
 Registries.eventFilters[eventName] = Registries.eventFilters[eventName].filter(f => f !== filterFn);
 }
 },
 listFilters(eventName) {
 if (eventName) return Registries.eventFilters?.[eventName] || [];
 return { ...Registries.eventFilters };
 },
 },

 /* =========================================================
 NEW: SCHEDULE APIs
 ========================================================= */
 schedule: {
 at(timestamp, callback) {
 const delay = timestamp - Date.now();
 if (delay <= 0) { callback(); return; }
 return setTimeout(callback, delay);
 },
 every(intervalMs, callback) { return setInterval(callback, intervalMs); },
 after(delayMs, callback) { return setTimeout(callback, delayMs); },
 cancel(id) { clearTimeout(id); clearInterval(id); },
 daily(hour, minute, callback) {
 const now = new Date();
 const target = new Date();
 target.setHours(hour, minute, 0, 0);
 if (target < now) target.setDate(target.getDate() + 1);
 const delay = target - now;
 return setTimeout(() => { callback(); this.daily(hour, minute, callback); }, delay);
 },
 },

 /* =========================================================
 NEW: NETWORK APIs
 ========================================================= */
 network: {
 isOnline() { return navigator.onLine; },
 onOnline(callback) { window.addEventListener('online', callback); },
 onOffline(callback) { window.addEventListener('offline', callback); },
 getConnectionInfo() {
 if (navigator.connection) {
 return {
 type: navigator.connection.effectiveType,
 downlink: navigator.connection.downlink,
 rtt: navigator.connection.rtt,
 saveData: navigator.connection.saveData,
 };
 }
 return null;
 },
 },

 /* =========================================================
 NEW: DEVICE APIs
 ========================================================= */
 device: {
 isMobile() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent); },
 isTouchDevice() { return 'ontouchstart' in window || navigator.maxTouchPoints > 0; },
 getScreenSize() {
 return { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio || 1 };
 },
 getOrientation() { return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait'; },
 onOrientationChange(callback) {
 window.addEventListener('resize', () => { callback(this.getOrientation()); });
 },
 getCores() { return navigator.hardwareConcurrency || 2; },
 getMemory() { return navigator.deviceMemory || 4; },
 },

 /* =========================================================
 NEW: THEME APIs
 ========================================================= */
 theme: {
 setCookieTheme(themeName) {
 if (window.SquishyCookiePlugin) window.SquishyCookiePlugin.setTheme(themeName);
 },
 getCookieThemes() { return window.SquishyCookiePlugin?.listThemes?.() || []; },
 setBackground(themeId) {
 if (window.ModMenuPlugin) window.ModMenuPlugin.setBackground(themeId);
 },
 applyTheme(css) { return this.addStyle(css); },
 },

 /* =========================================================
 NEW: VIEWPORT APIs
 ========================================================= */
 viewport: {
 getCenter() { return { x: window.innerWidth / 2, y: window.innerHeight / 2 }; },
 scrollTo(x, y, smooth = true) {
 window.scrollTo({ left: x, top: y, behavior: smooth ? 'smooth' : 'auto' });
 },
 zoom(scale) { document.body.style.zoom = scale; },
 },

 /* ------------- UTILITY ---------- */
 formatNumber(n) {
 if (window.GameUI) return window.GameUI.formatNumber(n);
 if (n === 0) return '0';
 if (n < 10) return n.toFixed(1).replace(/.0$/, '');
 if (n < 1000) return Math.floor(n).toString();
 const suffixes = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
 const tier = Math.floor(Math.log10(Math.abs(n)) / 3);
 if (tier >= suffixes.length) return n.toExponential(2);
 const scaled = n / Math.pow(10, tier * 3);
 return scaled.toFixed(2) + ' ' + suffixes[tier];
 },
 log(...args) { console.log('[Plugin]', ...args); },
 getGame() { return { State, Registries }; },
 versionCompare(v1, v2) {
 const a = v1.split('.').map(Number);
 const b = v2.split('.').map(Number);
 for (let i = 0; i < 3; i++) {
 if (a[i] > b[i]) return 1;
 if (a[i] < b[i]) return -1;
 }
 return 0;
 },
};

// Expose globally
window.CookieAPI = CookieAPI;
window.CookieState = State;
window.CookieRegistries = Registries;

})();