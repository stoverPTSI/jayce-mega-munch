// ============================================================================
// JAYCE'S MEGA MUNCH! v5 — Multi-World Adventure Edition
// - 4 Huge Progressive Worlds (4800px -> 7200px) with Unlock & Save Progress
// - Rich Procedural Ground Textures, 2.5D Extruded Landmarks, Dynamic Lighting,
//   Drifting Clouds, Biome Particles, Screen Shake & Live Radar Mini-Map
// - Smarter, Faster Rival Dinosaurs + Biome Hazards + 3-Strike Lives System
// ============================================================================

(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const mmCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

  // UI Elements
  const hud = document.getElementById('hud');
  const minimapWrap = document.getElementById('minimap-wrap');
  const edibleGuide = document.getElementById('edible-guide');
  const edibleIconsEl = document.getElementById('edible-icons');
  const grandpaBanner = document.getElementById('grandpa-banner');
  const grandpaText = document.getElementById('grandpa-text');
  const levelupToast = document.getElementById('levelup-toast');
  const levelupSubtitle = document.getElementById('levelup-subtitle');
  const respawnToast = document.getElementById('respawn-toast');
  const respawnTitle = document.getElementById('respawn-title');
  const respawnSubtitle = document.getElementById('respawn-subtitle');
  const dangerVignette = document.getElementById('danger-vignette');
  const turboVignette = document.getElementById('turbo-vignette');
  const startScreen = document.getElementById('start-screen');
  const endScreen = document.getElementById('end-screen');
  const mapChoicesEl = document.getElementById('map-choices');
  const unlockBanner = document.getElementById('unlock-banner');
  const btnNextMap = document.getElementById('btn-next-map');

  const sizeTierBadge = document.getElementById('size-tier-badge');
  const growthBarFill = document.getElementById('growth-bar-fill');
  const growthBarText = document.getElementById('growth-bar-text');
  const mapStageLabel = document.getElementById('map-stage-label');
  const mapNameValue = document.getElementById('map-name-value');
  const livesValue = document.getElementById('lives-value');
  const timerBox = document.getElementById('timer-box');
  const timerValue = document.getElementById('timer-value');
  const scoreValue = document.getElementById('score-value');
  const lbList = document.getElementById('lb-list');

  // Load Jayce's Pixar Cartoon Portrait image
  const jaycePortraitImg = new Image();
  jaycePortraitImg.src = 'assets/jayce_cartoon.png';

  // ============================================================================
  // PROGRESS STORAGE (Unlocks & Cleared Maps saved in localStorage)
  // ============================================================================
  const SAVE_KEY = 'jayce_mega_munch_progress_v5';
  let progress = {
    unlockedMapIndex: 0,
    clearedMaps: []
  };

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.unlockedMapIndex === 'number') {
          progress.unlockedMapIndex = Math.max(0, Math.min(3, parsed.unlockedMapIndex));
        }
        if (Array.isArray(parsed.clearedMaps)) {
          progress.clearedMaps = parsed.clearedMaps;
        }
      }
    } catch (_) {
      // Ignore storage errors in private browsing
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  loadProgress();

  // ============================================================================
  // 4 PROGRESSIVE WORLD MAPS (Bigger, Harder, Unique Biomes & Boss Landmarks!)
  // ============================================================================
  const MAPS = [
    {
      id: 'snacktown',
      index: 0,
      name: 'Sunny Snack Town',
      shortName: 'Snack Town',
      emoji: '🏪',
      difficultyLabel: '★☆☆☆ Standard',
      diffClass: 'diff-1',
      worldSize: 4800,
      bossKind: 'snackstore',
      bossName: 'THE SNACK STORE',
      bossEmoji: '🏪',
      bossMinRadius: 172, // ~7.8m
      bossObjRadius: 126,
      bossX: 0,
      bossY: -1850,
      startX: 0,
      startY: 1650,
      playerGrowthMult: 0.78,
      rivalGrowthMult: 0.92,
      rivalSpeedMult: 1.0,
      rivalChaseSpeedMult: 0.93,
      rivalAggroRange: 520,
      rivalsStealTurbo: false,
      hazardType: 'mud',
      hazardCount: 7,
      skyTint: '#81c784',
      minimapBg: '#2e7d32',
      ambientParticle: 'butterfly',
      treeStyle: 'park',
      grandpaQuotes: [
        '"Welcome to Sunny Snack Town, Jayce! Watch out—these dinosaurs are hungrier now!"',
        '"Check the Radar in the corner to spot Red Danger Dinos and the Snack Store!"',
        '"Grab Blue Lightning Turbo Treats to zoom past big dinosaurs!"',
        '"Grow to 7.8m to gobble up Jayce & Grandpa\'s Corner Snack Store and unlock Jurassic Jungle!"'
      ],
      rivalRoster: [
        { name: 'Spike Stego 🦎', dinoKind: 'stego', bodyColor: '#fb8c00', bellyColor: '#ffe0b2', spikeColor: '#ef5350', startRadius: 24 },
        { name: 'Chomper Trike 🦕', dinoKind: 'triceratops', bodyColor: '#00897b', bellyColor: '#b2dfdb', spikeColor: '#fff176', startRadius: 31 },
        { name: 'Rexy T-Rex 🦖', dinoKind: 'trex', bodyColor: '#43a047', bellyColor: '#c8e6c9', spikeColor: '#ffca28', startRadius: 44 },
        { name: 'Turbo Raptor 🦖', dinoKind: 'raptor', bodyColor: '#e53935', bellyColor: '#ffcdd2', spikeColor: '#ffeb3b', startRadius: 56, speedBonus: 1.08 },
        { name: 'Mega Bronto 🦕', dinoKind: 'brachio', bodyColor: '#8e24aa', bellyColor: '#e1bee7', spikeColor: '#ffd54f', startRadius: 72, isGuardian: true }
      ]
    },
    {
      id: 'dinojungle',
      index: 1,
      name: 'Jurassic Dino Jungle',
      shortName: 'Dino Jungle',
      emoji: '🌴',
      difficultyLabel: '★★☆☆ Hard',
      diffClass: 'diff-2',
      worldSize: 5600,
      bossKind: 'cookietemple',
      bossName: 'ANCIENT COOKIE TEMPLE',
      bossEmoji: '🏛️',
      bossMinRadius: 206, // ~9.4m
      bossObjRadius: 148,
      bossX: 0,
      bossY: -2220,
      startX: 0,
      startY: 2050,
      playerGrowthMult: 0.72,
      rivalGrowthMult: 1.04,
      rivalSpeedMult: 1.08,
      rivalChaseSpeedMult: 0.97,
      rivalAggroRange: 620,
      rivalsStealTurbo: false,
      hazardType: 'tar',
      hazardCount: 14,
      skyTint: '#33691e',
      minimapBg: '#1b5e20',
      ambientParticle: 'firefly',
      treeStyle: 'jungle',
      grandpaQuotes: [
        '"Whoa! Jurassic Dino Jungle! Stay out of those sticky black Tar Pits, Jayce!"',
        '"The Jungle Raptors are super fast—save your Turbo Treats to escape!"',
        '"Grow to 9.4m to swallow the Ancient Cookie Temple and unlock Treat Boardwalk!"',
        '"Outgrow smaller dinos and munch them for a huge growth boost!"'
      ],
      rivalRoster: [
        { name: 'Moss Stego 🦎', dinoKind: 'stego', bodyColor: '#7cb342', bellyColor: '#dcedc8', spikeColor: '#ffca28', startRadius: 26 },
        { name: 'Jade Trike 🦕', dinoKind: 'triceratops', bodyColor: '#00695c', bellyColor: '#80cbc4', spikeColor: '#ffd54f', startRadius: 36 },
        { name: 'Jungle Raptor 🦖', dinoKind: 'raptor', bodyColor: '#f4511e', bellyColor: '#ffccbc', spikeColor: '#ffee58', startRadius: 48, speedBonus: 1.12 },
        { name: 'Swamp T-Rex 🦖', dinoKind: 'trex', bodyColor: '#2e7d32', bellyColor: '#a5d6a7', spikeColor: '#ff7043', startRadius: 64 },
        { name: 'Amber Bronto 🦕', dinoKind: 'brachio', bodyColor: '#ff8f00', bellyColor: '#ffe082', spikeColor: '#e65100', startRadius: 84 },
        { name: 'Temple Guard Rex 👑', dinoKind: 'trex', bodyColor: '#4a148c', bellyColor: '#ce93d8', spikeColor: '#ffca28', startRadius: 108, isGuardian: true }
      ]
    },
    {
      id: 'boardwalk',
      index: 2,
      name: 'Treat Boardwalk Harbor',
      shortName: 'Treat Harbor',
      emoji: '🏖️',
      difficultyLabel: '★★★☆ Very Hard',
      diffClass: 'diff-3',
      worldSize: 6400,
      bossKind: 'lighthouse',
      bossName: 'BLUE ICE CREAM LIGHTHOUSE',
      bossEmoji: '🗼',
      bossMinRadius: 242, // ~11.0m
      bossObjRadius: 165,
      bossX: 0,
      bossY: -2550,
      startX: 0,
      startY: 2350,
      playerGrowthMult: 0.68,
      rivalGrowthMult: 1.14,
      rivalSpeedMult: 1.14,
      rivalChaseSpeedMult: 1.01,
      rivalAggroRange: 720,
      rivalsStealTurbo: true,
      hazardType: 'tidepool',
      hazardCount: 18,
      skyTint: '#0288d1',
      minimapBg: '#c8a96e',
      ambientParticle: 'seaspray',
      treeStyle: 'palm',
      grandpaQuotes: [
        '"Welcome to Treat Boardwalk Harbor! Watch out—these dinos can steal Turbo Treats too!"',
        '"Don\'t get slowed down in the deep Tide Pools while a Spinosaurus is chasing you!"',
        '"Reach 11.0m to munch the Giant Blue Ice Cream Lighthouse and unlock Volcano City!"',
        '"Use your Radar! Look for clusters of trucks and houses once you grow huge!"'
      ],
      rivalRoster: [
        { name: 'Coral Stego 🦎', dinoKind: 'stego', bodyColor: '#ec407a', bellyColor: '#f8bbd0', spikeColor: '#fff176', startRadius: 28 },
        { name: 'Tide Trike 🦕', dinoKind: 'triceratops', bodyColor: '#0277bd', bellyColor: '#b3e5fc', spikeColor: '#ffca28', startRadius: 40 },
        { name: 'Surf Raptor 🦖', dinoKind: 'raptor', bodyColor: '#00acc1', bellyColor: '#b2ebf2', spikeColor: '#ffeb3b', startRadius: 54, speedBonus: 1.14 },
        { name: 'Shark Spino 🦖', dinoKind: 'trex', bodyColor: '#37474f', bellyColor: '#cfd8dc', spikeColor: '#00e5ff', startRadius: 72, speedBonus: 1.06 },
        { name: 'Pier Crusher 🦕', dinoKind: 'brachio', bodyColor: '#5e35b1', bellyColor: '#d1c4e9', spikeColor: '#ffd54f', startRadius: 94 },
        { name: 'Captain Rex 🏴‍☠️', dinoKind: 'trex', bodyColor: '#b71c1c', bellyColor: '#ffcdd2', spikeColor: '#ffca28', startRadius: 118 },
        { name: 'Harbor Titan 👑', dinoKind: 'brachio', bodyColor: '#0d47a1', bellyColor: '#90caf9', spikeColor: '#00e5ff', startRadius: 142, isGuardian: true }
      ]
    },
    {
      id: 'volcanocity',
      index: 3,
      name: 'Mega Volcano City',
      shortName: 'Volcano City',
      emoji: '🌋',
      difficultyLabel: '★★★★ Extreme',
      diffClass: 'diff-4',
      worldSize: 7200,
      bossKind: 'snackcastle',
      bossName: 'ROYAL MEGA SNACK CASTLE',
      bossEmoji: '🏰',
      bossMinRadius: 286, // ~13.0m
      bossObjRadius: 190,
      bossX: 0,
      bossY: -2920,
      startX: 0,
      startY: 2700,
      playerGrowthMult: 0.65,
      rivalGrowthMult: 1.24,
      rivalSpeedMult: 1.2,
      rivalChaseSpeedMult: 1.05,
      rivalAggroRange: 840,
      rivalsStealTurbo: true,
      hazardType: 'lava',
      hazardCount: 24,
      skyTint: '#263238',
      minimapBg: '#3e2723',
      ambientParticle: 'ember',
      treeStyle: 'crystal',
      grandpaQuotes: [
        '"THE FINAL WORLD: Mega Volcano City! Dodge the glowing Lava Pools and Apex Dinos!"',
        '"Every Apex Dino here wants to eat Jayce—eat fast, use Turbo, and strike back!"',
        '"Grow all the way to 13.0m to gobble up the Royal Mega Snack Castle!"',
        '"You\'re the ultimate Mega Muncher, Jayce—let\'s conquer Volcano City!"'
      ],
      rivalRoster: [
        { name: 'Cinder Stego 🦎', dinoKind: 'stego', bodyColor: '#d84315', bellyColor: '#ffccbc', spikeColor: '#ffea00', startRadius: 30 },
        { name: 'Obsidian Trike 🦕', dinoKind: 'triceratops', bodyColor: '#455a64', bellyColor: '#cfd8dc', spikeColor: '#ff6d00', startRadius: 44 },
        { name: 'Blaze Raptor 🦖', dinoKind: 'raptor', bodyColor: '#ff3d00', bellyColor: '#ffe0b2', spikeColor: '#ffff00', startRadius: 60, speedBonus: 1.16 },
        { name: 'Magma Rex 🦖', dinoKind: 'trex', bodyColor: '#b71c1c', bellyColor: '#ffab91', spikeColor: '#ffea00', startRadius: 82, speedBonus: 1.08 },
        { name: 'Volcano Bronto 🦕', dinoKind: 'brachio', bodyColor: '#4a148c', bellyColor: '#e1bee7', spikeColor: '#ff6d00', startRadius: 108 },
        { name: 'Shadow Raptor 🦖', dinoKind: 'raptor', bodyColor: '#212121', bellyColor: '#bdbdbd', spikeColor: '#00e5ff', startRadius: 128, speedBonus: 1.14 },
        { name: 'Inferno King 👑', dinoKind: 'trex', bodyColor: '#bf360c', bellyColor: '#ffcc80', spikeColor: '#ffd600', startRadius: 154, isGuardian: true },
        { name: 'Gold Emperor 👑', dinoKind: 'trex', bodyColor: '#ff8f00', bellyColor: '#fff9c4', spikeColor: '#ffffff', startRadius: 182, isGuardian: true }
      ]
    }
  ];

  // ============================================================================
  // SOUND SYNTHESIZER (Web Audio API)
  // ============================================================================
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }
    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }
    chomp(pitchScale = 1) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = Math.max(120, Math.min(540, 340 * pitchScale));
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.55, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.13);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    }
    roar() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(155, now);
      osc.frequency.linearRampToValueAtTime(82, now + 0.25);
      osc.frequency.linearRampToValueAtTime(52, now + 0.56);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    }
    turbo() {
      if (!this.enabled || !this.ctx) return;
      const freqs = [330, 440, 587.33, 659.25, 880];
      freqs.forEach((f, idx) => {
        const now = this.ctx.currentTime + idx * 0.045;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 1.25, now + 0.09);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      });
    }
    levelUp() {
      if (!this.enabled || !this.ctx) return;
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25];
      notes.forEach((freq, idx) => {
        const now = this.ctx.currentTime + idx * 0.07;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      });
    }
    victory() {
      if (!this.enabled || !this.ctx) return;
      const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const now = this.ctx.currentTime + idx * 0.1;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.32);
      });
    }
  }

  const sfx = new SoundFX();

  // ============================================================================
  // PROCEDURAL SEAMLESS BIOME TEXTURES (Rich Surface Detail at 60 FPS!)
  // ============================================================================
  const textureCache = {};

  function buildBiomePatterns(mapId) {
    if (textureCache[mapId]) return textureCache[mapId];

    // 1. Ground Base Tile (256x256 seamless)
    const gCan = document.createElement('canvas');
    gCan.width = 256;
    gCan.height = 256;
    const g = gCan.getContext('2d');

    if (mapId === 'snacktown') {
      const grad = g.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#81c784');
      grad.addColorStop(0.5, '#8fd18f');
      grad.addColorStop(1, '#79c27d');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);

      // Soft sunlit lawn stripes
      g.fillStyle = 'rgba(255, 255, 255, 0.06)';
      g.fillRect(0, 0, 128, 256);

      // Painted grass blades & clover speckles
      for (let i = 0; i < 120; i++) {
        const x = (i * 53) % 256;
        const y = (i * 97) % 256;
        g.strokeStyle = i % 2 === 0 ? 'rgba(46, 125, 50, 0.32)' : 'rgba(200, 230, 201, 0.45)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 3, y - 8);
        g.moveTo(x, y);
        g.lineTo(x + 3, y - 7);
        g.stroke();
      }
      // Tiny wildflowers
      const flowerCols = ['#fff59d', '#ffffff', '#80d8ff', '#ffab91'];
      for (let i = 0; i < 12; i++) {
        const x = (i * 71 + 19) % 240 + 8;
        const y = (i * 113 + 29) % 240 + 8;
        g.fillStyle = flowerCols[i % flowerCols.length];
        g.beginPath();
        g.arc(x, y, 3.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ffca28';
        g.beginPath();
        g.arc(x, y, 1.3, 0, Math.PI * 2);
        g.fill();
      }
    } else if (mapId === 'dinojungle') {
      g.fillStyle = '#33691e';
      g.fillRect(0, 0, 256, 256);

      // Moss patches & dark rich soil
      for (let i = 0; i < 24; i++) {
        const x = (i * 67 + 13) % 256;
        const y = (i * 89 + 31) % 256;
        g.fillStyle = i % 3 === 0 ? 'rgba(85, 139, 47, 0.45)' : 'rgba(27, 94, 32, 0.45)';
        g.beginPath();
        g.ellipse(x, y, 24 + (i % 15), 16 + (i % 10), (i % 6) * 0.5, 0, Math.PI * 2);
        g.fill();
      }
      // Ferns & fallen golden leaves
      for (let i = 0; i < 65; i++) {
        const x = (i * 41) % 256;
        const y = (i * 73) % 256;
        g.strokeStyle = i % 4 === 0 ? 'rgba(174, 213, 129, 0.35)' : 'rgba(20, 65, 22, 0.42)';
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 8, y - 6, x + 13, y + 2);
        g.stroke();
      }
      // Tiny glowing amber pebbles
      for (let i = 0; i < 8; i++) {
        const x = (i * 93 + 22) % 240 + 8;
        const y = (i * 61 + 17) % 240 + 8;
        g.fillStyle = 'rgba(255, 193, 7, 0.55)';
        g.beginPath();
        g.arc(x, y, 2.8, 0, Math.PI * 2);
        g.fill();
      }
    } else if (mapId === 'boardwalk') {
      const grad = g.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#ffe0b2');
      grad.addColorStop(0.5, '#f5d093');
      grad.addColorStop(1, '#ecc27d');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);

      // Wind-swept sand ripples
      g.strokeStyle = 'rgba(188, 140, 75, 0.25)';
      g.lineWidth = 3;
      for (let y = 16; y < 256; y += 32) {
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(64, y - 8, 192, y + 8, 256, y);
        g.stroke();
      }
      // Sand grain speckles & seashells
      for (let i = 0; i < 90; i++) {
        const x = (i * 59) % 256;
        const y = (i * 103) % 256;
        g.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.35)' : 'rgba(141, 110, 99, 0.25)';
        g.fillRect(x, y, 2, 2);
      }
      for (let i = 0; i < 7; i++) {
        const x = (i * 83 + 20) % 236 + 10;
        const y = (i * 127 + 15) % 236 + 10;
        g.fillStyle = i % 2 === 0 ? '#ff8a80' : '#ffffff';
        g.beginPath();
        g.arc(x, y, 3.6, Math.PI, 0);
        g.fill();
      }
    } else {
      // volcanocity
      g.fillStyle = '#2d262b';
      g.fillRect(0, 0, 256, 256);

      // Basalt rock tiles & cracks
      g.strokeStyle = 'rgba(20, 15, 18, 0.65)';
      g.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const x = (i * 64) % 256;
        const y = Math.floor(i / 4) * 64;
        g.fillStyle = i % 2 === 0 ? 'rgba(62, 50, 56, 0.55)' : 'rgba(38, 30, 35, 0.55)';
        g.fillRect(x + 2, y + 2, 60, 60);
        g.strokeRect(x, y, 64, 64);
      }
      // Subtle glowing lava hairline veins in the dark stone
      g.strokeStyle = 'rgba(255, 87, 34, 0.42)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, 64);
      g.lineTo(96, 80);
      g.lineTo(140, 128);
      g.lineTo(256, 112);
      g.moveTo(128, 0);
      g.lineTo(140, 128);
      g.lineTo(188, 256);
      g.stroke();
    }

    // 2. Road / Path Tile (128x128 seamless)
    const rCan = document.createElement('canvas');
    rCan.width = 128;
    rCan.height = 128;
    const rc = rCan.getContext('2d');

    if (mapId === 'boardwalk') {
      // Weathered Timber Boardwalk Planks!
      rc.fillStyle = '#a17347';
      rc.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 16) {
        rc.fillStyle = (y / 16) % 2 === 0 ? '#b28252' : '#9b6c40';
        rc.fillRect(0, y + 1, 128, 14);
        rc.fillStyle = 'rgba(62, 39, 35, 0.5)';
        rc.fillRect(0, y, 128, 1.5);
        // Nail heads
        rc.fillStyle = '#4e342e';
        rc.fillRect(8, y + 6, 3, 3);
        rc.fillRect(116, y + 6, 3, 3);
      }
    } else if (mapId === 'dinojungle') {
      // Ancient Jungle Flagstone Trail
      rc.fillStyle = '#6d5d4b';
      rc.fillRect(0, 0, 128, 128);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          const sx = col * 32 + (row % 2) * 14 - 8;
          const sy = row * 32;
          rc.fillStyle = (row + col) % 2 === 0 ? '#8d7b68' : '#796857';
          rc.beginPath();
          rc.roundRect(sx + 2, sy + 2, 28, 28, 5);
          rc.fill();
        }
      }
    } else if (mapId === 'volcanocity') {
      // Dark Obsidian Highway with metallic sheen
      rc.fillStyle = '#263238';
      rc.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 60; i++) {
        rc.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.16)';
        rc.fillRect((i * 29) % 128, (i * 47) % 128, 3, 3);
      }
    } else {
      // Clean Asphalt Town Road with subtle grain
      rc.fillStyle = '#546e7a';
      rc.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 70; i++) {
        rc.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.1)';
        rc.fillRect((i * 31) % 128, (i * 53) % 128, 2.5, 2.5);
      }
    }

    textureCache[mapId] = {
      groundPattern: ctx.createPattern(gCan, 'repeat'),
      roadPattern: ctx.createPattern(rCan, 'repeat')
    };
    return textureCache[mapId];
  }

  // ============================================================================
  // ITEM CATALOG (6 Tiers + Map-Specific Boss Landmark!)
  // ============================================================================
  const ITEM_TYPES = [
    // Tier 1: Jayce's Favorite Snacks
    { id: 'cookie', name: 'Choc Chip Cookie', emoji: '🍪', tier: 1, minRadius: 22, objRadius: 15, points: 15, growth: 0.68, isFavorite: true },
    { id: 'pbcup', name: 'Peanut Butter Cup', emoji: '🥜', tier: 1, minRadius: 22, objRadius: 15, points: 15, growth: 0.68, isFavorite: true },
    { id: 'sausage', name: 'Breakfast Sausage', emoji: '🌭', tier: 1, minRadius: 22, objRadius: 16, points: 18, growth: 0.72, isFavorite: true },
    { id: 'greeneggs', name: 'Dr. Seuss Green Eggs', emoji: '🍳', tier: 1, minRadius: 22, objRadius: 17, points: 20, growth: 0.76, isFavorite: true },
    { id: 'turbotreat', name: 'Blue Turbo Treat', emoji: '⚡', tier: 1, minRadius: 22, objRadius: 19, points: 40, growth: 0.9, isFavorite: true, isTurbo: true },

    // Tier 2: Toys & Baby Dinosaurs
    { id: 'babydino', name: 'Baby Dino Toy', emoji: '🦖', tier: 2, minRadius: 38, objRadius: 25, points: 45, growth: 1.25, isFavorite: true },
    { id: 'toycar', name: 'Blue Race Car', emoji: '🚙', tier: 2, minRadius: 38, objRadius: 24, points: 40, growth: 1.15, isFavorite: false },
    { id: 'cookiejar', name: 'Mega Treat Jar', emoji: '🫙', tier: 2, minRadius: 45, objRadius: 28, points: 55, growth: 1.4, isFavorite: true },

    // Tier 3: Park & Biome Props
    { id: 'picnic', name: 'Snack Picnic Table', emoji: '🧺', tier: 3, minRadius: 62, objRadius: 38, points: 95, growth: 2.15, isFavorite: true },
    { id: 'tree', name: 'Biome Tree', emoji: '🌳', tier: 3, minRadius: 68, objRadius: 42, points: 90, growth: 2.05, isFavorite: false },

    // Tier 4: Giant Statues & Cookie Trucks
    { id: 'giantdino', name: 'Giant Dino Statue', emoji: '🦕', tier: 4, minRadius: 94, objRadius: 60, points: 220, growth: 3.7, isFavorite: true },
    { id: 'truck', name: 'Blue Cookie Truck', emoji: '🚚', tier: 4, minRadius: 102, objRadius: 62, points: 240, growth: 3.9, isFavorite: true },

    // Tier 5: Neighborhood Buildings & Skyscrapers
    { id: 'house', name: 'Bakery & House', emoji: '🏠', tier: 5, minRadius: 132, objRadius: 86, points: 500, growth: 6.8, isFavorite: false },
    { id: 'tower', name: 'Snack Tower', emoji: '🏢', tier: 5, minRadius: 158, objRadius: 104, points: 850, growth: 10.2, isFavorite: true }
  ];

  function getBossItemType(map) {
    return {
      id: 'boss_landmark',
      bossKind: map.bossKind,
      name: map.bossName,
      emoji: map.bossEmoji,
      tier: 6,
      minRadius: map.bossMinRadius,
      objRadius: map.bossObjRadius,
      points: 3500 + map.index * 1500,
      growth: 24.0,
      isFavorite: true
    };
  }

  function getTierInfo(map) {
    return [
      { tier: 1, minR: 22, title: 'Lv.1: Treat Taster', unlockMsg: 'Gobble Cookies, PB Cups, Sausages & Green Eggs!' },
      { tier: 2, minR: 38, title: 'Lv.2: Toy & Dino Hunter', unlockMsg: 'Jayce can now eat Toy Cars, Jars & Small Dinos!' },
      { tier: 3, minR: 62, title: 'Lv.3: Biome Chomper', unlockMsg: 'Jayce can now eat Picnic Tables & Trees!' },
      { tier: 4, minR: 94, title: 'Lv.4: Giant Truck Gobbler', unlockMsg: 'Jayce can now eat Cookie Trucks & Dino Statues!' },
      { tier: 5, minR: 132, title: 'Lv.5: City Titan', unlockMsg: 'Jayce is HUGE! He can eat Bakeries & Snack Towers!' },
      { tier: 6, minR: map.bossMinRadius, title: `Lv.6: ${map.shortName.toUpperCase()} BOSS!`, unlockMsg: `GO TO ${map.bossName}! Jayce is big enough to eat it!` }
    ];
  }

  // ============================================================================
  // GAME STATE
  // ============================================================================
  let selectedMapIndex = progress.unlockedMapIndex;
  let currentMap = MAPS[selectedMapIndex];
  let selectedOutfit = 'champion';
  let selectedMode = 'snackwalk';
  let gameState = 'menu';

  let camera = { x: 0, y: 0, zoom: 1, shake: 0 };

  let player = null;
  let rivals = [];
  let worldObjects = [];
  let hazards = [];
  let clouds = [];
  let ambientParticles = [];
  let particles = [];
  let shockwaves = [];
  let floatingTexts = [];
  let bossLandmarkObj = null;
  let grandpaNPC = { x: 0, y: -1600, wavePhase: 0 };

  let timeLeft = 180;
  let lastFrameTime = performance.now();
  let grandpaTimer = 0;
  let lastChompDust = 0;

  // Input state
  const keys = {};
  let pointerActive = false;
  let pointerScreen = { x: 0, y: 0 };
  let joystickOrigin = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // ============================================================================
  // START MENU UI: MAP SELECTOR, OUTFITS & MODES
  // ============================================================================
  function renderMapSelector() {
    mapChoicesEl.innerHTML = '';
    MAPS.forEach((m, idx) => {
      const isUnlocked = idx <= progress.unlockedMapIndex;
      const isCleared = progress.clearedMaps.includes(m.id);
      const isActive = idx === selectedMapIndex;

      const btn = document.createElement('button');
      btn.className = `map-card ${isActive ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}`;
      btn.disabled = !isUnlocked;

      let badgeHtml = '';
      if (!isUnlocked) {
        badgeHtml = '<span class="map-card-badge badge-locked">🔒</span>';
      } else if (isCleared) {
        badgeHtml = '<span class="map-card-badge badge-cleared">⭐</span>';
      }

      const bossMeters = (m.bossMinRadius / 22).toFixed(1);
      btn.innerHTML = `
        ${badgeHtml}
        <span class="choice-emoji">${m.emoji}</span>
        <span class="choice-name">${idx + 1}. ${m.shortName}</span>
        <span class="choice-desc">${isUnlocked ? `Boss: ${bossMeters}m • ${m.rivalRoster.length} Dinos` : `Beat Map ${idx} to Unlock`}</span>
        <span class="badge-diff ${m.diffClass}">${m.difficultyLabel}</span>
      `;

      if (isUnlocked) {
        btn.addEventListener('click', () => {
          selectedMapIndex = idx;
          currentMap = MAPS[idx];
          renderMapSelector();
        });
      }
      mapChoicesEl.appendChild(btn);
    });
  }

  renderMapSelector();

  document.querySelectorAll('#outfit-choices .choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#outfit-choices .choice-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedOutfit = btn.dataset.outfit;
    });
  });

  document.querySelectorAll('#mode-choices .choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#mode-choices .choice-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedMode = btn.dataset.mode;
    });
  });

  document.getElementById('btn-play').addEventListener('click', () => {
    sfx.init();
    startGame(selectedMapIndex);
  });

  document.getElementById('btn-play-again').addEventListener('click', () => {
    sfx.init();
    startGame(selectedMapIndex);
  });

  btnNextMap.addEventListener('click', () => {
    sfx.init();
    if (selectedMapIndex + 1 < MAPS.length) {
      selectedMapIndex++;
      startGame(selectedMapIndex);
    }
  });

  document.getElementById('btn-change-mode').addEventListener('click', () => {
    endScreen.classList.add('hidden');
    respawnToast.classList.add('hidden');
    renderMapSelector();
    startScreen.classList.remove('hidden');
    gameState = 'menu';
  });

  document.getElementById('btn-sound').addEventListener('click', (e) => {
    sfx.init();
    sfx.enabled = !sfx.enabled;
    e.currentTarget.textContent = sfx.enabled ? '🔊' : '🔇';
  });

  document.getElementById('btn-menu').addEventListener('click', () => {
    gameState = 'menu';
    hud.classList.add('hidden');
    minimapWrap.classList.add('hidden');
    edibleGuide.classList.add('hidden');
    grandpaBanner.classList.add('hidden');
    respawnToast.classList.add('hidden');
    dangerVignette.classList.remove('active');
    turboVignette.classList.remove('active');
    renderMapSelector();
    startScreen.classList.remove('hidden');
  });

  // Keyboard & Pointer Input
  window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

  canvas.addEventListener('pointerdown', e => {
    sfx.init();
    pointerActive = true;
    pointerScreen.x = e.clientX;
    pointerScreen.y = e.clientY;
    joystickOrigin = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointermove', e => {
    if (!pointerActive) return;
    pointerScreen.x = e.clientX;
    pointerScreen.y = e.clientY;
  });

  window.addEventListener('pointerup', () => {
    pointerActive = false;
    joystickOrigin = null;
  });

  // ============================================================================
  // START GAME & SPAWN HUGE BIOME WORLD
  // ============================================================================
  function startGame(mapIdx) {
    selectedMapIndex = Math.max(0, Math.min(MAPS.length - 1, mapIdx));
    currentMap = MAPS[selectedMapIndex];
    buildBiomePatterns(currentMap.id);

    startScreen.classList.add('hidden');
    endScreen.classList.add('hidden');
    respawnToast.classList.add('hidden');
    hud.classList.remove('hidden');
    minimapWrap.classList.remove('hidden');
    edibleGuide.classList.remove('hidden');

    mapStageLabel.textContent = `MAP ${currentMap.index + 1} OF ${MAPS.length}`;
    mapNameValue.textContent = `${currentMap.emoji} ${currentMap.shortName}`;

    player = {
      name: 'JAYCE',
      x: currentMap.startX,
      y: currentMap.startY,
      vx: 0,
      vy: 0,
      dirX: 0,
      dirY: -1,
      radius: 26, // 1.2m start
      tier: 1,
      score: 0,
      itemsEaten: 0,
      favoriteTreatsEaten: 0,
      dinosEaten: 0,
      lives: 3,
      strikes: 0,
      eatenCounts: {},
      chompTimer: 0,
      walkCycle: 0,
      outfit: selectedOutfit,
      isPlayer: true,
      deadTimer: 0,
      shieldTimer: 3.5,
      turboTimer: 0,
      inHazard: false
    };

    // Spawn Rival Dinosaurs across the huge world
    const halfW = currentMap.worldSize / 2 - 280;
    const extraChaos = selectedMode === 'dinofrenzy' ? 1.15 : 1.0;

    rivals = currentMap.rivalRoster.map((cfg, i) => {
      let rx, ry;
      if (cfg.isGuardian) {
        // Patrol near the Boss Landmark!
        const gAngle = (i * 2.1) % (Math.PI * 2);
        rx = currentMap.bossX + Math.cos(gAngle) * 440;
        ry = currentMap.bossY + Math.sin(gAngle) * 380;
      } else {
        // Spread around the huge map, safely away from Jayce's exact spawn
        let tries = 0;
        do {
          rx = (Math.random() - 0.5) * halfW * 1.85;
          ry = (Math.random() - 0.5) * halfW * 1.85;
          tries++;
        } while (tries < 25 && Math.hypot(rx - player.x, ry - player.y) < 580);
      }

      const startR = cfg.startRadius * extraChaos;
      return {
        name: cfg.name,
        dinoKind: cfg.dinoKind,
        bodyColor: cfg.bodyColor,
        bellyColor: cfg.bellyColor,
        spikeColor: cfg.spikeColor,
        color: cfg.bodyColor,
        x: rx,
        y: ry,
        vx: 0,
        vy: 0,
        dirX: 0,
        dirY: 1,
        radius: startR,
        baseStartRadius: startR,
        speedBonus: cfg.speedBonus || 1.0,
        isGuardian: !!cfg.isGuardian,
        score: Math.round((startR - 20) * 18),
        walkCycle: Math.random() * 10,
        chompTimer: 0,
        turboTimer: 0,
        deadTimer: 0,
        stateLabel: '',
        isPlayer: false
      };
    });

    timeLeft = selectedMode === 'rush' ? 180 : 0;
    timerBox.style.display = selectedMode === 'rush' ? 'flex' : 'none';
    document.getElementById('leaderboard').style.display = 'block';

    worldObjects = [];
    hazards = [];
    particles = [];
    shockwaves = [];
    floatingTexts = [];

    spawnWorldObjects();
    spawnAtmosphere();
    updateHUD();
    updateEdibleGuide();
    showGrandpaCheer(currentMap.grandpaQuotes[0]);

    camera.x = player.x;
    camera.y = player.y;
    camera.zoom = 1.0;
    camera.shake = 0;

    gameState = 'playing';
    lastFrameTime = performance.now();
  }

  function spawnAtmosphere() {
    const ws = currentMap.worldSize;
    clouds = [];
    for (let i = 0; i < 18; i++) {
      clouds.push({
        x: (Math.random() - 0.5) * ws,
        y: (Math.random() - 0.5) * ws,
        rx: 160 + Math.random() * 220,
        ry: 90 + Math.random() * 110,
        speed: 14 + Math.random() * 18
      });
    }

    ambientParticles = [];
    for (let i = 0; i < 75; i++) {
      ambientParticles.push({
        x: (Math.random() - 0.5) * ws,
        y: (Math.random() - 0.5) * ws,
        vx: (Math.random() - 0.5) * 28,
        vy: currentMap.ambientParticle === 'ember' ? -30 - Math.random() * 35 : (Math.random() - 0.5) * 24,
        phase: Math.random() * Math.PI * 2,
        size: 3 + Math.random() * 4
      });
    }
  }

  function spawnWorldObjects() {
    const ws = currentMap.worldSize;
    const bossType = getBossItemType(currentMap);

    // 1. Place the Map's Giant Boss Landmark at the north plaza!
    bossLandmarkObj = createWorldObject(bossType, currentMap.bossX, currentMap.bossY);
    worldObjects.push(bossLandmarkObj);

    // Grandpa cheers right next to the Boss Landmark Plaza
    grandpaNPC = { x: currentMap.bossX - 240, y: currentMap.bossY + 170, wavePhase: 0 };

    // 2. Spawn Biome Environmental Hazards (Tar Pits / Tide Pools / Lava Cracks / Mud)
    for (let i = 0; i < currentMap.hazardCount; i++) {
      let hx, hy, tries = 0;
      do {
        hx = (Math.random() - 0.5) * (ws - 600);
        hy = (Math.random() - 0.5) * (ws - 600);
        tries++;
      } while (
        tries < 25 &&
        (Math.hypot(hx - currentMap.bossX, hy - currentMap.bossY) < 460 ||
         Math.hypot(hx - player.x, hy - player.y) < 420)
      );
      hazards.push({
        x: hx,
        y: hy,
        rx: 75 + Math.random() * 55,
        ry: 52 + Math.random() * 38,
        type: currentMap.hazardType,
        phase: Math.random() * Math.PI * 2
      });
    }

    // 3. Trail of Favorite Snacks leading north along the main avenue
    const favTier1 = ITEM_TYPES.filter(t => t.tier === 1 && !t.isTurbo);
    for (let py = player.y - 160; py >= currentMap.bossY + 420; py -= 115) {
      const tType = favTier1[Math.floor(Math.random() * favTier1.length)];
      const offsetX = Math.sin(py * 0.006) * 120 + (Math.random() - 0.5) * 80;
      worldObjects.push(createWorldObject(tType, offsetX, py));
    }

    // 4. Scale object counts to the HUGE world area so every district feels richly populated!
    const areaScale = (ws * ws) / (3200 * 3200);
    const chaosBonus = selectedMode === 'dinofrenzy' ? 1.2 : 1.0;

    const baseCounts = {
      cookie: 48,
      pbcup: 48,
      sausage: 42,
      greeneggs: 42,
      turbotreat: 14,
      babydino: 28,
      toycar: 26,
      cookiejar: 24,
      picnic: 22,
      tree: 34,
      giantdino: 18,
      truck: 16,
      house: 20,
      tower: 12 + currentMap.index * 5
    };

    ITEM_TYPES.forEach(type => {
      const count = Math.round((baseCounts[type.id] || 18) * Math.min(2.6, Math.sqrt(areaScale) * 1.15) * chaosBonus);
      for (let i = 0; i < count; i++) {
        let x, y, tries = 0;
        do {
          x = (Math.random() - 0.5) * (ws - 380);
          y = (Math.random() - 0.5) * (ws - 380);
          tries++;
        } while (
          tries < 20 &&
          (Math.hypot(x - currentMap.bossX, y - currentMap.bossY) < 420 ||
           (type.tier >= 3 && Math.hypot(x - player.x, y - player.y) < 340))
        );
        worldObjects.push(createWorldObject(type, x, y));
      }
    });

    // Starter ring of favorite snacks around Jayce's starting area
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
      const tType = favTier1[Math.floor(Math.random() * favTier1.length)];
      const dist = 90 + Math.random() * 65;
      worldObjects.push(createWorldObject(tType, player.x + Math.cos(a) * dist, player.y + Math.sin(a) * dist));
    }
  }

  function createWorldObject(type, x, y) {
    const dinoSubtypes = ['trex', 'triceratops', 'brachio', 'stego'];
    const houseColors = ['#42a5f5', '#ff7043', '#ab47bc', '#26a69a', '#ffa726', '#ef5350'];
    return {
      type,
      x,
      y,
      radius: type.objRadius * (0.93 + Math.random() * 0.14),
      variant: Math.floor(Math.random() * 4),
      dinoKind: dinoSubtypes[Math.floor(Math.random() * dinoSubtypes.length)],
      color: houseColors[Math.floor(Math.random() * houseColors.length)],
      wobble: Math.random() * Math.PI * 2,
      beingSucked: false,
      suckProgress: 0,
      suckTarget: null,
      eaten: false
    };
  }

  function showGrandpaCheer(msg) {
    grandpaText.textContent = msg;
    grandpaBanner.classList.remove('hidden');
    clearTimeout(grandpaBanner._hideTimer);
    grandpaBanner._hideTimer = setTimeout(() => {
      grandpaBanner.classList.add('hidden');
    }, 4800);
  }

  function showLevelUp(tierObj) {
    sfx.levelUp();
    camera.shake = Math.max(camera.shake, 10);
    shockwaves.push({
      x: player.x,
      y: player.y,
      r: player.radius,
      maxR: player.radius * 3.4,
      color: '#ffca28',
      life: 0.55
    });
    levelupSubtitle.textContent = tierObj.unlockMsg;
    levelupToast.classList.remove('hidden');
    clearTimeout(levelupToast._timer);
    levelupToast._timer = setTimeout(() => {
      levelupToast.classList.add('hidden');
    }, 3400);
    updateEdibleGuide();
  }

  function updateEdibleGuide() {
    edibleIconsEl.innerHTML = '';
    const bossType = getBossItemType(currentMap);
    const catalog = [...ITEM_TYPES, bossType];
    const shownTiers = new Set();

    // Show the highest 3 unlocked item types + next locked tier so the bar stays compact & readable
    const unlocked = catalog.filter(i => player.radius >= i.minRadius);
    const recentUnlocked = unlocked.slice(-4);
    recentUnlocked.forEach(item => {
      const chip = document.createElement('div');
      chip.className = 'edible-chip';
      chip.innerHTML = `${item.emoji} <span>${item.name}</span>`;
      edibleIconsEl.appendChild(chip);
    });

    const nextLocked = catalog.find(i => player.radius < i.minRadius && !shownTiers.has(i.tier));
    if (nextLocked) {
      const chip = document.createElement('div');
      chip.className = 'edible-chip next-up';
      chip.innerHTML = `🔒 ${nextLocked.emoji} <span>${(nextLocked.minRadius / 22).toFixed(1)}m: ${nextLocked.name}</span>`;
      edibleIconsEl.appendChild(chip);
    }
  }

  function getTierForRadius(r) {
    const tiers = getTierInfo(currentMap);
    let current = tiers[0];
    for (const t of tiers) {
      if (r >= t.minR) current = t;
    }
    return current;
  }

  function updateHUD() {
    const tiers = getTierInfo(currentMap);
    const tierObj = getTierForRadius(player.radius);
    sizeTierBadge.textContent = tierObj.title;

    const nextTier = tiers.find(t => t.minR > player.radius);
    const prevMin = tierObj.minR;
    let pct = 100;
    if (nextTier) {
      pct = Math.min(100, Math.max(6, ((player.radius - prevMin) / (nextTier.minR - prevMin)) * 100));
    }
    growthBarFill.style.width = `${pct}%`;
    const meters = (player.radius / 22).toFixed(1);
    const bossMeters = (currentMap.bossMinRadius / 22).toFixed(1);
    growthBarText.textContent = nextTier
      ? `Size: ${meters}m • Goal: ${bossMeters}m (${Math.round(pct)}%)`
      : `Size: ${meters}m • EAT ${currentMap.bossName}!`;

    scoreValue.textContent = player.score.toLocaleString();
    if (livesValue) {
      const hearts = '❤️'.repeat(Math.max(0, player.lives)) + '🖤'.repeat(Math.max(0, 3 - player.lives));
      livesValue.textContent = hearts;
    }

    if (selectedMode === 'rush') {
      const mins = Math.floor(Math.max(0, timeLeft) / 60);
      const secs = Math.floor(Math.max(0, timeLeft) % 60);
      timerValue.textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    const allContestants = [player, ...rivals].sort((a, b) => b.radius - a.radius).slice(0, 6);
    lbList.innerHTML = allContestants
      .map((c, idx) => {
        const mSize = (c.radius / 22).toFixed(1) + 'm';
        const dangerTag = !c.isPlayer
          ? (c.radius > player.radius * 1.05 ? '⚠️' : (player.radius > c.radius * 1.05 ? '😋' : '⚖️'))
          : '💙';
        return `<div class="lb-row ${c.isPlayer ? 'is-jayce' : ''}">
          <span>#${idx + 1} ${dangerTag} ${c.name}</span>
          <span>${mSize}</span>
        </div>`;
      })
      .join('');
  }

  // ============================================================================
  // MAIN UPDATE LOOP
  // ============================================================================
  function update(dt) {
    if (gameState !== 'playing') return;

    const ws = currentMap.worldSize;
    const halfW = ws / 2 - 70;

    if (camera.shake > 0) {
      camera.shake = Math.max(0, camera.shake - dt * 28);
    }

    // Timer in Rush Mode
    if (selectedMode === 'rush') {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        const ranked = [player, ...rivals].sort((a, b) => b.radius - a.radius);
        const jayceWon = ranked[0].isPlayer;
        endGame(
          jayceWon
            ? `TIME UP! JAYCE FINISHED #1 IN ${currentMap.name.toUpperCase()}!`
            : `TIME UP! ${ranked[0].name} edged out Jayce! Try again!`,
          !jayceWon,
          jayceWon
        );
        return;
      }
    }

    // Grandpa periodic encouragement
    grandpaTimer += dt;
    if (grandpaTimer > 16) {
      grandpaTimer = 0;
      const q = currentMap.grandpaQuotes[Math.floor(Math.random() * currentMap.grandpaQuotes.length)];
      showGrandpaCheer(q);
    }

    // Update drifting clouds & biome ambient particles
    for (const c of clouds) {
      c.x += c.speed * dt;
      if (c.x > ws / 2 + 300) c.x = -ws / 2 - 300;
    }
    for (const ap of ambientParticles) {
      ap.phase += dt * 3;
      ap.x += (ap.vx + Math.sin(ap.phase) * 12) * dt;
      ap.y += ap.vy * dt;
      if (ap.y < -ws / 2) ap.y = ws / 2;
      if (ap.y > ws / 2) ap.y = -ws / 2;
      if (ap.x < -ws / 2) ap.x = ws / 2;
      if (ap.x > ws / 2) ap.x = -ws / 2;
    }

    // Player Respawn or Movement
    let dangerNearby = false;
    if (player.deadTimer > 0) {
      player.deadTimer -= dt;
      const secs = Math.ceil(Math.max(1, player.deadTimer));
      respawnSubtitle.textContent = `Keeping full size! Back in ${secs}... (${player.lives} ${player.lives === 1 ? 'life' : 'lives'} left)`;
      if (player.deadTimer <= 0) {
        player.deadTimer = 0;
        respawnToast.classList.add('hidden');
        // Pick the safest spot far from bigger dinosaurs
        let bestX = currentMap.startX;
        let bestY = currentMap.startY;
        let maxMinDist = -1;
        for (let attempt = 0; attempt < 20; attempt++) {
          const cx = (Math.random() - 0.5) * (ws - 900);
          const cy = (Math.random() - 0.5) * (ws - 900);
          let nearestThreat = Infinity;
          for (const r of rivals) {
            if (r.deadTimer <= 0 && r.radius > player.radius) {
              nearestThreat = Math.min(nearestThreat, Math.hypot(cx - r.x, cy - r.y));
            }
          }
          if (nearestThreat > maxMinDist) {
            maxMinDist = nearestThreat;
            bestX = cx;
            bestY = cy;
          }
        }
        player.x = bestX;
        player.y = bestY;
        player.shieldTimer = 4.5;
        showGrandpaCheer(`"Back at full size, Jayce! Stay sharp—${player.lives} ${player.lives === 1 ? 'life' : 'lives'} left!"`);
      }
    } else {
      if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - dt);
      if (player.turboTimer > 0) {
        player.turboTimer = Math.max(0, player.turboTimer - dt);
        turboVignette.classList.add('active');
        if (Math.hypot(player.vx, player.vy) > 25 && Math.random() < 0.8) {
          particles.push({
            x: player.x - player.dirX * player.radius * 0.55 + (Math.random() - 0.5) * 20,
            y: player.y - player.dirY * player.radius * 0.55 + (Math.random() - 0.5) * 20,
            vx: -player.dirX * 70 + (Math.random() - 0.5) * 45,
            vy: -player.dirY * 70 + (Math.random() - 0.5) * 45,
            r: 5 + Math.random() * 6,
            color: Math.random() < 0.5 ? '#ffea00' : '#00e5ff',
            life: 0.36
          });
        }
      } else {
        turboVignette.classList.remove('active');
      }

      // Check if Jayce is stepping inside a Biome Hazard (slows down unless in Turbo!)
      player.inHazard = false;
      for (const hz of hazards) {
        const nx = (player.x - hz.x) / hz.rx;
        const ny = (player.y - hz.y) / hz.ry;
        if (nx * nx + ny * ny < 0.95) {
          player.inHazard = true;
          break;
        }
      }

      // Player Steering
      let moveX = 0;
      let moveY = 0;
      if (keys['arrowup'] || keys['w']) moveY -= 1;
      if (keys['arrowdown'] || keys['s']) moveY += 1;
      if (keys['arrowleft'] || keys['a']) moveX -= 1;
      if (keys['arrowright'] || keys['d']) moveX += 1;

      if (pointerActive) {
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const dx = pointerScreen.x - cx;
        const dy = pointerScreen.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > 12) {
          const strength = Math.min(1, dist / 110);
          moveX = (dx / dist) * strength;
          moveY = (dy / dist) * strength;
        }
      } else if (moveX !== 0 || moveY !== 0) {
        const len = Math.hypot(moveX, moveY);
        moveX /= len;
        moveY /= len;
      }

      const turboMult = player.turboTimer > 0 ? 1.72 : 1.0;
      const hazardSlow = (player.inHazard && player.turboTimer <= 0) ? 0.58 : 1.0;
      const baseSpeed = (255 + (player.radius - 26) * 1.38) * turboMult * hazardSlow;
      player.vx = moveX * baseSpeed;
      player.vy = moveY * baseSpeed;

      player.x = Math.max(-halfW, Math.min(halfW, player.x + player.vx * dt));
      player.y = Math.max(-halfW, Math.min(halfW, player.y + player.vy * dt));

      const spd = Math.hypot(player.vx, player.vy);
      if (spd > 15) {
        player.dirX = player.vx / spd;
        player.dirY = player.vy / spd;
        player.walkCycle += dt * (player.turboTimer > 0 ? 18 : 11);

        // Footstep dust puffs
        lastChompDust += dt;
        if (lastChompDust > 0.14) {
          lastChompDust = 0;
          particles.push({
            x: player.x - player.dirX * player.radius * 0.4,
            y: player.y + player.radius * 0.25,
            vx: -player.dirX * 22 + (Math.random() - 0.5) * 18,
            vy: -player.dirY * 22 + (Math.random() - 0.5) * 18,
            r: Math.max(3.5, player.radius * 0.14),
            color: player.inHazard ? '#ff6d00' : 'rgba(255, 255, 255, 0.55)',
            life: 0.35
          });
        }
      }

      if (player.chompTimer > 0) player.chompTimer -= dt;
    }

    // Update Smarter, Tougher Rival Dinosaurs!
    rivals.forEach(rival => {
      if (rival.deadTimer > 0) {
        rival.deadTimer -= dt;
        if (rival.deadTimer <= 0) {
          rival.deadTimer = 0;
          const ang = Math.random() * Math.PI * 2;
          const spawnDist = ws * 0.34;
          rival.x = Math.max(-halfW, Math.min(halfW, Math.cos(ang) * spawnDist));
          rival.y = Math.max(-halfW, Math.min(halfW, Math.sin(ang) * spawnDist));
          // Competitive respawn size so mid/late game stays exciting!
          rival.radius = Math.max(
            rival.baseStartRadius,
            player.radius * (0.82 + Math.random() * 0.42)
          );
        }
        return;
      }

      if (rival.turboTimer > 0) rival.turboTimer = Math.max(0, rival.turboTimer - dt);

      let targetX = null;
      let targetY = null;
      rival.stateLabel = 'Hunting Snacks';

      const distToJayce = Math.hypot(player.x - rival.x, player.y - rival.y);
      const canEatJayce =
        player.deadTimer <= 0 &&
        player.shieldTimer <= 0 &&
        rival.radius > player.radius * 1.05;
      const jayceCanEatRival =
        player.deadTimer <= 0 &&
        player.radius > rival.radius * 1.05;

      // 1. Panic and flee if Jayce is bigger & close!
      if (jayceCanEatRival && distToJayce < 420 + player.radius * 1.2) {
        targetX = rival.x - (player.x - rival.x) * 1.5;
        targetY = rival.y - (player.y - rival.y) * 1.5;
        rival.stateLabel = 'FLEEING';
      }
      // 2. Aggressively chase Jayce (with predictive steering!) if bigger & within aggro range
      else if (canEatJayce && distToJayce < currentMap.rivalAggroRange + rival.radius * 1.4) {
        // Predictive lead targeting makes dodging genuinely thrilling!
        const leadTime = Math.min(0.42, distToJayce / 550);
        targetX = player.x + player.vx * leadTime;
        targetY = player.y + player.vy * leadTime;
        rival.stateLabel = 'CHASING';
        if (distToJayce < 360 + rival.radius * 1.4) {
          dangerNearby = true;
        }
      }
      // 3. Guardians stay roughly near the Boss Landmark unless chasing Jayce!
      else if (rival.isGuardian && Math.hypot(rival.x - currentMap.bossX, rival.y - currentMap.bossY) > 950) {
        targetX = currentMap.bossX + (Math.random() - 0.5) * 300;
        targetY = currentMap.bossY + (Math.random() - 0.5) * 300;
        rival.stateLabel = 'GUARDING';
      }
      // 4. Smart foraging: seek smaller Rival Dinos or highest-value edible items nearby!
      else {
        let bestScore = -Infinity;
        // Check smaller rival dinos as high-value prey
        for (const other of rivals) {
          if (other === rival || other.deadTimer > 0) continue;
          if (rival.radius > other.radius * 1.1) {
            const d = Math.hypot(other.x - rival.x, other.y - rival.y);
            if (d < 650) {
              const sc = (other.radius * 4.5) / (d + 90);
              if (sc > bestScore) {
                bestScore = sc;
                targetX = other.x;
                targetY = other.y;
              }
            }
          }
        }
        // Scan edible world objects by growth-value / distance so big dinos eat trucks & houses!
        for (let i = 0; i < worldObjects.length; i++) {
          const obj = worldObjects[i];
          if (obj.eaten || obj.beingSucked || obj.type.id === 'boss_landmark') continue;
          if (obj.type.isTurbo && !currentMap.rivalsStealTurbo) continue;
          if (rival.radius >= obj.type.minRadius) {
            const d = Math.hypot(obj.x - rival.x, obj.y - rival.y);
            if (d > 1100) continue;
            const valueWeight = obj.type.isTurbo ? 8.5 : (obj.type.growth * 3.5);
            const sc = valueWeight / (d + 80);
            if (sc > bestScore) {
              bestScore = sc;
              targetX = obj.x;
              targetY = obj.y;
            }
          }
        }
      }

      if (targetX !== null && targetY !== null) {
        const dx = targetX - rival.x;
        const dy = targetY - rival.y;
        const d = Math.hypot(dx, dy) || 1;
        const modeSpeed = rival.stateLabel === 'CHASING'
          ? currentMap.rivalChaseSpeedMult
          : currentMap.rivalSpeedMult;
        const rTurbo = rival.turboTimer > 0 ? 1.55 : 1.0;
        const rSpeed = (220 + (rival.radius - 25) * 1.28) * modeSpeed * rival.speedBonus * rTurbo;
        rival.vx = (dx / d) * rSpeed;
        rival.vy = (dy / d) * rSpeed;
        rival.dirX = dx / d;
        rival.dirY = dy / d;
        rival.x = Math.max(-halfW, Math.min(halfW, rival.x + rival.vx * dt));
        rival.y = Math.max(-halfW, Math.min(halfW, rival.y + rival.vy * dt));
        rival.walkCycle += dt * (rival.turboTimer > 0 ? 15 : 10);
      }

      if (rival.chompTimer > 0) rival.chompTimer -= dt;
    });

    // Trigger pulsing red danger vignette when a bigger dino is right on Jayce's tail!
    if (dangerNearby && player.deadTimer <= 0 && player.shieldTimer <= 0) {
      dangerVignette.classList.add('active');
    } else {
      dangerVignette.classList.remove('active');
    }

    // Mutual Character Eating
    checkMuncherCollisions();

    // World Object Suction & Eating
    const activeMunchers = [
      ...(player.deadTimer <= 0 ? [player] : []),
      ...rivals.filter(r => r.deadTimer <= 0)
    ];

    for (const obj of worldObjects) {
      if (obj.eaten) continue;
      obj.wobble += dt * 3.2;

      if (obj.beingSucked && obj.suckTarget) {
        obj.suckProgress += dt * 4.5;
        const target = obj.suckTarget;
        const angle = obj.suckProgress * 8;
        const pull = Math.max(0, 1 - obj.suckProgress);
        obj.x = target.x + (obj.x - target.x) * 0.78 + Math.cos(angle) * 4 * pull;
        obj.y = target.y + (obj.y - target.y) * 0.78 + Math.sin(angle) * 4 * pull;

        if (obj.suckProgress >= 1) {
          obj.eaten = true;
          onObjectEaten(target, obj);
        }
        continue;
      }

      for (const m of activeMunchers) {
        if (!m.isPlayer && obj.type.id === 'boss_landmark') continue;
        if (!m.isPlayer && obj.type.isTurbo && !currentMap.rivalsStealTurbo) continue;
        if (m.radius >= obj.type.minRadius) {
          const dist = Math.hypot(obj.x - m.x, obj.y - m.y);
          const turboRangeBoost = (m.isPlayer && m.turboTimer > 0) ? 1.38 : 1.0;
          const suckRange = (m.radius * 1.15 + obj.radius * 0.44) * turboRangeBoost;
          if (dist < suckRange) {
            obj.beingSucked = true;
            obj.suckTarget = m;
            obj.suckProgress = 0;
            m.chompTimer = 0.34;
            break;
          }
        }
      }
    }

    // Keep the huge world stocked with Tier 1 & Tier 2 snacks + occasional Turbo Treats
    const activeSmall = worldObjects.filter(o => !o.eaten && o.type.tier <= 2).length;
    if (activeSmall < 150) {
      const pool = ITEM_TYPES.filter(t => t.tier === 1 || (Math.random() < 0.25 && t.tier === 2));
      const tType = pool[Math.floor(Math.random() * pool.length)];
      const rx = (Math.random() - 0.5) * (ws - 420);
      const ry = (Math.random() - 0.5) * (ws - 420);
      worldObjects.push(createWorldObject(tType, rx, ry));
    }

    // Update particles, shockwaves, floating texts
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 8);
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y -= 48 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    // Smooth camera follow & dynamic zoom out for huge sizes
    const targetZoom = Math.max(0.24, Math.min(1.02, 38 / (player.radius + 11)));
    camera.zoom += (targetZoom - camera.zoom) * Math.min(1, dt * 4);
    camera.x += (player.x - camera.x) * Math.min(1, dt * 8);
    camera.y += (player.y - camera.y) * Math.min(1, dt * 8);

    grandpaNPC.wavePhase += dt * 5;
    updateHUD();
  }

  function checkMuncherCollisions() {
    if (player.deadTimer <= 0) {
      for (const rival of rivals) {
        if (rival.deadTimer > 0) continue;
        const dist = Math.hypot(rival.x - player.x, rival.y - player.y);

        // Jayce eats smaller Rival Dinosaur!
        if (player.radius > rival.radius * 1.05) {
          if (dist < player.radius * 0.94 + rival.radius * 0.34) {
            onJayceAteRivalDino(rival);
          }
        }
        // Bigger Rival Dinosaur eats Jayce!
        else if (rival.radius > player.radius * 1.05 && player.shieldTimer <= 0) {
          if (dist < rival.radius * 0.92 + player.radius * 0.32) {
            onRivalDinoAteJayce(rival);
            break;
          }
        }
      }
    }

    // Bigger Rival eats smaller Rival!
    for (let i = 0; i < rivals.length; i++) {
      const rA = rivals[i];
      if (rA.deadTimer > 0) continue;
      for (let j = i + 1; j < rivals.length; j++) {
        const rB = rivals[j];
        if (rB.deadTimer > 0) continue;
        const dist = Math.hypot(rA.x - rB.x, rA.y - rB.y);
        if (rA.radius > rB.radius * 1.08 && dist < rA.radius * 0.92) {
          rA.radius += Math.max(2.5, rB.radius * 0.11);
          rA.score += 180;
          rA.chompTimer = 0.45;
          rB.deadTimer = 5.5;
        } else if (rB.radius > rA.radius * 1.08 && dist < rB.radius * 0.92) {
          rB.radius += Math.max(2.5, rA.radius * 0.11);
          rB.score += 180;
          rB.chompTimer = 0.45;
          rA.deadTimer = 5.5;
        }
      }
    }
  }

  function onJayceAteRivalDino(rival) {
    sfx.levelUp();
    sfx.chomp(0.65);
    player.chompTimer = 0.45;
    camera.shake = Math.max(camera.shake, 11);

    const oldTier = getTierForRadius(player.radius).tier;
    player.radius += Math.max(4.5, rival.radius * 0.18) * currentMap.playerGrowthMult;
    player.score += 350;
    player.itemsEaten++;
    player.favoriteTreatsEaten++;
    player.dinosEaten++;
    player.eatenCounts['babydino'] = (player.eatenCounts['babydino'] || 0) + 1;

    shockwaves.push({ x: rival.x, y: rival.y, r: rival.radius, maxR: rival.radius * 3.2, color: '#00e676', life: 0.45 });

    const burstColors = ['#00e676', '#ffca28', '#00e5ff', '#ffffff'];
    for (let i = 0; i < 22; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 170;
      particles.push({
        x: rival.x,
        y: rival.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 6 + Math.random() * 7,
        color: burstColors[i % burstColors.length],
        life: 0.7 + Math.random() * 0.3
      });
    }

    floatingTexts.push({
      x: rival.x,
      y: rival.y - player.radius,
      text: `🦖 CHOMPED ${rival.name.toUpperCase()}! +350 YUM!`,
      color: '#00e676',
      life: 1.5
    });

    showGrandpaCheer(`"BOOM!! Jayce outgrew ${rival.name} and swallowed him whole!"`);
    rival.deadTimer = 6.0;

    const newTierObj = getTierForRadius(player.radius);
    if (newTierObj.tier > oldTier) {
      player.tier = newTierObj.tier;
      showLevelUp(newTierObj);
    } else {
      updateEdibleGuide();
    }
  }

  function onRivalDinoAteJayce(rival) {
    sfx.roar();
    camera.shake = 18;
    rival.chompTimer = 0.55;
    rival.radius += 2.2;
    rival.score += 200;

    shockwaves.push({ x: player.x, y: player.y, r: player.radius, maxR: rival.radius * 2.8, color: '#ff1744', life: 0.5 });

    const burstColors = ['#ff5252', '#ffca28', '#00b0ff', '#ffffff'];
    for (let i = 0; i < 20; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 160;
      particles.push({
        x: player.x,
        y: player.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 6 + Math.random() * 6,
        color: burstColors[i % burstColors.length],
        life: 0.65 + Math.random() * 0.3
      });
    }

    // Jayce keeps 100% of his size! 3 Strikes and you're out!
    player.strikes++;
    player.lives = Math.max(0, 3 - player.strikes);
    pointerActive = false;
    joystickOrigin = null;
    dangerVignette.classList.remove('active');
    turboVignette.classList.remove('active');
    updateHUD();

    if (player.lives <= 0) {
      player.deadTimer = 999;
      respawnTitle.textContent = `🦖 STRIKE 3 — YOU'RE OUT!`;
      respawnSubtitle.textContent = `Chomped 3 times in ${currentMap.shortName}!`;
      respawnToast.classList.remove('hidden');
      setTimeout(() => {
        respawnToast.classList.add('hidden');
        endGame(`3 Strikes & You're Out! ${rival.name} caught Jayce for the 3rd time!`, true, false);
      }, 2200);
      return;
    }

    player.deadTimer = 3.0;
    respawnTitle.textContent = `🦖 STRIKE ${player.strikes} OF 3! CHOMPED BY ${rival.name.toUpperCase()}!`;
    respawnSubtitle.textContent = `Keeping full size! Back in 3... (${player.lives} ${player.lives === 1 ? 'life' : 'lives'} left)`;
    respawnToast.classList.remove('hidden');

    showGrandpaCheer(`"Strike ${player.strikes}! You kept all your size—${player.lives} ${player.lives === 1 ? 'life' : 'lives'} left!"`);
  }

  function onObjectEaten(muncher, obj) {
    const modeMult = selectedMode === 'dinofrenzy' ? 1.25 : 1.0;
    const oldTier = getTierForRadius(muncher.radius).tier;

    const sizeDamp = Math.max(0.32, 34 / (muncher.radius + 8));
    const mapFactor = muncher.isPlayer ? currentMap.playerGrowthMult : currentMap.rivalGrowthMult;
    muncher.radius += obj.type.growth * modeMult * sizeDamp * mapFactor;
    muncher.score += obj.type.points;

    if (!muncher.isPlayer) {
      if (obj.type.isTurbo) {
        muncher.turboTimer = 5.0;
      }
      return;
    }

    player.itemsEaten++;
    if (obj.type.isFavorite) player.favoriteTreatsEaten++;
    player.eatenCounts[obj.type.id] = (player.eatenCounts[obj.type.id] || 0) + 1;

    if (obj.type.tier >= 4) {
      camera.shake = Math.max(camera.shake, obj.type.tier * 2.2);
    }

    if (obj.type.isTurbo) {
      player.turboTimer = 6.5;
      sfx.turbo();
      shockwaves.push({ x: player.x, y: player.y, r: player.radius, maxR: player.radius * 3.0, color: '#00e5ff', life: 0.45 });
      floatingTexts.push({
        x: player.x,
        y: player.y - player.radius * 1.25,
        text: `⚡ TURBO MODE ACTIVATED! ⚡`,
        color: '#ffea00',
        life: 1.45
      });
      showGrandpaCheer('"⚡ TURBO TREAT! Zoom past those big dinos, Jayce!"');
    } else {
      sfx.chomp(28 / player.radius);
    }

    const burstColors = ['#00e5ff', '#ffca28', '#66bb6a', '#ff7043', '#ffffff'];
    const pCount = obj.type.tier >= 4 ? 16 : 9;
    for (let i = 0; i < pCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 120;
      particles.push({
        x: obj.x,
        y: obj.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 4 + Math.random() * 5,
        color: burstColors[i % burstColors.length],
        life: 0.45 + Math.random() * 0.25
      });
    }

    floatingTexts.push({
      x: player.x + (Math.random() - 0.5) * 30,
      y: player.y - player.radius * 0.85,
      text: `${obj.type.emoji} +${obj.type.points}`,
      color: obj.type.isFavorite ? '#ffca28' : '#00e5ff',
      life: 1.0
    });

    const newTierObj = getTierForRadius(player.radius);
    if (newTierObj.tier > oldTier) {
      player.tier = newTierObj.tier;
      showLevelUp(newTierObj);
    }

    // VICTORY: Jayce ate this Map's Boss Landmark!
    if (obj.type.id === 'boss_landmark') {
      sfx.victory();
      camera.shake = 22;
      shockwaves.push({ x: obj.x, y: obj.y, r: obj.radius, maxR: obj.radius * 4.5, color: '#ffca28', life: 0.8 });
      setTimeout(() => {
        endGame(`JAYCE GOBBLED UP ${currentMap.bossName}!`, false, true);
      }, 750);
    }
  }

  function endGame(subtitleText, isLoss = false, mapCleared = false) {
    gameState = 'ended';
    if (isLoss) sfx.roar();
    else sfx.victory();

    hud.classList.add('hidden');
    minimapWrap.classList.add('hidden');
    edibleGuide.classList.add('hidden');
    grandpaBanner.classList.add('hidden');
    respawnToast.classList.add('hidden');
    dangerVignette.classList.remove('active');
    turboVignette.classList.remove('active');
    endScreen.classList.remove('hidden');

    // Handle Progression Unlocking!
    let newlyUnlockedMap = null;
    if (mapCleared) {
      if (!progress.clearedMaps.includes(currentMap.id)) {
        progress.clearedMaps.push(currentMap.id);
      }
      if (currentMap.index + 1 < MAPS.length && progress.unlockedMapIndex < currentMap.index + 1) {
        progress.unlockedMapIndex = currentMap.index + 1;
        newlyUnlockedMap = MAPS[progress.unlockedMapIndex];
      }
      saveProgress();
    }

    document.getElementById('victory-emoji').textContent = isLoss
      ? '🦖'
      : (currentMap.index === MAPS.length - 1 ? '👑' : '🏆');

    document.getElementById('victory-title').textContent = isLoss
      ? '3 STRIKES — GAME OVER!'
      : (currentMap.index === MAPS.length - 1
          ? 'GRAND CHAMPION OF ALL 4 WORLDS!'
          : `MAP ${currentMap.index + 1} CLEARED!`);

    document.getElementById('victory-subtitle').textContent = subtitleText;

    // Show Unlock Banner & Next Map Button!
    if (newlyUnlockedMap) {
      unlockBanner.textContent = `🔓 NEW MAP UNLOCKED: ${newlyUnlockedMap.emoji} ${newlyUnlockedMap.name.toUpperCase()}!`;
      unlockBanner.classList.remove('hidden');
    } else if (mapCleared && currentMap.index === MAPS.length - 1) {
      unlockBanner.textContent = `⭐ ALL 4 WORLDS CONQUERED! JAYCE IS THE ULTIMATE MUNCH KING! ⭐`;
      unlockBanner.classList.remove('hidden');
    } else {
      unlockBanner.classList.add('hidden');
    }

    if (mapCleared && currentMap.index + 1 < MAPS.length) {
      const nextM = MAPS[currentMap.index + 1];
      btnNextMap.textContent = `${nextM.emoji} NEXT: ${nextM.shortName.toUpperCase()} ➔`;
      btnNextMap.classList.remove('hidden');
    } else {
      btnNextMap.classList.add('hidden');
    }

    document.getElementById('stat-score').textContent = player.score.toLocaleString();
    document.getElementById('stat-eaten').textContent = player.itemsEaten;
    document.getElementById('stat-size').textContent = `${(player.radius / 22).toFixed(1)}m`;
    document.getElementById('stat-dinos').textContent = player.dinosEaten;

    const breakdownEl = document.getElementById('eaten-breakdown');
    breakdownEl.innerHTML = '';
    const bossType = getBossItemType(currentMap);
    [...ITEM_TYPES, bossType].forEach(t => {
      const cnt = player.eatenCounts[t.id] || 0;
      if (cnt > 0) {
        const pill = document.createElement('div');
        pill.className = 'edible-chip';
        pill.style.background = '#e3f2fd';
        pill.style.color = '#0d47a1';
        pill.style.border = '2px solid #90caf9';
        pill.innerHTML = `${t.emoji} <strong>${cnt}x</strong> ${t.name}`;
        breakdownEl.appendChild(pill);
      }
    });
  }

  // ============================================================================
  // RENDERING (Rich Procedural Textures, 2.5D Extruded Props, Lighting & Radar)
  // ============================================================================
  function isInView(x, y, margin) {
    const halfViewW = (canvas.width / 2) / camera.zoom + margin;
    const halfViewH = (canvas.height / 2) / camera.zoom + margin;
    return Math.abs(x - camera.x) <= halfViewW && Math.abs(y - camera.y) <= halfViewH;
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = currentMap.skyTint;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    const shakeX = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;
    const shakeY = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;

    ctx.translate(canvas.width / 2 + shakeX, canvas.height / 2 + shakeY);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);

    drawWorldGround();
    drawBiomeHazards();

    // Depth-sorted 2.5D render list (with viewport culling for silky 60 FPS!)
    const renderList = [];

    for (const obj of worldObjects) {
      if (!obj.eaten && isInView(obj.x, obj.y, obj.radius * 2.4 + 140)) {
        renderList.push({ kind: 'object', y: obj.y, obj });
      }
    }

    if (isInView(grandpaNPC.x, grandpaNPC.y, 180)) {
      renderList.push({ kind: 'grandpa', y: grandpaNPC.y });
    }

    if (player && player.deadTimer <= 0) {
      renderList.push({ kind: 'muncher', y: player.y, muncher: player });
    }
    for (const r of rivals) {
      if (r.deadTimer <= 0 && isInView(r.x, r.y, r.radius * 2.5 + 160)) {
        renderList.push({ kind: 'muncher', y: r.y, muncher: r });
      }
    }

    renderList.sort((a, b) => a.y - b.y);

    for (const item of renderList) {
      if (item.kind === 'object') {
        drawWorldObject(item.obj);
      } else if (item.kind === 'grandpa') {
        drawGrandpa(grandpaNPC);
      } else if (item.kind === 'muncher') {
        if (item.muncher.isPlayer) {
          drawCartoonJayce(item.muncher);
        } else {
          drawRivalDinoMuncher(item.muncher);
        }
      }
    }

    // Shockwave Rings (Additive Glow)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const sw of shockwaves) {
      ctx.globalAlpha = Math.max(0, sw.life * 1.4);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Particles
    for (const p of particles) {
      if (!isInView(p.x, p.y, 50)) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life * 1.5);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Biome Ambient Atmosphere (Butterflies, Fireflies, Sea Spray, Rising Volcano Embers)
    drawBiomeAtmosphere();

    // Soft Drifting Cloud Shadows Overhead
    drawCloudShadows();

    // Floating "+YUM" Score Texts
    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.font = '900 24px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#0d47a1';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Boss Compass Arrow around Jayce
    if (player && player.deadTimer <= 0 && bossLandmarkObj && !bossLandmarkObj.eaten) {
      drawBossCompass();
    }

    ctx.restore();

    // Warm Sunlight / Biome Lighting Wash over Screen
    drawScreenLighting();

    if (pointerActive && gameState === 'playing' && player && player.deadTimer <= 0) {
      drawTouchJoystick();
    }

    // Live Mini-Map Radar
    if (gameState === 'playing' && mmCtx) {
      renderMinimap();
    }
  }

  function drawWorldGround() {
    const ws = currentMap.worldSize;
    const half = ws / 2;
    const patterns = buildBiomePatterns(currentMap.id);

    // Seamless Procedural Ground Texture
    ctx.fillStyle = patterns.groundPattern;
    ctx.fillRect(-half, -half, ws, ws);

    // Boardwalk Ocean Wings on East & West coasts!
    if (currentMap.id === 'boardwalk') {
      const waveOff = Math.sin(performance.now() * 0.0025) * 14;
      ctx.fillStyle = '#0288d1';
      ctx.fillRect(-half, -half, 260 + waveOff, ws);
      ctx.fillRect(half - 260 - waveOff, -half, 260 + waveOff, ws);

      ctx.fillStyle = 'rgba(225, 245, 254, 0.72)';
      ctx.fillRect(-half + 248 + waveOff, -half, 18, ws);
      ctx.fillRect(half - 266 - waveOff, -half, 18, ws);
    }

    // Roads / Trails Network scaled to World Size
    const roadW = 260;
    ctx.fillStyle = patterns.roadPattern;
    // Main North-South Avenue
    ctx.fillRect(-roadW / 2, currentMap.bossY - 120, roadW, currentMap.startY - currentMap.bossY + 340);
    // 3 East-West Boulevards
    const crossYs = [-half * 0.42, 0, half * 0.42];
    crossYs.forEach(cy => {
      ctx.fillRect(-half + 180, cy - 95, ws - 360, 190);
    });

    // Crisp Curbs & Road Markings
    ctx.strokeStyle = currentMap.id === 'volcanocity' ? '#ff6d00' : (currentMap.id === 'boardwalk' ? '#6d4c41' : '#eceff1');
    ctx.lineWidth = 6;
    ctx.strokeRect(-roadW / 2, currentMap.bossY - 120, roadW, currentMap.startY - currentMap.bossY + 340);

    // Center Dashed Guide Path toward the Boss Landmark
    ctx.strokeStyle = currentMap.id === 'volcanocity' ? '#ffea00' : '#29b6f6';
    ctx.lineWidth = 8;
    ctx.setLineDash([32, 24]);
    ctx.beginPath();
    ctx.moveTo(0, currentMap.startY + 40);
    ctx.lineTo(0, currentMap.bossY + 260);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ornate Boss Landmark Plaza
    const plazaColors = {
      snacktown: { fill: '#bbdefb', border: '#1565c0' },
      dinojungle: { fill: '#a1887f', border: '#ffca28' },
      boardwalk: { fill: '#b3e5fc', border: '#01579b' },
      volcanocity: { fill: '#37474f', border: '#ff6d00' }
    };
    const pc = plazaColors[currentMap.id] || plazaColors.snacktown;
    ctx.fillStyle = pc.fill;
    ctx.strokeStyle = pc.border;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(currentMap.bossX - 420, currentMap.bossY - 280, 840, 560, 48);
    ctx.fill();
    ctx.stroke();

    // Glowing Concentric Plaza Ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(currentMap.bossX, currentMap.bossY, 340, 210, 0, 0, Math.PI * 2);
    ctx.stroke();

    // World Border Wall
    ctx.strokeStyle = currentMap.id === 'volcanocity' ? '#ff3d00' : '#0d47a1';
    ctx.lineWidth = 24;
    ctx.strokeRect(-half, -half, ws, ws);
  }

  function drawBiomeHazards() {
    const now = performance.now() * 0.003;
    for (const hz of hazards) {
      if (!isInView(hz.x, hz.y, hz.rx + 40)) continue;
      ctx.save();
      ctx.translate(hz.x, hz.y);

      if (hz.type === 'tar') {
        // Bubbling Jurassic Tar Pit
        ctx.fillStyle = '#1c1917';
        ctx.strokeStyle = '#5d4037';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.rx, hz.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glossy tar bubbles
        const bPop = (Math.sin(now * 2 + hz.phase) + 1) * 0.5;
        ctx.fillStyle = '#3e2723';
        ctx.beginPath();
        ctx.arc(-hz.rx * 0.28, -hz.ry * 0.12, 8 + bPop * 8, 0, Math.PI * 2);
        ctx.arc(hz.rx * 0.25, hz.ry * 0.2, 6 + (1 - bPop) * 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.ellipse(-hz.rx * 0.2, -hz.ry * 0.28, hz.rx * 0.35, hz.ry * 0.14, -0.15, 0, Math.PI * 2);
        ctx.fill();
      } else if (hz.type === 'lava') {
        // Glowing Magma Pool
        const pulse = 1 + Math.sin(now * 2.5 + hz.phase) * 0.06;
        const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, hz.rx * pulse);
        grad.addColorStop(0, '#fff59d');
        grad.addColorStop(0.45, '#ff9100');
        grad.addColorStop(0.85, '#dd2c00');
        grad.addColorStop(1, '#3e2723');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.rx * pulse, hz.ry * pulse, 0, 0, Math.PI * 2);
        ctx.fill();

        // Additive magma bloom
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255, 110, 0, 0.25)';
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.rx * 1.25, hz.ry * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (hz.type === 'tidepool') {
        // Swirling Ocean Tide Pool
        const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, hz.rx);
        grad.addColorStop(0, '#00b0ff');
        grad.addColorStop(0.75, '#0277bd');
        grad.addColorStop(1, 'rgba(225, 245, 254, 0.85)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.rx, hz.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Muddy Park Puddle
        ctx.fillStyle = 'rgba(109, 76, 65, 0.72)';
        ctx.strokeStyle = 'rgba(78, 52, 46, 0.8)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.rx, hz.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Subtle slow warning icon
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = '900 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.fillText(hz.type === 'lava' ? '🔥 SLOW LAVA' : (hz.type === 'tar' ? '🫧 STICKY TAR' : '💧 SLOW'), 0, 4);
      ctx.restore();
    }
  }

  function drawBiomeAtmosphere() {
    const kind = currentMap.ambientParticle;
    ctx.save();
    if (kind === 'firefly' || kind === 'ember') {
      ctx.globalCompositeOperation = 'lighter';
    }
    for (const ap of ambientParticles) {
      if (!isInView(ap.x, ap.y, 40)) continue;
      const glow = 0.55 + Math.sin(ap.phase) * 0.45;
      if (kind === 'ember') {
        ctx.fillStyle = `rgba(255, 145, 0, ${glow})`;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, ap.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'firefly') {
        ctx.fillStyle = `rgba(204, 255, 144, ${glow})`;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, ap.size * 1.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'seaspray') {
        ctx.fillStyle = `rgba(225, 245, 254, ${glow * 0.7})`;
        ctx.beginPath();
        ctx.arc(ap.x, ap.y, ap.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Tiny golden sun motes / butterflies in Sunny Snack Town
        ctx.fillStyle = `rgba(255, 245, 157, ${glow * 0.85})`;
        ctx.beginPath();
        ctx.ellipse(ap.x - 3, ap.y, ap.size, ap.size * 0.6, Math.sin(ap.phase * 3), 0, Math.PI * 2);
        ctx.ellipse(ap.x + 3, ap.y, ap.size, ap.size * 0.6, -Math.sin(ap.phase * 3), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawCloudShadows() {
    ctx.save();
    ctx.fillStyle = currentMap.id === 'volcanocity' ? 'rgba(15, 10, 14, 0.16)' : 'rgba(13, 45, 85, 0.08)';
    for (const c of clouds) {
      if (!isInView(c.x, c.y, c.rx + 60)) continue;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + c.rx * 0.45, c.y - c.ry * 0.2, c.rx * 0.65, c.ry * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawScreenLighting() {
    // Dynamic Directional Sun/Volcano Ambient Glow over the Viewport
    ctx.save();
    if (currentMap.id === 'volcanocity') {
      const g = ctx.createRadialGradient(canvas.width * 0.5, canvas.height * 0.2, 60, canvas.width * 0.5, canvas.height * 0.5, canvas.width * 0.8);
      g.addColorStop(0, 'rgba(255, 110, 0, 0.09)');
      g.addColorStop(1, 'rgba(10, 5, 18, 0.28)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (currentMap.id === 'dinojungle') {
      const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      g.addColorStop(0, 'rgba(255, 245, 157, 0.1)');
      g.addColorStop(1, 'rgba(0, 50, 20, 0.18)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      g.addColorStop(0, 'rgba(255, 253, 231, 0.12)');
      g.addColorStop(1, 'rgba(13, 71, 161, 0.08)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.restore();
  }

  // ============================================================================
  // UPGRADED CARTOON JAYCE CHARACTER RENDERER
  // ============================================================================
  function drawCartoonJayce(p) {
    const r = p.radius;
    const scale = r / 30;
    const bob = Math.sin(p.walkCycle) * 3.8 * scale;
    const isChomping = p.chompTimer > 0;

    ctx.save();
    ctx.translate(p.x, p.y);

    // 1. GLOWING BLUE HOLE.IO MUNCH VORTEX + DYNAMIC LIGHT BLOOM
    const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.05;
    const ringGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.18 * pulse);
    if (p.turboTimer > 0) {
      ringGrad.addColorStop(0, 'rgba(255, 234, 0, 0.9)');
      ringGrad.addColorStop(0.55, 'rgba(0, 229, 255, 0.72)');
      ringGrad.addColorStop(0.92, 'rgba(0, 176, 255, 0.95)');
      ringGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
    } else {
      ringGrad.addColorStop(0, 'rgba(13, 71, 161, 0.88)');
      ringGrad.addColorStop(0.62, 'rgba(0, 176, 255, 0.58)');
      ringGrad.addColorStop(0.92, 'rgba(0, 229, 255, 0.92)');
      ringGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
    }

    ctx.fillStyle = ringGrad;
    ctx.beginPath();
    ctx.ellipse(0, 6 * scale, r * 1.18 * pulse, r * 0.88 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Directional Drop Shadow under Jayce
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(8 * scale, 10 * scale, 18 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, 6 * scale);
    ctx.scale(1, 0.76);
    ctx.rotate(performance.now() * (p.turboTimer > 0 ? 0.007 : 0.0028));
    ctx.strokeStyle = p.turboTimer > 0 ? '#ffea00' : '#ffffff';
    ctx.lineWidth = Math.max(2, 3.2 * scale);
    ctx.setLineDash([12 * scale, 10 * scale]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.04, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 2. CAPE OR DINO TAIL
    if (p.outfit === 'superblue') {
      const capeWave = Math.sin(performance.now() * 0.012 + p.walkCycle) * 6 * scale;
      const capeGrad = ctx.createLinearGradient(0, -18 * scale, 0, 12 * scale);
      capeGrad.addColorStop(0, '#00b0ff');
      capeGrad.addColorStop(1, '#0d47a1');
      ctx.fillStyle = capeGrad;
      ctx.strokeStyle = '#0d47a1';
      ctx.lineWidth = 2.2 * scale;
      ctx.beginPath();
      ctx.moveTo(-12 * scale, -18 * scale + bob);
      ctx.lineTo(12 * scale, -18 * scale + bob);
      ctx.lineTo(23 * scale + capeWave, 11 * scale + bob);
      ctx.lineTo(-23 * scale + capeWave, 11 * scale + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.outfit === 'dino') {
      const tailWag = Math.sin(p.walkCycle * 1.2) * 7 * scale;
      ctx.fillStyle = '#1e88e5';
      ctx.strokeStyle = '#0d47a1';
      ctx.lineWidth = 2.2 * scale;
      ctx.beginPath();
      ctx.moveTo(0, -4 * scale + bob);
      ctx.quadraticCurveTo(26 * scale, 4 * scale + tailWag, 35 * scale, -9 * scale + tailWag);
      ctx.quadraticCurveTo(22 * scale, -15 * scale + tailWag, 0, -12 * scale + bob);
      ctx.fill();
      ctx.stroke();
    }

    // 3. RUNNING LEGS & SPORTY BLUE SNEAKERS
    const legSwing = Math.sin(p.walkCycle) * 7.5 * scale;
    ctx.fillStyle = '#1565c0';
    ctx.beginPath();
    ctx.roundRect(-11 * scale, -4 * scale + legSwing * 0.4, 8 * scale, 11 * scale, 4 * scale);
    ctx.roundRect(3 * scale, -4 * scale - legSwing * 0.4, 8 * scale, 11 * scale, 4 * scale);
    ctx.fill();

    ctx.fillStyle = '#00b0ff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.ellipse(-7 * scale, 8 * scale + legSwing * 0.5, 6.8 * scale, 4.4 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(7 * scale, 8 * scale - legSwing * 0.5, 6.8 * scale, 4.4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4. TORSO / T-SHIRT WITH GRADIENT SHADING
    ctx.save();
    ctx.translate(0, bob);

    const shirtGrad = ctx.createLinearGradient(-15 * scale, -25 * scale, 15 * scale, 0);
    if (p.outfit === 'champion') {
      shirtGrad.addColorStop(0, '#eceff1');
      shirtGrad.addColorStop(1, '#b0bec5');
      ctx.strokeStyle = '#455a64';
    } else if (p.outfit === 'superblue') {
      shirtGrad.addColorStop(0, '#2979ff');
      shirtGrad.addColorStop(1, '#0d47a1');
      ctx.strokeStyle = '#0a2d6e';
    } else {
      shirtGrad.addColorStop(0, '#42a5f5');
      shirtGrad.addColorStop(1, '#1565c0');
      ctx.strokeStyle = '#0d47a1';
    }
    ctx.fillStyle = shirtGrad;
    ctx.lineWidth = 2.4 * scale;

    ctx.beginPath();
    ctx.roundRect(-15 * scale, -25 * scale, 30 * scale, 24 * scale, 8 * scale);
    ctx.fill();
    ctx.stroke();

    const armSwing = Math.cos(p.walkCycle) * 5.5 * scale;
    ctx.fillStyle = shirtGrad;
    ctx.beginPath();
    ctx.roundRect(-22 * scale, -23 * scale + armSwing, 8 * scale, 12 * scale, 4 * scale);
    ctx.roundRect(14 * scale, -23 * scale - armSwing, 8 * scale, 12 * scale, 4 * scale);
    ctx.fill();
    ctx.stroke();

    // Sleeve badge
    ctx.fillStyle = '#0d47a1';
    ctx.beginPath();
    ctx.arc(-18 * scale, -16 * scale + armSwing, 2.3 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e53935';
    ctx.beginPath();
    ctx.arc(-17.3 * scale, -16 * scale + armSwing, 1.1 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Hands
    ctx.fillStyle = '#ffccb3';
    ctx.beginPath();
    ctx.arc(-18 * scale, -9 * scale + armSwing, 4.3 * scale, 0, Math.PI * 2);
    ctx.arc(18 * scale, -9 * scale - armSwing, 4.3 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Chest Emblem
    ctx.fillStyle = p.outfit === 'superblue' ? '#ffca28' : '#26899e';
    ctx.beginPath();
    ctx.roundRect(-9.5 * scale, -21 * scale, 19 * scale, 15 * scale, 3 * scale);
    ctx.fill();

    ctx.fillStyle = p.outfit === 'superblue' ? '#0d47a1' : '#ffffff';
    ctx.font = `900 ${Math.round(11 * scale)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('J', 0, -13.2 * scale);

    // 5. JAYCE'S CARTOON HEAD WITH 3D SHADING
    const headY = -41 * scale;
    const headR = 20.5 * scale;

    if (p.outfit === 'dino') {
      ctx.fillStyle = '#ffca28';
      ctx.strokeStyle = '#f57f17';
      ctx.lineWidth = 1.8 * scale;
      for (let a = -0.9; a <= 0.9; a += 0.45) {
        const sx = Math.sin(a) * (headR + 3 * scale);
        const sy = headY - Math.cos(a) * (headR + 3 * scale);
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Ears
    ctx.fillStyle = '#ffbfa0';
    ctx.strokeStyle = '#d98c6c';
    ctx.lineWidth = 1.8 * scale;
    ctx.beginPath();
    ctx.ellipse(-headR + 1 * scale, headY + 2 * scale, 4.2 * scale, 6 * scale, -0.15, 0, Math.PI * 2);
    ctx.ellipse(headR - 1 * scale, headY + 2 * scale, 4.2 * scale, 6 * scale, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face
    const skinGrad = ctx.createRadialGradient(-5 * scale, headY - 6 * scale, 2 * scale, 0, headY, headR);
    skinGrad.addColorStop(0, '#ffe6d4');
    skinGrad.addColorStop(0.75, '#ffc8a8');
    skinGrad.addColorStop(1, '#f4a882');
    ctx.fillStyle = skinGrad;
    ctx.strokeStyle = '#c47555';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosy Cheeks
    ctx.fillStyle = 'rgba(255, 95, 115, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-11.5 * scale, headY + 4.5 * scale, 5.2 * scale, 3.4 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(11.5 * scale, headY + 4.5 * scale, 5.2 * scale, 3.4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    const lookX = p.dirX * 1.8 * scale;
    const lookY = p.dirY * 1.4 * scale;
    [-7.2 * scale, 7.2 * scale].forEach(ex => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#5d4037';
      ctx.lineWidth = 1.5 * scale;
      ctx.beginPath();
      ctx.ellipse(ex, headY - 1.5 * scale, 4.6 * scale, 5.1 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#6d4c2b';
      ctx.beginPath();
      ctx.arc(ex + lookX, headY - 1.5 * scale + lookY, 2.9 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1b1109';
      ctx.beginPath();
      ctx.arc(ex + lookX, headY - 1.5 * scale + lookY, 1.5 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + lookX - 1 * scale, headY - 2.8 * scale + lookY, 1.15 * scale, 0, Math.PI * 2);
      ctx.fill();
    });

    // Eyebrows
    ctx.strokeStyle = '#9c7338';
    ctx.lineWidth = 2.2 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11 * scale, headY - 8 * scale);
    ctx.quadraticCurveTo(-7 * scale, headY - 10 * scale, -3.5 * scale, headY - 8.2 * scale);
    ctx.moveTo(3.5 * scale, headY - 8.2 * scale);
    ctx.quadraticCurveTo(7 * scale, headY - 10 * scale, 11 * scale, headY - 8 * scale);
    ctx.stroke();

    // Nose
    ctx.fillStyle = '#f29c79';
    ctx.beginPath();
    ctx.ellipse(0, headY + 2.2 * scale, 2.6 * scale, 2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smile or Chomp mouth
    const mouthY = headY + 7.5 * scale;
    if (isChomping) {
      ctx.fillStyle = '#880e4f';
      ctx.strokeStyle = '#b71c1c';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.ellipse(0, mouthY + 2 * scale, 10.5 * scale, 7.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-7.5 * scale, mouthY - 4.5 * scale, 15 * scale, 4 * scale, 1.5 * scale);
      ctx.fill();
    } else {
      ctx.fillStyle = '#880e4f';
      ctx.strokeStyle = '#b95b46';
      ctx.lineWidth = 1.8 * scale;
      ctx.beginPath();
      ctx.arc(0, mouthY - 1 * scale, 9.2 * scale, 0.12, Math.PI - 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.rect(-7.2 * scale, mouthY - 0.5 * scale, 14.4 * scale, 3.6 * scale);
      ctx.fill();
    }

    // 6. SANDY-BLONDE HAIR WITH SUNLIGHT HIGHLIGHT
    const hairGrad = ctx.createLinearGradient(0, headY - headR - 6 * scale, 0, headY - 4 * scale);
    hairGrad.addColorStop(0, '#e3ba6a');
    hairGrad.addColorStop(0.55, '#bd8e3f');
    hairGrad.addColorStop(1, '#8c6222');

    ctx.fillStyle = hairGrad;
    ctx.strokeStyle = '#6d4a17';
    ctx.lineWidth = 1.8 * scale;

    ctx.beginPath();
    ctx.moveTo(-headR + 1 * scale, headY - 3 * scale);
    ctx.quadraticCurveTo(-headR - 1 * scale, headY - headR + 1 * scale, -6 * scale, headY - headR - 3 * scale);
    ctx.quadraticCurveTo(4 * scale, headY - headR - 5 * scale, headR - 1 * scale, headY - 3 * scale);
    ctx.lineTo(13 * scale, headY - 9 * scale);
    ctx.lineTo(9 * scale, headY - 5.5 * scale);
    ctx.lineTo(5 * scale, headY - 10.5 * scale);
    ctx.lineTo(1 * scale, headY - 5.5 * scale);
    ctx.lineTo(-4 * scale, headY - 10.5 * scale);
    ctx.lineTo(-8 * scale, headY - 6 * scale);
    ctx.lineTo(-13 * scale, headY - 9.5 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy hair highlight arc
    ctx.strokeStyle = 'rgba(255, 248, 220, 0.55)';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.arc(-3 * scale, headY - headR * 0.55, 8 * scale, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();

    ctx.restore(); // End bob

    // Blue Shield Bubble when respawning
    if (p.shieldTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.9)';
      ctx.fillStyle = 'rgba(0, 176, 255, 0.24)';
      ctx.lineWidth = 4 * scale;
      ctx.beginPath();
      ctx.arc(0, -24 * scale, 36 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 7. NAME & SIZE BADGE
    ctx.font = `900 ${Math.max(14, Math.round(11 * Math.sqrt(scale)))}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    const labelY = -70 * scale + bob;
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0d47a1';
    const labelText = p.turboTimer > 0
      ? `⚡ TURBO JAYCE (${Math.ceil(p.turboTimer)}s) ⚡`
      : p.shieldTimer > 0
        ? `🛡️ JAYCE (${(r / 22).toFixed(1)}m)`
        : `💙 JAYCE (${(r / 22).toFixed(1)}m)`;
    ctx.strokeText(labelText, 0, labelY);
    ctx.fillStyle = '#ffca28';
    ctx.fillText(labelText, 0, labelY);

    ctx.restore();
  }

  // ============================================================================
  // UPGRADED ROAMING RIVAL DINOSAUR RENDERER
  // ============================================================================
  function drawRivalDinoMuncher(m) {
    const r = m.radius;
    const scale = r / 30;
    const bob = Math.abs(Math.sin(m.walkCycle)) * 4.5 * scale;
    const facingLeft = m.dirX <= 0;

    const isBiggerThanJayce = player && m.radius > player.radius * 1.05;
    const isSmallerThanJayce = player && player.radius > m.radius * 1.05;

    ctx.save();
    ctx.translate(m.x, m.y);

    // 1. VORTEX RING (Red = Danger, Green = Edible Prey, Yellow = Even)
    const pulse = 1 + Math.sin(performance.now() * 0.009) * 0.06;
    let ringColorInner, ringColorEdge, badgeColor, statusTag;
    if (isBiggerThanJayce) {
      ringColorInner = 'rgba(183, 28, 28, 0.8)';
      ringColorEdge = '#ff1744';
      badgeColor = '#ff5252';
      statusTag = m.stateLabel === 'CHASING' ? '🔥 CHASING YOU!' : '⚠️ BIGGER!';
    } else if (isSmallerThanJayce) {
      ringColorInner = 'rgba(27, 94, 32, 0.72)';
      ringColorEdge = '#00e676';
      badgeColor = '#00e676';
      statusTag = '😋 EAT ME!';
    } else {
      ringColorInner = 'rgba(245, 127, 23, 0.72)';
      ringColorEdge = '#ffca28';
      badgeColor = '#ffca28';
      statusTag = '⚖️ EVEN SIZE';
    }

    const ringGrad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.14 * pulse);
    ringGrad.addColorStop(0, ringColorInner);
    ringGrad.addColorStop(0.88, ringColorEdge);
    ringGrad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.fillStyle = ringGrad;
    ctx.beginPath();
    ctx.ellipse(0, 5 * scale, r * 1.14 * pulse, r * 0.85 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Directional Ground Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(9 * scale, 8 * scale, 22 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, 5 * scale);
    ctx.scale(1, 0.75);
    ctx.rotate(-performance.now() * (m.turboTimer > 0 ? 0.006 : 0.0025));
    ctx.strokeStyle = m.turboTimer > 0 ? '#ffea00' : ringColorEdge;
    ctx.lineWidth = Math.max(2.5, 3.2 * scale);
    ctx.setLineDash([14 * scale, 10 * scale]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 2. ANIMATED 2.5D CARTOON DINOSAUR BODY WITH SHADING & CROWN FOR GUARDIANS
    ctx.save();
    if (!facingLeft) ctx.scale(-1, 1);
    ctx.translate(0, -bob);

    const legSwing = Math.sin(m.walkCycle) * 6.5 * scale;
    const tailWag = Math.cos(m.walkCycle) * 6 * scale;

    // Swinging Dino Tail
    ctx.fillStyle = m.bodyColor;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.lineWidth = 2.4 * scale;
    ctx.beginPath();
    ctx.moveTo(6 * scale, -8 * scale);
    ctx.quadraticCurveTo(33 * scale, 5 * scale + tailWag, 40 * scale, -13 * scale + tailWag);
    ctx.quadraticCurveTo(25 * scale, -19 * scale + tailWag, 6 * scale, -18 * scale);
    ctx.fill();
    ctx.stroke();

    // Stomping Legs + Claws
    ctx.fillStyle = m.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-12 * scale, -6 * scale + legSwing * 0.5, 9 * scale, 13 * scale, 4 * scale);
    ctx.roundRect(4 * scale, -6 * scale - legSwing * 0.5, 9 * scale, 13 * scale, 4 * scale);
    ctx.fill();
    ctx.stroke();

    // Plump Torso with Radial Shading
    const bodyGrad = ctx.createRadialGradient(-6 * scale, -22 * scale, 3 * scale, 0, -16 * scale, 22 * scale);
    bodyGrad.addColorStop(0, m.bodyColor);
    bodyGrad.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
    ctx.fillStyle = m.bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, -16 * scale, 21 * scale, 17.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly Patch
    ctx.fillStyle = m.bellyColor;
    ctx.beginPath();
    ctx.ellipse(-4 * scale, -15 * scale, 12.5 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back Spikes / Plates
    ctx.fillStyle = m.spikeColor;
    for (let s = 0; s < 4; s++) {
      ctx.beginPath();
      ctx.arc((10 + s * 5) * scale, (-30 + s * 6) * scale, 4.6 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Head & Snapping Jaws
    const headY = m.dinoKind === 'brachio' ? -44 * scale : -36 * scale;
    if (m.dinoKind === 'brachio') {
      // Long Brachiosaurus neck
      ctx.fillStyle = m.bodyColor;
      ctx.beginPath();
      ctx.roundRect(-10 * scale, headY, 12 * scale, 24 * scale, 6 * scale);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = m.bodyColor;
    ctx.beginPath();
    ctx.ellipse(-8 * scale, headY, 17.5 * scale, 13 * scale, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Triceratops Horn
    if (m.dinoKind === 'triceratops') {
      ctx.fillStyle = m.spikeColor;
      ctx.beginPath();
      ctx.moveTo(-22 * scale, headY - 2 * scale);
      ctx.lineTo(-34 * scale, headY - 11 * scale);
      ctx.lineTo(-19 * scale, headY - 7 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Golden Crown on Boss Guardian Dinosaurs!
    if (m.isGuardian) {
      ctx.fillStyle = '#ffca28';
      ctx.strokeStyle = '#ff6f00';
      ctx.lineWidth = 1.8 * scale;
      ctx.beginPath();
      ctx.moveTo(-15 * scale, headY - 11 * scale);
      ctx.lineTo(-13 * scale, headY - 22 * scale);
      ctx.lineTo(-8 * scale, headY - 15 * scale);
      ctx.lineTo(-3 * scale, headY - 23 * scale);
      ctx.lineTo(2 * scale, headY - 11 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Expressive Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-11 * scale, headY - 3 * scale, 4.6 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isBiggerThanJayce ? '#d50000' : '#1b1109';
    ctx.beginPath();
    ctx.arc(-12.3 * scale, headY - 3 * scale, 2.4 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-13.2 * scale, headY - 4.2 * scale, 0.9 * scale, 0, Math.PI * 2);
    ctx.fill();

    // White Dino Teeth
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let t = 0; t < 4; t++) {
      const tx = (-21 + t * 4) * scale;
      ctx.moveTo(tx, headY + 4 * scale);
      ctx.lineTo(tx + 2 * scale, headY + 9.5 * scale);
      ctx.lineTo(tx + 4 * scale, headY + 4 * scale);
    }
    ctx.fill();

    ctx.restore();

    // 3. OVERHEAD NAME, SIZE & THREAT BADGE
    const fontPx = Math.max(13, Math.round(10.5 * Math.sqrt(scale)));
    ctx.font = `900 ${fontPx}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    const labelY = -62 * scale - bob;

    ctx.lineWidth = 4;
    ctx.strokeStyle = '#000000';
    const titleStr = `${m.turboTimer > 0 ? '⚡' : ''}${m.name} (${(r / 22).toFixed(1)}m)`;
    ctx.strokeText(titleStr, 0, labelY);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(titleStr, 0, labelY);

    ctx.font = `900 ${Math.max(11, fontPx - 1)}px "Trebuchet MS", sans-serif`;
    ctx.strokeText(statusTag, 0, labelY - fontPx - 3);
    ctx.fillStyle = badgeColor;
    ctx.fillText(statusTag, 0, labelY - fontPx - 3);

    ctx.restore();
  }

  function drawGrandpa(g) {
    ctx.save();
    ctx.translate(g.x, g.y);

    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.ellipse(6, 12, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1565c0';
    ctx.strokeStyle = '#0d47a1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-16, -26, 32, 32, 10);
    ctx.fill();
    ctx.stroke();

    const wave = Math.sin(g.wavePhase) * 8;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, -18);
    ctx.lineTo(26 + wave * 0.5, -70);
    ctx.stroke();

    const balGrad = ctx.createRadialGradient(22 + wave * 0.5, -88, 3, 26 + wave * 0.5, -82, 18);
    balGrad.addColorStop(0, '#80d8ff');
    balGrad.addColorStop(1, '#0277bd');
    ctx.fillStyle = balGrad;
    ctx.beginPath();
    ctx.ellipse(26 + wave * 0.5, -84, 15, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd1b3';
    ctx.beginPath();
    ctx.arc(0, -42, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#eceff1';
    ctx.beginPath();
    ctx.arc(0, -46, 17, Math.PI, 0);
    ctx.fill();

    ctx.strokeStyle = '#37474f';
    ctx.lineWidth = 2;
    ctx.strokeRect(-11, -46, 9, 7);
    ctx.strokeRect(2, -46, 9, 7);

    ctx.beginPath();
    ctx.arc(0, -37, 7, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.font = '900 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#0d47a1';
    ctx.lineWidth = 4;
    ctx.strokeText('👴 GRANDPA', 0, -68);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('👴 GRANDPA', 0, -68);

    ctx.restore();
  }

  // ============================================================================
  // UPGRADED 2.5D EXTRUDED WORLD OBJECTS & 4 CUSTOM BOSS LANDMARKS
  // ============================================================================
  function drawWorldObject(obj) {
    const canEat = player && player.radius >= obj.type.minRadius;
    const distToPlayer = player ? Math.hypot(obj.x - player.x, obj.y - player.y) : 9999;
    const isNearPlayer = canEat && distToPlayer < player.radius * 2.1 + obj.radius;

    ctx.save();
    ctx.translate(obj.x, obj.y);

    if (obj.beingSucked) {
      const shrink = Math.max(0.15, 1 - obj.suckProgress * 0.85);
      ctx.scale(shrink, shrink);
      ctx.rotate(obj.suckProgress * 6);
    } else if (isNearPlayer) {
      ctx.rotate(Math.sin(obj.wobble * 3) * 0.08);
    }

    const r = obj.radius;

    // Directional Sun Drop Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(r * 0.18, r * 0.36, r * 0.98, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    if (canEat && isNearPlayer) {
      ctx.strokeStyle = '#00e676';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.25, r * 1.15, r * 0.8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    switch (obj.type.id) {
      case 'cookie': {
        const cGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.1, 0, 0, r);
        cGrad.addColorStop(0, '#f3be72');
        cGrad.addColorStop(0.75, '#d49242');
        cGrad.addColorStop(1, '#9c5e21');
        ctx.fillStyle = cGrad;
        ctx.strokeStyle = '#6d3e14';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const chips = [[-0.4, -0.3], [0.35, -0.35], [0, 0.05], [-0.35, 0.35], [0.4, 0.3], [-0.05, -0.5]];
        chips.forEach(([cx, cy]) => {
          ctx.fillStyle = '#3e2723';
          ctx.beginPath();
          ctx.arc(cx * r, cy * r, r * 0.18, 0, Math.PI * 2);
          ctx.fill();
          // Glossy chocolate shine
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath();
          ctx.arc(cx * r - r * 0.05, cy * r - r * 0.05, r * 0.05, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }

      case 'pbcup': {
        const chGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 2, 0, 0, r);
        chGrad.addColorStop(0, '#6d4c41');
        chGrad.addColorStop(1, '#3e2723');
        ctx.fillStyle = chGrad;
        ctx.strokeStyle = '#1b0f0d';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        const spikes = 14;
        for (let i = 0; i < spikes * 2; i++) {
          const rad = i % 2 === 0 ? r * 1.06 : r * 0.9;
          const a = (i / (spikes * 2)) * Math.PI * 2;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const pbGrad = ctx.createRadialGradient(-r * 0.15, -r * 0.15, 1, 0, 0, r * 0.58);
        pbGrad.addColorStop(0, '#ffd54f');
        pbGrad.addColorStop(1, '#e69b28');
        ctx.fillStyle = pbGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'sausage': {
        ctx.save();
        ctx.rotate(-0.35);
        const sGrad = ctx.createLinearGradient(0, -r * 0.6, 0, r * 0.6);
        sGrad.addColorStop(0, '#b85a35');
        sGrad.addColorStop(0.5, '#8d4024');
        sGrad.addColorStop(1, '#5d2713');
        ctx.fillStyle = sGrad;
        ctx.strokeStyle = '#3e180b';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-r * 0.95, -r * 0.55, r * 1.9, r * 0.52, r * 0.26);
        ctx.roundRect(-r * 0.85, r * 0.05, r * 1.9, r * 0.52, r * 0.26);
        ctx.fill();
        ctx.stroke();

        // Glaze highlights & sear marks
        ctx.strokeStyle = 'rgba(255, 224, 178, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.65, -r * 0.4);
        ctx.lineTo(r * 0.65, -r * 0.4);
        ctx.moveTo(-r * 0.55, r * 0.2);
        ctx.lineTo(r * 0.75, r * 0.2);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'greeneggs': {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#1e88e5';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#b9f6ca';
        ctx.strokeStyle = '#2e7d32';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(-r * 0.28, -r * 0.15, r * 0.46, r * 0.38, -0.2, 0, Math.PI * 2);
        ctx.ellipse(r * 0.3, r * 0.2, r * 0.44, r * 0.36, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        [[-0.28, -0.15], [0.3, 0.2]].forEach(([yx, yy]) => {
          ctx.fillStyle = '#00c853';
          ctx.beginPath();
          ctx.arc(yx * r, yy * r, r * 0.21, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.beginPath();
          ctx.arc(yx * r - r * 0.06, yy * r - r * 0.06, r * 0.06, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }

      case 'turbotreat': {
        const glowPulse = 1 + Math.sin(performance.now() * 0.01) * 0.18;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const bloom = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.9 * glowPulse);
        bloom.addColorStop(0, 'rgba(255, 234, 0, 0.85)');
        bloom.addColorStop(0.5, 'rgba(0, 229, 255, 0.5)');
        bloom.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = bloom;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.9 * glowPulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const tGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 2, 0, 0, r);
        tGrad.addColorStop(0, '#80d8ff');
        tGrad.addColorStop(1, '#0091ea');
        ctx.fillStyle = tGrad;
        ctx.strokeStyle = '#ffea00';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = `900 ${Math.round(r * 1.25)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', 0, 1);
        break;
      }

      case 'babydino':
      case 'giantdino': {
        const isGiant = obj.type.id === 'giantdino';
        const dinoColors = {
          trex: { body: '#43a047', belly: '#c8e6c9', spikes: '#ffca28' },
          triceratops: { body: '#1e88e5', belly: '#bbdefb', spikes: '#fff176' },
          brachio: { body: '#8e24aa', belly: '#e1bee7', spikes: '#ffd54f' },
          stego: { body: '#fb8c00', belly: '#ffe0b2', spikes: '#ef5350' }
        };
        const pal = dinoColors[obj.dinoKind] || dinoColors.trex;

        // Stone pedestal for Giant Park Dino Statue
        if (isGiant) {
          ctx.fillStyle = '#90a4ae';
          ctx.strokeStyle = '#455a64';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(0, r * 0.22, r * 0.95, r * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        ctx.fillStyle = pal.body;
        ctx.strokeStyle = '#1b5e20';
        ctx.lineWidth = isGiant ? 3.5 : 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 1.15, r * 0.2, r * 1.35, -r * 0.3);
        ctx.quadraticCurveTo(r * 0.85, -r * 0.45, 0, -r * 0.25);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.body;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.15, r * 0.78, r * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.belly;
        ctx.beginPath();
        ctx.ellipse(-r * 0.12, -r * 0.1, r * 0.46, r * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();

        const headY = isGiant ? -r * 0.95 : -r * 0.78;
        ctx.fillStyle = pal.body;
        ctx.beginPath();
        ctx.ellipse(-r * 0.25, headY, r * 0.62, r * 0.46, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.spikes;
        for (let s = 0; s < 3; s++) {
          ctx.beginPath();
          ctx.arc(r * (0.35 + s * 0.22), headY + r * (0.2 + s * 0.26), r * 0.15, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-r * 0.38, headY - r * 0.1, r * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(-r * 0.41, headY - r * 0.1, r * 0.08, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'toycar':
      case 'truck': {
        const isTruck = obj.type.id === 'truck';
        ctx.fillStyle = '#263238';
        ctx.beginPath();
        ctx.arc(-r * 0.55, r * 0.34, r * 0.26, 0, Math.PI * 2);
        ctx.arc(r * 0.55, r * 0.34, r * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#b0bec5';
        ctx.beginPath();
        ctx.arc(-r * 0.55, r * 0.34, r * 0.11, 0, Math.PI * 2);
        ctx.arc(r * 0.55, r * 0.34, r * 0.11, 0, Math.PI * 2);
        ctx.fill();

        const vGrad = ctx.createLinearGradient(0, -r * 0.65, 0, r * 0.3);
        vGrad.addColorStop(0, isTruck ? '#42a5f5' : '#40c4ff');
        vGrad.addColorStop(1, isTruck ? '#1565c0' : '#0277bd');
        ctx.fillStyle = vGrad;
        ctx.strokeStyle = '#0d47a1';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.roundRect(-r * 0.96, -r * 0.58, r * 1.92, r * 0.88, r * 0.22);
        ctx.fill();
        ctx.stroke();

        // Roof 3D highlight
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.roundRect(-r * 0.82, -r * 0.52, r * 1.64, r * 0.18, 6);
        ctx.fill();

        // Windshield & Headlight
        ctx.fillStyle = '#e1f5fe';
        ctx.beginPath();
        ctx.roundRect(-r * 0.78, -r * 0.42, r * 0.54, r * 0.4, 4);
        ctx.fill();
        ctx.fillStyle = '#ffea00';
        ctx.beginPath();
        ctx.arc(-r * 0.9, r * 0.08, r * 0.1, 0, Math.PI * 2);
        ctx.fill();

        if (isTruck) {
          ctx.font = `900 ${Math.round(r * 0.58)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🍪', r * 0.3, -r * 0.08);
        }
        break;
      }

      case 'cookiejar': {
        ctx.fillStyle = 'rgba(225, 245, 254, 0.92)';
        ctx.strokeStyle = '#0288d1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-r * 0.75, -r * 0.85, r * 1.5, r * 1.55, r * 0.3);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1565c0';
        ctx.beginPath();
        ctx.roundRect(-r * 0.62, -r * 1.12, r * 1.24, r * 0.32, 6);
        ctx.fill();

        ctx.font = `${Math.round(r * 0.8)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🍪', 0, -r * 0.05);
        break;
      }

      case 'picnic': {
        // 3D Table legs + tabletop + checkered cloth
        ctx.fillStyle = '#5d4037';
        ctx.fillRect(-r * 0.78, r * 0.12, r * 0.2, r * 0.36);
        ctx.fillRect(r * 0.58, r * 0.12, r * 0.2, r * 0.36);

        ctx.fillStyle = '#8d6e63';
        ctx.strokeStyle = '#4e342e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-r * 0.98, -r * 0.58, r * 1.96, r * 0.88, 9);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#29b6f6';
        ctx.fillRect(-r * 0.86, -r * 0.5, r * 1.72, r * 0.55);

        ctx.font = `${Math.round(r * 0.55)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('🍪🥜🍳', 0, -r * 0.12);
        break;
      }

      case 'tree': {
        if (currentMap.treeStyle === 'crystal') {
          // Glowing Volcanic Obsidian & Blue Crystal Spire!
          const crGrad = ctx.createLinearGradient(0, -r * 1.4, 0, r * 0.3);
          crGrad.addColorStop(0, '#00e5ff');
          crGrad.addColorStop(0.55, '#2979ff');
          crGrad.addColorStop(1, '#37474f');
          ctx.fillStyle = crGrad;
          ctx.strokeStyle = '#80d8ff';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(-r * 0.55, r * 0.3);
          ctx.lineTo(-r * 0.1, -r * 1.35);
          ctx.lineTo(r * 0.45, r * 0.3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (currentMap.treeStyle === 'palm') {
          // Curved Tropical Beach Palm Tree
          ctx.strokeStyle = '#8d6e63';
          ctx.lineWidth = r * 0.3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, r * 0.35);
          ctx.quadraticCurveTo(r * 0.25, -r * 0.3, -r * 0.05, -r * 0.95);
          ctx.stroke();

          ctx.fillStyle = '#43a047';
          ctx.strokeStyle = '#1b5e20';
          ctx.lineWidth = 2.4;
          for (let a = 0; a < 5; a++) {
            const ang = (a / 5) * Math.PI * 2 + 0.3;
            ctx.beginPath();
            ctx.ellipse(
              -r * 0.05 + Math.cos(ang) * r * 0.48,
              -r * 0.95 + Math.sin(ang) * r * 0.34,
              r * 0.55,
              r * 0.18,
              ang,
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.stroke();
          }
        } else {
          // Multi-layered lush Park or Jungle Canopy Tree
          ctx.fillStyle = '#6d4c41';
          ctx.strokeStyle = '#3e2723';
          ctx.lineWidth = 2.5;
          ctx.fillRect(-r * 0.22, -r * 0.2, r * 0.44, r * 0.65);
          ctx.strokeRect(-r * 0.22, -r * 0.2, r * 0.44, r * 0.65);

          const leafMain = currentMap.treeStyle === 'jungle' ? '#2e7d32' : '#43a047';
          const leafLight = currentMap.treeStyle === 'jungle' ? '#66bb6a' : '#81c784';
          ctx.fillStyle = leafMain;
          ctx.strokeStyle = '#1b5e20';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, -r * 0.58, r * 0.74, 0, Math.PI * 2);
          ctx.arc(-r * 0.46, -r * 0.28, r * 0.52, 0, Math.PI * 2);
          ctx.arc(r * 0.46, -r * 0.28, r * 0.52, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Sunlit crown highlight
          ctx.fillStyle = leafLight;
          ctx.beginPath();
          ctx.arc(-r * 0.16, -r * 0.76, r * 0.36, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'house': {
        // 2.5D Extruded Town House / Bakery with side depth wall & glowing windows
        // Side shaded wall
        ctx.fillStyle = '#d7ccc8';
        ctx.strokeStyle = '#4e342e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(r * 0.78, -r * 0.65);
        ctx.lineTo(r * 1.05, -r * 0.45);
        ctx.lineTo(r * 1.05, r * 0.38);
        ctx.lineTo(r * 0.78, r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Front facade
        ctx.fillStyle = currentMap.id === 'volcanocity' ? '#455a64' : '#fff8e1';
        ctx.beginPath();
        ctx.roundRect(-r * 0.85, -r * 0.65, r * 1.65, r * 1.15, 7);
        ctx.fill();
        ctx.stroke();

        // Pitched Roof with 3D overhang
        ctx.fillStyle = obj.color;
        ctx.beginPath();
        ctx.moveTo(-r * 1.0, -r * 0.6);
        ctx.lineTo(-r * 0.04, -r * 1.35);
        ctx.lineTo(r * 0.96, -r * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm lit windows & door
        ctx.fillStyle = '#1e88e5';
        ctx.fillRect(-r * 0.22, -r * 0.06, r * 0.42, r * 0.56);
        ctx.fillStyle = currentMap.id === 'volcanocity' ? '#ffca28' : '#b3e5fc';
        ctx.fillRect(-r * 0.68, -r * 0.42, r * 0.34, r * 0.34);
        ctx.fillRect(r * 0.3, -r * 0.42, r * 0.34, r * 0.34);
        break;
      }

      case 'tower': {
        // 2.5D Tall Multi-Story Snack Skyscraper!
        // Right shaded side
        ctx.fillStyle = '#1565c0';
        ctx.strokeStyle = '#0d47a1';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(r * 0.62, -r * 1.45);
        ctx.lineTo(r * 0.96, -r * 1.25);
        ctx.lineTo(r * 0.96, r * 0.36);
        ctx.lineTo(r * 0.62, r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Front skyscraper face
        const twGrad = ctx.createLinearGradient(0, -r * 1.45, 0, r * 0.5);
        twGrad.addColorStop(0, currentMap.id === 'volcanocity' ? '#546e7a' : '#42a5f5');
        twGrad.addColorStop(1, currentMap.id === 'volcanocity' ? '#263238' : '#1976d2');
        ctx.fillStyle = twGrad;
        ctx.beginPath();
        ctx.roundRect(-r * 0.68, -r * 1.45, r * 1.3, r * 1.95, 8);
        ctx.fill();
        ctx.stroke();

        // Glowing window grid
        ctx.fillStyle = '#fff59d';
        for (let wy = -1.25; wy <= 0.1; wy += 0.34) {
          for (let wx = -0.5; wx <= 0.32; wx += 0.38) {
            ctx.fillRect(wx * r, wy * r, r * 0.24, r * 0.2);
          }
        }
        // Rooftop Treat Sign
        ctx.font = `${Math.round(r * 0.48)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('🍪', 0, -r * 1.65);
        break;
      }

      case 'boss_landmark': {
        drawBossLandmark(obj, r);
        break;
      }
    }

    ctx.restore();
  }

  function drawBossLandmark(obj, r) {
    const canEatBoss = player && player.radius >= obj.type.minRadius;

    // Pulsing Golden Beacon Aura under the Boss Landmark
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bPulse = 1 + Math.sin(performance.now() * 0.006) * 0.1;
    const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.75 * bPulse);
    aura.addColorStop(0, canEatBoss ? 'rgba(0, 230, 118, 0.55)' : 'rgba(255, 202, 40, 0.35)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.75 * bPulse, r * 1.15 * bPulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const kind = obj.type.bossKind;
    if (kind === 'cookietemple') {
      // MAP 2 BOSS: Ancient Mayan Stepped Cookie Temple!
      const levels = [
        { w: 2.3, h: 0.55, y: 0.0, col: '#8d6e63' },
        { w: 1.8, h: 0.5, y: -0.45, col: '#a1887f' },
        { w: 1.3, h: 0.48, y: -0.88, col: '#bcaaa4' },
        { w: 0.85, h: 0.45, y: -1.28, col: '#d7ccc8' }
      ];
      ctx.strokeStyle = '#3e2723';
      ctx.lineWidth = 4;
      levels.forEach(lv => {
        ctx.fillStyle = lv.col;
        ctx.beginPath();
        ctx.roundRect(-r * lv.w / 2, r * lv.y, r * lv.w, r * lv.h, 8);
        ctx.fill();
        ctx.stroke();
      });
      // Golden Staircase up center
      ctx.fillStyle = '#ffca28';
      ctx.fillRect(-r * 0.24, -r * 0.95, r * 0.48, r * 1.5);
      // Giant Golden Cookie Shrine at summit
      ctx.font = `${Math.round(r * 0.52)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🍪', 0, -r * 1.52);
    } else if (kind === 'lighthouse') {
      // MAP 3 BOSS: Giant Blue Ice Cream Lighthouse!
      // Rotating Lighthouse Golden Light Beam!
      ctx.save();
      ctx.translate(0, -r * 1.55);
      ctx.rotate(performance.now() * 0.0014);
      ctx.globalCompositeOperation = 'lighter';
      const beam = ctx.createLinearGradient(0, 0, r * 3.5, 0);
      beam.addColorStop(0, 'rgba(255, 245, 157, 0.72)');
      beam.addColorStop(1, 'rgba(255, 245, 157, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r * 3.5, -r * 0.6);
      ctx.lineTo(r * 3.5, r * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Striped Lighthouse Tower
      ctx.strokeStyle = '#0d47a1';
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        const yTop = -r * 1.3 + i * (r * 0.45);
        const wTop = r * (0.65 + i * 0.16);
        const wBot = r * (0.81 + i * 0.16);
        ctx.fillStyle = i % 2 === 0 ? '#1e88e5' : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-wTop, yTop);
        ctx.lineTo(wTop, yTop);
        ctx.lineTo(wBot, yTop + r * 0.46);
        ctx.lineTo(-wBot, yTop + r * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Giant Blue Ice-Cream Beacon Dome on Top
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.arc(0, -r * 1.5, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `${Math.round(r * 0.48)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🍦', 0, -r * 1.52);
    } else if (kind === 'snackcastle') {
      // MAP 4 BOSS: Royal Mega Snack Castle!
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 5;

      // Twin Castle Towers
      ctx.fillStyle = '#1a237e';
      ctx.beginPath();
      ctx.roundRect(-r * 1.28, -r * 1.35, r * 0.52, r * 1.85, 10);
      ctx.roundRect(r * 0.76, -r * 1.35, r * 0.52, r * 1.85, 10);
      ctx.fill();
      ctx.stroke();

      // Central Keep
      ctx.fillStyle = '#0d47a1';
      ctx.beginPath();
      ctx.roundRect(-r * 0.85, -r * 1.05, r * 1.7, r * 1.55, 12);
      ctx.fill();
      ctx.stroke();

      // Pointed Royal Roofs
      ctx.fillStyle = '#ff6d00';
      [[-1.02, -1.35], [1.02, -1.35], [0, -1.05]].forEach(([tx, ty], idx) => {
        const w = idx === 2 ? 0.65 : 0.36;
        ctx.beginPath();
        ctx.moveTo((tx - w) * r, ty * r);
        ctx.lineTo(tx * r, (ty - 0.65) * r);
        ctx.lineTo((tx + w) * r, ty * r);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Glowing Castle Drawbridge Gate
      ctx.fillStyle = '#ffca28';
      ctx.beginPath();
      ctx.arc(0, r * 0.45, r * 0.36, Math.PI, 0);
      ctx.fill();

      ctx.font = `${Math.round(r * 0.5)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👑', 0, -r * 1.88);
    } else {
      // MAP 1 BOSS: Jayce & Grandpa's Corner Snack Store!
      // 3D Side depth
      ctx.fillStyle = '#cfd8dc';
      ctx.strokeStyle = '#0d47a1';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(r * 1.1, -r * 0.85);
      ctx.lineTo(r * 1.36, -r * 0.62);
      ctx.lineTo(r * 1.36, r * 0.36);
      ctx.lineTo(r * 1.1, r * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-r * 1.15, -r * 0.85, r * 2.28, r * 1.35, 16);
      ctx.fill();
      ctx.stroke();

      const stripes = 8;
      const stripeW = (r * 2.36) / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#1e88e5' : '#ffca28';
        ctx.beginPath();
        ctx.roundRect(-r * 1.18 + i * stripeW, -r * 0.92, stripeW, r * 0.34, 8);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = '#0d47a1';
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(-r * 1.05, -r * 1.48, r * 2.1, r * 0.52, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffca28';
      ctx.font = `900 ${Math.round(r * 0.21)}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🍪 JAYCE & GRANDPA\'S 🥜', 0, -r * 1.31);
      ctx.fillStyle = '#00e5ff';
      ctx.fillText('★ SNACK STORE ★', 0, -r * 1.09);

      ctx.fillStyle = '#e1f5fe';
      ctx.fillRect(-r * 0.95, -r * 0.42, r * 0.65, r * 0.62);
      ctx.fillRect(r * 0.3, -r * 0.42, r * 0.65, r * 0.62);
      ctx.fillStyle = '#1565c0';
      ctx.fillRect(-r * 0.22, -r * 0.38, r * 0.44, r * 0.88);

      ctx.font = `${Math.round(r * 0.34)}px sans-serif`;
      ctx.fillText('🍪🌭', -r * 0.62, -r * 0.1);
      ctx.fillText('🥜🍳', r * 0.62, -r * 0.1);
    }

    // Floating Boss Requirement / READY Banner
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#0d47a1';
    ctx.fillStyle = canEatBoss ? '#00e676' : '#ffca28';
    const msg = canEatBoss
      ? `✨ EAT ${obj.type.name} NOW! ✨`
      : `${obj.type.emoji} ${obj.type.name} • Need ${(obj.type.minRadius / 22).toFixed(1)}m`;
    ctx.strokeText(msg, 0, r * 0.82);
    ctx.fillText(msg, 0, r * 0.82);
  }

  function drawBossCompass() {
    const dx = bossLandmarkObj.x - player.x;
    const dy = bossLandmarkObj.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 320) return;

    const ang = Math.atan2(dy, dx);
    const orbitR = player.radius * 1.55 + 32;
    const ax = player.x + Math.cos(ang) * orbitR;
    const ay = player.y + Math.sin(ang) * orbitR;

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(ang);

    const ready = player.radius >= bossLandmarkObj.type.minRadius;
    ctx.fillStyle = ready ? '#00e676' : '#ffca28';
    ctx.strokeStyle = '#0d47a1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, -12);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-12, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ============================================================================
  // LIVE RADAR MINI-MAP RENDERER
  // ============================================================================
  function renderMinimap() {
    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    const ws = currentMap.worldSize;
    const toMX = x => ((x + ws / 2) / ws) * mw;
    const toMY = y => ((y + ws / 2) / ws) * mh;

    mmCtx.clearRect(0, 0, mw, mh);
    mmCtx.fillStyle = currentMap.minimapBg;
    mmCtx.fillRect(0, 0, mw, mh);

    // Mini road crosshairs
    mmCtx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    mmCtx.fillRect(mw / 2 - 4, 8, 8, mh - 16);
    mmCtx.fillRect(8, mh / 2 - 3, mw - 16, 6);

    // Hazards
    mmCtx.fillStyle = currentMap.hazardType === 'lava' ? 'rgba(255, 110, 0, 0.7)' : 'rgba(0, 0, 0, 0.42)';
    for (const hz of hazards) {
      mmCtx.beginPath();
      mmCtx.arc(toMX(hz.x), toMY(hz.y), 2.5, 0, Math.PI * 2);
      mmCtx.fill();
    }

    // Turbo Treats (tiny cyan sparks)
    mmCtx.fillStyle = '#00e5ff';
    for (const obj of worldObjects) {
      if (!obj.eaten && obj.type.isTurbo) {
        mmCtx.fillRect(toMX(obj.x) - 1.5, toMY(obj.y) - 1.5, 3, 3);
      }
    }

    // Boss Landmark (pulsing gold star)
    if (bossLandmarkObj && !bossLandmarkObj.eaten) {
      const bx = toMX(bossLandmarkObj.x);
      const by = toMY(bossLandmarkObj.y);
      const pulse = 5 + Math.sin(performance.now() * 0.008) * 1.5;
      mmCtx.fillStyle = player.radius >= bossLandmarkObj.type.minRadius ? '#00e676' : '#ffca28';
      mmCtx.beginPath();
      mmCtx.arc(bx, by, pulse, 0, Math.PI * 2);
      mmCtx.fill();
      mmCtx.strokeStyle = '#ffffff';
      mmCtx.lineWidth = 1.5;
      mmCtx.stroke();
    }

    // Rival Dinosaurs (Red = Danger, Green = Edible Prey, Yellow = Even)
    for (const r of rivals) {
      if (r.deadTimer > 0) continue;
      const rx = toMX(r.x);
      const ry = toMY(r.y);
      mmCtx.fillStyle = r.radius > player.radius * 1.05
        ? '#ff1744'
        : (player.radius > r.radius * 1.05 ? '#00e676' : '#ffca28');
      mmCtx.beginPath();
      mmCtx.arc(rx, ry, Math.max(3, Math.min(6, r.radius / 26)), 0, Math.PI * 2);
      mmCtx.fill();
    }

    // Jayce (Bright Blue Dot with White Border)
    if (player && player.deadTimer <= 0) {
      const px = toMX(player.x);
      const py = toMY(player.y);
      mmCtx.fillStyle = '#00e5ff';
      mmCtx.strokeStyle = '#ffffff';
      mmCtx.lineWidth = 2;
      mmCtx.beginPath();
      mmCtx.arc(px, py, 4.5, 0, Math.PI * 2);
      mmCtx.fill();
      mmCtx.stroke();
    }
  }

  function drawTouchJoystick() {
    if (!joystickOrigin) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillStyle = 'rgba(30, 136, 229, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(joystickOrigin.x, joystickOrigin.y, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(0, 229, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(pointerScreen.x, pointerScreen.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Main Animation Loop
  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (gameState === 'playing') {
      update(dt);
    }
    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
