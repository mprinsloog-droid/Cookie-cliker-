/* =========================================================
   HEAVENLY SKILL TREE PLUGIN - v2 (Better Access)
   ========================================================= */
(function() {
  'use strict';

  const API = window.CookieAPI;
  if (!API) { console.error('[SkillTree] CookieAPI not available'); return; }

  API.log('Skill Tree Plugin v2 loading...');

  /* =========================================================
     1. SKILL TREE DATA (unchanged)
     ========================================================= */
  const SKILL_TREE = [
    { id: 'heavenly_cookies',   name: 'Heavenly Cookies',   icon: '🍪', cost: 1,    desc: '+1% CPS per heavenly chip', x: 1000, y: 1000, requires: [], effect: { type: 'hcCps', value: 0.01 } },
    { id: 'legacy',             name: 'Legacy',             icon: '📜', cost: 2,    desc: 'Start with 100 cookies after ascension', x: 1000, y: 800, requires: ['heavenly_cookies'], effect: { type: 'startCookies', value: 100 } },
    { id: 'divine_discount',    name: 'Divine Discount',    icon: '💰', cost: 2,    desc: 'Upgrades cost 5% less', x: 800, y: 900, requires: ['heavenly_cookies'], effect: { type: 'upgradeDiscount', value: 0.05 } },
    { id: 'divine_sales',       name: 'Divine Sales',       icon: '🏷️', cost: 2,    desc: 'Buildings cost 5% less', x: 1200, y: 900, requires: ['heavenly_cookies'], effect: { type: 'buildingDiscount', value: 0.05 } },
    { id: 'divine_baker',       name: 'Divine Baker',       icon: '👨‍🍳', cost: 3,    desc: '+15% CPS', x: 1000, y: 1200, requires: ['heavenly_cookies'], effect: { type: 'globalMultiplier', value: 1.15 } },
    { id: 'persistent_memory',  name: 'Persistent Memory',  icon: '🧠', cost: 5,    desc: 'Keep 1 upgrade after ascending', x: 600, y: 750, requires: ['legacy'], effect: { type: 'keepUpgrades', value: 1 } },
    { id: 'futureproofing',     name: 'Futureproofing',     icon: '🔮', cost: 5,    desc: 'Keep 2 upgrades after ascending', x: 1400, y: 750, requires: ['legacy'], effect: { type: 'keepUpgrades', value: 2 } },
    { id: 'black_cat_biscuit',  name: 'Black Cat Biscuit',  icon: '🐈‍⬛', cost: 7,    desc: 'Lucky golden cookies 25% stronger', x: 450, y: 900, requires: ['divine_discount'], effect: { type: 'luckyBoost', value: 0.25 } },
    { id: 'wrinkly_cookie',     name: 'Wrinkly Cookie',     icon: '🪱', cost: 8,    desc: 'Wrinklers appear & spawn faster', x: 650, y: 1050, requires: ['divine_discount'], effect: { type: 'wrinklerSpawn', value: 0.5 } },
    { id: 'dragonflight',       name: 'Dragonflight',       icon: '🐉', cost: 9,    desc: 'Unlock dragon', x: 1550, y: 900, requires: ['divine_sales'], effect: { type: 'unlockDragon', value: 1 } },
    { id: 'hermetic_replacer',  name: 'Hermetic Replacer',  icon: '⚗️', cost: 10,   desc: 'Alchemy labs produce 50% more', x: 1400, y: 1050, requires: ['divine_sales'], effect: { type: 'buildingBoost', building: 'alchemy', value: 1.5 } },
    { id: 'sacrilegious_corruption', name: 'Sacrilegious Corruption', icon: '😈', cost: 15, desc: 'Wrinklers give 25% more cookies', x: 500, y: 1200, requires: ['wrinkly_cookie'], effect: { type: 'wrinklerBoost', value: 0.25 } },
    { id: 'improbability_drive',name: 'Improbability Drive',icon: '🛸', cost: 20,   desc: 'Chancemakers produce 100% more', x: 1500, y: 1200, requires: ['hermetic_replacer'], effect: { type: 'buildingBoost', building: 'chancemaker', value: 2 } },
    { id: 'how_to_bake_dragon', name: 'How to Bake Your Dragon', icon: '🥚', cost: 25, desc: 'Unlock dragon auras', x: 1700, y: 1050, requires: ['dragonflight'], effect: { type: 'dragonAuras', value: 1 } },
    { id: 'eternal_edifice',    name: 'Eternal Edifice',    icon: '🏛️', cost: 25,   desc: 'Buildings give 1% more CPS each tier', x: 1000, y: 1400, requires: ['divine_baker'], effect: { type: 'tierBoost', value: 0.01 } },
    { id: 'kitten_helpers',     name: 'Kitten Helpers',     icon: '🐱', cost: 30,   desc: '+10% CPS (stacks with achievements)', x: 800, y: 1400, requires: ['divine_baker'], effect: { type: 'kittenBoost', value: 0.1 } },
    { id: 'kitten_workers',     name: 'Kitten Workers',     icon: '😺', cost: 40,   desc: '+12.5% CPS (stacks with kittens)', x: 1200, y: 1400, requires: ['divine_baker'], effect: { type: 'kittenBoost', value: 0.125 } },
    { id: 'reincarnation',      name: 'Reincarnation',      icon: '🔄', cost: 50,   desc: 'Keep 5 upgrades after ascending', x: 1000, y: 600, requires: ['persistent_memory', 'futureproofing'], effect: { type: 'keepUpgrades', value: 5 } },
    { id: 'season_saver',       name: 'Season Saver',       icon: '🎄', cost: 50,   desc: 'Seasons last 50% longer', x: 400, y: 700, requires: ['persistent_memory'], effect: { type: 'seasonDuration', value: 1.5 } },
    { id: 'festive_biscuit',    name: 'Festive Biscuit',    icon: '🎁', cost: 60,   desc: 'Seasonal cookies +20% more often', x: 300, y: 1000, requires: ['black_cat_biscuit', 'wrinkly_cookie'], effect: { type: 'seasonalBoost', value: 0.2 } },
    { id: 'ghostly_biscuit',    name: 'Ghostly Biscuit',    icon: '👻', cost: 60,   desc: 'All golden effects +30% stronger', x: 350, y: 1350, requires: ['sacrilegious_corruption'], effect: { type: 'goldenBoost', value: 0.3 } },
    { id: 'magnificent_biscuit',name: 'Magnificent Biscuit',icon: '✨', cost: 75,   desc: 'Golden cookies spawn 30% more often', x: 550, y: 1500, requires: ['ghostly_biscuit'], effect: { type: 'goldenFrequency', value: 0.3 } },
    { id: 'kitten_engineers',   name: 'Kitten Engineers',   icon: '😸', cost: 80,   desc: '+20% CPS (stacks with kittens)', x: 800, y: 1600, requires: ['kitten_helpers'], effect: { type: 'kittenBoost', value: 0.2 } },
    { id: 'kitten_overlords',   name: 'Kitten Overlords',   icon: '😼', cost: 80,   desc: '+20% CPS (stacks with kittens)', x: 1200, y: 1600, requires: ['kitten_workers'], effect: { type: 'kittenBoost', value: 0.2 } },
    { id: 'dragon_orb',         name: 'Dragon Orb',         icon: '🔵', cost: 90,   desc: 'Dragon auras 50% stronger', x: 1750, y: 1250, requires: ['how_to_bake_dragon'], effect: { type: 'dragonAuraBoost', value: 0.5 } },
    { id: 'dragons_curve',      name: "Dragon's Curve",     icon: '📈', cost: 100,  desc: 'Fractal engines produce 100% more', x: 1650, y: 1400, requires: ['improbability_drive', 'how_to_bake_dragon'], effect: { type: 'buildingBoost', building: 'fractal', value: 2 } },
    { id: 'endless_book',       name: 'Endless Book',       icon: '📖', cost: 150,  desc: 'Keep ALL upgrades after ascending', x: 1000, y: 400, requires: ['reincarnation'], effect: { type: 'keepUpgrades', value: 999 } },
    { id: 'insanity',           name: 'Insanity',           icon: '🌀', cost: 200,  desc: 'Idleverses produce 200% more', x: 1600, y: 1600, requires: ['dragons_curve'], effect: { type: 'buildingBoost', building: 'idleverse', value: 3 } },
    { id: 'kitten_angels',      name: 'Kitten Angels',      icon: '😇', cost: 200,  desc: '+100% CPS (ultimate kitten)', x: 1000, y: 1800, requires: ['kitten_engineers', 'kitten_overlords'], effect: { type: 'kittenBoost', value: 1 } },
    { id: 'pet_the_dragon',     name: 'Pet the Dragon',     icon: '🐲', cost: 250,  desc: 'Unlock all dragon auras', x: 1800, y: 1450, requires: ['dragon_orb'], effect: { type: 'allDragonAuras', value: 1 } },
    { id: 'four_leaf_clover',   name: 'Four-Leaf Clover',   icon: '🍀', cost: 300,  desc: 'Golden effects last 50% longer', x: 600, y: 1700, requires: ['magnificent_biscuit'], effect: { type: 'goldenDuration', value: 1.5 } },
    { id: 'resurrection',       name: 'Resurrection',       icon: '💫', cost: 500,  desc: 'Keep buildings after ascending', x: 1200, y: 400, requires: ['endless_book'], effect: { type: 'keepBuildings', value: 1 } },
    { id: 'kitten_consultants', name: 'Kitten Consultants', icon: '🎩', cost: 500,  desc: '+200% CPS', x: 1400, y: 1800, requires: ['kitten_angels', 'insanity'], effect: { type: 'kittenBoost', value: 2 } },
    { id: 'you_re_not_dragons', name: "You're Not Dragons", icon: '🐉', cost: 600,  desc: 'Dragons produce 500% more', x: 1800, y: 1650, requires: ['pet_the_dragon'], effect: { type: 'buildingBoost', building: 'cookie_dragon', value: 6 } },
    { id: 'golden_switch',      name: 'Golden Switch',      icon: '⚡', cost: 750,  desc: '+50% CPS when no golden cookies active', x: 400, y: 1600, requires: ['four_leaf_clover'], effect: { type: 'goldenSwitch', value: 0.5 } },
    { id: 'milk_helps',         name: 'Milk Helps',         icon: '🥛', cost: 1000, desc: 'Milk is 100% more effective', x: 800, y: 1900, requires: ['kitten_angels'], effect: { type: 'milkBoost', value: 2 } },
    { id: 'the_hive',           name: 'The Hive',           icon: '🐝', cost: 1000, desc: 'All production +100%', x: 1200, y: 1900, requires: ['kitten_angels', 'insanity'], effect: { type: 'globalMultiplier', value: 2 } },
  ];

  /* =========================================================
     2. STATE
     ========================================================= */
  const SkillTreeState = {
    purchased: {},
    treeView: { x: 0, y: 0, zoom: 1 }
  };

  SKILL_TREE.forEach(skill => { SkillTreeState.purchased[skill.id] = false; });

  API.onLoad((data) => {
    const saved = API.getPluginData('skill-tree');
    if (saved.purchased) Object.assign(SkillTreeState.purchased, saved.purchased);
    if (saved.treeView) Object.assign(SkillTreeState.treeView, saved.treeView);
    SKILL_TREE.forEach(s => { if (SkillTreeState.purchased[s.id]) applySkillEffect(s); });
    // Update FAB after load
    setTimeout(() => SkillTreeUI.updateFab(), 500);
  });

  API.onSave((data) => {
    const pluginData = API.getPluginData('skill-tree');
    pluginData.purchased = SkillTreeState.purchased;
    pluginData.treeView = SkillTreeState.treeView;
  });

  /* =========================================================
     3. EFFECTS (unchanged)
     ========================================================= */
  function applySkillEffect(skill) {
    const e = skill.effect;
    if (!e) return;
    switch (e.type) {
      case 'hcCps':
        API.addHook('calculateCPS', (cps) => cps * (1 + window.CookieState.heavenlyChips * e.value), -100);
        break;
      case 'globalMultiplier':
        API.addHook('calculateCPS', (cps) => cps * e.value, -50);
        break;
      case 'kittenBoost':
        API.addHook('calculateCPS', (cps) => {
          const achCount = Object.values(window.CookieState.achievements).filter(a => a.unlocked).length;
          return cps * (1 + e.value * achCount * 0.01);
        }, -50);
        break;
      case 'buildingBoost':
        API.addHook('calculateCPS', (cps) => {
          const b = window.CookieState.buildings[e.building];
          if (b) {
            const def = API.listBuildings().find(x => x.id === e.building);
            if (def) return cps + (def.baseCps * b.count * (b.multiplier || 1) * (e.value - 1));
          }
          return cps;
        }, -50);
        break;
      case 'buildingDiscount':
        API.addHook('beforeBuyBuilding', (data) => {
          data.cost = Math.ceil(data.cost * (1 - e.value));
          return data;
        }, 100);
        break;
    }
  }

  function canPurchase(skillId) {
    const skill = SKILL_TREE.find(s => s.id === skillId);
    if (!skill) return false;
    if (SkillTreeState.purchased[skillId]) return false;
    if (window.CookieState.heavenlyChips < skill.cost) return false;
    for (const req of skill.requires) {
      if (!SkillTreeState.purchased[req]) return false;
    }
    return true;
  }

  function isAvailable(skillId) {
    const skill = SKILL_TREE.find(s => s.id === skillId);
    if (!skill) return false;
    if (SkillTreeState.purchased[skillId]) return false;
    for (const req of skill.requires) {
      if (!SkillTreeState.purchased[req]) return false;
    }
    return true;
  }

  function purchaseSkill(skillId) {
    if (!canPurchase(skillId)) return false;
    const skill = SKILL_TREE.find(s => s.id === skillId);
    window.CookieState.heavenlyChips -= skill.cost;
    SkillTreeState.purchased[skillId] = true;
    applySkillEffect(skill);
    API.emit('skillPurchased', skill);
    API.notify(`✨ Unlocked: ${skill.name}`, 'success');
    API.recalculateCPS();
    SkillTreeUI.updateFab();
    return true;
  }

  function getUnspentChips() {
    const hc = window.CookieState.heavenlyChips;
    const available = SKILL_TREE.filter(s => isAvailable(s.id) && !SkillTreeState.purchased[s.id] && s.cost <= hc);
    return { total: hc, availableCount: available.length, cheapest: available.length > 0 ? Math.min(...available.map(s => s.cost)) : 0 };
  }

  /* =========================================================
     4. UI - WITH NEW ACCESS POINTS
     ========================================================= */
  const SkillTreeUI = {
    svg: null,
    canvas: { width: 2000, height: 2000 },
    viewport: { x: 0, y: 0, zoom: 1 },
    initialized: false,
    fabEl: null,

    init() {
      if (this.initialized) return;
      this.initialized = true;

      // Inject CSS
      API.addStyle(`
        /* Skill tree modal styles */
        #skill-tree-container {
          position: relative;
          width: 100%;
          height: 55vh;
          background: radial-gradient(ellipse at center, #2a1848 0%, #0a0520 70%, #000 100%);
          overflow: hidden;
          border: 3px solid #c9a96e;
          border-radius: 12px;
          touch-action: none;
          cursor: grab;
        }
        #skill-tree-container:active { cursor: grabbing; }
        #skill-tree-svg { width: 100%; height: 100%; display: block; }
        .skill-node { cursor: pointer; transition: transform 0.2s; }
        .skill-node:active { transform: scale(0.95); }
        .skill-node.purchased circle.main-circle { fill: url(#grad-purchased); }
        .skill-node.available circle.main-circle { fill: url(#grad-available); }
        .skill-node.locked circle.main-circle { fill: url(#grad-locked); }
        .skill-node.locked text { opacity: 0.4; }
        .skill-connection { stroke-width: 2; fill: none; }
        .skill-connection.active { stroke: #ffd700; stroke-width: 3; filter: drop-shadow(0 0 4px #ffd700); }
        .skill-connection.locked { stroke: #6b4423; stroke-dasharray: 4 4; }
        .skill-zoom-controls {
          position: absolute;
          bottom: 10px;
          right: 10px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          z-index: 10;
        }
        .skill-zoom-btn {
          width: 36px; height: 36px;
          background: linear-gradient(180deg, #8b6f47 0%, #4a2f1a 100%);
          border: 2px solid #c9a96e;
          border-radius: 8px;
          color: #ffd700;
          font-size: 20px;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.4);
        }
        .skill-zoom-btn:active { transform: scale(0.9); }
        .skill-info-panel {
          background: linear-gradient(135deg, #4a2f1a 0%, #2a1808 100%);
          border: 2px solid #c9a96e;
          border-radius: 10px;
          padding: 12px;
          margin-top: 10px;
          color: #fff;
          font-family: 'Merriweather', serif;
        }
        .skill-info-panel h4 {
          color: #ffd700;
          font-family: 'Cinzel', serif;
          font-size: 16px;
          margin-bottom: 6px;
        }
        .skill-info-panel p { font-size: 12px; line-height: 1.5; margin: 4px 0; }
        .skill-info-panel .skill-cost { color: #ffd700; font-weight: bold; }
        .skill-purchase-btn {
          width: 100%;
          margin-top: 10px;
          padding: 12px;
          background: linear-gradient(180deg, #7cb342 0%, #4a7c3a 100%);
          border: 2px solid #c9a96e;
          border-radius: 8px;
          color: #fff;
          font-family: 'Cinzel', serif;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
        }
        .skill-purchase-btn:disabled {
          background: linear-gradient(180deg, #555 0%, #333 100%);
          opacity: 0.6;
          cursor: not-allowed;
        }
        .skill-purchase-btn:active:not(:disabled) { transform: scale(0.97); }
        .skill-hc-display {
          background: linear-gradient(90deg, #3d2817 0%, #1a0f08 100%);
          border: 2px solid #ffd700;
          border-radius: 10px;
          padding: 10px 14px;
          margin-bottom: 10px;
          text-align: center;
          font-family: 'Cinzel', serif;
        }
        .skill-hc-display .hc-label { color: #c9a96e; font-size: 12px; letter-spacing: 1px; }
        .skill-hc-display .hc-value {
          color: #ffd700;
          font-size: 28px;
          font-weight: 900;
          text-shadow: 0 0 10px rgba(255,215,0,0.5);
        }
        .skill-hc-display .hc-bonus { color: #7cb342; font-size: 11px; margin-top: 2px; }
        .skill-tree-help {
          font-size: 11px;
          color: #c9a96e;
          text-align: center;
          font-style: italic;
          padding: 6px;
        }

        /* ===== NEW: Floating Action Button ===== */
        #skill-tree-fab {
          position: fixed;
          bottom: calc(76px + env(safe-area-inset-bottom));
          right: 12px;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6a3fb5 0%, #3d1f7a 100%);
          border: 3px solid #c9a96e;
          color: #ffd700;
          font-size: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow:
            0 4px 12px rgba(0,0,0,0.5),
            0 0 20px rgba(106,63,181,0.4),
            inset 0 1px 0 rgba(255,255,255,0.2);
          cursor: pointer;
          z-index: 150;
          transition: transform 0.2s, box-shadow 0.2s;
          animation: fabPulse 3s ease-in-out infinite;
        }
        #skill-tree-fab:active { transform: scale(0.9); }
        #skill-tree-fab.has-chips {
          background: linear-gradient(135deg, #ffd700 0%, #b8860b 100%);
          color: #3d2817;
          animation: fabGlow 1.5s ease-in-out infinite;
        }
        @keyframes fabPulse {
          0%, 100% { box-shadow: 0 4px 12px rgba(0,0,0,0.5), 0 0 20px rgba(106,63,181,0.4); }
          50% { box-shadow: 0 4px 12px rgba(0,0,0,0.5), 0 0 30px rgba(106,63,181,0.7); }
        }
        @keyframes fabGlow {
          0%, 100% { box-shadow: 0 4px 12px rgba(0,0,0,0.5), 0 0 20px rgba(255,215,0,0.5); transform: scale(1); }
          50% { box-shadow: 0 4px 12px rgba(0,0,0,0.5), 0 0 40px rgba(255,215,0,0.9); transform: scale(1.05); }
        }
        #skill-tree-fab-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          min-width: 22px;
          height: 22px;
          padding: 0 5px;
          background: linear-gradient(135deg, #e57373 0%, #c0392b 100%);
          border: 2px solid #fff;
          border-radius: 11px;
          color: #fff;
          font-size: 11px;
          font-weight: 900;
          font-family: 'Cinzel', serif;
          display: none;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.5);
        }
        #skill-tree-fab-badge.visible { display: flex; animation: badgeBounce 0.4s ease-out; }
        @keyframes badgeBounce {
          0% { transform: scale(0); }
          60% { transform: scale(1.3); }
          100% { transform: scale(1); }
        }
      `);

      // Create FAB
      this.createFab();

      // Add button to mobile hamburger menu
      this.addMobileMenuButton();

      // Add to Stats tab quick actions
      this.addStatsTabButton();

      // Watch for prestige events
      API.on('prestige', (data) => {
        setTimeout(() => {
          const info = getUnspentChips();
          if (info.total > 0) {
            API.notifyAdvanced({
              title: '💎 Heavenly Chips Earned!',
              message: `You have ${API.formatNumber(info.total)} heavenly chips to spend in the skill tree.`,
              type: 'success',
              duration: 6000,
              actions: [{ label: '🌳 Open Skill Tree', onClick: () => this.showTree() }]
            });
          }
          this.updateFab();
        }, 500);
      });

      // Update FAB periodically
      setInterval(() => this.updateFab(), 2000);
    },

    /* ----- NEW: Floating Action Button ----- */
    createFab() {
      const fab = document.createElement('button');
      fab.id = 'skill-tree-fab';
      fab.innerHTML = `🌳<span id="skill-tree-fab-badge">0</span>`;
      fab.title = 'Skill Tree';
      fab.addEventListener('click', () => this.showTree());
      document.body.appendChild(fab);
      this.fabEl = fab;
      this.updateFab();
    },

    updateFab() {
      if (!this.fabEl) return;
      const info = getUnspentChips();
      const badge = document.getElementById('skill-tree-fab-badge');
      if (info.availableCount > 0 && info.total >= info.cheapest) {
        this.fabEl.classList.add('has-chips');
        badge.textContent = info.availableCount;
        badge.classList.add('visible');
      } else {
        this.fabEl.classList.remove('has-chips');
        badge.classList.remove('visible');
      }
    },

    /* ----- NEW: Add to Hamburger Menu ----- */
    addMobileMenuButton() {
      const waitForMenu = () => {
        const menu = document.getElementById('mobile-menu');
        if (!menu) {
          setTimeout(waitForMenu, 200);
          return;
        }
        // Insert after the first menu button (Statistics)
        const firstBtn = menu.querySelector('.mobile-menu-btn');
        if (firstBtn) {
          const btn = document.createElement('button');
          btn.className = 'mobile-menu-btn';
          btn.innerHTML = '🌳 Skill Tree';
          btn.style.background = 'linear-gradient(180deg, #6a3fb5 0%, #3d1f7a 100%)';
          btn.style.borderColor = '#c9a96e';
          btn.addEventListener('click', () => {
            document.getElementById('mobile-menu-overlay').classList.remove('active');
            setTimeout(() => this.showTree(), 200);
          });
          firstBtn.parentNode.insertBefore(btn, firstBtn.nextSibling);
        }
      };
      waitForMenu();
    },

    /* ----- NEW: Add to Stats Tab ----- */
    addStatsTabButton() {
      const waitForStats = () => {
        const actions = document.querySelector('.mobile-quick-actions');
        if (!actions) {
          setTimeout(waitForStats, 200);
          return;
        }
        const btn = document.createElement('button');
        btn.className = 'modal-btn';
        btn.innerHTML = '🌳 Skills';
        btn.style.gridColumn = '1 / -1';
        btn.style.background = 'linear-gradient(180deg, #6a3fb5 0%, #3d1f7a 100%)';
        btn.style.borderColor = '#c9a96e';
        btn.addEventListener('click', () => this.showTree());
        actions.insertBefore(btn, actions.firstChild);
      };
      waitForStats();
    },

    /* ----- Tree Modal (unchanged) ----- */
    showTree() {
      const S = window.CookieState;
      const hc = S.heavenlyChips;
      const bonus = hc.toFixed(0);
      const purchasedCount = Object.values(SkillTreeState.purchased).filter(Boolean).length;

      const content = document.createElement('div');
      content.innerHTML = `
        <div class="skill-hc-display">
          <div class="hc-label">HEAVENLY CHIPS</div>
          <div class="hc-value">💎 ${API.formatNumber(hc)}</div>
          <div class="hc-bonus">+${bonus}% CPS permanent bonus</div>
        </div>
        <div class="skill-tree-help">Drag to pan • Pinch to zoom • Tap nodes to unlock</div>
        <div id="skill-tree-container"></div>
        <div id="skill-info-area"></div>
        <div style="margin-top:10px;text-align:center;font-size:12px;color:#6b4423">
          <b>${purchasedCount}</b> / ${SKILL_TREE.length} skills unlocked
        </div>
      `;
      API.showModal('🌳 Heavenly Skill Tree', content);
      setTimeout(() => this.renderTree(), 100);
    },

    renderTree() {
      const container = document.getElementById('skill-tree-container');
      if (!container) return;

      const W = this.canvas.width;
      const H = this.canvas.height;
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('id', 'skill-tree-svg');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

      const defs = document.createElementNS(svgNS, 'defs');
      defs.innerHTML = `
        <radialGradient id="grad-purchased" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#9dd86b"/>
          <stop offset="60%" stop-color="#4a7c3a"/>
          <stop offset="100%" stop-color="#2d5a1f"/>
        </radialGradient>
        <radialGradient id="grad-available" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#ffe97a"/>
          <stop offset="60%" stop-color="#ffd700"/>
          <stop offset="100%" stop-color="#b8860b"/>
        </radialGradient>
        <radialGradient id="grad-locked" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stop-color="#6b4423"/>
          <stop offset="60%" stop-color="#3d2817"/>
          <stop offset="100%" stop-color="#1a0f08"/>
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <pattern id="bg-stars" width="200" height="200" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="30" r="1" fill="#fff" opacity="0.3"/>
          <circle cx="80" cy="60" r="0.5" fill="#fff" opacity="0.5"/>
          <circle cx="150" cy="40" r="0.8" fill="#fff" opacity="0.4"/>
          <circle cx="40" cy="120" r="0.6" fill="#fff" opacity="0.3"/>
          <circle cx="100" cy="160" r="1" fill="#fff" opacity="0.5"/>
          <circle cx="180" cy="140" r="0.7" fill="#fff" opacity="0.4"/>
        </pattern>
      `;
      svg.appendChild(defs);

      const bg = document.createElementNS(svgNS, 'rect');
      bg.setAttribute('width', W);
      bg.setAttribute('height', H);
      bg.setAttribute('fill', 'url(#bg-stars)');
      svg.appendChild(bg);

      // Connections
      SKILL_TREE.forEach(skill => {
        skill.requires.forEach(reqId => {
          const req = SKILL_TREE.find(s => s.id === reqId);
          if (!req) return;
          const line = document.createElementNS(svgNS, 'line');
          line.setAttribute('x1', req.x);
          line.setAttribute('y1', req.y);
          line.setAttribute('x2', skill.x);
          line.setAttribute('y2', skill.y);
          const active = SkillTreeState.purchased[reqId] && (SkillTreeState.purchased[skill.id] || isAvailable(skill.id));
          line.setAttribute('class', 'skill-connection ' + (active ? 'active' : 'locked'));
          svg.appendChild(line);
        });
      });

      // Nodes
      SKILL_TREE.forEach(skill => {
        const purchased = SkillTreeState.purchased[skill.id];
        const available = !purchased && isAvailable(skill.id);
        const status = purchased ? 'purchased' : (available ? 'available' : 'locked');

        const group = document.createElementNS(svgNS, 'g');
        group.setAttribute('class', `skill-node ${status}`);
        group.setAttribute('transform', `translate(${skill.x}, ${skill.y})`);

        if (purchased) {
          const outer = document.createElementNS(svgNS, 'circle');
          outer.setAttribute('r', 38);
          outer.setAttribute('fill', 'none');
          outer.setAttribute('stroke', '#ffd700');
          outer.setAttribute('stroke-width', 3);
          outer.setAttribute('filter', 'url(#glow)');
          group.appendChild(outer);
        }

        const circle = document.createElementNS(svgNS, 'circle');
        circle.setAttribute('r', 30);
        circle.setAttribute('class', 'main-circle');
        circle.setAttribute('fill', `url(#grad-${status})`);
        circle.setAttribute('stroke', status === 'available' ? '#fff' : '#3d2817');
        circle.setAttribute('stroke-width', 3);
        group.appendChild(circle);

        const icon = document.createElementNS(svgNS, 'text');
        icon.setAttribute('text-anchor', 'middle');
        icon.setAttribute('dominant-baseline', 'central');
        icon.setAttribute('font-size', '28');
        icon.setAttribute('pointer-events', 'none');
        icon.textContent = skill.icon;
        group.appendChild(icon);

        if (!purchased) {
          const costLabel = document.createElementNS(svgNS, 'g');
          costLabel.setAttribute('transform', 'translate(0, 45)');
          const pill = document.createElementNS(svgNS, 'rect');
          pill.setAttribute('x', -25); pill.setAttribute('y', -12);
          pill.setAttribute('width', 50); pill.setAttribute('height', 20);
          pill.setAttribute('rx', 10);
          pill.setAttribute('fill', '#000'); pill.setAttribute('fill-opacity', 0.7);
          pill.setAttribute('stroke', '#c9a96e'); pill.setAttribute('stroke-width', 1);
          costLabel.appendChild(pill);
          const text = document.createElementNS(svgNS, 'text');
          text.setAttribute('text-anchor', 'middle');
          text.setAttribute('dominant-baseline', 'central');
          text.setAttribute('fill', '#ffd700');
          text.setAttribute('font-size', '14');
          text.setAttribute('font-weight', 'bold');
          text.setAttribute('font-family', 'Cinzel, serif');
          text.setAttribute('pointer-events', 'none');
          text.textContent = '💎' + skill.cost;
          costLabel.appendChild(text);
          group.appendChild(costLabel);
        }

        const nameLabel = document.createElementNS(svgNS, 'text');
        nameLabel.setAttribute('text-anchor', 'middle');
        nameLabel.setAttribute('y', purchased ? 50 : 70);
        nameLabel.setAttribute('fill', '#fff');
        nameLabel.setAttribute('font-size', '14');
        nameLabel.setAttribute('font-weight', 'bold');
        nameLabel.setAttribute('font-family', 'Merriweather, serif');
        nameLabel.setAttribute('pointer-events', 'none');
        nameLabel.textContent = skill.name;
        group.appendChild(nameLabel);

        group.addEventListener('click', (e) => {
          e.stopPropagation();
          this.showSkillInfo(skill.id);
        });

        svg.appendChild(group);
      });

      container.innerHTML = '';
      container.appendChild(svg);
      this.svg = svg;

      const zoomControls = document.createElement('div');
      zoomControls.className = 'skill-zoom-controls';
      zoomControls.innerHTML = `
        <button class="skill-zoom-btn" id="zoom-in">+</button>
        <button class="skill-zoom-btn" id="zoom-out">−</button>
        <button class="skill-zoom-btn" id="zoom-reset">⊙</button>
      `;
      container.appendChild(zoomControls);

      this.applyView();
      this.setupInteractions(container);

      document.getElementById('zoom-in').onclick = () => { this.viewport.zoom = Math.min(3, this.viewport.zoom * 1.3); this.applyView(); };
      document.getElementById('zoom-out').onclick = () => { this.viewport.zoom = Math.max(0.3, this.viewport.zoom / 1.3); this.applyView(); };
      document.getElementById('zoom-reset').onclick = () => { this.viewport = { x: 0, y: 0, zoom: 1 }; this.applyView(); };
    },

    applyView() {
      if (!this.svg) return;
      const W = this.canvas.width;
      const H = this.canvas.height;
      const vw = W / this.viewport.zoom;
      const vh = H / this.viewport.zoom;
      const vx = (W - vw) / 2 - this.viewport.x;
      const vy = (H - vh) / 2 - this.viewport.y;
      this.svg.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh}`);
      SkillTreeState.treeView = { x: this.viewport.x, y: this.viewport.y, zoom: this.viewport.zoom };
    },

    setupInteractions(container) {
      let startX = 0, startY = 0, startVX = 0, startVY = 0;
      let isDragging = false;
      let lastPinchDist = 0;
      const getTouchDist = (t1, t2) => Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

      container.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          startVX = this.viewport.x;
          startVY = this.viewport.y;
          isDragging = true;
        } else if (e.touches.length === 2) {
          lastPinchDist = getTouchDist(e.touches[0], e.touches[1]);
          isDragging = false;
        }
      }, { passive: true });

      container.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1 && isDragging) {
          const dx = (e.touches[0].clientX - startX) / this.viewport.zoom;
          const dy = (e.touches[0].clientY - startY) / this.viewport.zoom;
          this.viewport.x = startVX + dx;
          this.viewport.y = startVY + dy;
          this.applyView();
        } else if (e.touches.length === 2) {
          const dist = getTouchDist(e.touches[0], e.touches[1]);
          if (lastPinchDist > 0) {
            const scale = dist / lastPinchDist;
            this.viewport.zoom = Math.max(0.3, Math.min(3, this.viewport.zoom * scale));
            this.applyView();
          }
          lastPinchDist = dist;
        }
      }, { passive: true });

      container.addEventListener('touchend', () => { isDragging = false; lastPinchDist = 0; });

      container.addEventListener('mousedown', (e) => {
        startX = e.clientX; startY = e.clientY;
        startVX = this.viewport.x; startVY = this.viewport.y;
        isDragging = true;
      });
      container.addEventListener('mousemove', (e) => {
        if (isDragging) {
          const dx = (e.clientX - startX) / this.viewport.zoom;
          const dy = (e.clientY - startY) / this.viewport.zoom;
          this.viewport.x = startVX + dx;
          this.viewport.y = startVY + dy;
          this.applyView();
        }
      });
      container.addEventListener('mouseup', () => isDragging = false);
      container.addEventListener('mouseleave', () => isDragging = false);
      container.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        this.viewport.zoom = Math.max(0.3, Math.min(3, this.viewport.zoom * delta));
        this.applyView();
      }, { passive: false });
    },

    showSkillInfo(skillId) {
      const skill = SKILL_TREE.find(s => s.id === skillId);
      if (!skill) return;

      const purchased = SkillTreeState.purchased[skillId];
      const available = !purchased && isAvailable(skillId);
      const hc = window.CookieState.heavenlyChips;
      const canAfford = hc >= skill.cost;

      const infoArea = document.getElementById('skill-info-area');
      if (!infoArea) return;

      let reqText = '';
      if (skill.requires.length > 0) {
        const reqNames = skill.requires.map(r => {
          const s = SKILL_TREE.find(x => x.id === r);
          const unlocked = SkillTreeState.purchased[r];
          return `<span style="color:${unlocked ? '#7cb342' : '#e57373'}">${s ? s.name : r}</span>`;
        }).join(', ');
        reqText = `<p><b>Requires:</b> ${reqNames}</p>`;
      }

      let statusColor = '#7cb342';
      let statusText = '✓ UNLOCKED';
      if (!purchased) {
        if (available && canAfford) {
          statusColor = '#ffd700';
          statusText = '✦ AVAILABLE TO PURCHASE';
        } else if (available && !canAfford) {
          statusColor = '#e57373';
          statusText = `Need ${skill.cost - hc} more chips`;
        } else {
          statusColor = '#999';
          statusText = '🔒 LOCKED - Requirements not met';
        }
      }

      infoArea.innerHTML = `
        <div class="skill-info-panel">
          <h4>${skill.icon} ${skill.name}</h4>
          <p>${skill.desc}</p>
          ${!purchased ? `<p><b>Cost:</b> <span class="skill-cost">💎 ${skill.cost}</span></p>` : ''}
          ${reqText}
          <p style="color:${statusColor};font-weight:bold;margin-top:8px">${statusText}</p>
          ${!purchased && available && canAfford ? `
            <button class="skill-purchase-btn" id="purchase-skill-btn">
              ✨ Unlock for ${skill.cost} Heavenly Chips ✨
            </button>
          ` : ''}
        </div>
      `;

      const btn = document.getElementById('purchase-skill-btn');
      if (btn) {
        btn.onclick = () => {
          if (purchaseSkill(skillId)) {
            this.renderTree();
            this.showSkillInfo(skillId);
          }
        };
      }
    },
  };

  /* =========================================================
     5. INIT
     ========================================================= */
  SkillTreeUI.init();
  API.log(`Skill Tree Plugin v2 initialized with ${SKILL_TREE.length} skills`);

  window.SkillTreePlugin = {
    tree: SKILL_TREE,
    state: SkillTreeState,
    purchase: purchaseSkill,
    canPurchase: canPurchase,
    showTree: () => SkillTreeUI.showTree(),
    getUnspentChips: getUnspentChips
  };

})();