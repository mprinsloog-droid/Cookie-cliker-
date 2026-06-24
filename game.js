/* =========================================================
   COOKIE CLICKER - MOBILE-ONLY GAME LOGIC
   Updated: Save blocking hooks + squishy cookie integration
   ========================================================= */
(function() {
'use strict';

const API = window.CookieAPI;
const State = window.CookieState;
const Registries = window.CookieRegistries;

if (!API) { console.error('[Game] CookieAPI not available'); return; }

/* ---------- HAPTIC FEEDBACK ---------- */
function haptic(style = 'light') {
  if (!navigator.vibrate) return;
  const patterns = {
    light: 8,
    medium: 20,
    heavy: 40,
    success: [8, 20, 8],
    error: [25, 40, 25]
  };
  try { navigator.vibrate(patterns[style] || 8); } catch(e) {}
}

/* ---------- TAB MANAGER ---------- */
const TabManager = {
  currentTab: 'cookie',
  tabOrder: ['cookie', 'store', 'upgrades', 'stats'],

  init() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.switchTab(btn.dataset.tab);
        haptic('light');
      });
    });
    this.setupSwipe();
  },

  switchTab(tabName) {
    if (!this.tabOrder.includes(tabName)) return;
    this.currentTab = tabName;

    document.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });

    document.querySelectorAll('.tab-panel').forEach(p => {
      const isActive = p.id === 'tab-' + tabName;
      p.classList.toggle('active', isActive);
    });

    if (tabName === 'store') GameUI.renderMobileBuildings();
    else if (tabName === 'upgrades') GameUI.renderMobileUpgrades();
    else if (tabName === 'stats') GameUI.refreshMobileStats();
  },

  setupSwipe() {
    const mainArea = document.getElementById('main-area');
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;

    mainArea.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
    }, { passive: true });

    mainArea.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const dt = Date.now() - touchStartTime;

      if (dt > 500) return;
      if (Math.abs(dx) < 60) return;
      if (Math.abs(dy) > Math.abs(dx) * 0.7) return;

      const idx = this.tabOrder.indexOf(this.currentTab);
      if (dx < 0 && idx < this.tabOrder.length - 1) {
        this.switchTab(this.tabOrder[idx + 1]);
        haptic('light');
      } else if (dx > 0 && idx > 0) {
        this.switchTab(this.tabOrder[idx - 1]);
        haptic('light');
      }
    }, { passive: true });
  }
};

/* ---------- MOBILE MENU ---------- */
const MobileMenu = {
  init() {
    document.getElementById('menu-btn').addEventListener('click', () => this.open());
    document.getElementById('mobile-menu-close').addEventListener('click', () => this.close());
    document.getElementById('mobile-menu-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'mobile-menu-overlay') this.close();
    });
    document.querySelectorAll('#mobile-menu [data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        this.close();
        setTimeout(() => handleAction(action), 200);
      });
    });
  },
  open() {
    document.getElementById('mobile-menu-overlay').classList.add('active');
    haptic('light');
  },
  close() {
    document.getElementById('mobile-menu-overlay').classList.remove('active');
  }
};

/* ---------- UI MODULE ---------- */
const GameUI = {
  formatNumber(n) {
    if (n === 0) return '0';
    if (n < 0) return '-' + this.formatNumber(-n);
    if (n < 10) return n.toFixed(1).replace(/\.0$/, '');
    if (n < 1000) return Math.floor(n).toString();
    const suffixes = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
    const tier = Math.floor(Math.log10(Math.abs(n)) / 3);
    if (tier === 0) return Math.floor(n).toString();
    if (tier >= suffixes.length) return n.toExponential(2);
    const scaled = n / Math.pow(10, tier * 3);
    return scaled.toFixed(2) + ' ' + suffixes[tier];
  },

  refreshTopBar() {
    const cc = document.getElementById('cookie-count');
    const cps = document.getElementById('cps-display');
    if (cc) cc.textContent = this.formatNumber(State.cookies);
    if (cps) cps.textContent = `per second: ${this.formatNumber(State.cps)}`;
  },

  refreshUpgradesStats() {
    const S = API.getState();
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('msd-cookies', this.formatNumber(S.cookies));
    set('msd-alltime', this.formatNumber(S.cookiesAllTimeAllPrestiges));
    set('msd-cps', this.formatNumber(S.cps));
    set('msd-click', this.formatNumber(API.getClickPower()));
    set('msd-buildings', Object.values(S.buildings).reduce((a,b)=>a+b.count,0));
    const unlocked = Object.values(S.achievements).filter(a=>a.unlocked).length;
    set('msd-achievements', `${unlocked}/${API.listAchievements().length}`);
  },

  refreshMobileStats() {
    const S = API.getState();
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('mstat-cookies', this.formatNumber(S.cookies));
    set('mstat-alltime', this.formatNumber(S.cookiesAllTimeAllPrestiges));
    set('mstat-cps', this.formatNumber(S.cps));
    set('mstat-click', this.formatNumber(API.getClickPower()));
    set('mstat-clicks', this.formatNumber(S.clicks));
    set('mstat-buildings', Object.values(S.buildings).reduce((a,b)=>a+b.count,0));
    set('mstat-golden', S.goldenClicks);
    const unlocked = Object.values(S.achievements).filter(a=>a.unlocked).length;
    set('mstat-achievements', `${unlocked}/${API.listAchievements().length}`);
    set('mstat-hc', this.formatNumber(S.heavenlyChips));
  },

  renderBuildings() {
    this.renderMobileBuildings();
  },

  renderMobileBuildings() {
    const list = document.getElementById('mobile-buildings-list');
    if (!list) return;
    list.innerHTML = '';
    Registries.buildings.forEach(b => {
      const owned = State.buildings[b.id]?.count || 0;
      const cost = API.getBuildingCost(b.id);
      const affordable = State.cookies >= cost;
      const eachCps = b.baseCps * (State.buildings[b.id]?.multiplier || 1);
      const totalCps = eachCps * owned;

      const div = document.createElement('div');
      div.className = 'building' + (affordable ? ' affordable' : '') + (cost > State.cookies * 100 && owned === 0 ? ' locked' : '');
      div.dataset.buildingId = b.id;
      div.innerHTML = `
        <div class="building-icon">${b.icon}</div>
        <div class="building-info">
          <div class="building-name">${b.name}</div>
          <div class="building-cost">🍪 ${this.formatNumber(cost)}</div>
          <div class="building-cps">each: ${this.formatNumber(eachCps)}/s</div>
        </div>
        <div class="building-count">${owned}</div>
        <div class="building-info-panel">
          <div>${b.desc || ''}</div>
          <div style="margin-top:6px">Each produces <b>${this.formatNumber(eachCps)}</b>/s</div>
          <div>${owned} owned → <b>${this.formatNumber(totalCps)}</b>/s total</div>
        </div>
      `;

      let pressTimer = null;
      let longPressed = false;

      const startPress = (e) => {
        longPressed = false;
        pressTimer = setTimeout(() => {
          longPressed = true;
          div.classList.toggle('expanded');
          haptic('medium');
        }, 500);
      };
      const endPress = (e) => {
        if (pressTimer) clearTimeout(pressTimer);
        if (!longPressed) {
          if (API.buyBuilding(b.id)) haptic('medium');
          else haptic('error');
        }
      };
      const cancelPress = () => {
        if (pressTimer) clearTimeout(pressTimer);
      };

      div.addEventListener('touchstart', startPress, { passive: true });
      div.addEventListener('touchend', endPress);
      div.addEventListener('touchmove', cancelPress, { passive: true });
      div.addEventListener('touchcancel', cancelPress);
      div.addEventListener('click', (e) => {
        if (!longPressed) {
          if (API.buyBuilding(b.id)) haptic('medium');
          else haptic('error');
        }
      });

      list.appendChild(div);
    });
  },

  renderUpgrades() {
    this.renderMobileUpgrades();
  },

  renderMobileUpgrades() {
    const grid = document.getElementById('mobile-upgrades-grid');
    if (!grid) return;
    grid.innerHTML = '';
    Registries.upgrades.forEach(u => {
      const state = State.upgrades[u.id];
      if (!state) return;
      const div = document.createElement('div');
      div.className = 'upgrade-slot';
      div.dataset.upgradeId = u.id;
      if (state.purchased) div.classList.add('purchased');
      else if (State.cookies < u.cost) div.classList.add('locked');
      div.innerHTML = u.icon;
      div.title = `${u.name}\n${u.desc}\nCost: ${this.formatNumber(u.cost)}`;

      if (!state.purchased) {
        div.addEventListener('click', () => {
          if (API.buyUpgrade(u.id)) haptic('success');
          else haptic('error');
        });
      } else {
        div.addEventListener('click', () => {
          this.showUpgradeInfo(u);
        });
      }
      grid.appendChild(div);
    });
  },

  showUpgradeInfo(u) {
    const content = document.createElement('div');
    content.innerHTML = `
      <div style="text-align:center;font-size:48px;margin:10px 0">${u.icon}</div>
      <div class="modal-row"><b>${u.name}</b></div>
      <div class="modal-row">${u.desc}</div>
      <div class="modal-row" style="color:#2d5a1f;font-weight:bold">✓ Purchased</div>
    `;
    API.showModal('Upgrade Info', content);
  },

  renderBuffs() {
    const bar = document.getElementById('buffs-bar');
    if (!bar) return;
    bar.innerHTML = '';
    Registries.effects.forEach(e => {
      const remaining = Math.max(0, e.duration - (Date.now() - e.startTime));
      const seconds = Math.ceil(remaining / 1000);
      const div = document.createElement('div');
      div.className = 'buff-icon';
      div.innerHTML = `${e.icon}<span class="buff-timer">${seconds}s</span>`;
      bar.appendChild(div);
    });
  },

  spawnClickParticle(x, y, amount) {
    const tabCookie = document.getElementById('tab-cookie');
    if (!tabCookie) return;
    const p = document.createElement('div');
    p.className = 'click-particle';

    if (window.EffectsPlugin?.state?.numberPopStyle !== 'float') {
      p.classList.add('style-' + window.EffectsPlugin.state.numberPopStyle);
    }

    p.textContent = '+' + this.formatNumber(amount);
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    tabCookie.appendChild(p);
    setTimeout(() => p.remove(), 1000);
  },

  spawnParticles(options) {
    const { x, y, count = 10, emoji = '✨', spread = 80, duration = 1000 } = options;
    const tabCookie = document.getElementById('tab-cookie');
    if (!tabCookie) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-size:${16+Math.random()*16}px;pointer-events:none;z-index:100;transition:all ${duration}ms ease-out;`;
      p.textContent = emoji;
      tabCookie.appendChild(p);
      setTimeout(() => {
        p.style.left = (x + (Math.random() - 0.5) * spread * 2) + 'px';
        p.style.top = (y - Math.random() * spread) + 'px';
        p.style.opacity = '0';
      }, 10);
      setTimeout(() => p.remove(), duration);
    }
  },

  notify(message, type = 'info', duration = 4000) {
    const container = document.getElementById('notifications');
    if (!container) return;
    const n = document.createElement('div');
    n.className = 'notification ' + type;
    n.textContent = message;
    container.appendChild(n);
    setTimeout(() => n.remove(), duration);
  },

  showModal(title, content) {
    document.getElementById('modal-title').textContent = title;
    const mc = document.getElementById('modal-content');
    mc.innerHTML = '';
    if (typeof content === 'string') mc.innerHTML = content;
    else if (content instanceof Element) mc.appendChild(content);
    document.getElementById('modal-overlay').classList.add('active');
    haptic('light');
  },

  closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
  },

  refreshAll() {
    this.refreshTopBar();
    this.refreshUpgradesStats();
    this.renderBuildings();
    this.renderUpgrades();
    this.renderBuffs();
    this.updateMilk();
    if (TabManager.currentTab === 'stats') this.refreshMobileStats();
  },

  updateMilk() {
    const unlocked = Object.values(State.achievements).filter(a => a.unlocked).length;
    const total = API.listAchievements().length;
    const percent = Math.min(45, (unlocked / Math.max(total, 1)) * 45);
    const milk = document.getElementById('milk');
    if (milk) milk.style.height = percent + '%';
  },

  showStats() {
    const S = API.getState();
    const content = document.createElement('div');
    const totalBuildings = Object.values(S.buildings).reduce((a,b)=>a+b.count,0);
    const unlockedAch = Object.values(S.achievements).filter(a=>a.unlocked).length;
    const playTime = Math.floor((Date.now()-S.startTime)/1000);
    const h = Math.floor(playTime/3600);
    const m = Math.floor((playTime%3600)/60);
    const s = playTime%60;
    content.innerHTML = `
      <div class="modal-row">🍪 Cookies in bank: <b>${this.formatNumber(S.cookies)}</b></div>
      <div class="modal-row">📈 Cookies baked (all time): <b>${this.formatNumber(S.cookiesAllTimeAllPrestiges)}</b></div>
      <div class="modal-row">⚡ Cookies per second: <b>${this.formatNumber(S.cps)}</b></div>
      <div class="modal-row">👆 Click power: <b>${this.formatNumber(API.getClickPower())}</b></div>
      <div class="modal-row">🖱️ Total clicks: <b>${this.formatNumber(S.clicks)}</b></div>
      <div class="modal-row">🏛️ Buildings owned: <b>${totalBuildings}</b></div>
      <div class="modal-row">✨ Golden cookies clicked: <b>${S.goldenClicks}</b></div>
      <div class="modal-row">🏆 Achievements: <b>${unlockedAch} / ${API.listAchievements().length}</b></div>
      <div class="modal-row">👑 Prestige level: <b>${S.prestigeLevel}</b></div>
      <div class="modal-row">💎 Heavenly chips: <b>${this.formatNumber(S.heavenlyChips)}</b></div>
      <div class="modal-row">⏱️ Play time: <b>${h}h ${m}m ${s}s</b></div>
      <div class="modal-row">🔌 Loaded plugins: <b>${window.__loadedPlugins?.length || 0}</b></div>
    `;
    API.showModal('📊 Statistics', content);
  },

  showAchievements() {
    const content = document.createElement('div');
    const S = API.getState();
    API.listAchievements().forEach(a => {
      const unlocked = S.achievements[a.id]?.unlocked;
      const div = document.createElement('div');
      div.className = 'achievement-item ' + (unlocked ? 'unlocked' : 'locked');
      div.innerHTML = `
        <div class="achievement-icon">${unlocked ? a.icon : '❓'}</div>
        <div>
          <b style="font-family:'Cinzel',serif;font-size:14px;color:#3d2817">${unlocked ? a.name : '???'}</b><br>
          <small style="color:#6b4423">${a.desc}</small>
        </div>
      `;
      content.appendChild(div);
    });
    API.showModal('🏆 Achievements', content);
  },

  showOptions() {
    const content = document.createElement('div');
    content.innerHTML = `
      <button class="modal-btn" id="opt-save">💾 Manual Save</button>
      <button class="modal-btn" id="opt-export">📤 Export Save</button>
      <button class="modal-btn" id="opt-import">📥 Import Save</button>
      <button class="modal-btn" id="opt-slots">📁 Save Slots</button>
      <button class="modal-btn" id="opt-effects">✨ Visual Effects</button>
      <button class="modal-btn danger" id="opt-reset">🗑️ Reset Game</button>
    `;
    API.showModal('⚙️ Options', content);
    setTimeout(() => {
      const bind = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.onclick = fn;
      };
      bind('opt-save', () => API.saveGame());
      bind('opt-export', () => {
        // Check if cheats are active
        if (window.ModMenuPlugin?.state?.cheatsActive) {
          API.notify('🚫 Export blocked - Cheats are active!', 'error');
          return;
        }
        const data = btoa(unescape(encodeURIComponent(localStorage.getItem('cookieClickerSave') || '')));
        const content = document.createElement('div');
        content.innerHTML = `
          <div class="modal-row">Copy this save string:</div>
          <textarea id="export-area" readonly style="width:100%;height:100px;padding:8px;border-radius:6px;border:2px solid #6b4423;font-family:monospace;font-size:11px;background:rgba(255,255,255,0.3);color:#3d2817">${data}</textarea>
          <button class="modal-btn" id="copy-btn" style="margin-top:10px">📋 Copy to Clipboard</button>
        `;
        API.showModal('📤 Export Save', content);
        setTimeout(() => {
          document.getElementById('copy-btn').onclick = () => {
            const area = document.getElementById('export-area');
            area.select();
            try {
              document.execCommand('copy');
              API.notify('Copied!', 'success');
            } catch(e) {
              API.notify('Copy failed - select manually', 'error');
            }
          };
        }, 50);
      });
      bind('opt-import', () => {
        const content = document.createElement('div');
        content.innerHTML = `
          <div class="modal-row">Paste your save string:</div>
          <textarea id="import-area" style="width:100%;height:100px;padding:8px;border-radius:6px;border:2px solid #6b4423;font-family:monospace;font-size:11px;background:rgba(255,255,255,0.3);color:#3d2817"></textarea>
          <button class="modal-btn" id="import-btn" style="margin-top:10px">📥 Import</button>
        `;
        API.showModal('📥 Import Save', content);
        setTimeout(() => {
          document.getElementById('import-btn').onclick = () => {
            const data = document.getElementById('import-area').value.trim();
            if (!data) return;
            try {
              const decoded = decodeURIComponent(escape(atob(data)));
              JSON.parse(decoded);
              localStorage.setItem('cookieClickerSave', decoded);
              API.notify('Imported! Reloading...', 'success');
              setTimeout(() => location.reload(), 800);
            } catch(e) {
              API.notify('Invalid save string', 'error');
            }
          };
        }, 50);
      });
      bind('opt-slots', () => {
        if (window.ModMenuPlugin?.state?.cheatsActive) {
          API.notify('🚫 Save slots blocked - Cheats are active!', 'error');
          return;
        }
        this.showSaveSlots();
      });
      bind('opt-effects', () => this.showEffectsSettings());
      bind('opt-reset', () => {
        if (confirm('Reset all progress? This cannot be undone.')) {
          localStorage.removeItem('cookieClickerSave');
          location.reload();
        }
      });
    }, 50);
  },

  showEffectsSettings() {
    const content = document.createElement('div');
    content.innerHTML = '<div id="effects-settings-container"></div>';
    API.showModal('✨ Visual Effects', content);
    setTimeout(() => {
      const container = document.getElementById('effects-settings-container');
      if (window.EffectsPlugin && container) {
        window.EffectsPlugin.renderSettings(container);
      } else {
        container.innerHTML = '<div class="modal-row">Effects plugin not loaded</div>';
      }
    }, 50);
  },

  showSaveSlots() {
    const slots = API.listSlots();
    const content = document.createElement('div');
    let html = '<p style="margin-bottom:12px;text-align:center">Save to or load from a slot:</p>';
    for (let i = 0; i < 5; i++) {
      const slot = slots.find(s => s.slot === i);
      html += `
        <div class="modal-row" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <span>Slot ${i + 1}: ${slot ? this.formatNumber(slot.cookies) + ' 🍪' : '(empty)'}</span>
          <span style="display:flex;gap:4px">
            <button class="modal-btn" data-save-slot="${i}" style="padding:8px 14px;font-size:12px;margin:0;width:auto">💾</button>
            <button class="modal-btn" data-load-slot="${i}" style="padding:8px 14px;font-size:12px;margin:0;width:auto" ${slot?'':'disabled'}>📂</button>
          </span>
        </div>
      `;
    }
    content.innerHTML = html;
    API.showModal('📁 Save Slots', content);
    setTimeout(() => {
      content.querySelectorAll('[data-save-slot]').forEach(btn => {
        btn.onclick = () => {
          const slot = parseInt(btn.dataset.saveSlot);
          API.saveToSlot(slot);
          API.notify(`Saved to slot ${slot + 1}`, 'success');
          this.closeModal();
          setTimeout(() => this.showSaveSlots(), 300);
        };
      });
      content.querySelectorAll('[data-load-slot]').forEach(btn => {
        btn.onclick = () => {
          const slot = parseInt(btn.dataset.loadSlot);
          if (confirm(`Load slot ${slot + 1}? Current progress will be lost.`)) {
            API.loadFromSlot(slot);
            location.reload();
          }
        };
      });
    }, 50);
  },

  showPrestige() {
    const gain = API.getPrestigeGain();
    const S = API.getState();
    const content = document.createElement('div');
    content.innerHTML = `
      <div class="modal-row">Ascending will reset your cookies and buildings, but grant you <b>${this.formatNumber(gain)} heavenly chips</b>.</div>
      <div class="modal-row">Each heavenly chip gives <b>+1% CPS</b> permanently.</div>
      <div class="modal-row">Current heavenly chips: <b>${this.formatNumber(S.heavenlyChips)}</b></div>
      <div class="modal-row">Current prestige bonus: <b>+${S.heavenlyChips.toFixed(0)}% CPS</b></div>
      <button class="modal-btn" id="prestige-btn" style="margin-top:20px;padding:16px;font-size:16px" ${gain<1?'disabled':''}>✨ Ascend ✨</button>
    `;
    API.showModal('👑 Ascension', content);
    setTimeout(() => {
      const btn = document.getElementById('prestige-btn');
      if (btn) btn.onclick = () => { API.closeModal(); API.doPrestige(); };
    }, 50);
  },

  spawnGoldenCookie() {
    const gc = document.getElementById('golden-cookie');
    const tabCookie = document.getElementById('tab-cookie');
    if (!gc || !tabCookie) return;
    const rect = tabCookie.getBoundingClientRect();
    const size = gc.offsetWidth || 80;
    gc.style.left = (Math.random() * (rect.width - size - 20) + 10) + 'px';
    gc.style.top = (Math.random() * (rect.height - size - 20) + 100) + 'px';
    gc.style.display = 'block';
    const timeout = setTimeout(() => { gc.style.display = 'none'; }, 13000);
    const clickHandler = () => {
      clearTimeout(timeout);
      gc.style.display = 'none';
      gc.removeEventListener('click', clickHandler);
      gc.removeEventListener('touchstart', clickHandler);
      API.clickGoldenCookie();
      haptic('success');
    };
    gc.addEventListener('click', clickHandler);
    gc.addEventListener('touchstart', (e) => {
      e.preventDefault();
      clickHandler();
    }, { passive: false });
    API.emit('goldenCookieSpawned', gc);
  },

  saveGame() {
    // Check for cheat block
    if (window.ModMenuPlugin?.state?.cheatsActive) {
      this.notify('🚫 SAVE BLOCKED - Cheats are active!', 'error', 3000);
      return false;
    }

    const data = { state: State, timestamp: Date.now() };
    Registries.saveCallbacks.forEach(cb => { try { cb(data); } catch(e) {} });
    try {
      localStorage.setItem('cookieClickerSave', JSON.stringify(data));
      this.notify('💾 Game saved', 'success');
      API.emit('gameSaved', data);
      return true;
    } catch(e) {
      this.notify('Save failed: ' + e.message, 'error');
      return false;
    }
  },

  loadGame() {
    try {
      const raw = localStorage.getItem('cookieClickerSave');
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (data.state) {
        Object.assign(State, data.state);
        Registries.buildings.forEach(b => {
          if (!State.buildings[b.id]) State.buildings[b.id] = { count: 0, multiplier: 1 };
        });
        Registries.upgrades.forEach(u => {
          if (!State.upgrades[u.id]) State.upgrades[u.id] = { purchased: false };
        });
        Registries.achievements.forEach(a => {
          if (!State.achievements[a.id]) State.achievements[a.id] = { unlocked: false };
        });
        if (Registries.heavenlyUpgrades) {
          Registries.heavenlyUpgrades.forEach(h => {
            if (!State.heavenlyUpgrades[h.id]) State.heavenlyUpgrades[h.id] = { purchased: false };
          });
        }
      }
      Registries.loadCallbacks.forEach(cb => { try { cb(data); } catch(e) {} });
      this.refreshAll();
      API.emit('gameLoaded', data);
      return true;
    } catch(e) {
      console.error('[Game] Load failed:', e);
      return false;
    }
  },
};

window.GameUI = GameUI;

/* ---------- ACTION HANDLER ---------- */
function handleAction(action) {
  if (action === 'stats') GameUI.showStats();
  else if (action === 'options') GameUI.showOptions();
  else if (action === 'save') API.saveGame();
  else if (action === 'achievements') GameUI.showAchievements();
  else if (action === 'ascend') GameUI.showPrestige();
  else if (action === 'close-modal') API.closeModal();
  else if (action === 'reset') {
    if (confirm('Reset all progress? This cannot be undone.')) {
      localStorage.removeItem('cookieClickerSave');
      location.reload();
    }
  }
}

/* ---------- ACHIEVEMENT CHECKER ---------- */
const AchievementChecker = {
  lastCheck: 0,
  checkAll() {
    Registries.achievements.forEach(a => {
      if (!State.achievements[a.id]?.unlocked && a.check && a.check(State)) {
        API.unlockAchievement(a.id);
        haptic('success');
      }
    });
  },
  checkThrottled() {
    const now = Date.now();
    if (now - this.lastCheck < 1000) return;
    this.lastCheck = now;
    this.checkAll();
  },
};
window.AchievementChecker = AchievementChecker;

/* ---------- GAME LOOP ---------- */
function gameTick() {
  const now = Date.now();
  const dt = (now - State.lastTick) / 1000;
  State.lastTick = now;

  if (State.cps > 0) {
    const gained = State.cps * dt;
    State.cookies += gained;
    State.cookiesAllTime += gained;
    State.cookiesThisPrestige += gained;
    State.cookiesAllTimeAllPrestiges += gained;
  }

  Registries.effects = Registries.effects.filter(e => {
    if (now - e.startTime >= e.duration) {
      API.removeEffect(e.id);
      return false;
    }
    return true;
  });

  API.runHook('gameTick', { dt, now });
  API.emit('tick', { dt });

  GameUI.refreshTopBar();
  GameUI.renderBuffs();

  if (TabManager.currentTab === 'store' || TabManager.currentTab === 'upgrades') {
    if (Math.floor(now / 500) !== Math.floor((now - dt*1000) / 500)) {
      if (TabManager.currentTab === 'store') GameUI.renderMobileBuildings();
      if (TabManager.currentTab === 'upgrades') {
        GameUI.renderMobileUpgrades();
        GameUI.refreshUpgradesStats();
      }
    }
  }

  if (TabManager.currentTab === 'stats' && Math.floor(now / 1000) !== Math.floor((now - dt*1000) / 1000)) {
    GameUI.refreshMobileStats();
  }

  AchievementChecker.checkThrottled();
}

/* ---------- NEWS TICKER ---------- */
const newsMessages = [
  "cookie production at an all-time high!",
  "scientists discover new use for cookies in space travel",
  "local grandma wins baking contest with secret recipe",
  "cookie stocks reach unprecedented levels",
  "world leaders convene to discuss cookie shortage",
  "new study shows cookies improve happiness by 9000%",
  "cookie monster spotted near local bakery",
  "chocolate chip prices skyrocket",
  "experts warn of impending cookie surplus",
  "cookie-based currency proposed by economists",
  "time travelers bring cookies from the future",
  "interdimensional portal opens, cookies pour out",
  "alchemists successfully transmute gold into cookies",
  "wizard tower reports record cookie summoning",
  "cookie farm yields biggest harvest in centuries",
  "mine unearths ancient cookie dough fossil",
  "factory breaks production record",
  "bank offers special cookie-backed loans",
  "temple holds sacred cookie blessing ceremony",
  "dragons hoard cookies in mountain lairs",
];
let newsIndex = 0;
function updateNews() {
  const ticker = document.getElementById('news-ticker');
  if (!ticker) return;
  if (Math.random() < 0.3) {
    const S = API.getState();
    const dynamic = [
      `you've baked ${API.formatNumber(S.cookiesAllTimeAllPrestiges)} cookies`,
      `${API.formatNumber(S.cps)} cookies per second`,
      `clicked ${API.formatNumber(S.clicks)} times`,
      `own ${Object.values(S.buildings).reduce((a,b)=>a+b.count,0)} buildings`,
    ];
    ticker.textContent = dynamic[Math.floor(Math.random() * dynamic.length)];
  } else {
    ticker.textContent = newsMessages[newsIndex];
    newsIndex = (newsIndex + 1) % newsMessages.length;
  }
}

/* ---------- COOKIE CLICK HANDLER ---------- */
/* ---------- COOKIE CLICK HANDLER ---------- */
function setupCookieClick() {
 const waitForCookie = () => {
 const cookie = document.getElementById('cookie');
 if (!cookie) { setTimeout(waitForCookie, 100); return; }

 // If it's a canvas (from old squishy plugin), skip
 if (cookie.tagName === 'CANVAS') {
 console.log('[Game] Canvas cookie detected - skipping default handler');
 return;
 }

 let isTouching = false;

 const doCookieClick = (clientX, clientY) => {
 const tabCookie = document.getElementById('tab-cookie');
 const rect = tabCookie.getBoundingClientRect();
 const x = clientX - rect.left;
 const y = clientY - rect.top;
 API.doClick(x, y);
 haptic('light');
 };

 cookie.addEventListener('touchstart', (e) => {
 e.preventDefault();
 if (isTouching) return;
 isTouching = true;
 const touch = e.touches[0];
 doCookieClick(touch.clientX, touch.clientY);
 }, { passive: false });

 cookie.addEventListener('touchend', (e) => {
 e.preventDefault();
 isTouching = false;
 }, { passive: false });

 cookie.addEventListener('click', (e) => {
 if (isTouching) return;
 doCookieClick(e.clientX, e.clientY);
 });

 cookie.addEventListener('contextmenu', (e) => e.preventDefault());
 };
 waitForCookie();
}

/* ---------- SETUP ---------- */
function setupEvents() {
  setupCookieClick();

  document.getElementById('top-save-btn').addEventListener('click', () => {
    API.saveGame();
    haptic('light');
  });

  document.querySelectorAll('.mobile-quick-actions [data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      handleAction(btn.dataset.action);
      haptic('light');
    });
  });

  document.querySelectorAll('[data-action="close-modal"]').forEach(btn => {
    btn.addEventListener('click', () => API.closeModal());
  });
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay') API.closeModal();
  });

  document.addEventListener('keydown', (e) => {
    const kb = Registries.keybinds[e.key];
    if (kb) {
      try { kb.callback(e); } catch(err) { console.error('[Game] Keybind error:', err); }
    }
  });

  document.body.addEventListener('touchmove', (e) => {
    if (e.target.closest('.tab-panel') || e.target.closest('.modal')) return;
    e.preventDefault();
  }, { passive: false });
}

/* ---------- CLOUDS ---------- */
function createClouds() {
  const tabCookie = document.getElementById('tab-cookie');
  if (!tabCookie) return;
  for (let i = 0; i < 6; i++) {
    const cloud = document.createElement('div');
    cloud.className = 'cloud';
    const size = 100 + Math.random() * 180;
    cloud.style.width = size + 'px';
    cloud.style.height = (size * 0.5) + 'px';
    cloud.style.top = (Math.random() * 45) + '%';
    cloud.style.animationDuration = (70 + Math.random() * 70) + 's';
    cloud.style.animationDelay = (-Math.random() * 70) + 's';
    cloud.style.opacity = 0.5 + Math.random() * 0.4;
    tabCookie.insertBefore(cloud, tabCookie.firstChild);
  }
}

/* ---------- GOLDEN COOKIE SCHEDULER ---------- */
function scheduleGoldenCookie() {
  const delay = 60000 + Math.random() * 180000;
  setTimeout(() => {
    if (document.visibilityState === 'visible') {
      GameUI.spawnGoldenCookie();
    }
    scheduleGoldenCookie();
  }, delay);
}

/* ---------- PLUGIN LOADER ---------- */
async function loadPlugins() {
  window.__loadedPlugins = [];
  try {
    const res = await fetch('plugins.json');
    if (!res.ok) { console.log('[Loader] No plugins.json found'); return; }
    const manifest = await res.json();
    const files = manifest.plugins || [];
    for (const file of files) {
      if (manifest.enabled === false || file.enabled === false) continue;
      try {
        await new Promise((resolve) => {
          const s = document.createElement('script');
          s.src = file.path || file;
          s.onload = () => {
            window.__loadedPlugins.push(file.path || file);
            console.log(`[Loader] Loaded: ${file.path || file}`);
            resolve();
          };
          s.onerror = () => {
            console.warn(`[Loader] Failed: ${file.path || file}`);
            resolve();
          };
          document.body.appendChild(s);
        });
      } catch(e) { console.error('[Loader] Error:', file, e); }
    }
    API.emit('pluginsLoaded', { count: window.__loadedPlugins.length });
  } catch(e) { console.warn('[Loader] Could not load manifest:', e); }
}

/* ---------- AUTO-SAVE ---------- */
let autoSaveInterval = setInterval(() => {
  // Check if cheats are active before auto-saving
  if (window.ModMenuPlugin?.state?.cheatsActive) {
    return; // Skip auto-save when cheats are active
  }
  if (Date.now() - State.lastSave > 60000) {
    GameUI.saveGame();
    State.lastSave = Date.now();
  }
}, 10000);

window.addEventListener('beforeunload', () => {
  if (window.ModMenuPlugin?.state?.cheatsActive) return;
  try {
    const data = { state: State, timestamp: Date.now() };
    localStorage.setItem('cookieClickerSave', JSON.stringify(data));
  } catch(e) {}
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (window.ModMenuPlugin?.state?.cheatsActive) return;
    try {
      const data = { state: State, timestamp: Date.now() };
      localStorage.setItem('cookieClickerSave', JSON.stringify(data));
    } catch(e) {}
  }
});

/* ---------- INIT ---------- */
async function init() {
  console.log('[Game] Cookie Clicker starting...');
  createClouds();
  setupEvents();
  TabManager.init();
  MobileMenu.init();
  GameUI.loadGame();
  API.recalculateCPS();
  GameUI.refreshAll();
  await loadPlugins();
  API.emit('gameReady', { api: API });

  setInterval(gameTick, 50);
  setInterval(updateNews, 7000);
  updateNews();
  setTimeout(scheduleGoldenCookie, 30000 + Math.random() * 60000);

  console.log('[Game] Ready');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

})();