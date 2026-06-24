(function() {
  'use strict';

  const API = window.CookieAPI;
  if (!API) { console.error('[UpgradesOverhaul] CookieAPI not available'); return; }

  API.log('Upgrades Overhaul Plugin loading...');

  /* ---------- 10 NEW BUILDINGS ---------- */
  const newBuildings = [
    { id: 'antimatter',    name: 'Antimatter Condenser', icon: '⚛️', baseCost: 1.7e12,    baseCps: 5.1e6,     desc: 'Condenses antimatter from the atmosphere into cookies.' },
    { id: 'prism',         name: 'Prism',                icon: '🌈', baseCost: 7.1e13,    baseCps: 1.3e7,     desc: 'Converts pure light into cookies through refraction.' },
    { id: 'chancemaker',   name: 'Chancemaker',          icon: '🎲', baseCost: 1.2e15,    baseCps: 1.4e8,     desc: 'Generates cookies through probability manipulation.' },
    { id: 'fractal',       name: 'Fractal Engine',       icon: '🔮', baseCost: 1.9e16,    baseCps: 1.5e9,     desc: 'Creates cookies through infinite self-similar recursion.' },
    { id: 'jsconsole',     name: 'Javascript Console',   icon: '💻', baseCost: 2.8e17,    baseCps: 1.6e10,    desc: 'Codes cookies into existence one line at a time.' },
    { id: 'idleverse',     name: 'Idleverse',            icon: '🌐', baseCost: 4.0e18,    baseCps: 1.7e11,    desc: 'Harvests cookies from infinite idle game universes.' },
    { id: 'you',           name: 'You',                  icon: '🧍', baseCost: 5.4e19,    baseCps: 1.8e12,    desc: 'You bake cookies. How wonderfully meta.' },
    { id: 'inspiration',   name: 'Inspiration',          icon: '💡', baseCost: 7.1e20,    baseCps: 1.9e13,    desc: 'Turns brilliant ideas into tangible cookies.' },
    { id: 'cheese',        name: 'Cheese Moon',          icon: '🧀', baseCost: 9.0e22,    baseCps: 2.0e14,    desc: 'The moon is made of cheese, which is made of cookies.' },
    { id: 'reality',       name: 'Reality',              icon: '🌍', baseCost: 1.2e24,    baseCps: 2.1e15,    desc: 'Cookies are the fundamental building blocks of reality.' },
  ];

  newBuildings.forEach(b => API.registerBuilding(b));
  API.log(`Registered ${newBuildings.length} new buildings`);

  /* ---------- 10 NEW UPGRADES ---------- */
  const newUpgrades = [
    { id: 'up_antimatter',  name: 'Antimatter Condensate',   icon: '⚛️', cost: 1e13,   desc: 'Antimatter Condensers are twice as efficient.', effect: { type: 'buildingMultiplier', building: 'antimatter',  value: 2 } },
    { id: 'up_prism',       name: 'Spectral Cookies',        icon: '🌈', cost: 1e15,   desc: 'Prisms are twice as efficient.',                effect: { type: 'buildingMultiplier', building: 'prism',       value: 2 } },
    { id: 'up_chancemaker', name: 'Probability Manipulation',icon: '🎲', cost: 1e17,   desc: 'Chancemakers are twice as efficient.',          effect: { type: 'buildingMultiplier', building: 'chancemaker', value: 2 } },
    { id: 'up_fractal',     name: 'Recursive Baking',        icon: '🔮', cost: 1e18,   desc: 'Fractal Engines are twice as efficient.',       effect: { type: 'buildingMultiplier', building: 'fractal',     value: 2 } },
    { id: 'up_jsconsole',   name: 'Compiled Code',           icon: '💻', cost: 1e19,   desc: 'Javascript Consoles are twice as efficient.',   effect: { type: 'buildingMultiplier', building: 'jsconsole',   value: 2 } },
    { id: 'up_idleverse',   name: 'Multiverse Harvest',      icon: '🌐', cost: 1e20,   desc: 'Idleverses are twice as efficient.',            effect: { type: 'buildingMultiplier', building: 'idleverse',   value: 2 } },
    { id: 'up_you',         name: 'Self-Improvement',        icon: '🧍', cost: 1e21,   desc: 'You are twice as efficient.',                   effect: { type: 'buildingMultiplier', building: 'you',         value: 2 } },
    { id: 'up_inspiration', name: 'Eureka Moment',           icon: '💡', cost: 1e22,   desc: 'Inspirations are twice as efficient.',          effect: { type: 'buildingMultiplier', building: 'inspiration', value: 2 } },
    { id: 'up_cheese',      name: 'Aged Gouda',              icon: '🧀', cost: 1e24,   desc: 'Cheese Moons are twice as efficient.',          effect: { type: 'buildingMultiplier', building: 'cheese',      value: 2 } },
    { id: 'up_reality',     name: 'Universal Constants',     icon: '🌍', cost: 1e25,   desc: 'Reality is twice as efficient.',                effect: { type: 'buildingMultiplier', building: 'reality',     value: 2 } },
  ];

  newUpgrades.forEach(u => API.registerUpgrade(u));
  API.log(`Registered ${newUpgrades.length} new upgrades`);

  /* ---------- 5 NEW ACHIEVEMENTS ---------- */
  const newAchievements = [
    { id: 'ach_antimatter',  name: 'Matter of Fact',    icon: '⚛️', desc: 'Own 1 Antimatter Condenser', check: s => s.buildings.antimatter?.count >= 1 },
    { id: 'ach_prism',       name: 'Light Show',        icon: '🌈', desc: 'Own 1 Prism',                check: s => s.buildings.prism?.count >= 1 },
    { id: 'ach_fractal',     name: 'Infinite Loop',     icon: '🔮', desc: 'Own 1 Fractal Engine',       check: s => s.buildings.fractal?.count >= 1 },
    { id: 'ach_jsconsole',   name: 'Hello World',       icon: '💻', desc: 'Own 1 Javascript Console',   check: s => s.buildings.jsconsole?.count >= 1 },
    { id: 'ach_reality',     name: 'Architect of Existence', icon: '🌍', desc: 'Own 1 Reality',         check: s => s.buildings.reality?.count >= 1 },
  ];

  newAchievements.forEach(a => API.registerAchievement(a));
  API.log(`Registered ${newAchievements.length} new achievements`);

  /* ---------- DYNAMIC UPGRADES - Tier upgrades unlock at 25/50/100/150/200 of each building ---------- */
  const tierThresholds = [
    { count: 25,  mult: 2, suffix: 'Tier I'  },
    { count: 50,  mult: 2, suffix: 'Tier II' },
    { count: 100, mult: 2, suffix: 'Tier III'},
    { count: 150, mult: 2, suffix: 'Tier IV' },
    { count: 200, mult: 2, suffix: 'Tier V'  },
  ];

  const registeredTierUpgrades = new Set();

  function checkTierUpgrades() {
    const S = API.getState();
    newBuildings.forEach(b => {
      const owned = S.buildings[b.id]?.count || 0;
      tierThresholds.forEach((tier, idx) => {
        if (owned >= tier.count) {
          const upgradeId = `tier_${b.id}_${idx}`;
          if (!registeredTierUpgrades.has(upgradeId)) {
            registeredTierUpgrades.add(upgradeId);
            API.registerUpgrade({
              id: upgradeId,
              name: `${b.name} ${tier.suffix}`,
              icon: b.icon,
              cost: b.baseCost * Math.pow(10, idx + 1),
              desc: `${b.name}s are ${tier.mult}x as efficient.`,
              effect: { type: 'buildingMultiplier', building: b.id, value: tier.mult }
            });
            API.notify(`New upgrade unlocked: ${b.name} ${tier.suffix}!`, 'success');
          }
        }
      });
    });
  }

  API.on('buildingPurchased', () => setTimeout(checkTierUpgrades, 50));
  API.on('gameLoaded', () => setTimeout(checkTierUpgrades, 100));

  /* ---------- GOLDEN COOKIE ENHANCEMENTS ---------- */
  API.on('goldenCookieClicked', (effect) => {
    // 20% chance of bonus cookies on any golden click
    if (Math.random() < 0.2) {
      const bonus = API.getCPS() * 300;
      if (bonus > 0) {
        API.addCookies(bonus);
        API.notify(`Bonus! +${API.formatNumber(bonus)} extra cookies`, 'success');
      }
    }
  });

  /* ---------- CUSTOM MENU TAB ---------- */
  API.registerMenuTab('📦 Upgrades Overhaul', (container) => {
    const S = API.getState();
    const totalBuildings = newBuildings.reduce((sum, b) => sum + (S.buildings[b.id]?.count || 0), 0);
    const totalUpgrades = newUpgrades.filter(u => S.upgrades[u.id]?.purchased).length;
    const totalAch = newAchievements.filter(a => S.achievements[a.id]?.unlocked).length;

    let html = `
      <p style="margin:8px 0"><b>Buildings added:</b> ${newBuildings.length} (total owned: ${totalBuildings})</p>
      <p style="margin:8px 0"><b>Upgrades added:</b> ${newUpgrades.length} (purchased: ${totalUpgrades}/${newUpgrades.length})</p>
      <p style="margin:8px 0"><b>Achievements added:</b> ${newAchievements.length} (unlocked: ${totalAch}/${newAchievements.length})</p>
      <p style="margin:8px 0"><b>Dynamic tier upgrades:</b> ${registeredTierUpgrades.size} unlocked so far</p>
      <hr style="margin:12px 0;border-color:#6b4423">
      <p style="font-style:italic;color:#6b4423">This plugin adds 10 late-game buildings, 10 corresponding upgrades, 5 achievements, and dynamic tier upgrades that unlock as you own more of each building.</p>
    `;
    container.innerHTML = html;
  });

  API.log('Upgrades Overhaul Plugin fully initialized');
})();