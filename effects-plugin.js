/* =========================================================
 EFFECTS PLUGIN v4 - Enhanced Visual Effects
 ========================================================= */
(function() {
 'use strict';

 const API = window.CookieAPI;
 if (!API) return;
 API.log('Effects Plugin v4 loading...');

 const EffectsState = {
 screenShake: true,
 clickTrails: true,
 sparkles: true,
 ambientParticles: true,
 purchaseFlash: true,
 goldenGlow: true,
 confettiOnAchievement: true,
 screenFlashOnPurchase: true,
 backgroundAnimation: true,
 numberPopStyle: 'float',
 particleBurstOnPurchase: true,
 milkWaveBoost: true,
 rainbowClickTrails: false,
 achievementCelebration: true,
 clickRipple: true,
 shockwaveOnPurchase: true,
 milestonePulse: true,
 floatingEmojis: true,
 };

 API.onLoad(() => {
 const saved = API.getPluginData('effects');
 if (saved.settings) Object.assign(EffectsState, saved.settings);
 });
 API.onSave(() => {
 API.getPluginData('effects').settings = EffectsState;
 });

 /* =========================================================
 ENHANCED SCREEN SHAKE (directional)
 ========================================================= */
 function screenShake(intensity = 5, clickX = null, clickY = null) {
 if (!EffectsState.screenShake) return;
 const game = document.getElementById('game');
 if (!game) return;

 // Directional shake based on click position
 let dirX = 0, dirY = 0;
 if (clickX !== null && clickY !== null) {
 const rect = game.getBoundingClientRect();
 const centerX = rect.width / 2;
 const centerY = rect.height / 2;
 dirX = (clickX - centerX) / rect.width;
 dirY = (clickY - centerY) / rect.height;
 }

 game.style.transition = 'transform 0.08s cubic-bezier(0.36, 0.07, 0.19, 0.97)';
 const x = ((Math.random() - 0.5) * intensity) + dirX * intensity * 0.5;
 const y = ((Math.random() - 0.5) * intensity) + dirY * intensity * 0.5;
 game.style.transform = `translate(${x}px, ${y}px)`;
 setTimeout(() => {
 game.style.transform = 'translate(0, 0)';
 }, 80);
 }

 API.on('cookieClicked', (data) => {
 if (data.power > 100) {
 screenShake(Math.min(15, Math.log10(data.power) * 2), data.x, data.y);
 }
 });

 /* =========================================================
 ENHANCED CLICK TRAILS (motion blur)
 ========================================================= */
 function spawnClickTrail(x, y) {
 if (!EffectsState.clickTrails) return;
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;
 const emojis = EffectsState.rainbowClickTrails
 ? ['🌈', '✨', '⭐', '💫', '🌟', '💥', '🎨', '💖']
 : ['✨', '⭐', '💫', '🌟', '💥'];

 const numParticles = 8;
 for (let i = 0; i < numParticles; i++) {
 const p = document.createElement('div');
 const size = 12 + Math.random() * 18;
 const delay = i * 30;
 p.style.cssText = `
 position:absolute;
 left:${x}px; top:${y}px;
 font-size:${size}px;
 pointer-events:none;
 z-index:99;
 opacity: 0;
 transition: all ${800 + Math.random() * 400}ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
 filter: blur(0px);
 `;
 p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
 tab.appendChild(p);

 setTimeout(() => {
 const angle = (Math.PI * 2 * i) / numParticles + (Math.random() - 0.5) * 0.5;
 const dist = 60 + Math.random() * 80;
 p.style.opacity = '1';
 p.style.left = (x + Math.cos(angle) * dist) + 'px';
 p.style.top = (y + Math.sin(angle) * dist - 30) + 'px';
 p.style.filter = 'blur(2px)';
 p.style.transform = `rotate(${Math.random() * 360}deg) scale(${0.5 + Math.random()})`;
 }, delay + 10);

 setTimeout(() => {
 p.style.opacity = '0';
 p.style.filter = 'blur(4px)';
 }, delay + 500);

 setTimeout(() => p.remove(), delay + 1200);
 }
 }

 API.on('cookieClicked', (data) => { spawnClickTrail(data.x, data.y); });

 /* =========================================================
 ENHANCED CLICK RIPPLE (shockwave)
 ========================================================= */
 function spawnClickRipple(x, y) {
 if (!EffectsState.clickRipple) return;
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;

 // Multiple concentric ripples
 for (let i = 0; i < 3; i++) {
 setTimeout(() => {
 const ripple = document.createElement('div');
 const size = 100 + i * 30;
 ripple.style.cssText = `
 position:absolute;
 left:${x - size/2}px; top:${y - size/2}px;
 width:${size}px; height:${size}px;
 border: ${3 - i}px solid rgba(255,215,0,${0.8 - i * 0.2});
 border-radius:50%;
 pointer-events:none;
 z-index:98;
 animation: rippleExpand ${0.8 + i * 0.2}s ease-out forwards;
 `;
 tab.appendChild(ripple);
 setTimeout(() => ripple.remove(), 1000 + i * 200);
 }, i * 80);
 }
 }

 API.on('cookieClicked', (data) => { spawnClickRipple(data.x, data.y); });

 /* =========================================================
 ENHANCED AMBIENT SPARKLES (varied)
 ========================================================= */
 function spawnAmbientSparkle() {
 if (!EffectsState.ambientParticles) return;
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;
 const rect = tab.getBoundingClientRect();
 const p = document.createElement('div');
 const size = 8 + Math.random() * 16;
 const duration = 4000 + Math.random() * 4000;
 p.style.cssText = `
 position:absolute;
 left:${Math.random() * rect.width}px;
 top:${rect.height}px;
 font-size:${size}px;
 pointer-events:none;
 z-index:2;
 opacity: 0;
 transition: all ${duration}ms linear;
 `;
 p.textContent = ['✨', '⭐', '💫', '🌟', '💖'][Math.floor(Math.random() * 5)];
 tab.appendChild(p);
 setTimeout(() => {
 p.style.top = '-30px';
 p.style.opacity = '0.8';
 p.style.left = (parseFloat(p.style.left) + (Math.random() - 0.5) * 150) + 'px';
 p.style.transform = `rotate(${Math.random() * 720}deg) scale(${0.5 + Math.random()})`;
 }, 50);
 setTimeout(() => {
 p.style.opacity = '0';
 }, duration - 1000);
 setTimeout(() => p.remove(), duration + 100);
 }

 setInterval(() => {
 if (Math.random() < 0.4) spawnAmbientSparkle();
 }, 600);

 /* =========================================================
 ENHANCED PURCHASE FLASH (radial shockwave)
 ========================================================= */
 function purchaseFlash() {
 if (!EffectsState.purchaseFlash) return;
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;
 const rect = tab.getBoundingClientRect();
 const cx = rect.width / 2;
 const cy = rect.height / 2;

 const flash = document.createElement('div');
 flash.style.cssText = `
 position:absolute;
 left:${cx}px; top:${cy}px;
 width:0; height:0;
 border-radius:50%;
 background: radial-gradient(circle, rgba(255,215,0,0.6) 0%, rgba(255,200,100,0.3) 50%, transparent 100%);
 pointer-events:none;
 z-index:10;
 transform: translate(-50%, -50%);
 transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
 `;
 tab.appendChild(flash);
 setTimeout(() => {
 flash.style.width = Math.max(rect.width, rect.height) * 1.5 + 'px';
 flash.style.height = Math.max(rect.width, rect.height) * 1.5 + 'px';
 flash.style.opacity = '0';
 }, 20);
 setTimeout(() => flash.remove(), 700);
 }

 API.on('buildingPurchased', () => purchaseFlash());
 API.on('upgradePurchased', () => purchaseFlash());

 /* =========================================================
 SHOCKWAVE ON PURCHASE
 ========================================================= */
 function shockwaveOnPurchase() {
 if (!EffectsState.shockwaveOnPurchase) return;
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;
 const rect = tab.getBoundingClientRect();
 const cx = rect.width / 2;
 const cy = rect.height / 2;

 for (let i = 0; i < 3; i++) {
 setTimeout(() => {
 const ring = document.createElement('div');
 ring.style.cssText = `
 position:absolute;
 left:${cx}px; top:${cy}px;
 width:20px; height:20px;
 border: 3px solid rgba(255,215,0,0.8);
 border-radius:50%;
 pointer-events:none;
 z-index:11;
 transform: translate(-50%, -50%);
 transition: all 0.8s ease-out;
 `;
 tab.appendChild(ring);
 setTimeout(() => {
 ring.style.width = '400px';
 ring.style.height = '400px';
 ring.style.opacity = '0';
 ring.style.borderWidth = '1px';
 }, 20);
 setTimeout(() => ring.remove(), 900);
 }, i * 100);
 }
 }

 API.on('buildingPurchased', () => shockwaveOnPurchase());

 /* =========================================================
 SCREEN FLASH ON PURCHASE
 ========================================================= */
 function screenFlashOnPurchase() {
 if (!EffectsState.screenFlashOnPurchase) return;
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;
 const flash = document.createElement('div');
 flash.style.cssText = `
 position:absolute; inset:0;
 background: rgba(255,255,255,0.4);
 pointer-events:none; z-index:11;
 opacity: 1; transition: opacity 0.4s ease-out;
 `;
 tab.appendChild(flash);
 setTimeout(() => flash.style.opacity = '0', 50);
 setTimeout(() => flash.remove(), 450);
 }

 API.on('buildingPurchased', () => screenFlashOnPurchase());

 /* =========================================================
 ENHANCED PARTICLE BURST (spiral)
 ========================================================= */
 function particleBurstOnPurchase() {
 if (!EffectsState.particleBurstOnPurchase) return;
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;
 const rect = tab.getBoundingClientRect();
 const cx = rect.width / 2;
 const cy = rect.height / 2;
 const emojis = ['✨', '⭐', '💫', '🌟', '💥', '🎉', '🎊', '💖'];
 const count = 20;

 for (let i = 0; i < count; i++) {
 const p = document.createElement('div');
 p.style.cssText = `
 position:absolute; left:${cx}px; top:${cy}px;
 font-size:${16 + Math.random() * 16}px;
 pointer-events:none; z-index:99;
 transition: all ${1000 + Math.random() * 500}ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
 opacity: 1;
 `;
 p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
 tab.appendChild(p);
 const angle = (Math.PI * 2 * i) / count;
 const spiralAngle = angle + Math.PI * 2;
 const dist = 120 + Math.random() * 80;
 setTimeout(() => {
 p.style.left = (cx + Math.cos(spiralAngle) * dist) + 'px';
 p.style.top = (cy + Math.sin(spiralAngle) * dist) + 'px';
 p.style.opacity = '0';
 p.style.transform = `rotate(${Math.random() * 720}deg) scale(${0.3 + Math.random()})`;
 }, 20);
 setTimeout(() => p.remove(), 1600);
 }
 }

 API.on('buildingPurchased', () => particleBurstOnPurchase());
 API.on('upgradePurchased', () => particleBurstOnPurchase());

 /* =========================================================
 ENHANCED CONFETTI (physics-based)
 ========================================================= */
 function confettiOnAchievement() {
 if (!EffectsState.confettiOnAchievement) return;
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;
 const rect = tab.getBoundingClientRect();
 const colors = ['#ff5733', '#33ff57', '#3357ff', '#f3ff33', '#ff33f3', '#ffd700', '#00ffff'];
 const count = 50;

 for (let i = 0; i < count; i++) {
 const p = document.createElement('div');
 const color = colors[Math.floor(Math.random() * colors.length)];
 const startX = Math.random() * rect.width;
 const size = 6 + Math.random() * 8;
 const duration = 2500 + Math.random() * 1500;
 const drift = (Math.random() - 0.5) * 300;
 const rotation = Math.random() * 1080;

 p.style.cssText = `
 position:absolute;
 left:${startX}px;
 top:-30px;
 width:${size}px;
 height:${size * 1.5}px;
 background:${color};
 pointer-events:none;
 z-index:99;
 opacity: 1;
 transition: all ${duration}ms cubic-bezier(0.55, 0.085, 0.68, 0.53);
 `;
 tab.appendChild(p);

 setTimeout(() => {
 p.style.top = (rect.height + 30) + 'px';
 p.style.left = (startX + drift) + 'px';
 p.style.opacity = '0';
 p.style.transform = `rotate(${rotation}deg)`;
 }, 20);

 setTimeout(() => p.remove(), duration + 100);
 }
 }

 API.on('achievementUnlocked', () => confettiOnAchievement());

 /* =========================================================
 ENHANCED ACHIEVEMENT CELEBRATION
 ========================================================= */
 function achievementCelebration() {
 if (!EffectsState.achievementCelebration) return;
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;

 // Big golden flash
 const flash = document.createElement('div');
 flash.style.cssText = `
 position:absolute; inset:0;
 background: radial-gradient(circle, rgba(255,215,0,0.8) 0%, rgba(255,200,100,0.4) 50%, transparent 100%);
 pointer-events:none; z-index:12;
 opacity: 1; transition: opacity 1.5s ease-out;
 `;
 tab.appendChild(flash);
 setTimeout(() => flash.style.opacity = '0', 100);
 setTimeout(() => flash.remove(), 1600);

 // Trophy emoji burst
 const rect = tab.getBoundingClientRect();
 const cx = rect.width / 2;
 const cy = rect.height / 2;
 const emojis = ['🏆', '👑', '💎', '⭐', '🎖️', '🥇'];
 for (let i = 0; i < 12; i++) {
 setTimeout(() => {
 const p = document.createElement('div');
 p.style.cssText = `
 position:absolute; left:${cx}px; top:${cy}px;
 font-size:36px; pointer-events:none; z-index:100;
 transition: all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
 opacity: 1;
 `;
 p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
 tab.appendChild(p);
 const angle = (Math.PI * 2 * i) / 12;
 const dist = 180;
 setTimeout(() => {
 p.style.left = (cx + Math.cos(angle) * dist) + 'px';
 p.style.top = (cy + Math.sin(angle) * dist) + 'px';
 p.style.opacity = '0';
 p.style.transform = 'scale(1.8) rotate(360deg)';
 }, 20);
 setTimeout(() => p.remove(), 1300);
 }, i * 50);
 }
 }

 API.on('achievementUnlocked', () => achievementCelebration());

 /* =========================================================
 BACKGROUND ANIMATION (subtle)
 ========================================================= */
 function setupBackgroundAnimation() {
 if (!EffectsState.backgroundAnimation) return;
 API.addStyle(`
 #tab-cookie {
 animation: backgroundShift 30s ease-in-out infinite !important;
 }
 @keyframes backgroundShift {
 0%, 100% { filter: hue-rotate(0deg) brightness(1) saturate(1); }
 33% { filter: hue-rotate(10deg) brightness(1.03) saturate(1.1); }
 66% { filter: hue-rotate(-10deg) brightness(1.05) saturate(0.95); }
 }
 `);
 }

 /* =========================================================
 MILESTONE PULSE (on cookie milestones)
 ========================================================= */
 function setupMilestonePulse() {
 if (!EffectsState.milestonePulse) return;
 let lastMilestone = 0;
 API.on('cookiesChanged', (data) => {
 const milestones = [100, 1000, 10000, 100000, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12];
 for (const m of milestones) {
 if (data.total >= m && lastMilestone < m) {
 lastMilestone = m;
 triggerMilestonePulse(m);
 break;
 }
 }
 });
 }

 function triggerMilestonePulse(amount) {
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;
 const rect = tab.getBoundingClientRect();
 const cx = rect.width / 2;
 const cy = rect.height / 2;

 // Big shockwave
 const ring = document.createElement('div');
 ring.style.cssText = `
 position:absolute;
 left:${cx}px; top:${cy}px;
 width:50px; height:50px;
 border: 5px solid #ffd700;
 border-radius:50%;
 pointer-events:none;
 z-index:15;
 transform: translate(-50%, -50%);
 transition: all 1.5s ease-out;
 box-shadow: 0 0 30px #ffd700;
 `;
 tab.appendChild(ring);
 setTimeout(() => {
 ring.style.width = '800px';
 ring.style.height = '800px';
 ring.style.opacity = '0';
 ring.style.borderWidth = '1px';
 }, 20);
 setTimeout(() => ring.remove(), 1600);

 // Milestone text
 const text = document.createElement('div');
 text.style.cssText = `
 position:absolute;
 left:50%; top:50%;
 transform: translate(-50%, -50%) scale(0);
 font-family:'Cinzel',serif;
 font-size:32px;
 font-weight:900;
 color:#ffd700;
 text-shadow: 0 0 20px #ffd700, 0 0 40px #ff8800, 2px 2px 0 #000;
 pointer-events:none;
 z-index:20;
 transition: all 1s cubic-bezier(0.34, 1.56, 0.64, 1);
 white-space:nowrap;
 `;
 text.textContent = `🎉 ${API.formatNumber(amount)} COOKIES! 🎉`;
 tab.appendChild(text);
 setTimeout(() => {
 text.style.transform = 'translate(-50%, -50%) scale(1)';
 }, 20);
 setTimeout(() => {
 text.style.transform = 'translate(-50%, -150%) scale(1.2)';
 text.style.opacity = '0';
 }, 1500);
 setTimeout(() => text.remove(), 2600);
 }

 /* =========================================================
 FLOATING EMOJIS
 ========================================================= */
 function setupFloatingEmojis() {
 if (!EffectsState.floatingEmojis) return;
 setInterval(() => {
 if (Math.random() < 0.15) {
 const tab = document.getElementById('tab-cookie');
 if (!tab) return;
 const rect = tab.getBoundingClientRect();
 const emojis = ['🍪', '🥛', '🍫', '🍬', '🍭', '🧁', '🍰'];
 const p = document.createElement('div');
 p.style.cssText = `
 position:absolute;
 left:${Math.random() * rect.width}px;
 bottom:-30px;
 font-size:${20 + Math.random() * 20}px;
 pointer-events:none;
 z-index:3;
 opacity: 0.7;
 transition: all ${5000 + Math.random() * 3000}ms linear;
 `;
 p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
 tab.appendChild(p);
 setTimeout(() => {
 p.style.bottom = (rect.height + 30) + 'px';
 p.style.left = (parseFloat(p.style.left) + (Math.random() - 0.5) * 200) + 'px';
 p.style.opacity = '0';
 p.style.transform = `rotate(${(Math.random() - 0.5) * 360}deg)`;
 }, 50);
 setTimeout(() => p.remove(), 8500);
 }
 }, 1500);
 }

 /* =========================================================
 MILK WAVE BOOST
 ========================================================= */
 function setupMilkWaveBoost() {
 if (!EffectsState.milkWaveBoost) return;
 API.addStyle(`
 #milk::before {
 animation: milkWave 2s linear infinite !important;
 }
 @keyframes milkWave {
 from { background-position-x: 0; }
 to { background-position-x: 200px; }
 }
 `);
 }

 /* =========================================================
 ENHANCED GOLDEN GLOW
 ========================================================= */
 function setupGoldenGlow() {
 if (!EffectsState.goldenGlow) return;
 API.addStyle(`
 #golden-cookie {
 animation: goldenFloat 2s ease-in-out infinite, goldenGlowPulse 1s ease-in-out infinite !important;
 }
 #golden-cookie::before {
 content: "";
 position: absolute;
 inset: -10px;
 border-radius: 50%;
 background: radial-gradient(circle, rgba(255,215,0,0.4) 0%, transparent 70%);
 animation: goldenOrbit 3s linear infinite;
 pointer-events: none;
 }
 @keyframes goldenGlowPulse {
 0%, 100% {
 box-shadow: 0 0 30px #ffd700, 0 0 60px #ffaa00, 0 0 100px #ff8800, inset -8px -8px 20px rgba(139,105,20,0.5);
 }
 50% {
 box-shadow: 0 0 50px #ffd700, 0 0 100px #ffaa00, 0 0 150px #ff8800, inset -8px -8px 20px rgba(139,105,20,0.5);
 }
 }
 @keyframes goldenOrbit {
 from { transform: rotate(0deg); }
 to { transform: rotate(360deg); }
 }
 `);
 }

 /* =========================================================
 NUMBER POP STYLES
 ========================================================= */
 function setupNumberPopStyles() {
 API.addStyle(`
 .click-particle.style-bounce {
 animation: floatUpBounce 1s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards !important;
 }
 @keyframes floatUpBounce {
 0% { transform: translateY(0) scale(1); opacity: 1; }
 30% { transform: translateY(-50px) scale(1.4); }
 60% { transform: translateY(-30px) scale(1.1); }
 100% { transform: translateY(-100px) scale(1); opacity: 0; }
 }
 .click-particle.style-spin {
 animation: floatUpSpin 1s ease-out forwards !important;
 }
 @keyframes floatUpSpin {
 0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
 100% { transform: translateY(-100px) rotate(720deg) scale(1.5); opacity: 0; }
 }
 .click-particle.style-explode {
 animation: floatUpExplode 1s ease-out forwards !important;
 }
 @keyframes floatUpExplode {
 0% { transform: translateY(0) scale(1); opacity: 1; }
 40% { transform: translateY(-50px) scale(2.5); }
 100% { transform: translateY(-100px) scale(0.3); opacity: 0; }
 }
 .click-particle.style-rainbow {
 animation: floatUpRainbow 1.2s ease-out forwards !important;
 }
 @keyframes floatUpRainbow {
 0% { transform: translateY(0) scale(1); opacity: 1; filter: hue-rotate(0deg); }
 50% { filter: hue-rotate(180deg); }
 100% { transform: translateY(-100px) scale(1.3); opacity: 0; filter: hue-rotate(360deg); }
 }
 `);
 }

 /* =========================================================
 SETTINGS RENDERER
 ========================================================= */
 function renderSettings(container) {
 container.innerHTML = '';
 const options = [
 { key: 'screenShake', name: 'Screen Shake', icon: '📳', desc: 'Directional shake on big clicks' },
 { key: 'clickTrails', name: 'Click Trails', icon: '✨', desc: 'Spiral emoji trails on click' },
 { key: 'clickRipple', name: 'Click Ripple', icon: '💫', desc: 'Triple ripple effect on click' },
 { key: 'sparkles', name: 'Sparkles', icon: '💫', desc: 'Sparkle effects' },
 { key: 'ambientParticles', name: 'Ambient Particles', icon: '🌟', desc: 'Floating particles in background' },
 { key: 'floatingEmojis', name: 'Floating Emojis', icon: '🍪', desc: 'Cookie emojis float up' },
 { key: 'purchaseFlash', name: 'Purchase Flash', icon: '💥', desc: 'Radial flash on purchase' },
 { key: 'shockwaveOnPurchase', name: 'Shockwave', icon: '🌊', desc: 'Triple shockwave rings' },
 { key: 'screenFlashOnPurchase', name: 'Screen Flash', icon: '⚡', desc: 'White flash on purchase' },
 { key: 'particleBurstOnPurchase', name: 'Particle Burst', icon: '🎆', desc: 'Spiral particle burst' },
 { key: 'goldenGlow', name: 'Golden Glow', icon: '🌟', desc: 'Enhanced golden cookie effects' },
 { key: 'confettiOnAchievement', name: 'Confetti', icon: '🎉', desc: 'Physics-based confetti' },
 { key: 'achievementCelebration', name: 'Achievement Celebration', icon: '🏆', desc: 'Big celebration on achievements' },
 { key: 'milestonePulse', name: 'Milestone Pulse', icon: '🎊', desc: 'Shockwave on cookie milestones' },
 { key: 'backgroundAnimation', name: 'Background Animation', icon: '🎨', desc: 'Subtle background shift' },
 { key: 'milkWaveBoost', name: 'Milk Wave Boost', icon: '🌊', desc: 'Faster milk wave animation' },
 { key: 'rainbowClickTrails', name: 'Rainbow Trails', icon: '🌈', desc: 'Rainbow emoji trails' },
 ];

 options.forEach(opt => {
 const row = document.createElement('div');
 row.className = 'effect-option';
 row.innerHTML = `
 <label style="flex:1;min-width:0">
 <span style="font-size:18px;margin-right:8px">${opt.icon}</span>
 <span style="font-size:13px;font-weight:600">${opt.name}</span>
 <div style="font-size:10px;color:rgba(255,255,255,0.5);margin-top:2px">${opt.desc}</div>
 </label>
 `;
 const toggle = document.createElement('div');
 toggle.className = 'effect-toggle' + (EffectsState[opt.key] ? ' on' : '');
 toggle.addEventListener('click', () => {
 EffectsState[opt.key] = !EffectsState[opt.key];
 toggle.classList.toggle('on', EffectsState[opt.key]);
 API.notify(`${opt.name}: ${EffectsState[opt.key] ? 'ON' : 'OFF'}`, 'info', 1500);
 });
 row.appendChild(toggle);
 container.appendChild(row);
 });

 // Info about squishy cookie
 const infoRow = document.createElement('div');
 infoRow.style.cssText = `
 padding: 12px; margin-top: 12px;
 background: rgba(0,212,255,0.1);
 border: 1px solid rgba(0,212,255,0.4);
 border-radius: 6px;
 color: #fff;
 font-size: 11px;
 line-height: 1.5;
 `;
 infoRow.innerHTML = `
 <b style="color:#00d4ff">🍪 Squishy Cookie</b><br>
 The cookie now uses a canvas-based squishy effect with enhanced cracks!
 Click it to see it wobble like jelly. Rapid clicking causes realistic cracks
 with branching patterns that slowly heal over time.
 <br><br>
 <b style="color:#00d4ff">🎨 Cookie Themes</b><br>
 Use the Mod Menu to change the cookie's appearance with 12 unique themes!
 `;
 container.appendChild(infoRow);

 // Number pop style selector
 const popRow = document.createElement('div');
 popRow.className = 'effect-option';
 popRow.style.flexDirection = 'column';
 popRow.style.alignItems = 'flex-start';
 popRow.innerHTML = `
 <label style="width:100%">
 <span style="font-size:18px;margin-right:8px">🔢</span>
 <span style="font-size:13px;font-weight:600">Number Pop Style</span>
 <div style="font-size:10px;color:rgba(255,255,255,0.5);margin-top:2px">Animation style for click numbers</div>
 </label>
 <div style="display:flex;gap:6px;margin-top:8px;width:100%;flex-wrap:wrap">
 <button class="pop-style-btn ${EffectsState.numberPopStyle === 'float' ? 'active' : ''}" data-style="float">Float</button>
 <button class="pop-style-btn ${EffectsState.numberPopStyle === 'bounce' ? 'active' : ''}" data-style="bounce">Bounce</button>
 <button class="pop-style-btn ${EffectsState.numberPopStyle === 'spin' ? 'active' : ''}" data-style="spin">Spin</button>
 <button class="pop-style-btn ${EffectsState.numberPopStyle === 'explode' ? 'active' : ''}" data-style="explode">Explode</button>
 <button class="pop-style-btn ${EffectsState.numberPopStyle === 'rainbow' ? 'active' : ''}" data-style="rainbow">Rainbow</button>
 </div>
 `;
 container.appendChild(popRow);

 popRow.querySelectorAll('.pop-style-btn').forEach(btn => {
 btn.addEventListener('click', () => {
 EffectsState.numberPopStyle = btn.dataset.style;
 popRow.querySelectorAll('.pop-style-btn').forEach(b => b.classList.remove('active'));
 btn.classList.add('active');
 API.notify(`Number pop style: ${btn.dataset.style}`, 'info', 1500);
 });
 });
 }

 /* =========================================================
 EXPOSE PLUGIN API
 ========================================================= */
 window.EffectsPlugin = {
 state: EffectsState,
 renderSettings: renderSettings,
 };

 /* =========================================================
 INIT
 ========================================================= */
 setupBackgroundAnimation();
 setupMilkWaveBoost();
 setupGoldenGlow();
 setupNumberPopStyles();
 setupMilestonePulse();
 setupFloatingEmojis();

 API.addStyle(`
 .effect-option {
 display: flex;
 justify-content: space-between;
 align-items: center;
 padding: 10px;
 margin-bottom: 6px;
 background: rgba(255,255,255,0.05);
 border: 1px solid rgba(0,212,255,0.3);
 border-radius: 6px;
 color: #fff;
 }
 .effect-toggle {
 width: 40px; height: 22px;
 background: rgba(0,0,0,0.5);
 border: 1px solid rgba(255,255,255,0.3);
 border-radius: 11px;
 cursor: pointer;
 position: relative;
 transition: all 0.2s;
 flex-shrink: 0;
 }
 .effect-toggle::after {
 content: "";
 position: absolute;
 top: 2px; left: 2px;
 width: 16px; height: 16px;
 background: #fff;
 border-radius: 50%;
 transition: all 0.2s;
 }
 .effect-toggle.on {
 background: linear-gradient(90deg, #00d4ff, #0077ff);
 border-color: #00d4ff;
 box-shadow: 0 0 8px rgba(0,212,255,0.6);
 }
 .effect-toggle.on::after { left: 20px; }
 .pop-style-btn {
 flex: 1;
 padding: 6px 10px;
 background: rgba(0,0,0,0.3);
 border: 1px solid rgba(255,255,255,0.3);
 border-radius: 4px;
 color: #fff;
 font-size: 11px;
 cursor: pointer;
 transition: all 0.2s;
 min-width: 60px;
 }
 .pop-style-btn.active {
 background: linear-gradient(90deg, #00d4ff, #0077ff);
 border-color: #00d4ff;
 box-shadow: 0 0 6px rgba(0,212,255,0.6);
 }
 @keyframes rippleExpand {
 0% { transform: scale(0); opacity: 1; }
 100% { transform: scale(2); opacity: 0; }
 }
 `);

 API.log('Effects Plugin v4 initialized');

})();