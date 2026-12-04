class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, endFreq, duration, type = 'sine', gainPeak = 0.12) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {}
  }

  playNoiseBurst(duration = 0.25, gainPeak = 0.16, filterFreq = 1400) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch (_) {}
  }

  playEngineDrive() {
    this.playTone(75, 195, 0.55, 'sawtooth', 0.09);
    setTimeout(() => this.playTone(135, 110, 1.35, 'triangle', 0.07), 180);
  }

  playChime() {
    this.playTone(587.33, 880, 0.22, 'sine', 0.11);
    setTimeout(() => this.playTone(880, 1174.66, 0.28, 'sine', 0.09), 110);
  }

  playDoorOpen() {
    this.playTone(190, 95, 0.18, 'triangle', 0.12);
    this.playNoiseBurst(0.14, 0.08, 900);
  }

  playPopperBurst() {
    this.playNoiseBurst(0.32, 0.2, 2200);
    this.playTone(520, 980, 0.18, 'triangle', 0.09);
  }

  playCandleBlow() {
    this.playNoiseBurst(0.42, 0.15, 720);
  }

  playSliceEat() {
    this.playTone(420, 240, 0.11, 'sine', 0.1);
    setTimeout(() => this.playTone(300, 520, 0.09, 'triangle', 0.08), 85);
  }

  playCatMeow() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const duration = 0.62;

      const f0 = ctx.createOscillator();
      const f1 = ctx.createOscillator();
      f0.type = 'triangle';
      f1.type = 'sine';

      f0.frequency.setValueAtTime(460, now);
      f0.frequency.exponentialRampToValueAtTime(790, now + 0.16);
      f0.frequency.exponentialRampToValueAtTime(640, now + 0.34);
      f0.frequency.exponentialRampToValueAtTime(365, now + duration);

      f1.frequency.setValueAtTime(920, now);
      f1.frequency.exponentialRampToValueAtTime(1580, now + 0.16);
      f1.frequency.exponentialRampToValueAtTime(1240, now + 0.34);
      f1.frequency.exponentialRampToValueAtTime(710, now + duration);

      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.Q.setValueAtTime(2.6, now);
      formant.frequency.setValueAtTime(1050, now);
      formant.frequency.exponentialRampToValueAtTime(1650, now + 0.16);
      formant.frequency.exponentialRampToValueAtTime(880, now + duration);

      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const noiseBuf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const noiseData = noiseBuf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        noiseData[i] = Math.random() * 2 - 1;
      }
      const breathSrc = ctx.createBufferSource();
      breathSrc.buffer = noiseBuf;

      const breathFilter = ctx.createBiquadFilter();
      breathFilter.type = 'bandpass';
      breathFilter.Q.setValueAtTime(1.4, now);
      breathFilter.frequency.setValueAtTime(1400, now);
      breathFilter.frequency.exponentialRampToValueAtTime(750, now + duration);

      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(0.0008, now);
      breathGain.gain.linearRampToValueAtTime(0.032, now + 0.08);
      breathGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0008, now);
      env.gain.linearRampToValueAtTime(0.14, now + 0.07);
      env.gain.linearRampToValueAtTime(0.11, now + 0.24);
      env.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      const f1Gain = ctx.createGain();
      f1Gain.gain.setValueAtTime(0.32, now);

      f0.connect(formant);
      f1.connect(f1Gain);
      f1Gain.connect(formant);
      formant.connect(env);
      env.connect(ctx.destination);

      breathSrc.connect(breathFilter);
      breathFilter.connect(breathGain);
      breathGain.connect(ctx.destination);

      f0.start(now);
      f1.start(now);
      breathSrc.start(now);

      f0.stop(now + duration + 0.03);
      f1.stop(now + duration + 0.03);
      breathSrc.stop(now + duration + 0.03);
    } catch (_) {}
  }
}

const I18N = {
  en: {
    brandTitle: 'Welcome Home Ken',
    timeLabel: 'TIME',
    morning: 'Morning',
    afternoon: 'Afternoon',
    sunset: 'Sunset',
    night: 'Night',
    carLabel: 'CAR',
    soundOn: 'Sound: ON',
    soundOff: 'Sound: OFF',
    replay: 'Replay',
    pressToMove: 'Press to move',
    pressHere: 'Press here',
    useKey: 'Use it to open the door',
    openDoor: 'Open Door',
    catBubble: 'Meow! Welcome home Ken!',
    openFridge: 'Open fridge',
    closeFridge: 'Close fridge',
    milk: 'Milk',
    nuts: 'Nuts',
    potato: 'Sweet Potato',
    water: 'Water',
    welcomeHomeTilde: 'welcome home ~',
    turnOff: 'Turn it off',
    turnOn: 'Turn it on',
    blow: 'Blow',
    cut: 'Cut',
    roastedTitle: 'Roasted Sweet Potatoes',
    openGift: 'Open',
    openEnvelope: 'Envelope',
    envelopeTitle: 'A Special Envelope for Ken',
    envelopeDesc: 'Unfold the envelope and open the letter inside.',
    unfoldLetter: 'Unfold Letter',
    close: 'Close',
    letterTitle: 'Welcome Home Ken',
    letterParas: [
      'Snow has drifted softly outside while the warmth of home stayed lit for your return.',
      'Every glowing ember, sweet potato treat, and cheerful smile in this room celebrates having you back safe and sound.',
      'Sit back by the fire, share in the celebration, and know how glad everyone is that you are home.'
    ]
  },
  ru: {
    brandTitle: 'С возвращением домой, Кен',
    timeLabel: 'ВРЕМЯ',
    morning: 'Утро',
    afternoon: 'День',
    sunset: 'Закат',
    night: 'Ночь',
    carLabel: 'АВТО',
    soundOn: 'Звук: ВКЛ',
    soundOff: 'Звук: ВЫКЛ',
    replay: 'Заново',
    pressToMove: 'Нажми, чтобы ехать',
    pressHere: 'Нажми сюда',
    useKey: 'Используй ключ, чтобы открыть дверь',
    openDoor: 'Открыть дверь',
    catBubble: 'Мяу! С возвращением, Кен!',
    openFridge: 'Открыть холодильник',
    closeFridge: 'Закрыть холодильник',
    milk: 'Молоко',
    nuts: 'Орехи',
    potato: 'Батат',
    water: 'Вода',
    welcomeHomeTilde: 'с возвращением ~',
    turnOff: 'Выключить',
    turnOn: 'Включить',
    blow: 'Задуть',
    cut: 'Отрезать',
    roastedTitle: 'Печёный батат',
    openGift: 'Открыть',
    openEnvelope: 'Конверт',
    envelopeTitle: 'Особый конверт для Кена',
    envelopeDesc: 'Разверни конверт и открой письмо внутри.',
    unfoldLetter: 'Открыть письмо',
    close: 'Закрыть',
    letterTitle: 'С возвращением домой, Кен',
    letterParas: [
      'За окном тихо ложится снег, а дома тебя всё это время ждало тепло и уют.',
      'Каждый огонёк, угощение из батата и добрая улыбка здесь созданы, чтобы встретить тебя дома.',
      'Согрейся у камина, раздели этот праздник и знай, как мы рады твоему возвращению.'
    ]
  }
};

const TIME_PALETTES = {
  morning: {
    skyTop: '#93c5fd',
    skyMid: '#fde68a',
    skyBottom: '#fffbeb',
    sunX: '24%',
    sunY: '26%',
    sunColor: '#fef08a',
    sunGlow: 'rgba(254, 240, 138, 0.65)',
    stars: 0,
    aurora: 0
  },
  afternoon: {
    skyTop: '#38bdf8',
    skyMid: '#bae6fd',
    skyBottom: '#f0f9ff',
    sunX: '76%',
    sunY: '18%',
    sunColor: '#fde047',
    sunGlow: 'rgba(253, 224, 71, 0.55)',
    stars: 0,
    aurora: 0
  },
  sunset: {
    skyTop: '#7c2d12',
    skyMid: '#ea580c',
    skyBottom: '#fde047',
    sunX: '18%',
    sunY: '36%',
    sunColor: '#fb923c',
    sunGlow: 'rgba(251, 146, 60, 0.72)',
    stars: 0.25,
    aurora: 0
  },
  night: {
    skyTop: '#020617',
    skyMid: '#0f172a',
    skyBottom: '#1e293b',
    sunX: '82%',
    sunY: '16%',
    sunColor: '#f8fafc',
    sunGlow: 'rgba(248, 250, 252, 0.55)',
    stars: 1,
    aurora: 0.92
  }
};

const CAR_PALETTES = {
  red:     { primary: '#ef4444', secondary: '#991b1b', roof: '#fca5a5' },
  blue:    { primary: '#3b82f6', secondary: '#1d4ed8', roof: '#93c5fd' },
  gold:    { primary: '#eab308', secondary: '#a16207', roof: '#fef08a' },
  emerald: { primary: '#10b981', secondary: '#047857', roof: '#6ee7b7' },
  violet:  { primary: '#8b5cf6', secondary: '#5b21b6', roof: '#c4b5fd' }
};

const sfx = new SoundFX();

const state = {
  gateEntered: false,
  lang: 'en',
  time: 'afternoon',
  car: 'red',
  stage: 1,
  carMoving: false,
  carArrived: false,
  matPressed: false,
  keyUsed: false,
  fridgeOpen: false,
  lampOff: false,
  candleBlown: false,
  cakeSlicesEaten: 0,
  giftOpened: false,
  inApartment: false
};

const gatekeeperOverlay = document.getElementById('gatekeeper-overlay');
const gateStatus = document.getElementById('gate-status');
const doorLeft = document.getElementById('door-left');
const doorRight = document.getElementById('door-right');

const outdoorScene = document.getElementById('outdoor-scene');
const apartmentScene = document.getElementById('apartment-scene');
const carUnit = document.getElementById('car-unit');
const carPrompt = document.getElementById('car-prompt');
const stage2Controls = document.getElementById('stage2-controls');
const btnPressMat = document.getElementById('btn-press-mat');
const goldenKeyPrompt = document.getElementById('golden-key-prompt');
const btnOpenDoor = document.getElementById('btn-open-door');
const outdoorHomeDoor = document.getElementById('outdoor-home-door');

const fridgeDoor = document.getElementById('fridge-door');
const fridgeBody = document.querySelector('.fridge-body');
const btnFridgeToggle = document.getElementById('btn-fridge-toggle');
const whiteCat = document.getElementById('white-cat');
const catBubble = document.getElementById('cat-bubble');
const catEyesNormal = document.getElementById('cat-eyes-normal');
const catEyesHappy = document.getElementById('cat-eyes-happy');

const floorLamp = document.getElementById('floor-lamp');
const btnLampToggle = document.getElementById('btn-lamp-toggle');
const cakeCandle = document.getElementById('cake-candle');
const btnBlowCandle = document.getElementById('btn-blow-candle');
const btnCutCake = document.getElementById('btn-cut-cake');
const cakeSliceOverlay = document.getElementById('cake-slice-overlay');

const giftBoxVisual = document.getElementById('gift-box-visual');
const btnOpenGift = document.getElementById('btn-open-gift');
const btnOpenEnvelope = document.getElementById('btn-open-envelope');
const letterModal = document.getElementById('letter-modal');
const envelopeStep = document.getElementById('envelope-step');
const letterStep = document.getElementById('letter-step');
const btnUnfoldLetter = document.getElementById('btn-unfold-letter');
const btnCloseEnvelope = document.getElementById('btn-close-envelope');
const btnCloseLetter = document.getElementById('btn-close-letter');

const snowCanvas = document.getElementById('snow-canvas');
const snowCtx = snowCanvas.getContext('2d');
const winSnowCanvas = document.getElementById('window-snow-canvas');
const winSnowCtx = winSnowCanvas.getContext('2d');
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');

let outdoorFlakes = [];
let windowFlakes = [];
let confettiParticles = [];
let groundSnowDrift = [];

function updateOrientationHint() {
  if (!gateStatus || state.gateEntered) return;
  const isLandscape = window.innerWidth > window.innerHeight;
  gateStatus.textContent = isLandscape
    ? 'Landscape view ready — tap either door to enter'
    : 'Tip: Rotate to landscape, then tap either door to enter';
}

function openGrandDoors() {
  if (state.gateEntered) return;
  state.gateEntered = true;
  sfx.playDoorOpen();
  gatekeeperOverlay.classList.add('doors-opening');
  setTimeout(() => {
    gatekeeperOverlay.classList.add('gate-dismissed');
    resizeCanvases();
  }, 760);
}

doorLeft.addEventListener('click', openGrandDoors);
doorRight.addEventListener('click', openGrandDoors);

function resizeCanvases() {
  snowCanvas.width = outdoorScene.clientWidth || window.innerWidth;
  snowCanvas.height = outdoorScene.clientHeight || window.innerHeight;

  const winEl = winSnowCanvas.parentElement;
  if (winEl && winEl.clientWidth && winEl.clientHeight) {
    winSnowCanvas.width = winEl.clientWidth;
    winSnowCanvas.height = winEl.clientHeight;
  }

  confettiCanvas.width = apartmentScene.clientWidth || window.innerWidth;
  confettiCanvas.height = apartmentScene.clientHeight || window.innerHeight;

  const cols = Math.max(40, Math.floor(snowCanvas.width / 10));
  groundSnowDrift = new Array(cols).fill(0);
}

function initSnowFlakes() {
  outdoorFlakes = Array.from({ length: 110 }, () => ({
    x: Math.random() * (snowCanvas.width || window.innerWidth),
    y: Math.random() * (snowCanvas.height || window.innerHeight),
    r: 1.6 + Math.random() * 2.8,
    vy: 0.9 + Math.random() * 1.6,
    vx: -0.4 + Math.random() * 0.8,
    phase: Math.random() * Math.PI * 2
  }));

  windowFlakes = Array.from({ length: 26 }, () => ({
    x: Math.random() * (winSnowCanvas.width || 150),
    y: Math.random() * (winSnowCanvas.height || 140),
    r: 1.3 + Math.random() * 2,
    vy: 0.7 + Math.random() * 1.2,
    vx: -0.3 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2
  }));
}

function resetSnowAccumulation() {
  groundSnowDrift.fill(0);
}

function spawnConfettiBurst(originX, originY) {
  const colors = ['#f43f5e', '#fbbf24', '#38bdf8', '#34d399', '#a78bfa', '#fb923c'];
  for (let i = 0; i < 65; i++) {
    const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.5;
    const speed = 3 + Math.random() * 7;
    confettiParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3,
      vy: Math.sin(angle) * speed - 2,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      color: colors[i % colors.length],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      life: 1
    });
  }
}

function updateAndDrawAnimations() {
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  const roadTop = snowCanvas.height * 0.83;

  if (!state.inApartment) {
    for (const f of outdoorFlakes) {
      f.phase += 0.025;
      f.x += f.vx + Math.sin(f.phase) * 0.35;
      f.y += f.vy;

      if (f.y >= roadTop) {
        const idx = Math.min(
          groundSnowDrift.length - 1,
          Math.max(0, Math.floor((f.x / snowCanvas.width) * groundSnowDrift.length))
        );
        groundSnowDrift[idx] = Math.min(18, groundSnowDrift[idx] + 0.14);
        f.y = -6;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x < 0) f.x = snowCanvas.width;
      if (f.x > snowCanvas.width) f.x = 0;

      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      snowCtx.fill();
    }
  }

  if (groundSnowDrift.length > 0) {
    snowCtx.beginPath();
    snowCtx.moveTo(0, roadTop);
    const step = snowCanvas.width / groundSnowDrift.length;
    for (let i = 0; i < groundSnowDrift.length; i++) {
      snowCtx.lineTo(i * step, roadTop - groundSnowDrift[i]);
    }
    snowCtx.lineTo(snowCanvas.width, roadTop);
    snowCtx.closePath();
    snowCtx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    snowCtx.fill();
  }

  winSnowCtx.clearRect(0, 0, winSnowCanvas.width, winSnowCanvas.height);
  for (const wf of windowFlakes) {
    wf.phase += 0.03;
    wf.x += wf.vx + Math.cos(wf.phase) * 0.25;
    wf.y += wf.vy;
    if (wf.y > winSnowCanvas.height * 0.78) {
      wf.y = -4;
      wf.x = Math.random() * winSnowCanvas.width;
    }
    if (wf.x < 0) wf.x = winSnowCanvas.width;
    if (wf.x > winSnowCanvas.width) wf.x = 0;

    winSnowCtx.beginPath();
    winSnowCtx.arc(wf.x, wf.y, wf.r, 0, Math.PI * 2);
    winSnowCtx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    winSnowCtx.fill();
  }

  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles = confettiParticles.filter(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.16;
    p.rot += p.vRot;
    p.life -= 0.011;

    if (p.life <= 0) return false;
    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rot);
    confettiCtx.globalAlpha = Math.max(0, p.life);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    confettiCtx.restore();
    return true;
  });

  requestAnimationFrame(updateAndDrawAnimations);
}

function applyTimeTheme() {
  const p = TIME_PALETTES[state.time] || TIME_PALETTES.afternoon;
  const root = document.documentElement;
  root.style.setProperty('--sky-top', p.skyTop);
  root.style.setProperty('--sky-mid', p.skyMid);
  root.style.setProperty('--sky-bottom', p.skyBottom);
  root.style.setProperty('--sun-x', p.sunX);
  root.style.setProperty('--sun-y', p.sunY);
  root.style.setProperty('--sun-color', p.sunColor);
  root.style.setProperty('--sun-glow', p.sunGlow);
  root.style.setProperty('--stars-opacity', p.stars);
  root.style.setProperty('--aurora-opacity', p.aurora);

  document.querySelectorAll('.seg-btn[data-time]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.time === state.time);
  });
}

function applyCarColor() {
  const c = CAR_PALETTES[state.car] || CAR_PALETTES.red;
  const root = document.documentElement;
  root.style.setProperty('--car-primary', c.primary);
  root.style.setProperty('--car-secondary', c.secondary);
  root.style.setProperty('--car-roof', c.roof);

  document.querySelectorAll('.color-swatch').forEach(sw => {
    sw.classList.toggle('active', sw.dataset.car === state.car);
  });
}

function applyLanguage() {
  const t = I18N[state.lang] || I18N.en;
  document.getElementById('ui-brand-title').textContent = t.brandTitle;
  document.getElementById('ui-time-label').textContent = t.timeLabel;
  document.getElementById('btn-time-morning').textContent = t.morning;
  document.getElementById('btn-time-afternoon').textContent = t.afternoon;
  document.getElementById('btn-time-sunset').textContent = t.sunset;
  document.getElementById('btn-time-night').textContent = t.night;
  document.getElementById('ui-car-label').textContent = t.carLabel;
  document.getElementById('btn-sound-toggle').textContent = sfx.muted ? t.soundOff : t.soundOn;
  document.getElementById('btn-replay').textContent = t.replay;

  document.getElementById('ui-press-move').textContent = t.pressToMove;
  btnPressMat.textContent = t.pressHere;
  document.getElementById('ui-use-key-text').textContent = t.useKey;
  btnOpenDoor.textContent = t.openDoor;

  catBubble.textContent = t.catBubble;
  btnFridgeToggle.textContent = state.fridgeOpen ? t.closeFridge : t.openFridge;
  document.getElementById('label-milk').textContent = t.milk;
  document.getElementById('label-nuts').textContent = t.nuts;
  document.getElementById('label-potato').textContent = t.potato;
  document.getElementById('label-water').textContent = t.water;
  document.querySelectorAll('.fridge-welcome-tag').forEach(tag => {
    tag.textContent = t.welcomeHomeTilde;
  });

  btnLampToggle.textContent = state.lampOff ? t.turnOn : t.turnOff;
  btnBlowCandle.textContent = t.blow;
  btnCutCake.textContent = t.cut;
  document.getElementById('ui-roasted-label').textContent = t.roastedTitle;
  btnOpenGift.textContent = t.openGift;
  btnOpenEnvelope.textContent = t.openEnvelope;
  document.getElementById('ui-envelope-title').textContent = t.envelopeTitle;
  document.getElementById('ui-envelope-desc').textContent = t.envelopeDesc;
  btnUnfoldLetter.textContent = t.unfoldLetter;
  btnCloseEnvelope.textContent = t.close;
  btnCloseLetter.textContent = t.close;

  document.getElementById('letter-title').textContent = t.letterTitle;
  const letterContainer = document.getElementById('letter-paragraphs');
  letterContainer.innerHTML = '';
  t.letterParas.forEach(line => {
    const p = document.createElement('p');
    p.textContent = line;
    letterContainer.appendChild(p);
  });
}

function enterApartmentStage() {
  sfx.playDoorOpen();
  outdoorHomeDoor.classList.add('unlocked-open');
  setTimeout(() => {
    state.stage = 3;
    state.inApartment = true;
    outdoorScene.classList.add('hidden');
    apartmentScene.classList.remove('hidden');
    resizeCanvases();
    spawnConfettiBurst(confettiCanvas.width * 0.5, confettiCanvas.height * 0.25);
    sfx.playPopperBurst();
  }, 360);
}

function resetStory() {
  state.stage = 1;
  state.carMoving = false;
  state.carArrived = false;
  state.matPressed = false;
  state.keyUsed = false;
  state.fridgeOpen = false;
  state.lampOff = false;
  state.candleBlown = false;
  state.cakeSlicesEaten = 0;
  state.giftOpened = false;
  state.inApartment = false;

  resetSnowAccumulation();
  confettiParticles = [];

  apartmentScene.classList.add('hidden');
  outdoorScene.classList.remove('hidden');
  outdoorHomeDoor.classList.remove('unlocked-open');

  carUnit.style.transition = 'none';
  carUnit.style.left = '';
  carUnit.classList.remove('driving');
  void carUnit.offsetWidth;
  carUnit.style.transition = '';
  carPrompt.classList.remove('hidden');

  stage2Controls.classList.add('hidden');
  btnPressMat.classList.remove('hidden');
  goldenKeyPrompt.classList.add('hidden');
  btnOpenDoor.classList.add('hidden');

  fridgeDoor.classList.remove('open');
  document.querySelectorAll('.fridge-item').forEach(item => {
    item.classList.remove('dancing');
    const tag = item.querySelector('.fridge-welcome-tag');
    if (tag) tag.classList.add('hidden');
  });

  catBubble.classList.add('hidden');
  catEyesNormal.classList.remove('hidden');
  catEyesHappy.classList.add('hidden');

  floorLamp.classList.remove('off');
  document.documentElement.style.setProperty('--room-dim', '0');

  cakeCandle.classList.remove('blown');
  btnBlowCandle.classList.remove('hidden');
  btnCutCake.classList.add('hidden');
  cakeSliceOverlay.style.width = '0%';

  document.querySelectorAll('.potato-piece').forEach(p => {
    p.classList.remove('hidden');
  });

  giftBoxVisual.classList.remove('opened');
  btnOpenGift.classList.remove('hidden');
  btnOpenEnvelope.classList.add('hidden');
  letterModal.classList.add('hidden');
  envelopeStep.classList.remove('hidden');
  letterStep.classList.add('hidden');

  applyLanguage();
  resizeCanvases();
}

document.querySelectorAll('.seg-btn[data-time]').forEach(btn => {
  btn.addEventListener('click', () => {
    state.time = btn.dataset.time;
    applyTimeTheme();
    sfx.playChime();
  });
});

document.querySelectorAll('.color-swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    state.car = sw.dataset.car;
    applyCarColor();
    sfx.playChime();
  });
});

document.getElementById('btn-lang-toggle').addEventListener('click', () => {
  state.lang = state.lang === 'en' ? 'ru' : 'en';
  applyLanguage();
  sfx.playChime();
});

document.getElementById('btn-sound-toggle').addEventListener('click', () => {
  sfx.muted = !sfx.muted;
  applyLanguage();
  if (!sfx.muted) sfx.playChime();
});

document.getElementById('btn-replay').addEventListener('click', () => {
  sfx.playChime();
  resetStory();
});

carUnit.addEventListener('click', () => {
  if (state.stage !== 1 || state.carMoving || state.carArrived) return;
  state.carMoving = true;
  carPrompt.classList.add('hidden');
  carUnit.classList.add('driving');
  sfx.playEngineDrive();

  const targetLeft = Math.max(110, Math.min(280, outdoorScene.clientWidth * 0.24));
  carUnit.style.left = `${targetLeft}px`;

  setTimeout(() => {
    state.carMoving = false;
    state.carArrived = true;
    state.stage = 2;
    carUnit.classList.remove('driving');
    sfx.playChime();
    stage2Controls.classList.remove('hidden');
  }, 2150);
});

btnPressMat.addEventListener('click', () => {
  if (state.matPressed) return;
  state.matPressed = true;
  btnPressMat.classList.add('hidden');
  goldenKeyPrompt.classList.remove('hidden');
  sfx.playChime();
});

goldenKeyPrompt.addEventListener('click', () => {
  if (state.keyUsed) return;
  state.keyUsed = true;
  goldenKeyPrompt.classList.add('hidden');
  btnOpenDoor.classList.remove('hidden');
  sfx.playChime();
});

btnOpenDoor.addEventListener('click', enterApartmentStage);
outdoorHomeDoor.addEventListener('click', () => {
  if (state.stage === 2 && state.keyUsed) {
    enterApartmentStage();
  }
});

document.querySelectorAll('.party-popper').forEach(popper => {
  popper.addEventListener('click', () => {
    const rect = popper.getBoundingClientRect();
    const sceneRect = apartmentScene.getBoundingClientRect();
    const x = rect.left - sceneRect.left + rect.width / 2;
    const y = rect.top - sceneRect.top + rect.height / 2;
    spawnConfettiBurst(x, y);
    sfx.playPopperBurst();
  });
});

whiteCat.addEventListener('click', () => {
  sfx.playCatMeow();
  catEyesNormal.classList.add('hidden');
  catEyesHappy.classList.remove('hidden');
  catBubble.classList.remove('hidden');

  clearTimeout(whiteCat._timer);
  whiteCat._timer = setTimeout(() => {
    catEyesHappy.classList.add('hidden');
    catEyesNormal.classList.remove('hidden');
    catBubble.classList.add('hidden');
  }, 2200);
});

function setFridgeState(open) {
  state.fridgeOpen = open;
  fridgeDoor.classList.toggle('open', open);
  applyLanguage();
  sfx.playDoorOpen();
}

fridgeDoor.addEventListener('click', e => {
  e.stopPropagation();
  setFridgeState(!state.fridgeOpen);
});

fridgeBody.addEventListener('click', e => {
  if (e.target.closest('.fridge-item')) return;
  if (state.fridgeOpen) {
    setFridgeState(false);
  }
});

btnFridgeToggle.addEventListener('click', () => {
  setFridgeState(!state.fridgeOpen);
});

document.querySelectorAll('.fridge-item').forEach(item => {
  item.addEventListener('click', e => {
    e.stopPropagation();
    if (!state.fridgeOpen) {
      setFridgeState(true);
      return;
    }
    sfx.playChime();
    item.classList.add('dancing');
    const tag = item.querySelector('.fridge-welcome-tag');
    if (tag) tag.classList.remove('hidden');

    clearTimeout(item._danceTimer);
    item._danceTimer = setTimeout(() => {
      item.classList.remove('dancing');
      if (tag) tag.classList.add('hidden');
    }, 1800);
  });
});

btnLampToggle.addEventListener('click', () => {
  state.lampOff = !state.lampOff;
  floorLamp.classList.toggle('off', state.lampOff);
  document.documentElement.style.setProperty('--room-dim', state.lampOff ? '1' : '0');
  applyLanguage();
  sfx.playChime();
});

btnBlowCandle.addEventListener('click', () => {
  if (state.candleBlown) return;
  state.candleBlown = true;
  cakeCandle.classList.add('blown');
  btnBlowCandle.classList.add('hidden');
  btnCutCake.classList.remove('hidden');

  state.lampOff = false;
  floorLamp.classList.remove('off');
  document.documentElement.style.setProperty('--room-dim', '0');
  applyLanguage();
  sfx.playCandleBlow();
});

btnCutCake.addEventListener('click', () => {
  if (state.cakeSlicesEaten >= 3) return;
  state.cakeSlicesEaten += 1;
  cakeSliceOverlay.style.width = `${state.cakeSlicesEaten * 33.33}%`;
  sfx.playSliceEat();
  if (state.cakeSlicesEaten >= 3) {
    btnCutCake.classList.add('hidden');
  }
});

document.querySelectorAll('.potato-piece').forEach(piece => {
  piece.addEventListener('click', () => {
    piece.classList.add('hidden');
    sfx.playSliceEat();
  });
});

function openGiftAction() {
  if (state.giftOpened) return;
  state.giftOpened = true;
  giftBoxVisual.classList.add('opened');
  btnOpenGift.classList.add('hidden');
  btnOpenEnvelope.classList.remove('hidden');
  sfx.playPopperBurst();
}

function openEnvelopeModal() {
  envelopeStep.classList.remove('hidden');
  letterStep.classList.add('hidden');
  letterModal.classList.remove('hidden');
  sfx.playChime();
}

giftBoxVisual.addEventListener('click', openGiftAction);
btnOpenGift.addEventListener('click', openGiftAction);
btnOpenEnvelope.addEventListener('click', openEnvelopeModal);

btnUnfoldLetter.addEventListener('click', () => {
  envelopeStep.classList.add('hidden');
  letterStep.classList.remove('hidden');
  sfx.playChime();
});

btnCloseEnvelope.addEventListener('click', () => {
  letterModal.classList.add('hidden');
});

btnCloseLetter.addEventListener('click', () => {
  letterModal.classList.add('hidden');
});

letterModal.addEventListener('click', e => {
  if (e.target === letterModal) {
    letterModal.classList.add('hidden');
  }
});

window.addEventListener('resize', () => {
  resizeCanvases();
  updateOrientationHint();
});

window.addEventListener('orientationchange', () => {
  updateOrientationHint();
  setTimeout(resizeCanvases, 150);
});

window.addEventListener('load', () => {
  resizeCanvases();
  initSnowFlakes();
  updateOrientationHint();
  applyTimeTheme();
  applyCarColor();
  applyLanguage();
  requestAnimationFrame(updateAndDrawAnimations);
});