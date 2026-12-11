/* =========================================================================
   EXPANSION.JS — SÜRE BASKISI, EPİKRİZ KARTI, KARİYER HEDEFLERİ & FİNAL,
   ÇİFT PARA BİRİMİ (🪙 JETON), ÖZEL KLİNİK, E-REÇETE, HAVA & ROZETLER
   ========================================================================= */[span_2](start_span)[span_2](end_span)

(function () {
  /* --- 1. EK CSS STİLLERİ --- */
  const style = document.createElement('style');
  style.textContent = `
    .weather-tag {
      position: absolute; top: 8px; left: 50%; transform: translateX(-50%);
      background: rgba(9, 13, 22, 0.9); border: 1.5px solid #3bc9db; border-radius: 999px;
      padding: 3px 10px; font-family: var(--font-pixel); font-size: 10px;
      color: #e0fbfc; font-weight: 800; white-space: nowrap; pointer-events: none;
    }
    #careerGoalBar {
      background: linear-gradient(90deg, rgba(16, 26, 46, 0.92), rgba(24, 34, 56, 0.92));
      border-bottom: 1px solid rgba(59, 201, 219, 0.28);
      padding: 4px 12px; display: flex; align-items: center; justify-content: space-between;
      gap: 8px; font-family: var(--font-pixel); font-size: 10.5px; cursor: pointer;
      min-height: 28px;
    }
    #careerGoalBar:hover { background: rgba(28, 42, 70, 0.95); }
    #achToast {
      position: fixed; top: 56px; right: 14px; z-index: 200;
      background: linear-gradient(135deg, #1b263b 0%, #0f172a 100%);
      border: 2px solid var(--accent-gold); border-radius: 10px;
      padding: 10px 14px; max-width: 310px; box-shadow: 0 8px 24px rgba(0,0,0,0.55);
      display: none; flex-direction: column; gap: 3px; animation: toastPop 0.25s ease-out;
    }
    @keyframes toastPop {
      from { opacity: 0; transform: translateY(-10px) scale(0.96); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .rx-paper {
      background: #f8f9fa; color: #111827; border: 2px solid #1c7ed6;
      border-radius: 8px; padding: 12px; display: flex; flex-direction: column; gap: 8px;
      position: relative; overflow: hidden;
    }
    .rx-header {
      border-bottom: 2px solid #1c7ed6; padding-bottom: 6px;
      display: flex; justify-content: space-between; align-items: center;
      font-family: var(--font-pixel); font-size: 10.5px; font-weight: 900; color: #1864ab;
    }
    .rx-stamp {
      position: absolute; right: 14px; bottom: 12px;
      border: 2.5px solid #c92a2a; color: #c92a2a; border-radius: 6px;
      padding: 4px 8px; font-family: var(--font-pixel); font-size: 10px; font-weight: 900;
      transform: rotate(-10deg); opacity: 0.92; pointer-events: none;
    }
    .badge-card {
      background: var(--bg-card); border: 1.5px solid var(--border-subtle);
      border-radius: 8px; padding: 9px 10px; display: flex; align-items: center; gap: 10px;
    }
    .badge-card.unlocked {
      border-color: var(--accent-gold); background: rgba(252, 196, 25, 0.08);
    }
    .badge-ico { font-size: 22px; width: 32px; text-align: center; flex-shrink: 0; }
    .clinic-banner {
      background: linear-gradient(135deg, #102a43 0%, #1d3557 100%);
      border: 1.5px solid var(--accent-cyan); border-radius: 10px; padding: 12px;
      display: flex; flex-direction: column; gap: 5px;
    }
    #epicrisisCanvas {
      width: 100%; border-radius: 10px; border: 1.5px solid var(--accent-cyan);
      background: #090d16; box-shadow: 0 8px 24px rgba(0,0,0,0.45);
    }
  `;
  document.head.appendChild(style);

  /* --- 2. GENİŞLETİLMİŞ DURUM ŞEMASI --- */
  function defaultExpansionData() {
    return {
      weather: 'clear',
      gameCoins: 0,
      freeCafeTickets: 0,
      gameGear: { proChair: false, proHeadset: false, cafeVip: false },
      careerGoalStep: 0,
      finalReached: false,
      clinic: {
        owned: false,
        name: 'Özel Sağlık Polikliniği',
        level: 1,
        staff: { nurse: false, radTech: false, specialist: false, prof: false },
        adLevel: 0,
        totalEarned: 0
      },
      stats: {
        prescriptionsWritten: 0,
        bribesRefused: 0,
        whiteCodes: 0,
        sahinBreakdowns: 0,
        stormShifts: 0,
        fastSaves: 0,
        timeouts: 0
      },
      achievements: []
    };
  }

  function ensureExpansionState(target) {
    const def = defaultExpansionData();
    if (!target.weather) target.weather = def.weather;
    if (typeof target.gameCoins !== 'number') target.gameCoins = 0;
    if (typeof target.freeCafeTickets !== 'number') target.freeCafeTickets = 0;
    if (typeof target.careerGoalStep !== 'number') target.careerGoalStep = 0;
    if (typeof target.finalReached !== 'boolean') target.finalReached = false;
    target.gameGear = { ...def.gameGear, ...(target.gameGear || {}) };
    target.clinic = { ...def.clinic, ...(target.clinic || {}) };
    target.clinic.staff = { ...def.clinic.staff, ...((target.clinic && target.clinic.staff) || {}) };
    target.stats = { ...def.stats, ...(target.stats || {}) };
    if (!Array.isArray(target.achievements)) target.achievements = [];
    return target;
  }

  ensureExpansionState(state);

  const origCreateFresh = window.createFreshState;
  window.createFreshState = function () {
    return ensureExpansionState(origCreateFresh());
  };

  const origLoadCareer = window.loadCareer;
  window.loadCareer = function () {
    const ok = origLoadCareer();
    if (ok) ensureExpansionState(state);
    return ok;
  };

  /* --- 3. 5 AŞAMALI KARİYER HEDEFİ & BÜYÜK FİNAL SİSTEMİ --- */
  const CAREER_GOALS = [
    {
      title: 'AŞAMA 1/5: İLK NÖBETİ ATLAT',
      desc: 'Toplam 5 hastayı başarıyla kurtar.',
      reward: 300,
      check: () => state.totalSaved >= 5
    },
    {
      title: 'AŞAMA 2/5: UZMANLIĞA GEÇ',
      desc: 'TUS puanını yükseltip 8 branştan birine yerleş.',
      reward: 600,
      check: () => state.specialty !== 'none'
    },
    {
      title: 'AŞAMA 3/5: HAYATINI KUR',
      desc: 'Kendi arabanı al VEYA evine 4K Monitör + PS5 Pro kur.',
      reward: 800,
      check: () => state.assets.car !== 'Yok (Belediye Otobüsü)' || (state.assets.hasPs5 && state.assets.hasMonitor)
    },
    {
      title: 'AŞAMA 4/5: ÖZEL KLİNİĞİNİ AÇ',
      desc: '6.000₺ sermaye ile kendi Özel Muayenehaneni aç.',
      reward: 1200,
      check: () => state.clinic.owned
    },
    {
      title: 'AŞAMA 5/5: EFSANE BAŞHEKİM ZİRVESİ',
      desc: 'Kliniğini Seviye 3 (Özel Hastane) yap ve 85+ İtibara ulaş.',
      reward: 3500,
      check: () => state.clinic.owned && state.clinic.level >= 3 && state.rep >= 85
    }
  ];

  function getCrisisNightInfo(dayNum) {
    if (dayNum === 3) return { id: 'inspector', label: '🕵️ KRİZ GECESİ: BAKANLIK MÜFETTİŞİ (0 Hata = +600₺)', forceTrauma: false };
    if (dayNum === 5) return { id: 'disaster',  label: '🚑 AFET NÖBETİ: OTOYOLDA ZİNCİRLEME KAZA (+900₺)', forceTrauma: true };
    if (dayNum === 7) return { id: 'chaos',     label: '🚨 KAOS GECESİ: YÜKSEK BEYAZ KOD & RÜŞVET (+800₺)', forceTrauma: false };
    return null;
  }

  function updateCareerGoalBar() {
    const bar = document.getElementById('careerGoalBar');
    if (!bar) return;
    const crisis = getCrisisNightInfo(state.day);
    if (state.careerGoalStep >= CAREER_GOALS.length) {
      bar.innerHTML = `
        <span style="color:var(--accent-gold);font-weight:900;">👑 KARİYER ZİRVESİ TAMAMLANDI (SONSUZ MOD)</span>
        <span style="color:var(--accent-cyan);">Hedefler & Epikriz ▸</span>`;
      return;
    }
    const g = CAREER_GOALS[state.careerGoalStep];
    const rightTxt = crisis
      ? `<span style="color:#ff8787;font-weight:800;">${crisis.label}</span>`
      : `<span style="color:var(--accent-green);">Ödül: +${g.reward}₺ ▸</span>`;
    bar.innerHTML = `
      <span style="color:var(--accent-cyan);font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🎯 ${g.title} — <span style="color:#f1f3f5;font-weight:600;">${g.desc}</span></span>
      ${rightTxt}`;
  }

  function checkCareerGoals() {
    ensureExpansionState(state);
    let progressed = false;
    while (state.careerGoalStep < CAREER_GOALS.length && CAREER_GOALS[state.careerGoalStep].check()) {
      const doneGoal = CAREER_GOALS[state.careerGoalStep];
      state.careerGoalStep++;
      state.money += doneGoal.reward;
      addTx(`Kariyer Hedefi Tamamlandı: ${doneGoal.title}`, doneGoal.reward, 'pos');
      showAchToast({ icon: '🎯', title: doneGoal.title, reward: doneGoal.reward });
      progressed = true;

      if (state.careerGoalStep >= CAREER_GOALS.length && !state.finalReached) {
        state.finalReached = true;
        saveCareer();
        setTimeout(() => openEpicrisisCard('victory'), 900);
      }
    }
    if (progressed) { updateHud(); saveCareer(); }
    updateCareerGoalBar();
  }

  function renderCareerGoalsDrawer() {
    const body = openSidePanel('🎯 KARİYER YOL HARİTASI & FİNAL');
    body.innerHTML = `
      <div class="clinic-banner">
        <div style="font-family:var(--font-pixel);color:var(--accent-gold);font-size:12.5px;font-weight:900;">PRATİSYENLİKTEN ÖZEL HASTANE PATRONLUĞUNA</div>
        <div style="font-size:11.5px;color:#dee2e6;line-height:1.45;">
          5 aşamayı tamamlayarak <strong>Efsane Başhekim Finaline</strong> ulaş! Ayrıca <strong>Gün 3, Gün 5 ve Gün 7</strong> özel Kriz Geceleri ekstra prim kazandırır.
        </div>
      </div>`;

    CAREER_GOALS.forEach((g, idx) => {
      const done = idx < state.careerGoalStep;
      const isCurrent = idx === state.careerGoalStep;
      const card = document.createElement('div');
      card.className = 'badge-card' + (done ? ' unlocked' : '');
      if (isCurrent) card.style.borderColor = 'var(--accent-cyan)';
      card.innerHTML = `
        <div class="badge-ico">${done ? '✅' : (isCurrent ? '🎯' : '🔒')}</div>
        <div style="flex:1;">
          <div style="font-size:12px;font-weight:800;color:${done ? 'var(--accent-gold)' : (isCurrent ? 'var(--accent-cyan)' : '#94a3b8')};">${g.title}</div>
          <div style="font-size:11px;color:#ced4da;">${g.desc}</div>
        </div>
        <div style="font-family:var(--font-pixel);font-size:10.5px;color:var(--accent-green);font-weight:800;">+${g.reward}₺</div>`;
      body.appendChild(card);
    });

    addChoice(body, '🪪 Epikriz Kartını Görüntüle / Paylaş', () => openEpicrisisCard(state.finalReached ? 'victory' : 'shift'), 'purple');
  }

  /* --- 4. OPSİYONEL SÜRE BASKISI MOTORU --- */
  let caseTimerInterval = null;
  let caseTimeTotal = 0;
  let caseTimeLeft = 0;
  let caseTimerPaused = false;
  let lastBeepSec = -1;

  function stopCaseTimer() {
    if (caseTimerInterval) {
      clearInterval(caseTimerInterval);
      caseTimerInterval = null;
    }
    caseTimerPaused = false;
    lastBeepSec = -1;
    const wrap = document.getElementById('caseTimerWrap');
    if (wrap) wrap.style.display = 'none';
  }
  window.stopCaseTimer = stopCaseTimer;

  function setCaseTimerPaused(paused) {
    caseTimerPaused = !!paused;
  }
  window.setCaseTimerPaused = setCaseTimerPaused;

  function getCaseRemainingRatio() {
    if (!state.timePressure || caseTimeTotal <= 0) return 0;
    return Math.max(0, caseTimeLeft / caseTimeTotal);
  }
  window.getCaseRemainingRatio = getCaseRemainingRatio;

  function startCaseTimer(patient) {
    stopCaseTimer();
    if (!state.timePressure || !patient || state.location !== 'er') return;

    const isHard = state.diff === 'hard';
    const baseDurations = {
      red: isHard ? 24 : 30,
      yellow: isHard ? 34 : 42,
      green: isHard ? 45 : 55
    };
    caseTimeTotal = baseDurations[patient.triage] || 38;
    caseTimeLeft = caseTimeTotal;
    lastBeepSec = -1;

    const wrap = document.getElementById('caseTimerWrap');
    const fill = document.getElementById('caseTimerFill');
    const label = document.getElementById('caseTimerLabel');
    if (!wrap || !fill || !label) return;
    wrap.style.display = 'block';

    function renderTimerBar() {
      const pct = Math.max(0, (caseTimeLeft / caseTimeTotal) * 100);
      fill.style.width = `${pct.toFixed(1)}%`;
      if (pct > 50) fill.style.background = 'linear-gradient(90deg, #22b8cf, #51cf66)';
      else if (pct > 25) fill.style.background = 'linear-gradient(90deg, #f59f00, #fcc419)';
      else fill.style.background = 'linear-gradient(90deg, #c92a2a, #ff6b6b)';

      const pauseTxt = caseTimerPaused ? ' (DURAKLATILDI)' : '';
      label.textContent = `⏱️ SÜRE BASKISI: ${Math.max(0, caseTimeLeft).toFixed(1)} sn${pauseTxt}`;
    }

    renderTimerBar();

    caseTimerInterval = setInterval(() => {
      if (!state.timePressure || state.location !== 'er' || !state.currentPatient) {
        stopCaseTimer();
        return;
      }
      if (caseTimerPaused) {
        renderTimerBar();
        return;
      }
      caseTimeLeft -= 0.1;
      const ceilSec = Math.ceil(caseTimeLeft);
      if (ceilSec <= 5 && ceilSec > 0 && ceilSec !== lastBeepSec) {
        lastBeepSec = ceilSec;
        playBlip(680 + (5 - ceilSec) * 60, 'square', 0.045, 0.035);
      }
      renderTimerBar();

      if (caseTimeLeft <= 0) {
        const timedOutPatient = state.currentPatient;
        stopCaseTimer();
        closeDrawer();
        state.stats.timeouts++;
        playSfx('alarm');
        completeCase(false, `SÜRE DOLDU! Kritik müdahale geciktiği için ${timedOutPatient.name} stabilize edilemedi! (Doğru Tanı: ${timedOutPatient.targetReason})`);
      }
    }, 100);
  }
  window.startCaseTimer = startCaseTimer;

  /* --- 5. ÇİFT PARA BİRİMİ (🪙 OYUN JETONU) --- */
  window.addGameCoins = function (baseAmount) {
    ensureExpansionState(state);
    const mult = state.gameGear.proHeadset ? 1.25 : 1;
    const gained = Math.round(baseAmount * mult);
    state.gameCoins += gained;
    updateHud();
    saveCareer();
    return gained;
  };

  function renderArcadeShopDrawer() {
    ensureExpansionState(state);
    const body = openSidePanel('🪙 OYUN JETONU MAĞAZASI');
    body.innerHTML = `
      <div class="clinic-banner" style="border-color:var(--accent-gold);">
        <div style="font-family:var(--font-pixel);color:var(--accent-gold);font-size:13px;font-weight:900;">BAKİYE: 🪙 ${state.gameCoins.toLocaleString('tr-TR')} JETON</div>
        <div style="font-size:11.5px;color:#dee2e6;line-height:1.45;">
          EA FC 27, GTA 6, NFS ve Tekken 8'den kazandığın jetonlar <strong>sadece oyun ve eğlence</strong> harcamalarında geçer (TL'ye çevrilemez).<br>
          • Kafe Biletin: <strong>${state.freeCafeTickets} Adet</strong> | Kafe VIP: <strong>${state.gameGear.cafeVip ? 'AKTİF ✓' : 'YOK'}</strong>
        </div>
      </div>`;

    addChoice(body, '🎟️ 1 Adet Ücretsiz İnternet Kafe Masa Bileti (150 🪙)', () => {
      if (state.gameCoins < 150) { alert('Yetersiz Oyun Jetonu!'); return; }
      state.gameCoins -= 150;
      state.freeCafeTickets++;
      playSfx('coin'); updateHud(); saveCareer(); renderArcadeShopDrawer();
    }, 'success');

    const gearItems = [
      { key: 'proChair',   name: '🪑 Pro Oyuncu Koltuğu (Nöbet sonu -10 ekstra stres)', cost: 450 },
      { key: 'proHeadset', name: '🎧 E-Spor Kulaklık & DualSense Pro (+%25 Jeton Kazancı)', cost: 750 },
      { key: 'cafeVip',    name: '👑 İnternet Kafe Sınırsız VIP Kartı (Ücretsiz Masa)', cost: 1200 }
    ];

    gearItems.forEach(item => {
      const owned = state.gameGear[item.key];
      addChoice(body, owned ? `✓ ${item.name} [ALINDI]` : `${item.name} (${item.cost} 🪙)`, () => {
        if (owned) return;
        if (state.gameCoins < item.cost) { alert(`Bu ürün için ${item.cost} 🪙 gerekiyor!`); return; }
        state.gameCoins -= item.cost;
        state.gameGear[item.key] = true;
        playSfx('coin'); updateHud(); saveCareer(); renderArcadeShopDrawer();
      }, owned ? 'success' : 'purple');
    });
  }

  /* --- 6. HUD, KARİYER BARI & SAHNE ARAYÜZ ENJEKSİYONU --- */
  function injectExpansionUI() {
    const statsBar = document.querySelector('.hud-stats');
    if (statsBar && !document.getElementById('hudCoins')) {
      const pill = document.createElement('span');
      pill.id = 'hudCoins';
      pill.className = 'stat-pill';
      pill.style.color = '#ffd43b';
      statsBar.insertBefore(pill, statsBar.children[2] || null);
    }

    const hudBtns = document.querySelector('.hud-btns');
    if (hudBtns && !document.getElementById('btnClinicHud')) {
      const btnClinic = document.createElement('button');
      btnClinic.id = 'btnClinicHud';
      btnClinic.className = 'icon-btn';
      btnClinic.title = 'Kendi Özel Kliniğin';
      btnClinic.textContent = '🏥 Kliniğim';
      btnClinic.onclick = () => openDrawer('clinic');

      const btnCoins = document.createElement('button');
      btnCoins.id = 'btnArcadeShopHud';
      btnCoins.className = 'icon-btn';
      btnCoins.title = 'Oyun Jetonu Mağazası';
      btnCoins.textContent = '🪙 Jeton';
      btnCoins.onclick = () => openDrawer('arcadeShop');

      const btnAch = document.createElement('button');
      btnAch.id = 'btnAchHud';
      btnAch.className = 'icon-btn';
      btnAch.title = 'Başarımlar, İstatistikler & Epikriz Kartı';
      btnAch.textContent = '🏆 Rozetler';
      btnAch.onclick = () => openDrawer('achievements');

      hudBtns.insertBefore(btnAch, hudBtns.children[2] || null);
      hudBtns.insertBefore(btnCoins, btnAch);
      hudBtns.insertBefore(btnClinic, btnCoins);
    }

    const hudEl = document.getElementById('hud');
    if (hudEl && !document.getElementById('careerGoalBar')) {
      const goalBar = document.createElement('div');
      goalBar.id = 'careerGoalBar';
      goalBar.onclick = () => openDrawer('careerGoals');
      hudEl.insertAdjacentElement('afterend', goalBar);
    }

    const sceneWrap = document.getElementById('sceneWrap');
    if (sceneWrap && !document.getElementById('weatherTag')) {
      const wt = document.createElement('div');
      wt.id = 'weatherTag';
      wt.className = 'weather-tag';
      sceneWrap.appendChild(wt);
    }

    if (!document.getElementById('achToast')) {
      const toast = document.createElement('div');
      toast.id = 'achToast';
      document.body.appendChild(toast);
    }
    updateWeatherTag();
    updateCoinsDisplay();
    updateCareerGoalBar();
  }

  function updateCoinsDisplay() {
    const pill = document.getElementById('hudCoins');
    if (pill) pill.textContent = `🪙${(state.gameCoins || 0).toLocaleString('tr-TR')}`;
  }

  window.addEventListener('DOMContentLoaded', injectExpansionUI);

  /* --- 7. HAVA DURUMU & GECE-GÜNDÜZ DÖNGÜSÜ --- */
  const WEATHER_META = {
    clear: { label: 'AÇIK', iconNight: '🌙', iconDay: '☀️', traumaBoost: 0 },
    rain:  { label: 'YAĞMURLU (TRAVMA +)', iconNight: '🌧️', iconDay: '🌧️', traumaBoost: 0.45 },
    storm: { label: 'FIRTINALI (ACİL TRAVMA ++)', iconNight: '⛈️', iconDay: '⛈️', traumaBoost: 0.65 },
    fog:   { label: 'SİSLİ', iconNight: '🌫️', iconDay: '🌫️', traumaBoost: 0.2 }
  };

  function getTimePhase(hRaw) {
    const h = hRaw % 24;
    if (h >= 20 || h < 4) return { id: 'night', label: 'GECE', top: '#070b14', bot: '#121c33', tint: null };
    if (h >= 4 && h < 6)  return { id: 'dawn',  label: 'ŞAFAK', top: '#241738', bot: '#d9480f', tint: 'rgba(252, 165, 80, 0.06)' };
    if (h >= 6 && h < 8)  return { id: 'sunrise', label: 'GÜN DOĞUMU', top: '#3b5bdb', bot: '#fcc419', tint: 'rgba(252, 196, 25, 0.08)' };
    if (h >= 8 && h < 18) return { id: 'day',   label: 'GÜNDÜZ', top: '#1c7ed6', bot: '#74c0fc', tint: 'rgba(255, 255, 255, 0.04)' };
    return { id: 'sunset', label: 'GÜN BATIMI', top: '#3b1d52', bot: '#e8590c', tint: 'rgba(232, 89, 12, 0.07)' };
  }

  function updateWeatherTag() {
    const el = document.getElementById('weatherTag');
    if (!el) return;
    const w = WEATHER_META[state.weather] || WEATHER_META.clear;
    const phase = getTimePhase(state.hour);
    const ico = (phase.id === 'night' || phase.id === 'dawn') ? w.iconNight : w.iconDay;
    el.textContent = `${ico} ${phase.label} • ${w.label}`;
  }

  function rollNewWeather() {
    const r = Math.random();
    if (r < 0.42) state.weather = 'clear';
    else if (r < 0.72) state.weather = 'rain';
    else if (r < 0.90) state.weather = 'storm';
    else state.weather = 'fog';
    updateWeatherTag();
  }

  function drawSkyWindow(wx, wy, ww, wh) {
    const phase = getTimePhase(state.hour);
    const g = ctx.createLinearGradient(0, wy, 0, wy + wh);
    g.addColorStop(0, phase.top);
    g.addColorStop(1, phase.bot);
    ctx.fillStyle = g;
    ctx.fillRect(wx, wy, ww, wh);

    if (phase.id === 'night' || phase.id === 'dawn') {
      pxRect(wx + 8, wy + 7, 2, 2, '#fff');
      pxRect(wx + 24, wy + 13, 1, 1, '#fcc419');
      pxRect(wx + ww - 18, wy + 6, 7, 7, '#fef3c7');
      pxRect(wx + ww - 15, wy + 6, 5, 5, phase.top);
    } else if (phase.id === 'sunrise' || phase.id === 'sunset') {
      pxRect(wx + ww / 2 - 6, wy + wh - 12, 12, 10, '#fcc419');
    } else {
      pxRect(wx + ww - 16, wy + 6, 8, 8, '#ffe066');
    }

    pxRect(wx + 2, wy + wh - 12, 10, 12, '#0f172a');
    pxRect(wx + 14, wy + wh - 18, 12, 18, '#1e293b');
    pxRect(wx + 28, wy + wh - 10, 14, 10, '#0f172a');
    pxRect(wx + 44, wy + wh - 15, 10, 15, '#1e293b');
    pxRect(wx + 17, wy + wh - 14, 2, 2, '#fcc419');
    pxRect(wx + 21, wy + wh - 10, 2, 2, '#fcc419');

    if (state.weather === 'rain' || state.weather === 'storm') {
      const drops = state.weather === 'storm' ? 14 : 8;
      for (let i = 0; i < drops; i++) {
        const rx = wx + ((i * 17 + tick * 2) % (ww - 2));
        const ry = wy + ((i * 11 + tick * 3) % (wh - 4));
        pxRect(rx, ry, 1, 4, 'rgba(148, 210, 255, 0.75)');
      }
      if (state.weather === 'storm' && (tick % 190) < 4) {
        pxRect(wx, wy, ww, wh, 'rgba(255, 255, 255, 0.7)');
      }
    } else if (state.weather === 'fog') {
      pxRect(wx, wy + wh - 16, ww, 16, 'rgba(203, 213, 225, 0.28)');
    }

    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.strokeRect(wx, wy, ww, wh);
    pxRect(wx + Math.floor(ww / 2), wy, 2, wh, '#475569');
    pxRect(wx, wy + Math.floor(wh / 2), ww, 1, '#334155');
  }

  const origDrawHospital = window.drawDetailedHospitalRoom;
  window.drawDetailedHospitalRoom = function (spec) {
    origDrawHospital(spec);
    if (spec === 'none') drawSkyWindow(88, 26, 58, 48);
    else if (spec === 'surg') drawSkyWindow(274, 18, 52, 42);
    else drawSkyWindow(202, 16, 114, 44);
    const phase = getTimePhase(state.hour);
    if (phase.tint) pxRect(0, 0, 480, 118, phase.tint);
    if (state.weather === 'storm' && (tick % 190) < 3) {
      pxRect(0, 0, 480, 180, 'rgba(255, 255, 255, 0.12)');
    }
  };

  const origRenderLoc = window.renderLocationScene;
  window.renderLocationScene = function () {
    origRenderLoc();
    const outdoor = ['world', 'pitch', 'dealer'].includes(state.location);
    if (outdoor && (state.weather === 'rain' || state.weather === 'storm')) {
      const count = state.weather === 'storm' ? 42 : 24;
      for (let i = 0; i < count; i++) {
        const rx = (i * 37 + tick * 3) % 480;
        const ry = (i * 23 + tick * 5) % 180;
        pxRect(rx, ry, 1, 5, 'rgba(148, 210, 255, 0.65)');
      }
      if (state.weather === 'storm' && (tick % 190) < 3) {
        pxRect(0, 0, 480, 180, 'rgba(255, 255, 255, 0.16)');
      }
    } else if (outdoor && state.weather === 'fog') {
      pxRect(0, 0, 480, 180, 'rgba(203, 213, 225, 0.12)');
    }
    if (state.location === 'home') drawSkyWindow(22, 20, 88, 56);
  };

  const origUpdateHud = window.updateHud;
  window.updateHud = function () {
    origUpdateHud();
    updateWeatherTag();
    updateCoinsDisplay();
    updateCareerGoalBar();
  };

  /* --- 8. YAĞMURLU GECE TRAVMA & KRİZ GECESİ (BAYRAK SIZINTISI DÜZELTİLMİŞ) --- */
  const origNextPatient = window.nextPatient;
  window.nextPatient = function () {
    stopCaseTimer();
    origNextPatient();
    updateWeatherTag();
    updateCareerGoalBar();
    const p = state.currentPatient;
    if (!p || state.location !== 'er' || state.warnings >= 3) return;

    const crisis = getCrisisNightInfo(state.day);
    const wMeta = WEATHER_META[state.weather];
    const shouldSwapTrauma = (crisis && crisis.forceTrauma) ||
      (wMeta && wMeta.traumaBoost > 0 && Math.random() < wMeta.traumaBoost && state.specialty === 'none');

    if (shouldSwapTrauma) {
      const traumaSpecs = ['ortho', 'surg', 'emerg'];
      if (!traumaSpecs.includes(p.spec) || (crisis && crisis.forceTrauma && p.triage !== 'red')) {
        let tPool = ALL_CASES.filter(c => traumaSpecs.includes(c.spec) && (crisis && crisis.forceTrauma ? c.triage === 'red' : c.triage !== 'green') && !state.usedCaseIds.includes(c.id));
        if (!tPool.length) tPool = ALL_CASES.filter(c => traumaSpecs.includes(c.spec) && c.triage !== 'green');
        if (tPool.length) {
          const picked = tPool[Math.floor(Math.random() * tPool.length)];
          if (state.usedCaseIds[state.usedCaseIds.length - 1] === p.id) state.usedCaseIds.pop();
          if (!state.usedCaseIds.includes(picked.id)) state.usedCaseIds.push(picked.id);
          state.currentPatient = picked;
          state.doorThreat = !!picked.doorThreat || (state.diff === 'hard' && Math.random() < 0.18);
          state.bribePending = !!picked.bribe;
          updateHud(); saveCareer();

          const badgeMap = { red: ['KIRMIZI ALAN', 't-red'], yellow: ['SARI ALAN', 't-yellow'], green: ['YEŞİL ALAN', 't-green'] };
          const [bt, bc] = badgeMap[picked.triage];
          const tag = crisis && crisis.forceTrauma ? '[🚑 AFET KAZASI]' : '[🌧️ HAVA TRAVMASI]';
          const note = crisis && crisis.forceTrauma
            ? '(🚑 Otoyoldaki zincirleme kazadan Kırmızı Alan hastası sevk edildi!)'
            : '(⛈️ Yağışlı hava nedeniyle acile travma başvurusu arttı!)';
          say(`${picked.name} ${tag}`, `"${picked.complaint}"\n${note}`, bt, bc, picked.pitch);
          setTab('talk');
        }
      }
    }

    if (crisis && crisis.id === 'chaos' && Math.random() < 0.45) {
      state.doorThreat = true;
      setTab('talk');
    }

    startCaseTimer(state.currentPatient);
  };

  /* --- 9. GERÇEK E-REÇETE & KAŞE SİSTEMİ (BOŞ EŞLEŞME KORUMALI) --- */
  const RX_DATABASE = [
    { key: 'Konjonktivit', drug: 'Moksifloksasin %0.5 Göz Damlası', dose: '3x1 Damla (7 Gün)' },
    { key: 'Kostokondrit', drug: 'İbuprofen 400 mg Tablet + Lokal Jel', dose: '2x1 Tok Karnına' },
    { key: 'Ürtiker',      drug: 'Setirizin 10 mg Antihistaminik', dose: '1x1 Akşam' },
    { key: 'Gerilim Tipi', drug: 'Parasetamol 500 mg + İstirahat', dose: '3x1 Gerektiğinde' },
    { key: 'Burkulması',   drug: 'RICE + Elastik Bandaj + Diklofenak Jel', dose: '3x1 Topikal + Buz' },
    { key: 'Gastroenterit',drug: 'Oral Rehidratasyon Sıvısı (ORS) + Probiyotik', dose: 'Bol Sıvı + 1x1 Saşe' },
    { key: 'Rinosinüzit',  drug: 'Amoksisilin-Klavulanat 1000 mg + Nazal Yıkama', dose: '2x1 (10 Gün)' },
    { key: 'Buşon',        drug: 'Gliserin Kulak Damlası (Buşon Yumuşatıcı)', dose: '3x3 Damla (5 Gün)' },
    { key: 'Dispepsi',     drug: 'Pantoprazol 40 mg (PPI) + Reflü Diyeti', dose: '1x1 Sabah Aç' }
  ];

  function getCorrectRxForPatient(p) {
    const reason = (p.targetReason || '').toLowerCase();
    return RX_DATABASE.find(item => reason.includes(item.key.toLowerCase())) || null;
  }

  function openPrescriptionPad() {
    const p = state.currentPatient;
    if (!p) return;
    const body = openSidePanel('📝 E-REÇETE & HEKİM KAŞESİ');

    const correctRx = getCorrectRxForPatient(p);
    const pool = [...RX_DATABASE].sort(() => Math.random() - 0.5);
    const options = [];
    if (correctRx) options.push(correctRx);
    for (const item of pool) {
      if (options.length >= 4) break;
      if (!options.some(o => o.drug === item.drug)) options.push(item);
    }
    options.sort(() => Math.random() - 0.5);

    let selectedDrug = options[0].drug;
    let selectedFreq = options[0].dose;

    function renderRx() {
      body.innerHTML = `
        <div class="rx-paper">
          <div class="rx-header">
            <span>T.C. SAĞLIK BAKANLIĞI • E-REÇETE</span>
            <span>GÜN ${state.day}</span>
          </div>
          <div style="font-size:11.5px;line-height:1.45;">
            <strong>Hasta:</strong> ${p.name}<br>
            <strong>Hekim:</strong> ${state.docName} (${SPECIALTIES[state.specialty].title})<br>
            <strong>Seçili İlaç:</strong> <span style="color:#1864ab;font-weight:800;">${selectedDrug}</span><br>
            <strong>Kullanım:</strong> ${selectedFreq}
          </div>
          <div id="rxStampVisual" class="rx-stamp" style="display:none;">KAŞELENDİ ✓<br>${state.docName.slice(0, 18)}</div>
        </div>
        <div style="font-size:11.5px;color:var(--accent-gold);font-weight:800;margin-top:4px;">1. UYGUN İLACI SEÇ:</div>
      `;

      options.forEach(opt => {
        const isSel = opt.drug === selectedDrug;
        addChoice(body, `${isSel ? '☑' : '☐'} ${opt.drug} (${opt.dose})`, () => {
          selectedDrug = opt.drug;
          selectedFreq = opt.dose;
          renderRx();
        }, isSel ? 'success' : '');
      });

      const stampBtn = document.createElement('button');
      stampBtn.className = 'start-btn';
      stampBtn.style.marginTop = '6px';
      stampBtn.textContent = '🟥 REÇETEYİ KAŞELE & TABURCU ET';
      stampBtn.onclick = () => {
        playSfx('stamp');
        const stEl = document.getElementById('rxStampVisual');
        if (stEl) stEl.style.display = 'block';
        stampBtn.disabled = true;

        setTimeout(() => {
          closeDrawer();
          if (p.correctAction !== 'discharge') {
            completeCase(false, `KRİTİK HATA! Yatması veya acil müdahale edilmesi gereken hastaya reçete yazıp eve gönderdin! (Doğru Tanı: ${p.targetReason})`);
            return;
          }
          if (!correctRx || selectedDrug === correctRx.drug) {
            state.stats.prescriptionsWritten++;
            state.tusScore += 1;
            state.money += 80;
            addTx('E-Reçete Tam İsabet Bonusu', 80, 'pos');
            completeCase(true, `E-REÇETE TAM İSABET! (${selectedDrug}) — Hasta güvenle taburcu edildi. (+1 TUS & +80₺ Bonus)`);
          } else {
            completeCase(true, `Taburcu kararı doğru ama ilaç uyuşmadı! Eczacı arayıp (${correctRx.drug}) olarak düzeltti.`);
          }
          checkAchievements();
        }, 420);
      };
      body.appendChild(stampBtn);
    }
    renderRx();
  }

  const origSetTab = window.setTab;
  window.setTab = function (tab) {
    origSetTab(tab);
    if (tab === 'decide') {
      const panel = document.getElementById('subPanel');
      const btns = Array.from(panel.querySelectorAll('button'));
      const dischargeBtn = btns.find(b => b.textContent.includes('Reçete Yaz'));
      if (dischargeBtn) {
        dischargeBtn.textContent = '📝 E-Reçete Yaz, Kaşele & Taburcu Et';
        dischargeBtn.onclick = () => openPrescriptionPad();
      }
    }
  };

  /* --- 10. PAYLAŞILABİLİR EPİKRİZ / FİNAL KARTI (PNG + METİN) --- */
  function pickFunnyDoctorTitle(mode) {
    if (mode === 'victory') return { title: 'EFSANE BAŞHEKİM & ÖZEL HASTANE PATRONU', sub: 'Pratisyenlikten zirveye! Tüm kariyer hedeflerini tamamladı.' };
    if (mode === 'gameover') {
      if (state.stats.timeouts >= 2) return { title: 'KAHVE MOLASINDA HASTAYI UNUTAN HEKİM', sub: 'Süre doldu, başhekimlik dosyayı kapattı!' };
      if (state.warnings >= 3) return { title: 'BAŞHEKİMİN KÂBUSU: 3/3 İDARİ UYARI', sub: 'Acil kapısından hızlı çıkış yapıldı.' };
    }
    if (state.clinic.owned && state.clinic.level >= 2) return { title: 'ÖZEL HASTANE BARONU', sub: 'Hem nöbet tutar hem pasif gelir toplar!' };
    if (state.stats.fastSaves >= 5) return { title: 'SEDYE İLE DRİFT ATAN HIZ REKORTMENİ', sub: 'Süre baskısında soğukkanlı refleks makinesi.' };
    if (state.stats.whiteCodes >= 1 && state.stats.bribesRefused >= 1) return { title: 'ÇELİK SİNİRLİ TIP ETİĞİ MUHAFIZI', sub: 'Ne rüşvete boyun eğer ne Beyaz Kodda geri adım atar!' };
    if (state.stats.sahinBreakdowns >= 1) return { title: 'ŞAHİN\'LE SANAYİYE DÜŞEN NÖBETÇİ', sub: 'Gündüz Mahmut Usta, gece Kırmızı Alan!' };
    if (state.specialty !== 'none') return { title: `${SPECIALTIES[state.specialty].title.toUpperCase()}`, sub: 'TUS bariyerini aştı, polikliniğin hâkimi!' };
    if (state.totalSaved >= 10) return { title: 'ACİL SERVİSİN DEMİRBAŞI', sub: 'Monitör ötmeden tanıyı koyuyor.' };
    return { title: 'UYKUSUZ GECE NÖBETÇİSİ', sub: 'Elinde çay, karşısında 340 vaka!' };
  }

  function openEpicrisisCard(mode = 'shift') {
    const body = openSidePanel(mode === 'victory' ? '👑 BÜYÜK FİNAL — EFSANE EPİKRİZ' : '🪪 PAYLAŞILABİLİR EPİKRİZ KARTI');
    const titleObj = pickFunnyDoctorTitle(mode);
    const modeLabel = state.timePressure ? '⏱️ SÜRE BASKILI MOD' : '☕ RAHAT MOD';
    const sp = SPECIALTIES[state.specialty] || SPECIALTIES.none;

    body.innerHTML = `
      <canvas id="epicrisisCanvas" width="600" height="360"></canvas>
      <div style="font-size:11.5px;color:var(--text-muted);text-align:center;">
        ${mode === 'victory' ? '🎉 TEBRİKLER! Kariyer Zirvesine ulaştın! Kartını indirip paylaşabilir veya Sonsuz Modda devam edebilirsin.' : 'Kartı PNG indirip hikâyene atabilir veya meydan okuma metnini kopyalayabilirsin.'}
      </div>
    `;

    const c = document.getElementById('epicrisisCanvas');
    const x = c.getContext('2d');

    const bg = x.createLinearGradient(0, 0, 600, 360);
    bg.addColorStop(0, mode === 'victory' ? '#1f1606' : '#0b132b');
    bg.addColorStop(0.55, mode === 'victory' ? '#2c2008' : '#132240');
    bg.addColorStop(1, '#090d16');
    x.fillStyle = bg;
    x.fillRect(0, 0, 600, 360);

    const borderCol = mode === 'victory' ? '#fcc419' : (mode === 'gameover' ? '#ff6b6b' : '#3bc9db');
    x.strokeStyle = borderCol;
    x.lineWidth = 4;
    x.strokeRect(10, 10, 580, 340);

    x.fillStyle = 'rgba(255,255,255,0.06)';
    x.fillRect(14, 14, 572, 46);
    x.fillStyle = '#fcc419';
    x.font = 'bold 16px monospace';
    x.fillText(mode === 'victory' ? '👑 AÇILIN BEN DOKTORUM! • ZİRVE FİNALİ' : 'AÇILIN BEN DOKTORUM! • EPİKRİZ KARTI', 28, 43);

    x.fillStyle = state.timePressure ? '#e03131' : '#2b8a3e';
    x.fillRect(422, 24, 150, 26);
    x.fillStyle = '#ffffff';
    x.font = 'bold 11px monospace';
    x.fillText(modeLabel, 432, 41);

    x.fillStyle = '#3bc9db';
    x.font = 'bold 14px monospace';
    x.fillText(`${state.docName.toUpperCase()}  |  ${sp.title}`, 28, 86);

    x.fillStyle = mode === 'gameover' ? '#ff8787' : '#fcc419';
    x.font = 'bold 18px monospace';
    x.fillText(`"${titleObj.title}"`, 28, 118);

    x.fillStyle = '#ced4da';
    x.font = '13px sans-serif';
    x.fillText(titleObj.sub, 28, 142);

    const stats = [
      ['KURTARILAN HASTA', `${state.totalSaved} Kişi`, '#51cf66'],
      ['NÖBET GÜNÜ', `Gün ${state.day}`, '#fcc419'],
      ['TUS PUANI', `${state.tusScore} Puan`, '#b197fc'],
      ['BAKİYE', `${state.money.toLocaleString('tr-TR')}₺`, '#3bc9db'],
      ['HIZLI KURTARMA', `${state.stats.fastSaves} Vaka`, '#ff922b'],
      ['ROZETLER', `${state.achievements.length}/${ACHIEVEMENTS.length}`, '#ffd43b']
    ];
    stats.forEach(([k, v, col], idx) => {
      const colIdx = idx % 3;
      const rowIdx = Math.floor(idx / 3);
      const bx = 28 + colIdx * 184;
      const by = 164 + rowIdx * 68;
      x.fillStyle = 'rgba(9, 13, 22, 0.72)';
      x.fillRect(bx, by, 172, 56);
      x.strokeStyle = 'rgba(255,255,255,0.14)';
      x.lineWidth = 1.5;
      x.strokeRect(bx, by, 172, 56);
      x.fillStyle = '#90a4ae';
      x.font = 'bold 10px monospace';
      x.fillText(k, bx + 10, by + 20);
      x.fillStyle = col;
      x.font = 'bold 16px monospace';
      x.fillText(v, bx + 10, by + 44);
    });

    x.save();
    x.translate(500, 115);
    x.rotate(-0.18);
    x.strokeStyle = mode === 'gameover' ? '#ff6b6b' : (mode === 'victory' ? '#fcc419' : '#51cf66');
    x.lineWidth = 3;
    x.strokeRect(-62, -20, 124, 40);
    x.fillStyle = mode === 'gameover' ? '#ff6b6b' : (mode === 'victory' ? '#fcc419' : '#51cf66');
    x.font = 'bold 13px monospace';
    x.fillText(mode === 'gameover' ? 'MESLEKTEN MEN' : (mode === 'victory' ? 'EFSANE HEKİM 👑' : 'NÖBET ONAYLI ✓'), -54, 5);
    x.restore();

    x.fillStyle = '#90a4ae';
    x.font = 'bold 11px monospace';
    x.fillText('Sen acilde kaç hastayı yaşatabilirsin? • github.com/kurtulustas', 28, 332);

    addChoice(body, '📸 Epikriz Kartını PNG Olarak İndir', () => {
      const a = document.createElement('a');
      a.download = `acilin-ben-doktorum-gun${state.day}.png`;
      a.href = c.toDataURL('image/png');
      a.click();
      playSfx('coin');
    }, 'success');

    addChoice(body, '📋 Meydan Okuma Metnini Kopyala (WhatsApp / X)', () => {
      const shareText = `🩺 AÇILIN BEN DOKTORUM! (${modeLabel})\n🏆 Unvanım: ${titleObj.title}\n✅ Kurtarılan Hasta: ${state.totalSaved} | TUS: ${state.tusScore} | Bakiye: ${state.money.toLocaleString('tr-TR')}₺\nSen bu nöbette hastayı yaşatabilecek misin?`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareText).then(() => alert('Paylaşım metni kopyalandı!'));
      } else {
        prompt('Metni kopyala:', shareText);
      }
      playSfx('msg');
    }, 'purple');
  }
  window.openEpicrisisCard = openEpicrisisCard;

  /* --- 11. KENDİ ÖZEL KLİNİĞİNİ KURMA --- */
  const CLINIC_TIERS = [
    null,
    { level: 1, title: 'Özel Muayenehane', baseIncome: 650, upgradeCost: 12000, nextTitle: 'Özel Tıp Merkezi' },
    { level: 2, title: 'Özel Tıp Merkezi', baseIncome: 1600, upgradeCost: 25000, nextTitle: 'Özel Hastane' },
    { level: 3, title: 'Özel Hastane',     baseIncome: 3800, upgradeCost: 0,     nextTitle: 'MAKSİMUM SEVİYE' }
  ];

  const CLINIC_STAFF = [
    { key: 'nurse',      name: 'Hemşire & Tıbbi Sekreter', cost: 2000,  income: 300 },
    { key: 'radTech',    name: 'Radyoloji & Lab Teknikeri', cost: 3500,  income: 550 },
    { key: 'specialist', name: 'Yardımcı Uzman Hekim',      cost: 6000,  income: 950 },
    { key: 'prof',       name: 'Konsültan Profesör',        cost: 10000, income: 1650 }
  ];

  function calcClinicShiftIncome() {
    const cl = state.clinic;
    if (!cl.owned) return 0;
    let total = CLINIC_TIERS[cl.level].baseIncome;
    CLINIC_STAFF.forEach(st => { if (cl.staff[st.key]) total += st.income; });
    if (state.specialty !== 'none') total = Math.round(total * 1.35);
    total = Math.round(total * (1 + cl.adLevel * 0.2));
    return total;
  }

  function renderClinicDrawer() {
    const body = openSidePanel('🏥 ÖZEL KLİNİK YÖNETİMİ');
    const cl = state.clinic;

    if (!cl.owned) {
      const openCost = 6000;
      const isSpec = state.specialty !== 'none';
      body.innerHTML = `
        <div class="clinic-banner">
          <div style="font-family:var(--font-pixel);color:var(--accent-gold);font-size:13px;font-weight:900;">KENDİ ÖZEL KLİNİĞİNİ KUR!</div>
          <div style="font-size:12px;line-height:1.5;color:#dee2e6;">
            Hastane nöbetlerinin yanında kendi özel muayenehaneni açarak her nöbet sonunda <strong>net pasif gelir</strong> kazan, personel istihdam et ve Özel Hastaneye kadar büyü!
          </div>
          <div style="font-size:11.5px;color:var(--accent-cyan);margin-top:4px;">
            • Açılış Maliyeti: <strong>${openCost.toLocaleString('tr-TR')}₺</strong><br>
            • İşletme Gideri: Gelirin %30'u nöbet sonu otomatik kesilir<br>
            • Uzmanlık Durumu: ${isSpec ? '<strong style="color:#51cf66">UZMAN (+%35 Gelir Bonusu ✓)</strong>' : 'Pratisyen (Uzman olunca +%35 artar)'}
          </div>
        </div>`;

      addChoice(body, `🏥 Özel Muayenehane Aç (-${openCost.toLocaleString('tr-TR')}₺)`, () => {
        if (state.money < openCost) { alert(`Klinik açmak için ${openCost.toLocaleString('tr-TR')}₺ gerekiyor!`); return; }
        state.money -= openCost;
        cl.owned = true;
        cl.name = `${state.docName.replace(/^Dr\.\s*/i, '').split(' ')[0]} Özel Polikliniği`;
        addTx('Özel Muayenehane Kuruluş Sermayesi', -openCost, 'neg');
        state.news.unshift(`İŞ DÜNYASI: ${state.docName}, Aydın'da kendi özel polikliniğini hizmete açtı!`);
        playSfx('coin'); updateHud(); saveCareer(); checkAchievements(); checkCareerGoals();
        renderClinicDrawer();
      }, 'success');
      return;
    }

    const tier = CLINIC_TIERS[cl.level];
    const perShift = calcClinicShiftIncome();
    const netShift = Math.round(perShift * 0.70);

    body.innerHTML = `
      <div class="clinic-banner">
        <div style="font-family:var(--font-pixel);color:var(--accent-gold);font-size:13px;font-weight:900;">${cl.name.toUpperCase()}</div>
        <div style="font-size:12px;color:var(--accent-cyan);font-weight:700;">Seviye ${cl.level}: ${tier.title}</div>
        <div style="font-size:12px;margin-top:4px;">
          • Nöbet Başı Brüt / Net Gelir: <strong style="color:#51cf66">+${perShift.toLocaleString('tr-TR')}₺ / +${netShift.toLocaleString('tr-TR')}₺</strong><br>
          • Toplam Kazandırılan: <strong>${cl.totalEarned.toLocaleString('tr-TR')}₺</strong><br>
          • Reklam Seviyesi: <strong>Lv.${cl.adLevel}/5 (+%${cl.adLevel * 20})</strong>
        </div>
      </div>
      <div style="font-size:11.5px;color:var(--accent-gold);font-weight:800;margin-top:4px;">KADRO & PERSONEL İSTİHDAMI</div>`;

    CLINIC_STAFF.forEach(st => {
      const hired = cl.staff[st.key];
      const lbl = hired
        ? `✓ ${st.name} [ÇALIŞIYOR • +${st.income}₺/nöbet]`
        : `👤 ${st.name} İşe Al (-${st.cost.toLocaleString('tr-TR')}₺ -> +${st.income}₺/nöbet)`;
      addChoice(body, lbl, () => {
        if (hired) return;
        if (state.money < st.cost) { alert('Yetersiz bakiye!'); return; }
        state.money -= st.cost; cl.staff[st.key] = true;
        addTx(`Klinik Personel: ${st.name}`, -st.cost, 'neg');
        playSfx('coin'); updateHud(); saveCareer(); renderClinicDrawer();
      }, hired ? 'success' : '');
    });

    if (cl.adLevel < 5) {
      const adCost = 1000 + cl.adLevel * 600;
      addChoice(body, `📢 Dijital Reklam Kampanyası (-${adCost.toLocaleString('tr-TR')}₺ -> +%20 Gelir)`, () => {
        if (state.money < adCost) { alert('Yetersiz bakiye!'); return; }
        state.money -= adCost; cl.adLevel++;
        addTx('Özel Klinik Reklam Kampanyası', -adCost, 'neg');
        playSfx('coin'); updateHud(); saveCareer(); renderClinicDrawer();
      }, 'purple');
    }

    if (tier.upgradeCost > 0) {
      addChoice(body, `🏗️ ${tier.nextTitle} Seviyesine Büyüt (-${tier.upgradeCost.toLocaleString('tr-TR')}₺)`, () => {
        if (state.money < tier.upgradeCost) { alert('Yetersiz bakiye!'); return; }
        state.money -= tier.upgradeCost; cl.level++;
        addTx(`Klinik Büyütme: ${tier.nextTitle}`, -tier.upgradeCost, 'neg');
        state.news.unshift(`SAĞLIK SEKTÖRÜ: ${cl.name} artık ${tier.nextTitle} statüsünde hizmet veriyor!`);
        playSfx('coin'); updateHud(); saveCareer(); checkAchievements(); checkCareerGoals(); renderClinicDrawer();
      }, 'success');
    }
  }

  /* --- 12. BAŞARIM (ROZET) & İSTATİSTİK SİSTEMİ --- */
  const ACHIEVEMENTS = [
    { id: 'first_save',    icon: '🩺', title: 'İlk Nöbet Kahramanı', desc: 'İlk hastanı başarıyla tedavi et.', reward: 150, check: () => state.totalSaved >= 1 },
    { id: 'ten_saves',     icon: '🚑', title: 'Acil Gediklisi',      desc: 'Toplam 10 hastayı başarıyla kurtar.', reward: 300, check: () => state.totalSaved >= 10 },
    { id: 'hundred_saves', icon: '👑', title: '100 Hayat Kurtaran',  desc: '100 hastayı başarıyla tedavi et.', reward: 2500, check: () => state.totalSaved >= 100 },
    { id: 'speed_doc',     icon: '⚡', title: 'Sedye Drift Şampiyonu', desc: 'Süre Baskılı modda 3 hastayı hız bonusuyla kurtar.', reward: 450, check: () => state.stats.fastSaves >= 3 },
    { id: 'no_bribe',      icon: '🛡️', title: 'Rüşvete Geçit Yok',   desc: 'Rüşvet zarfını onurla reddet.', reward: 400, check: () => state.stats.bribesRefused >= 1 },
    { id: 'white_code',    icon: '🚨', title: '1111 Çelik Sinir',    desc: 'Beyaz Kod vererek ekibi koru.', reward: 300, check: () => state.stats.whiteCodes >= 1 },
    { id: 'rx_pro',        icon: '📝', title: 'E-Reçete Üstadı',     desc: '5 hastaya doğru ilaçla kaşeli reçete yaz.', reward: 400, check: () => state.stats.prescriptionsWritten >= 5 },
    { id: 'specialist',    icon: '🎓', title: 'Uzman Hekim',         desc: 'TUS ile 8 uzmanlık dalından birine geç.', reward: 750, check: () => state.specialty !== 'none' },
    { id: 'sahin_sanayi',  icon: '🔧', title: 'Şahin\'le Sanayiye Düşen', desc: 'Modifiyeli Şahin ile Mahmut Usta\'ya düş.', reward: 350, check: () => state.stats.sahinBreakdowns >= 1 },
    { id: 'ps5_owner',     icon: '🎮', title: 'Nöbet Çıkışı Keyif',  desc: 'Evine hem 4K Monitör hem PS5 Pro kur.', reward: 500, check: () => state.assets.hasPs5 && state.assets.hasMonitor },
    { id: 'clinic_boss',   icon: '🏥', title: 'Özel Klinik Patronu', desc: 'Kendi özel kliniğini aç.', reward: 1000, check: () => state.clinic.owned },
    { id: 'storm_shift',   icon: '⛈️', title: 'Fırtına Nöbetçisi',   desc: 'Yağmurlu veya fırtınalı gecede nöbet bitir.', reward: 350, check: () => state.stats.stormShifts >= 1 },
    { id: 'rich_doc',      icon: '💎', title: 'TıpBank VIP',         desc: 'Hesabında aynı anda 20.000₺ biriktir.', reward: 1000, check: () => state.money >= 20000 }
  ];

  let toastTimer = null;
  function showAchToast(ach) {
    const el = document.getElementById('achToast');
    if (!el) return;
    el.innerHTML = `
      <div style="font-family:var(--font-pixel);font-size:10px;color:var(--accent-gold);font-weight:900;">🏆 YENİ ÖDÜL KAZANILDI!</div>
      <div style="font-size:13px;font-weight:800;color:#fff;">${ach.icon} ${ach.title}</div>
      <div style="font-size:11px;color:var(--accent-green);">Ödül: +${ach.reward}₺ TıpBank hesabına eklendi!</div>`;
    el.style.display = 'flex';
    playSfx('coin');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = 'none'; }, 4200);
  }

  function checkAchievements() {
    ensureExpansionState(state);
    let unlockedAny = false;
    ACHIEVEMENTS.forEach(ach => {
      if (!state.achievements.includes(ach.id) && ach.check()) {
        state.achievements.push(ach.id);
        state.money += ach.reward;
        addTx(`Rozet Ödülü: ${ach.title}`, ach.reward, 'pos');
        showAchToast(ach);
        unlockedAny = true;
      }
    });
    if (unlockedAny) { updateHud(); saveCareer(); }
  }
  window.checkAchievements = checkAchievements;

  function renderAchievementsDrawer() {
    const body = openSidePanel(`🏆 ROZETLER & İSTATİSTİK (${state.achievements.length}/${ACHIEVEMENTS.length})`);
    const modeTxt = state.timePressure ? '⏱️ Süre Baskılı' : '☕ Rahat Mod';
    body.innerHTML = `
      <div class="card-box" style="padding:10px;font-size:12px;line-height:1.55;">
        <div style="color:var(--accent-cyan);font-weight:800;margin-bottom:3px;">KARİYER İSTATİSTİKLERİ (${modeTxt})</div>
        • Kurtarılan Hasta: <strong>${state.totalSaved}</strong> | Hızlı Kurtarma: <strong>${state.stats.fastSaves}</strong><br>
        • Benzersiz Vaka: <strong>${state.usedCaseIds.length}/${ALL_CASES.length}</strong> | Doğru E-Reçete: <strong>${state.stats.prescriptionsWritten}</strong><br>
        • Oyun Jetonu: <strong>🪙 ${(state.gameCoins || 0).toLocaleString('tr-TR')}</strong> | Klinik Geliri: <strong>${state.clinic.totalEarned.toLocaleString('tr-TR')}₺</strong>
      </div>`;

    addChoice(body, '🪪 Paylaşılabilir Epikriz Kartını Oluştur', () => openEpicrisisCard(state.finalReached ? 'victory' : 'shift'), 'purple');
    addChoice(body, '🎯 5 Aşamalı Kariyer Hedeflerini Gör', () => renderCareerGoalsDrawer(), 'success');

    ACHIEVEMENTS.forEach(ach => {
      const done = state.achievements.includes(ach.id);
      const card = document.createElement('div');
      card.className = 'badge-card' + (done ? ' unlocked' : '');
      card.innerHTML = `
        <div class="badge-ico">${done ? ach.icon : '🔒'}</div>
        <div style="flex:1;">
          <div style="font-size:12.5px;font-weight:800;color:${done ? 'var(--accent-gold)' : '#94a3b8'};">${ach.title} ${done ? '✓' : ''}</div>
          <div style="font-size:11px;color:#ced4da;">${ach.desc}</div>
        </div>
        <div style="font-family:var(--font-pixel);font-size:10.5px;color:var(--accent-green);font-weight:800;">+${ach.reward}₺</div>`;
      body.appendChild(card);
    });
  }

  /* --- 13. MEVCUT FONKSİYONLARA GÜVENLİ BAĞLANTILAR (HOOKS) --- */
  const origOpenDrawer = window.openDrawer;
  window.openDrawer = function (type) {
    if (type === 'clinic') { renderClinicDrawer(); return; }
    if (type === 'achievements') { renderAchievementsDrawer(); return; }
    if (type === 'arcadeShop') { renderArcadeShopDrawer(); return; }
    if (type === 'careerGoals') { renderCareerGoalsDrawer(); return; }
    origOpenDrawer(type);
  };

  const origSay = window.say;
  window.say = function (speaker, text, badgeText, badgeClass, pitch) {
    origSay(speaker, text, badgeText, badgeClass, pitch);
    if (badgeText === 'ONURLU') { state.stats.bribesRefused++; checkAchievements(); }
    else if (badgeText === 'GÜVENLİ' && String(speaker).includes('GÜVENLİK')) { state.stats.whiteCodes++; checkAchievements(); }
    else if (badgeText === 'ARIZA' && state.assets.car.includes('Şahin')) { state.stats.sahinBreakdowns++; checkAchievements(); }
  };

  const origCompleteCase = window.completeCase;
  window.completeCase = function (success, msg) {
    const ratio = getCaseRemainingRatio();
    stopCaseTimer();
    let finalMsg = msg;
    if (success && state.timePressure && ratio >= 0.45) {
      state.money += 80;
      state.stats.fastSaves++;
      addTx('Hızlı Müdahale Bonusu (Süre Baskısı)', 80, 'pos');
      finalMsg += '\n⚡ HIZ BONUSU: +80₺ (Sürenin yarısı dolmadan kurtardın!)';
    }
    origCompleteCase(success, finalMsg);
    checkAchievements();
    checkCareerGoals();
  };

  const origBuyHomeGear = window.buyHomeGear;
  window.buyHomeGear = function (prop, label, cost, returnLoc) {
    origBuyHomeGear(prop, label, cost, returnLoc);
    checkAchievements();
    checkCareerGoals();
  };

  const origBuyCar = window.buyCar;
  window.buyCar = function (name, cost, color) {
    origBuyCar(name, cost, color);
    checkAchievements();
    checkCareerGoals();
  };

  const origPayCafe = window.payCafeAndOpen;
  window.payCafeAndOpen = function (gameMode) {
    ensureExpansionState(state);
    if (state.gameGear.cafeVip) {
      playSfx('coin');
      openConsole(gameMode, true);
      return;
    }
    if (state.freeCafeTickets > 0) {
      state.freeCafeTickets--;
      playSfx('coin'); updateHud(); saveCareer();
      openConsole(gameMode, true);
      return;
    }
    origPayCafe(gameMode);
  };

  const origEndOfShift = window.endOfShiftSummary;
  window.endOfShiftSummary = function () {
    stopCaseTimer();
    ensureExpansionState(state);
    const finishedDay = state.day;
    const wrongBeforeReset = state.dailyWrong;
    const wasStormy = state.weather === 'rain' || state.weather === 'storm';
    if (wasStormy) state.stats.stormShifts++;

    // Kriz Gecesi Primi Kontrolü
    const crisis = getCrisisNightInfo(finishedDay);
    let crisisBonus = 0;
    if (crisis) {
      if (crisis.id === 'inspector' && wrongBeforeReset === 0) crisisBonus = 600;
      else if (crisis.id === 'disaster' && wrongBeforeReset <= 1) crisisBonus = 900;
      else if (crisis.id === 'chaos' && wrongBeforeReset <= 1) crisisBonus = 800;
      if (crisisBonus > 0) {
        state.money += crisisBonus;
        state.rep = Math.min(100, state.rep + 6);
        addTx(`Kriz Gecesi Primi (${crisis.id.toUpperCase()})`, crisisBonus, 'pos');
      }
    }

    // Özel Klinik pasif geliri
    const clinicIncome = calcClinicShiftIncome();
    if (clinicIncome > 0) {
      state.money += clinicIncome;
      state.clinic.totalEarned += clinicIncome;
      addTx(`Özel Klinik Pasif Geliri (${state.clinic.name})`, clinicIncome, 'pos');
    }

    // Günlük Kira/Fatura ve Klinik İşletme Gideri
    const livingCost = 350;
    state.money = Math.max(0, state.money - livingCost);
    addTx('Günlük Kira, Elektrik & Yaşam Gideri', -livingCost, 'neg');

    let clinicUpkeep = 0;
    if (clinicIncome > 0) {
      clinicUpkeep = Math.round(clinicIncome * 0.30);
      state.money = Math.max(0, state.money - clinicUpkeep);
      addTx('Özel Klinik İşletme & Personel Gideri', -clinicUpkeep, 'neg');
    }

    if (state.gameGear.proChair) {
      state.stress = Math.max(0, state.stress - 10);
    }

    rollNewWeather();
    origEndOfShift();

    const extraLines = [];
    if (crisisBonus > 0) extraLines.push(`• 🚨 Kriz Gecesi Başarı Primi: +${crisisBonus}₺ & +6 İtibar`);
    if (clinicIncome > 0) extraLines.push(`• 🏥 ${state.clinic.name}: +${clinicIncome.toLocaleString('tr-TR')}₺ (Gider: -${clinicUpkeep.toLocaleString('tr-TR')}₺)`);
    extraLines.push(`• 🏠 Günlük Kira & Yaşam Gideri: -${livingCost}₺`);

    const dlg = document.getElementById('dialogueText');
    if (dlg) {
      setTimeout(() => { dlg.textContent += '\n' + extraLines.join('\n'); }, 650);
    }

    const panel = document.getElementById('subPanel');
    if (panel) {
      addChoice(panel, '🪪 Nöbet Epikriz Kartını Paylaş (PNG / Kopyala)', () => openEpicrisisCard('shift'), 'success');
      addChoice(panel, '🏥 Özel Kliniğini Yönet & Büyüt', () => openDrawer('clinic'), 'purple');
    }
    checkAchievements();
    checkCareerGoals();
  };

  /* --- 14. OYUN İÇİ SÜRE BASKISI / RAHAT MOD GEÇİŞ BUTONU --- */
  function updateTimeModeBtn() {
    const btn = document.getElementById('btnTimeModeHud');
    if (!btn) return;
    if (state.timePressure) {
      btn.textContent = '⏱️ Süreli';
      btn.title = 'Süre Baskılı Mod Aktif — Rahat Moda geçmek için tıkla';
      btn.style.borderColor = 'rgba(255, 107, 107, 0.65)';
      btn.style.color = '#ffa8a8';
    } else {
      btn.textContent = '☕ Rahat';
      btn.title = 'Rahat Mod (Süresiz) Aktif — Süre Baskısına geçmek için tıkla';
      btn.style.borderColor = 'rgba(81, 207, 102, 0.65)';
      btn.style.color = '#b2f2bb';
    }
  }

  function toggleTimePressureInGame() {
    state.timePressure = !state.timePressure;
    saveCareer();
    updateTimeModeBtn();
    playSfx('msg');

    if (!state.timePressure) {
      stopCaseTimer();
    } else if (state.location === 'er' && state.currentPatient && state.warnings < 3) {
      startCaseTimer(state.currentPatient);
    }

    const el = document.getElementById('achToast');
    if (el) {
      el.innerHTML = `
        <div style="font-family:var(--font-pixel);font-size:10px;color:var(--accent-cyan);font-weight:900;">⚙️ OYUN MODU DEĞİŞTİRİLDİ</div>
        <div style="font-size:13px;font-weight:800;color:#fff;">${state.timePressure ? '⏱️ Süre Baskılı Mod (Acil Kaos)' : '☕ Rahat Mod (Süresiz)'}</div>
        <div style="font-size:11px;color:#ced4da;">${state.timePressure ? 'Geri sayım aktif! Hızlı kurtarmada +80₺ bonus kazanırsın.' : 'Geri sayım kapatıldı, vakaları acele etmeden inceleyebilirsin.'}</div>`;
      el.style.display = 'flex';
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { el.style.display = 'none'; }, 3000);
    }
  }

  function injectTimeModeToggle() {
    const hudBtns = document.querySelector('.hud-btns');
    if (hudBtns && !document.getElementById('btnTimeModeHud')) {
      const btn = document.createElement('button');
      btn.id = 'btnTimeModeHud';
      btn.className = 'icon-btn';
      btn.onclick = toggleTimePressureInGame;
      const musicBtn = document.getElementById('btnMusic');
      hudBtns.insertBefore(btn, musicBtn || null);
    }
    updateTimeModeBtn();
  }

  window.addEventListener('DOMContentLoaded', injectTimeModeToggle);
  const origUpdateHudTimeMode = window.updateHud;
  window.updateHud = function () {
    origUpdateHudTimeMode();
    updateTimeModeBtn();
  };
})();
