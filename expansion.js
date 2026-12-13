/* =========================================================================
   EXPANSION.JS — SÜRE BASKISI, EPİKRİZ KARTI, KARİYER HEDEFLERİ & FİNAL,
   ÇİFT PARA BİRİMİ (JETON), ÖZEL KLİNİK, E-REÇETE, HAVA & ROZETLER
   ========================================================================= */

(function () {
  /* --- ÖZEL İKON & PİKSEL GÖRSEL ÜRETECİ --- */
  const ICON_PATHS = {
    pulse:   '<path d="M2 12h4l2-5 4 10 2-5h8" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    shield:  '<path d="M12 3l7 3v6c0 5-3.2 8.2-7 9-3.8-.8-7-4-7-9V6l7-3z" stroke="currentColor" stroke-width="2" fill="none"/>',
    crown:   '<path d="M3 18h18l-2-9-4.5 4L12 6l-2.5 7L5 9l-2 9z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    bolt:    '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    clinic:  '<rect x="3" y="5" width="18" height="15" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 9v6M9 12h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    coin:    '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 7v10M9.5 9.5h5M9.5 14.5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    check:   '<path d="M5 12l5 5L20 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    target:  '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'
  };

  function customIcon(name, size = 15, color = 'currentColor') {
    const body = ICON_PATHS[name] || ICON_PATHS.pulse;
    return `<span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;color:${color};flex-shrink:0;vertical-align:middle;"><svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${body}</svg></span>`;
  }

  function renderBadgeArt(iconKey, unlocked) {
    return `<canvas class="mini-art-canvas" data-art="${iconKey}" data-active="${unlocked ? '1' : '0'}" width="36" height="36"></canvas>`;
  }

  function paintMiniCanvases(root = document) {
    root.querySelectorAll('canvas.mini-art-canvas').forEach(cv => {
      const ctx2 = cv.getContext('2d');
      if (!ctx2) return;
      const art = cv.dataset.art || 'pulse';
      const active = cv.dataset.active === '1';
      ctx2.clearRect(0, 0, 36, 36);

      ctx2.fillStyle = active ? 'rgba(252, 196, 25, 0.12)' : 'rgba(15, 23, 42, 0.75)';
      ctx2.fillRect(2, 2, 32, 32);
      ctx2.strokeStyle = active ? '#e6b800' : '#334155';
      ctx2.lineWidth = 1.5;
      ctx2.strokeRect(2, 2, 32, 32);

      ctx2.strokeStyle = active ? '#74c0fc' : '#64748b';
      ctx2.fillStyle = active ? '#69db7c' : '#64748b';
      ctx2.lineWidth = 2;

      if (art === 'crown') {
        ctx2.strokeStyle = active ? '#ffd43b' : '#64748b';
        ctx2.beginPath();
        ctx2.moveTo(8, 24); ctx2.lineTo(28, 24); ctx2.lineTo(26, 13);
        ctx2.lineTo(21, 18); ctx2.lineTo(18, 11); ctx2.lineTo(15, 18);
        ctx2.lineTo(10, 13); ctx2.closePath();
        ctx2.stroke();
      } else if (art === 'clinic') {
        ctx2.strokeRect(9, 10, 18, 15);
        ctx2.fillStyle = active ? '#ff8787' : '#64748b';
        ctx2.fillRect(16.5, 13, 3, 9);
        ctx2.fillRect(13.5, 16, 9, 3);
      } else if (art === 'coin') {
        ctx2.strokeStyle = active ? '#ffd43b' : '#64748b';
        ctx2.beginPath(); ctx2.arc(18, 18, 8, 0, Math.PI * 2); ctx2.stroke();
        ctx2.fillStyle = active ? '#ffd43b' : '#64748b';
        ctx2.fillRect(16.8, 12, 2.4, 12);
      } else if (art === 'shield') {
        ctx2.beginPath();
        ctx2.moveTo(18, 9); ctx2.lineTo(25, 12); ctx2.lineTo(24, 21);
        ctx2.lineTo(18, 26); ctx2.lineTo(12, 21); ctx2.lineTo(11, 12);
        ctx2.closePath(); ctx2.stroke();
      } else if (art === 'bolt') {
        ctx2.strokeStyle = active ? '#ffd43b' : '#64748b';
        ctx2.beginPath();
        ctx2.moveTo(20, 9); ctx2.lineTo(12, 19); ctx2.lineTo(18, 19);
        ctx2.lineTo(16, 27); ctx2.lineTo(24, 17); ctx2.lineTo(18, 17);
        ctx2.closePath(); ctx2.stroke();
      } else {
        ctx2.beginPath();
        ctx2.moveTo(7, 19); ctx2.lineTo(13, 19); ctx2.lineTo(16, 12);
        ctx2.lineTo(20, 25); ctx2.lineTo(23, 19); ctx2.lineTo(29, 19);
        ctx2.stroke();
      }
    });
  }

  /* --- 1. EK CSS STİLLERİ --- */
  const style = document.createElement('style');
  style.textContent = `
    .weather-tag {
      position: absolute; top: 8px; left: 50%; transform: translateX(-50%);
      background: rgba(9, 13, 22, 0.86); border: 1px solid rgba(148, 163, 184, 0.35);
      border-radius: 3px; padding: 2px 8px; font-family: var(--font-pixel); font-size: 9px;
      color: #cbd5e1; font-weight: 700; white-space: nowrap; pointer-events: none;
      letter-spacing: 0.3px; display: inline-flex; align-items: center; gap: 5px;
    }
    /* Süre barı açıkken alttaki etiket ve butonları barın üstüne kaldır */
    #sceneWrap.timer-active .rank-tag,
    #sceneWrap.timer-active .zoom-hint {
      bottom: 28px !important;
    }
    @media (max-width: 959px) {
      #sceneWrap.timer-active #weatherTag {
        bottom: 28px !important;
      }
    }
    #careerGoalBar {
      background: rgba(8, 12, 20, 0.94);
      border-bottom: 1px solid rgba(148, 163, 184, 0.16);
      padding: 3px 12px; display: flex; align-items: center; justify-content: space-between;
      gap: 8px; font-family: var(--font-pixel); font-size: 9.5px; cursor: pointer;
      min-height: 23px; color: #94a3b8;
    }
    #careerGoalBar:hover { background: rgba(16, 24, 38, 0.96); color: #e2e8f0; }
    #achToast {
      position: fixed; top: 52px; right: 14px; z-index: 200;
      background: #0b111d;
      border: 1px solid rgba(252, 196, 25, 0.75); border-radius: 4px;
      padding: 8px 12px; max-width: 290px; box-shadow: 0 6px 16px rgba(0,0,0,0.55);
      display: none; flex-direction: column; gap: 3px; animation: toastPop 0.18s ease-out;
    }
    @keyframes toastPop {
      from { opacity: 0; transform: translateY(-5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .rx-paper {
      background: #f8f9fa; color: #111827; border: 2px solid #1c7ed6;
      border-radius: 4px; padding: 12px; display: flex; flex-direction: column; gap: 8px;
      position: relative; overflow: hidden;
    }
    .rx-header {
      border-bottom: 2px solid #1c7ed6; padding-bottom: 6px;
      display: flex; justify-content: space-between; align-items: center;
      font-family: var(--font-pixel); font-size: 10.5px; font-weight: 900; color: #1864ab;
    }
    .rx-stamp {
      position: absolute; right: 14px; bottom: 12px;
      border: 2.5px solid #c92a2a; color: #c92a2a; border-radius: 4px;
      padding: 4px 8px; font-family: var(--font-pixel); font-size: 10px; font-weight: 900;
      transform: rotate(-8deg); opacity: 0.92; pointer-events: none;
    }
    .badge-card {
      background: rgba(13, 19, 33, 0.92); border: 1px solid var(--border-subtle);
      border-radius: 4px; padding: 8px 10px; display: flex; align-items: center; gap: 10px;
    }
    .badge-card.unlocked {
      border-color: rgba(252, 196, 25, 0.7); background: rgba(252, 196, 25, 0.06);
    }
    .badge-ico { width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .clinic-banner {
      background: rgba(13, 21, 38, 0.95);
      border: 1px solid rgba(59, 201, 219, 0.45); border-radius: 4px; padding: 11px;
      display: flex; flex-direction: column; gap: 5px;
    }
    .gameover-tip-box {
      background: rgba(16, 28, 48, 0.92); border: 1px solid rgba(81, 207, 102, 0.45);
      border-radius: 4px; padding: 8px 11px; margin-bottom: 4px;
      font-size: 11.5px; color: #dbe4ff; line-height: 1.45;
    }
    #epicrisisCanvas {
      width: 100%; border-radius: 4px; border: 1.5px solid var(--accent-cyan);
      background: #090d16; box-shadow: 0 6px 18px rgba(0,0,0,0.5);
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

  /* --- VAKA & VARDİYA AKIŞ KORUMA DEĞİŞKENLERİ --- */
  let inShiftSummary = false;
  let caseFinished = false;
  let savedActivePatient = null;
  let savedTimeLeft = 0;
  let savedTimeTotal = 0;
  let dialogueAutoPaused = false;
  let overlayOpenCount = 0;

  window.clearSavedActivePatient = function () {
    savedActivePatient = null;
    savedTimeLeft = 0;
    savedTimeTotal = 0;
    caseFinished = false;
    dialogueAutoPaused = false;
  };

  const origCreateFresh = window.createFreshState;
  window.createFreshState = function () {
    inShiftSummary = false;
    caseFinished = false;
    savedActivePatient = null;
    savedTimeLeft = 0;
    savedTimeTotal = 0;
    dialogueAutoPaused = false;
    overlayOpenCount = 0;
    return ensureExpansionState(origCreateFresh());
  };

  const origLoadCareer = window.loadCareer;
  window.loadCareer = function () {
    const ok = origLoadCareer();
    if (ok) ensureExpansionState(state);
    return ok;
  };

  /* --- HASTA YAŞI & ŞİKÂYET METNİ EŞİTLEME --- */
  function extractExplicitAge(text) {
    if (!text || typeof text !== 'string') return null;
    const m = text.match(/\b(\d{1,3})\s*(?:yaşında|yaşındayım|yaşım|yaşta|yaştaki|yaş\b)/i);
    if (m) {
      const age = parseInt(m[1], 10);
      if (age >= 1 && age <= 105) return age;
    }
    return null;
  }

  function syncPatientAgeWithComplaint(p) {
    if (!p) return;
    if (typeof p.name === 'string' && /\(\d+\s*(?:Aylık|Haftalık)\)/i.test(p.name)) return;
    const textToScan = [p.complaint, p.history, p.exam, p.targetReason].filter(Boolean).join(' ');
    let realAge = extractExplicitAge(textToScan);

    if (!realAge && /dev\s+hücreli|temporal\s+arterit/i.test(textToScan)) {
      const currentMatch = typeof p.name === 'string' ? p.name.match(/\((\d{1,3})\)/) : null;
      const curAge = currentMatch ? parseInt(currentMatch[1], 10) : (typeof p.age === 'number' ? p.age : 0);
      if (curAge > 0 && curAge < 55) realAge = 72;
    }

    if (realAge) {
      if (typeof p.age !== 'undefined') p.age = realAge;
      if (typeof p.name === 'string' && /\(\d{1,3}\)/.test(p.name)) {
        p.name = p.name.replace(/\(\d{1,3}\)/, `(${realAge})`);
      }
      const spEl = document.getElementById('speakerName');
      if (spEl && spEl.textContent && /\(\d{1,3}\)/.test(spEl.textContent)) {
        const baseName = (p.name || '').split('(')[0].trim();
        if (!baseName || spEl.textContent.includes(baseName)) {
          spEl.textContent = spEl.textContent.replace(/\(\d{1,3}\)/, `(${realAge})`);
        }
      }
    }
  }

  /* --- 3. 5 AŞAMALI KARİYER HEDEFİ & BÜYÜK FİNAL SİSTEMİ --- */
  const CAREER_GOALS = [
    {
      title: 'AŞAMA 1/5: İLK NÖBETİ ATLAT',
      desc: 'Toplam 5 hastayı kurtar',
      reward: 300,
      art: 'pulse',
      check: () => state.totalSaved >= 5
    },
    {
      title: 'AŞAMA 2/5: UZMANLIĞA GEÇ',
      desc: 'TUS ile 8 branştan birine yerleş',
      reward: 600,
      art: 'shield',
      check: () => state.specialty !== 'none'
    },
    {
      title: 'AŞAMA 3/5: HAYATINI KUR',
      desc: 'Araç al veya 4K Monitör + PS5 Pro kur',
      reward: 800,
      art: 'bolt',
      check: () => state.assets.car !== 'Yok (Belediye Otobüsü)' || (state.assets.hasPs5 && state.assets.hasMonitor)
    },
    {
      title: 'AŞAMA 4/5: ÖZEL KLİNİĞİNİ AÇ',
      desc: '6.000₺ sermaye ile özel klinik aç',
      reward: 1200,
      art: 'clinic',
      check: () => state.clinic.owned
    },
    {
      title: 'AŞAMA 5/5: EFSANE BAŞHEKİM ZİRVESİ',
      desc: 'Kliniği Seviye 3 yap ve 85+ İtibara ulaş',
      reward: 3500,
      art: 'crown',
      check: () => state.clinic.owned && state.clinic.level >= 3 && state.rep >= 85
    }
  ];

  function getCrisisNightInfo(dayNum) {
    if (dayNum === 3) return { id: 'inspector', label: 'KRİZ GECESİ: MÜFETTİŞ (0 Hata = +600₺)', forceTrauma: false };
    if (dayNum === 5) return { id: 'disaster',  label: 'AFET NÖBETİ: OTOYOL KAZASI (+900₺)', forceTrauma: true };
    if (dayNum === 7) return { id: 'chaos',     label: 'KAOS GECESİ: BEYAZ KOD & RÜŞVET (+800₺)', forceTrauma: false };
    return null;
  }

  function updateCareerGoalBar() {
    const bar = document.getElementById('careerGoalBar');
    if (!bar) return;
    const crisis = getCrisisNightInfo(state.day);
    if (state.careerGoalStep >= CAREER_GOALS.length) {
      bar.innerHTML = `
        <span style="display:inline-flex;align-items:center;gap:5px;color:#cbd5e1;font-weight:700;">${customIcon('crown', 12, '#cbd5e1')} KARİYER ZİRVESİ TAMAMLANDI</span>
        <span style="color:#94a3b8;">Hedefler & Epikriz</span>`;
      return;
    }
    const g = CAREER_GOALS[state.careerGoalStep];
    const rightTxt = crisis
      ? `<span style="color:#e29595;font-weight:700;">${crisis.label}</span>`
      : `<span style="color:#94a3b8;">+${g.reward}₺</span>`;
    bar.innerHTML = `
      <span style="display:inline-flex;align-items:center;gap:5px;color:#cbd5e1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${customIcon('target', 11, '#94a3b8')} ${g.title} <span style="color:#64748b;">— ${g.desc}</span></span>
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
      showAchToast({ art: doneGoal.art, title: doneGoal.title, reward: doneGoal.reward });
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
    const body = openSidePanel('KARİYER YOL HARİTASI & FİNAL');
    body.innerHTML = `
      <div class="clinic-banner">
        <div style="font-family:var(--font-pixel);color:var(--accent-gold);font-size:12px;font-weight:900;">PRATİSYENLİKTEN ÖZEL HASTANE PATRONLUĞUNA</div>
        <div style="font-size:11.5px;color:#dee2e6;line-height:1.45;">
          5 aşamayı tamamlayarak <strong>Efsane Başhekim Finaline</strong> ulaş. Ayrıca <strong>Gün 3, Gün 5 ve Gün 7</strong> özel Kriz Geceleri ekstra prim kazandırır.
        </div>
      </div>`;

    CAREER_GOALS.forEach((g, idx) => {
      const done = idx < state.careerGoalStep;
      const isCurrent = idx === state.careerGoalStep;
      const card = document.createElement('div');
      card.className = 'badge-card' + (done ? ' unlocked' : '');
      if (isCurrent) card.style.borderColor = 'rgba(148, 163, 184, 0.55)';
      card.innerHTML = `
        <div class="badge-ico">${renderBadgeArt(done ? 'crown' : g.art, done || isCurrent)}</div>
        <div style="flex:1;">
          <div style="font-size:12px;font-weight:800;color:${done ? 'var(--accent-gold)' : (isCurrent ? '#e2e8f0' : '#94a3b8')};">${g.title} ${done ? '[TAMAM]' : ''}</div>
          <div style="font-size:11px;color:#ced4da;">${g.desc}</div>
        </div>
        <div style="font-family:var(--font-pixel);font-size:10.5px;color:var(--accent-green);font-weight:800;">+${g.reward}₺</div>`;
      body.appendChild(card);
    });
    paintMiniCanvases(body);

    addChoice(body, 'Epikriz Kartını Görüntüle / Paylaş', () => openEpicrisisCard(state.finalReached ? 'victory' : 'shift'), 'purple');
  }

  /* --- 4. OPSİYONEL SÜRE BASKISI MOTORU --- */
  let caseTimerInterval = null;
  let caseTimeTotal = 0;
  let caseTimeLeft = 0;
  let caseTimerPaused = false;
  let lastBeepSec = -1;

  function isOverlayVisibleInDom() {
    const selectors = [
      '#drawer', '#sideDrawer', '#sidePanel', '#drawerOverlay',
      '#consoleOverlay', '#consoleModal', '#arcadeModal', '#modalOverlay', '#startScreen'
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      if (el.classList.contains('open') || el.classList.contains('show') || el.classList.contains('active')) {
        return true;
      }
      const st = window.getComputedStyle(el);
      if (st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity || '1') > 0.05) {
        if (el.offsetWidth > 0 && el.offsetHeight > 0) return true;
      }
    }
    return false;
  }

  function stopCaseTimer() {
    if (caseTimerInterval) {
      clearInterval(caseTimerInterval);
      caseTimerInterval = null;
    }
    caseTimerPaused = false;
    lastBeepSec = -1;
    const wrap = document.getElementById('caseTimerWrap');
    if (wrap) wrap.style.display = 'none';
    const sceneWrap = document.getElementById('sceneWrap');
    if (sceneWrap) sceneWrap.classList.remove('timer-active');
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

  function startCaseTimer(patient, resumeLeft = null, resumeTotal = null) {
    stopCaseTimer();
    if (inShiftSummary || caseFinished || !state.timePressure || !patient || state.location !== 'er' || state.warnings >= 3) return;

    const isHard = state.diff === 'hard';
    const baseDurations = {
      red: isHard ? 24 : 30,
      yellow: isHard ? 34 : 42,
      green: isHard ? 45 : 55
    };
    caseTimeTotal = (resumeTotal && resumeTotal > 0) ? resumeTotal : (baseDurations[patient.triage] || 38);
    caseTimeLeft = (resumeLeft !== null && resumeLeft > 0) ? Math.min(resumeLeft, caseTimeTotal) : caseTimeTotal;
    savedTimeTotal = caseTimeTotal;
    savedTimeLeft = caseTimeLeft;
    lastBeepSec = -1;

    const wrap = document.getElementById('caseTimerWrap');
    const fill = document.getElementById('caseTimerFill');
    const label = document.getElementById('caseTimerLabel');
    const sceneWrap = document.getElementById('sceneWrap');
    if (!wrap || !fill || !label) return;
    wrap.style.display = 'block';
    if (sceneWrap) sceneWrap.classList.add('timer-active');

    function renderTimerBar(pausedNow) {
      const pct = Math.max(0, (caseTimeLeft / caseTimeTotal) * 100);
      fill.style.width = `${pct.toFixed(1)}%`;
      if (pct > 50) fill.style.background = 'linear-gradient(90deg, #22b8cf, #51cf66)';
      else if (pct > 25) fill.style.background = 'linear-gradient(90deg, #f59f00, #fcc419)';
      else fill.style.background = 'linear-gradient(90deg, #c92a2a, #ff6b6b)';

      const pauseTxt = pausedNow ? ' (DURAKLATILDI)' : '';
      label.textContent = `SÜRE: ${Math.max(0, caseTimeLeft).toFixed(1)} sn${pauseTxt}`;
    }

    const initiallyPaused = caseTimerPaused || dialogueAutoPaused || overlayOpenCount > 0 || isOverlayVisibleInDom();
    renderTimerBar(initiallyPaused);

    caseTimerInterval = setInterval(() => {
      if (inShiftSummary || caseFinished || !state.timePressure || !state.currentPatient || state.warnings >= 3) {
        stopCaseTimer();
        return;
      }
      if (state.location !== 'er') {
        savedTimeLeft = caseTimeLeft;
        savedTimeTotal = caseTimeTotal;
        stopCaseTimer();
        return;
      }

      const pausedNow = caseTimerPaused || dialogueAutoPaused || overlayOpenCount > 0 || isOverlayVisibleInDom();
      if (pausedNow) {
        renderTimerBar(true);
        return;
      }

      caseTimeLeft -= 0.1;
      savedTimeLeft = caseTimeLeft;
      const ceilSec = Math.ceil(caseTimeLeft);
      if (ceilSec <= 5 && ceilSec > 0 && ceilSec !== lastBeepSec) {
        lastBeepSec = ceilSec;
        playBlip(740 + (5 - ceilSec) * 65, 'square', 0.04, 0.03);
      }
      renderTimerBar(false);

      if (caseTimeLeft <= 0) {
        const timedOutPatient = state.currentPatient;
        stopCaseTimer();
        savedActivePatient = null;
        savedTimeLeft = 0;
        savedTimeTotal = 0;
        if (typeof window.closeDrawer === 'function') closeDrawer();
        state.stats.timeouts++;
        playSfx('alarm');

        let timeoutMsg;
        if (timedOutPatient.triage === 'green') {
          timeoutMsg = `SÜRE DOLDU! ${timedOutPatient.name} (Yeşil Alan) uzun süre bekletildiği için söylenerek acili terk etti ve şikâyet bıraktı. (Doğru Tanı: ${timedOutPatient.targetReason})`;
        } else if (timedOutPatient.triage === 'yellow') {
          timeoutMsg = `SÜRE DOLDU! ${timedOutPatient.name} (Sarı Alan) bekleme sırasında genel durumu kötüleştiği için nöbetçi ekip hastayı devraldı. (Doğru Tanı: ${timedOutPatient.targetReason})`;
        } else {
          timeoutMsg = `SÜRE DOLDU! Kritik müdahale geciktiği için ${timedOutPatient.name} (Kırmızı Alan) stabilize edilemedi! (Doğru Tanı: ${timedOutPatient.targetReason})`;
        }
        completeCase(false, timeoutMsg);
      }
    }, 100);
  }
  window.startCaseTimer = startCaseTimer;

  /* --- 5. ÇİFT PARA BİRİMİ (OYUN JETONU) --- */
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
    const body = openSidePanel('OYUN JETONU MAĞAZASI');
    body.innerHTML = `
      <div class="clinic-banner" style="border-color:rgba(252,196,25,0.6);">
        <div style="display:flex;align-items:center;gap:6px;font-family:var(--font-pixel);color:var(--accent-gold);font-size:12.5px;font-weight:900;">${customIcon('coin', 15, '#ffd43b')} BAKİYE: ${(state.gameCoins || 0).toLocaleString('tr-TR')} JETON</div>
        <div style="font-size:11.5px;color:#dee2e6;line-height:1.45;">
          Oyun salonu ve konsol seanslarından gelen jetonlar yalnızca eğlence ve dinlenme ekipmanlarında kullanılır.<br>
          • Kafe Biletin: <strong>${state.freeCafeTickets} Adet</strong> | Kafe VIP: <strong>${state.gameGear.cafeVip ? 'AKTİF' : 'YOK'}</strong>
        </div>
      </div>`;

    addChoice(body, '1 Adet Ücretsiz İnternet Kafe Masa Bileti (150 Jeton)', () => {
      if (state.gameCoins < 150) { alert('Yetersiz Oyun Jetonu.'); return; }
      state.gameCoins -= 150;
      state.freeCafeTickets++;
      playSfx('coin'); updateHud(); saveCareer(); renderArcadeShopDrawer();
    }, 'success');

    const gearItems = [
      { key: 'proChair',   name: 'Pro Oyuncu Koltuğu (Nöbet sonu -10 stres)', cost: 450 },
      { key: 'proHeadset', name: 'E-Spor Kulaklık & Kontrolcü (+%25 Jeton)', cost: 750 },
      { key: 'cafeVip',    name: 'İnternet Kafe VIP Kartı (Ücretsiz Masa)', cost: 1200 }
    ];

    gearItems.forEach(item => {
      const owned = state.gameGear[item.key];
      addChoice(body, owned ? `[ALINDI] ${item.name}` : `${item.name} (${item.cost} Jeton)`, () => {
        if (owned) return;
        if (state.gameCoins < item.cost) { alert(`Bu ekipman için ${item.cost} jeton gerekiyor.`); return; }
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
      pill.style.color = '#e2e8f0';
      statsBar.insertBefore(pill, statsBar.children[2] || null);
    }

    const hudBtns = document.querySelector('.hud-btns');
    if (hudBtns && !document.getElementById('btnClinicHud')) {
      const btnClinic = document.createElement('button');
      btnClinic.id = 'btnClinicHud';
      btnClinic.className = 'icon-btn';
      btnClinic.title = 'Özel Kliniğin';
      btnClinic.textContent = 'Kliniğim';
      btnClinic.onclick = () => openDrawer('clinic');

      const btnCoins = document.createElement('button');
      btnCoins.id = 'btnArcadeShopHud';
      btnCoins.className = 'icon-btn';
      btnCoins.title = 'Oyun Jetonu Mağazası';
      btnCoins.textContent = 'Jeton';
      btnCoins.onclick = () => openDrawer('arcadeShop');

      const btnAch = document.createElement('button');
      btnAch.id = 'btnAchHud';
      btnAch.className = 'icon-btn';
      btnAch.title = 'Rozetler, İstatistik ve Epikriz';
      btnAch.textContent = 'Rozetler';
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
    } else if (document.getElementById('careerGoalBar')) {
      document.getElementById('careerGoalBar').onclick = () => openDrawer('careerGoals');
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

    if (localStorage.getItem('abd_prefer_relaxed') === '1') {
      localStorage.removeItem('abd_prefer_relaxed');
      state.timePressure = false;
      setTimeout(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const relaxedBtn = btns.find(b => /Rahat Mod/i.test(b.textContent || ''));
        if (relaxedBtn) relaxedBtn.click();
      }, 80);
    }

    updateWeatherTag();
    updateCoinsDisplay();
    updateCareerGoalBar();
  }

  function updateCoinsDisplay() {
    const pill = document.getElementById('hudCoins');
    if (pill) {
      pill.innerHTML = `${customIcon('coin', 11, '#cbd5e1')} ${(state.gameCoins || 0).toLocaleString('tr-TR')}`;
    }
  }

  window.addEventListener('DOMContentLoaded', injectExpansionUI);

  /* --- 7. HAVA DURUMU, GECE NÖBETİ & SAHNE CANLILIĞI --- */
  const WEATHER_META = {
    clear: { label: 'AÇIK', art: 'pulse', traumaBoost: 0 },
    rain:  { label: 'YAĞMURLU / TRAVMA +', art: 'bolt', traumaBoost: 0.45 },
    storm: { label: 'FIRTINALI / ACİL TRAVMA ++', art: 'bolt', traumaBoost: 0.65 },
    fog:   { label: 'SİSLİ', art: 'pulse', traumaBoost: 0.2 }
  };

  function getTimePhase(hRaw) {
    const h = hRaw % 24;
    if (h >= 20 || h < 4) return { id: 'night', label: 'GECE NÖBETİ', top: '#070b14', bot: '#121c33', tint: 'rgba(15, 23, 42, 0.12)' };
    if (h >= 4 && h < 6)  return { id: 'dawn',  label: 'ŞAFAK', top: '#241738', bot: '#d9480f', tint: 'rgba(252, 165, 80, 0.06)' };
    if (h >= 6 && h < 8)  return { id: 'sunrise', label: 'GÜN DOĞUMU', top: '#3b5bdb', bot: '#fcc419', tint: 'rgba(252, 196, 25, 0.08)' };
    if (h >= 8 && h < 18) return { id: 'day',   label: 'GÜNDÜZ', top: '#1c7ed6', bot: '#74c0fc', tint: 'rgba(255, 255, 255, 0.03)' };
    return { id: 'sunset', label: 'GÜN BATIMI', top: '#3b1d52', bot: '#e8590c', tint: 'rgba(232, 89, 12, 0.07)' };
  }

  function updateWeatherTag() {
    const el = document.getElementById('weatherTag');
    if (!el) return;
    const w = WEATHER_META[state.weather] || WEATHER_META.clear;
    const phase = getTimePhase(state.hour);
    el.innerHTML = `${customIcon(w.art, 11, '#94a3b8')} ${phase.label} • ${w.label}`;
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

  function drawCriticalBorder() {
    if (state.location !== 'er' || !state.currentPatient) return;
    if (state.currentPatient.triage === 'red' && Math.sin(tick * 0.22) > 0.72) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 107, 107, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 478, 178);
      ctx.restore();
    }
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
    drawCriticalBorder();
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

  /* --- 8. YAĞMURLU GECE TRAVMA, HARİTA / AÇIK DÜNYA KORUMASI & YAŞ EŞİTLEME --- */
  const origNextPatient = window.nextPatient;
  window.nextPatient = function () {
    stopCaseTimer();
    inShiftSummary = false;
    dialogueAutoPaused = false;

    // Harita veya Açık Dünya'dan vaka bitmeden geri dönüldüyse (location henüz 'er' olmasa bile) aynı hastaya devam et
    if (savedActivePatient && !caseFinished && state.warnings < 3) {
      state.location = 'er';
      if (typeof window.closeDrawer === 'function') closeDrawer();
      if (typeof window.syncLocationUi === 'function') syncLocationUi();
      const resumed = savedActivePatient;
      syncPatientAgeWithComplaint(resumed);
      state.currentPatient = resumed;
      const sceneTag = document.getElementById('sceneTag');
      const sp = SPECIALTIES[state.specialty] || SPECIALTIES.none;
      if (sceneTag) {
        sceneTag.textContent = state.specialty === 'none'
          ? `${state.hospName.toUpperCase()} — ODA 1`
          : `${sp.icon} ${sp.title.toUpperCase()} POLİKLİNİĞİ`;
      }
      updateHud();
      saveCareer();

      const badgeMap = { red: ['KIRMIZI ALAN', 't-red'], yellow: ['SARI ALAN', 't-yellow'], green: ['YEŞİL ALAN', 't-green'] };
      const [bt, bc] = badgeMap[resumed.triage] || ['ACİL', 't-yellow'];
      say(resumed.name, `"${resumed.complaint}"\n(Acile geri döndün; bıraktığın hastanın muayenesi kaldığı yerden devam ediyor.)`, bt, bc, resumed.pitch);
      setTab('talk');
      startCaseTimer(resumed, savedTimeLeft > 1 ? savedTimeLeft : null, savedTimeTotal > 0 ? savedTimeTotal : null);
      return;
    }

    caseFinished = false;
    origNextPatient();
    updateWeatherTag();
    updateCareerGoalBar();
    const p = state.currentPatient;
    if (!p || state.location !== 'er' || state.warnings >= 3 || inShiftSummary) return;

    syncPatientAgeWithComplaint(p);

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
          syncPatientAgeWithComplaint(picked);
          state.currentPatient = picked;
          state.doorThreat = !!picked.doorThreat || (state.diff === 'hard' && Math.random() < 0.18);
          state.bribePending = !!picked.bribe;
          state.bribeTakenThisCase = false;
          state.internConsultedCase = false;
          updateHud(); saveCareer();

          const badgeMap = { red: ['KIRMIZI ALAN', 't-red'], yellow: ['SARI ALAN', 't-yellow'], green: ['YEŞİL ALAN', 't-green'] };
          const [bt, bc] = badgeMap[picked.triage];
          const tag = crisis && crisis.forceTrauma ? '[AFET KAZASI]' : '[HAVA TRAVMASI]';
          const note = crisis && crisis.forceTrauma
            ? 'Otoyoldaki zincirleme kazadan Kırmızı Alan hastası sevk edildi.'
            : 'Yağışlı hava nedeniyle acile travma başvurusu arttı.';
          say(`${picked.name} ${tag}`, `"${picked.complaint}"\n(${note})`, bt, bc, picked.pitch);
          setTab('talk');
        }
      }
    }

    if (crisis && crisis.id === 'chaos' && Math.random() < 0.45) {
      state.doorThreat = true;
      setTab('talk');
    }

    savedActivePatient = state.currentPatient;
    savedTimeLeft = 0;
    savedTimeTotal = 0;
    startCaseTimer(state.currentPatient);
  };

  /* --- 9. GERÇEK E-REÇETE, ALERJİ KONTROLÜ & KAŞE SİSTEMİ --- */
  const RX_DATABASE = [
    { key: 'Konjonktivit', drug: 'Moksifloksasin %0.5 Göz Damlası', dose: '3x1 Damla (7 Gün)' },
    { key: 'Kostokondrit', drug: 'İbuprofen 400 mg Tablet + Lokal Jel', dose: '2x1 Tok Karnına', drugClass: 'nsaii',
      safeAlt: { drug: 'Parasetamol 500 mg + Sıcak Kompres (Non-NSAİİ Analjezik)', dose: '3x1 Gerektiğinde' } },
    { key: 'Ürtiker',      drug: 'Setirizin 10 mg Antihistaminik', dose: '1x1 Akşam' },
    { key: 'Gerilim Tipi', drug: 'Parasetamol 500 mg + İstirahat', dose: '3x1 Gerektiğinde' },
    { key: 'Burkulması',   drug: 'RICE + Elastik Bandaj + Diklofenak Jel', dose: '3x1 Topikal + Buz', drugClass: 'nsaii',
      safeAlt: { drug: 'RICE + Elastik Bandaj + Parasetamol 500 mg (Non-NSAİİ Analjezik)', dose: '3x1 + Buz' } },
    { key: 'Gastroenterit',drug: 'Oral Rehidratasyon Sıvısı (ORS) + Probiyotik', dose: 'Bol Sıvı + 1x1 Saşe' },
    { key: 'Rinosinüzit',  drug: 'Amoksisilin-Klavulanat 1000 mg + Nazal Yıkama', dose: '2x1 (10 Gün)', drugClass: 'penisilin',
      safeAlt: { drug: 'Azitromisin 500 mg + Nazal Yıkama (Makrolid — Beta-Laktamsız)', dose: '1x1 (3 Gün)' } },
    { key: 'Buşon',        drug: 'Gliserin Kulak Damlası (Buşon Yumuşatıcı)', dose: '3x3 Damla (5 Gün)' },
    { key: 'Dispepsi',     drug: 'Pantoprazol 40 mg (PPI) + Reflü Diyeti', dose: '1x1 Sabah Aç' },
    { key: 'Trigeminal',   drug: 'Karbamazepin 200 mg Tablet', dose: '2x1 Başlangıç Dozu' },
    { key: 'Klavikula',    drug: 'Omuz Askısı (Velpeau) + Parasetamol 500 mg', dose: '3x1 + 3 Hafta Tespit' },
    { key: 'Kızıl',        drug: 'Amoksisilin 50 mg/kg/gün Süspansiyon', dose: '2x1 (10 Gün)', drugClass: 'penisilin',
      safeAlt: { drug: 'Azitromisin Süspansiyon (Makrolid — Beta-Laktamsız)', dose: '1x1 (5 Gün)' } },
    { key: 'Otitis Media', drug: 'Amoksisilin-Klavulanat 1000 mg + Analjezik', dose: '2x1 (7 Gün)', drugClass: 'penisilin',
      safeAlt: { drug: 'Azitromisin 500 mg + Analjezik (Makrolid — Beta-Laktamsız)', dose: '1x1 (3 Gün)' } },
    { key: 'Anal Fissür',  drug: 'Sıcak Oturma Banyosu + Topikal Nitrogliserin %0.2 + Laksatif', dose: '2x1 Lokal + Lifli Diyet' }
  ];

  function getCorrectRxForPatient(p) {
    const reason = (p.targetReason || '').toLowerCase();
    return RX_DATABASE.find(item => reason.includes(item.key.toLowerCase())) || null;
  }

  function openPrescriptionPad() {
    const p = state.currentPatient;
    if (!p || caseFinished) return;
    const stampedCaseId = p.id;
    const body = openSidePanel('E-REÇETE & HEKİM KAŞESİ');

    const correctRx = getCorrectRxForPatient(p);
    const hasConflictAllergy = !!(correctRx && correctRx.drugClass && p.allergyTag === correctRx.drugClass && correctRx.safeAlt);
    const pool = [...RX_DATABASE].sort(() => Math.random() - 0.5);
    const options = [];
    if (correctRx) options.push(correctRx);
    if (hasConflictAllergy) options.push({ drug: correctRx.safeAlt.drug, dose: correctRx.safeAlt.dose, isSafeAlt: true });
    for (const item of pool) {
      if (options.length >= 4) break;
      if (!options.some(o => o.drug === item.drug)) options.push(item);
    }
    options.sort(() => Math.random() - 0.5);

    let selectedDrug = options[0].drug;
    let selectedFreq = options[0].dose;
    let stamping = false;

    function renderRx() {
      const enabizHint = state.examDone?.enabiz
        ? (p.allergyTag
          ? `<div style="font-size:11px;color:#ff8787;background:rgba(201,42,42,0.16);border:1px solid rgba(255,107,107,0.5);border-radius:4px;padding:5px 8px;">⚠️ E-NABIZ ALERJİ UYARISI: ${escapeHtml(p.enabiz)}</div>`
          : `<div style="font-size:11px;color:#51cf66;background:rgba(43,138,62,0.14);border:1px solid rgba(81,207,102,0.4);border-radius:4px;padding:5px 8px;">✓ E-Nabız kontrol edildi: İlaç alerjisi yok.</div>`)
        : `<div style="font-size:11px;color:#fcc419;background:rgba(252,196,25,0.12);border:1px solid rgba(252,196,25,0.4);border-radius:4px;padding:5px 8px;">💡 İpucu: Reçete yazmadan önce Dosya sekmesinden E-Nabız alerji geçmişine bakman önerilir!</div>`;

      body.innerHTML = `
        <div class="rx-paper">
          <div class="rx-header">
            <span>T.C. SAĞLIK BAKANLIĞI • E-REÇETE</span>
            <span>GÜN ${state.day}</span>
          </div>
          <div style="font-size:11.5px;line-height:1.45;">
            <strong>Hasta:</strong> ${escapeHtml(p.name)}<br>
            <strong>Hekim:</strong> ${escapeHtml(state.docName)} (${escapeHtml(SPECIALTIES[state.specialty].title)})<br>
            <strong>Seçili İlaç:</strong> <span style="color:#1864ab;font-weight:800;">${escapeHtml(selectedDrug)}</span><br>
            <strong>Kullanım:</strong> ${escapeHtml(selectedFreq)}
          </div>
          <div id="rxStampVisual" class="rx-stamp" style="display:none;">KAŞELENDİ<br>${escapeHtml(state.docName.slice(0, 18))}</div>
        </div>
        ${enabizHint}
        <div style="font-size:11.5px;color:var(--accent-gold);font-weight:800;margin-top:4px;">1. UYGUN İLACI SEÇ:</div>
      `;

      options.forEach(opt => {
        const isSel = opt.drug === selectedDrug;
        addChoice(body, `${isSel ? '[SEÇİLİ]' : '[ ]'} ${opt.drug} (${opt.dose})`, () => {
          if (stamping) return;
          selectedDrug = opt.drug;
          selectedFreq = opt.dose;
          renderRx();
        }, isSel ? 'success' : '');
      });

      const stampBtn = document.createElement('button');
      stampBtn.className = 'start-btn';
      stampBtn.style.marginTop = '6px';
      stampBtn.textContent = 'REÇETEYİ KAŞELE & TABURCU ET';
      stampBtn.onclick = () => {
        if (stamping) return;
        stamping = true;
        playSfx('stamp');
        const stEl = document.getElementById('rxStampVisual');
        if (stEl) stEl.style.display = 'block';
        stampBtn.disabled = true;

        setTimeout(() => {
          if (caseFinished || !state.currentPatient || state.currentPatient.id !== stampedCaseId) return;
          closeDrawer();
          if (p.correctAction !== 'discharge') {
            completeCase(false, `KRİTİK HATA! Yatması veya acil müdahale edilmesi gereken hastaya reçete yazıp eve gönderdin. (Tanı: ${p.targetReason})`);
            return;
          }
          const pickedObj = options.find(o => o.drug === selectedDrug);
          if (hasConflictAllergy) {
            if (pickedObj && pickedObj.isSafeAlt) {
              state.stats.prescriptionsWritten++;
              state.tusScore += 2;
              state.money += 120;
              addTx('E-Nabız Alerji Yakalama & Güvenli Reçete Bonusu', 120, 'pos');
              completeCase(true, `MÜKEMMEL HEKİMLİK! E-Nabız ${p.allergyTag.toUpperCase()} alerjisini yakalayıp güvenli alternatifi (${selectedDrug}) yazdın! (+2 TUS & +120₺)`);
            } else if (selectedDrug === correctRx.drug) {
              completeCase(false, `KRİTİK ALERJİ HATASI! Hastanın E-Nabız kaydında ${p.allergyTag.toUpperCase()} ALERJİSİ vardı! Yazdığın ilaç (${selectedDrug}) şiddetli alerjik reaksiyona yol açtı! +1 İdari Uyarı.`);
            } else {
              completeCase(true, `Taburcu kararı doğru ama ilaç uyuşmadı. Eczacı alerji kaydını görüp (${correctRx.safeAlt.drug}) olarak düzeltti.`);
            }
          } else if (!correctRx || selectedDrug === correctRx.drug) {
            state.stats.prescriptionsWritten++;
            state.tusScore += 1;
            state.money += 80;
            addTx('E-Reçete Tam İsabet Bonusu', 80, 'pos');
            completeCase(true, `E-REÇETE TAM İSABET (${selectedDrug}). Hasta güvenle taburcu edildi. (+1 TUS & +80₺)`);
          } else {
            completeCase(true, `Taburcu kararı doğru ama ilaç uyuşmadı. Eczacı arayarak (${correctRx.drug}) olarak düzeltti.`);
          }
          checkAchievements();
        }, 420);
      };
      body.appendChild(stampBtn);
    }
    renderRx();
  }

  function ensureNextCaseButton() {
    if (state.warnings >= 3 || inShiftSummary || state.location !== 'er') return;
    const panel = document.getElementById('subPanel');
    if (!panel) return;
    const existing = Array.from(panel.querySelectorAll('button'));
    const hasProceed = existing.some(b => /Sıradaki|Sonraki|Nöbet|Vardiya|Özet|Bitir/i.test(b.textContent || ''));
    if (!hasProceed) {
      panel.innerHTML = '';
      if (state.seenToday >= 5) {
        addChoice(panel, 'Nöbet Özetini Gör', () => endOfShiftSummary(), 'success');
      } else {
        addChoice(panel, 'Sıradaki Hastayı Çağır', () => nextPatient(), 'success');
      }
    }
  }

  const origSetTab = window.setTab;
  window.setTab = function (tab) {
    if (inShiftSummary || !state.currentPatient) return;
    // Vaka bittiyse alt sekmelere basılması "Sıradaki Hasta" butonunu silmesin
    if (caseFinished && state.location === 'er' && state.warnings < 3) {
      ensureNextCaseButton();
      return;
    }
    if (tab !== 'talk') dialogueAutoPaused = false;
    origSetTab(tab);
    if (tab === 'decide') {
      const panel = document.getElementById('subPanel');
      const btns = Array.from(panel.querySelectorAll('button'));
      const dischargeBtn = btns.find(b => b.textContent.includes('Reçete Yaz'));
      if (dischargeBtn) {
        dischargeBtn.textContent = 'E-Reçete Yaz, Kaşele & Taburcu Et';
        dischargeBtn.onclick = () => openPrescriptionPad();
      }
    }
  };

  /* --- 10. PAYLAŞILABİLİR EPİKRİZ / FİNAL KARTI (PNG + METİN) --- */
  function pickFunnyDoctorTitle(mode) {
    if (mode === 'victory') return { title: 'EFSANE BAŞHEKİM & ÖZEL HASTANE PATRONU', sub: 'Pratisyenlikten zirveye; tüm kariyer aşamaları tamamlandı.' };
    if (mode === 'gameover') {
      if (state.stats.timeouts >= 2) return { title: 'KAHVE MOLASINDA HASTAYI UNUTAN HEKİM', sub: 'Süre doldu, başhekimlik dosyayı kapattı.' };
      if (state.warnings >= 3) return { title: 'BAŞHEKİMİN KÂBUSU: 3/3 İDARİ UYARI', sub: 'Acil kapısından hızlı çıkış yapıldı.' };
    }
    if (state.clinic.owned && state.clinic.level >= 2) return { title: 'ÖZEL HASTANE BARONU', sub: 'Hem nöbet tutar hem pasif gelir toplar.' };
    if (state.stats.fastSaves >= 5) return { title: 'SEDYE İLE DRİFT ATAN HIZ REKORTMENİ', sub: 'Süre baskısında soğukkanlı refleks makinesi.' };
    if (state.stats.whiteCodes >= 1 && state.stats.bribesRefused >= 1) return { title: 'ÇELİK SİNİRLİ TIP ETİĞİ MUHAFIZI', sub: 'Ne rüşvete boyun eğer ne Beyaz Kodda geri adım atar.' };
    if (state.stats.sahinBreakdowns >= 1) return { title: 'ŞAHİN\'LE SANAYİYE DÜŞEN NÖBETÇİ', sub: 'Gündüz sanayi ustası, gece Kırmızı Alan.' };
    if (state.specialty !== 'none') return { title: `${SPECIALTIES[state.specialty].title.toUpperCase()}`, sub: 'TUS bariyerini aştı, polikliniğin hâkimi.' };
    if (state.totalSaved >= 10) return { title: 'ACİL SERVİSİN DEMİRBAŞI', sub: 'Monitör ötmeden tanıyı koyuyor.' };
    return { title: 'UYKUSUZ GECE NÖBETÇİSİ', sub: `Elinde çay, karşısında ${ALL_CASES.length} vaka.` };
  }

  function openEpicrisisCard(mode = 'shift') {
    const body = openSidePanel(mode === 'victory' ? 'BÜYÜK FİNAL — EFSANE EPİKRİZ' : 'PAYLAŞILABİLİR EPİKRİZ KARTI');
    const titleObj = pickFunnyDoctorTitle(mode);
    const modeLabel = state.timePressure ? 'SÜRE BASKILI MOD' : 'RAHAT MOD';
    const sp = SPECIALTIES[state.specialty] || SPECIALTIES.none;

    body.innerHTML = `
      <canvas id="epicrisisCanvas" width="600" height="360"></canvas>
      <div style="font-size:11.5px;color:var(--text-muted);text-align:center;">
        ${mode === 'victory' ? 'Kariyer Zirvesine ulaştın. Kartını PNG indirip paylaşabilir veya Sonsuz Modda devam edebilirsin.' : 'Kartı PNG indirip paylaşabilir veya meydan okuma metnini kopyalayabilirsin.'}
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
    x.fillText(mode === 'victory' ? 'AÇILIN BEN DOKTORUM! • ZİRVE FİNALİ' : 'AÇILIN BEN DOKTORUM! • EPİKRİZ KARTI', 28, 43);

    x.fillStyle = state.timePressure ? '#e03131' : '#2b8a3e';
    x.fillRect(422, 24, 150, 26);
    x.fillStyle = '#ffffff';
    x.font = 'bold 11px monospace';
    x.fillText(modeLabel, 434, 41);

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
    x.fillText(mode === 'gameover' ? 'MESLEKTEN MEN' : (mode === 'victory' ? 'EFSANE HEKİM' : 'NÖBET ONAYLI'), -50, 5);
    x.restore();

    x.fillStyle = '#90a4ae';
    x.font = 'bold 11px monospace';
    x.fillText('Sen acilde kaç hastayı yaşatabilirsin? • github.com/kurtulustas', 28, 332);

    addChoice(body, 'Epikriz Kartını PNG Olarak İndir', () => {
      const a = document.createElement('a');
      a.download = `acilin-ben-doktorum-gun${state.day}.png`;
      a.href = c.toDataURL('image/png');
      a.click();
      playSfx('coin');
    }, 'success');

    addChoice(body, 'Meydan Okuma Metnini Kopyala', () => {
      const shareText = `AÇILIN BEN DOKTORUM (${modeLabel})\nUnvan: ${titleObj.title}\nKurtarılan Hasta: ${state.totalSaved} | TUS: ${state.tusScore} | Bakiye: ${state.money.toLocaleString('tr-TR')}₺\nSen bu nöbette kaç hastayı yaşatabilirsin?`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareText).then(() => alert('Paylaşım metni kopyalandı.'));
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
    const body = openSidePanel('ÖZEL KLİNİK YÖNETİMİ');
    const cl = state.clinic;

    if (!cl.owned) {
      const openCost = 6000;
      const isSpec = state.specialty !== 'none';
      body.innerHTML = `
        <div class="clinic-banner">
          <div style="display:flex;align-items:center;gap:6px;font-family:var(--font-pixel);color:var(--accent-gold);font-size:12.5px;font-weight:900;">${customIcon('clinic', 15, '#fcc419')} KENDİ ÖZEL KLİNİĞİNİ KUR</div>
          <div style="font-size:12px;line-height:1.5;color:#dee2e6;">
            Hastane nöbetlerinin yanında kendi özel muayenehaneni açarak her nöbet sonunda <strong>net pasif gelir</strong> kazan, personel istihdam et ve Özel Hastaneye kadar büyü.
          </div>
          <div style="font-size:11.5px;color:var(--accent-cyan);margin-top:4px;">
            • Açılış Maliyeti: <strong>${openCost.toLocaleString('tr-TR')}₺</strong><br>
            • İşletme Gideri: Gelirin %30'u nöbet sonu otomatik kesilir<br>
            • Uzmanlık Durumu: ${isSpec ? '<strong style="color:#51cf66">UZMAN (+%35 Gelir Bonusu)</strong>' : 'Pratisyen (Uzman olunca +%35 artar)'}
          </div>
        </div>`;

      addChoice(body, `Özel Muayenehane Aç (-${openCost.toLocaleString('tr-TR')}₺)`, () => {
        if (state.money < openCost) { alert(`Klinik açmak için ${openCost.toLocaleString('tr-TR')}₺ gerekiyor.`); return; }
        state.money -= openCost;
        cl.owned = true;
        cl.name = `${state.docName.replace(/^Dr\.\s*/i, '').split(' ')[0]} Özel Polikliniği`;
        addTx('Özel Muayenehane Kuruluş Sermayesi', -openCost, 'neg');
        state.news.unshift(`İŞ DÜNYASI: ${state.docName}, Aydın'da kendi özel polikliniğini hizmete açtı.`);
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
        <div style="font-family:var(--font-pixel);color:var(--accent-gold);font-size:12.5px;font-weight:900;">${escapeHtml(cl.name.toUpperCase())}</div>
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
        ? `[ÇALIŞIYOR] ${st.name} (+${st.income}₺/nöbet)`
        : `${st.name} İşe Al (-${st.cost.toLocaleString('tr-TR')}₺ -> +${st.income}₺/nöbet)`;
      addChoice(body, lbl, () => {
        if (hired) return;
        if (state.money < st.cost) { alert('Yetersiz bakiye.'); return; }
        state.money -= st.cost; cl.staff[st.key] = true;
        addTx(`Klinik Personel: ${st.name}`, -st.cost, 'neg');
        playSfx('coin'); updateHud(); saveCareer(); renderClinicDrawer();
      }, hired ? 'success' : '');
    });

    if (cl.adLevel < 5) {
      const adCost = 1000 + cl.adLevel * 600;
      addChoice(body, `Dijital Reklam Kampanyası (-${adCost.toLocaleString('tr-TR')}₺ -> +%20 Gelir)`, () => {
        if (state.money < adCost) { alert('Yetersiz bakiye.'); return; }
        state.money -= adCost; cl.adLevel++;
        addTx('Özel Klinik Reklam Kampanyası', -adCost, 'neg');
        playSfx('coin'); updateHud(); saveCareer(); renderClinicDrawer();
      }, 'purple');
    }

    if (tier.upgradeCost > 0) {
      addChoice(body, `${tier.nextTitle} Seviyesine Büyüt (-${tier.upgradeCost.toLocaleString('tr-TR')}₺)`, () => {
        if (state.money < tier.upgradeCost) { alert('Yetersiz bakiye.'); return; }
        state.money -= tier.upgradeCost; cl.level++;
        addTx(`Klinik Büyütme: ${tier.nextTitle}`, -tier.upgradeCost, 'neg');
        state.news.unshift(`SAĞLIK SEKTÖRÜ: ${cl.name} artık ${tier.nextTitle} statüsünde hizmet veriyor.`);
        playSfx('coin'); updateHud(); saveCareer(); checkAchievements(); checkCareerGoals(); renderClinicDrawer();
      }, 'success');
    }
  }

  /* --- 12. BAŞARIM (ROZET) & İSTATİSTİK SİSTEMİ --- */
  const ACHIEVEMENTS = [
    { id: 'first_save',    art: 'pulse',  title: 'İlk Nöbet Kahramanı', desc: 'İlk hastanı başarıyla tedavi et.', reward: 150, check: () => state.totalSaved >= 1 },
    { id: 'ten_saves',     art: 'pulse',  title: 'Acil Gediklisi',      desc: 'Toplam 10 hastayı başarıyla kurtar.', reward: 300, check: () => state.totalSaved >= 10 },
    { id: 'hundred_saves', art: 'crown',  title: '100 Hayat Kurtaran',  desc: '100 hastayı başarıyla tedavi et.', reward: 2500, check: () => state.totalSaved >= 100 },
    { id: 'speed_doc',     art: 'bolt',   title: 'Sedye Drift Şampiyonu', desc: 'Süre Baskılı modda 3 hastayı hız bonusuyla kurtar.', reward: 450, check: () => state.stats.fastSaves >= 3 },
    { id: 'no_bribe',      art: 'shield', title: 'Rüşvete Geçit Yok',   desc: 'Rüşvet zarfını onurla reddet.', reward: 400, check: () => state.stats.bribesRefused >= 1 },
    { id: 'white_code',    art: 'shield', title: '1111 Çelik Sinir',    desc: 'Beyaz Kod vererek ekibi koru.', reward: 300, check: () => state.stats.whiteCodes >= 1 },
    { id: 'rx_pro',        art: 'pulse',  title: 'E-Reçete Üstadı',     desc: '5 hastaya doğru ilaçla kaşeli reçete yaz.', reward: 400, check: () => state.stats.prescriptionsWritten >= 5 },
    { id: 'specialist',    art: 'crown',  title: 'Uzman Hekim',         desc: 'TUS ile 8 uzmanlık dalından birine geç.', reward: 750, check: () => state.specialty !== 'none' },
    { id: 'sahin_sanayi',  art: 'bolt',   title: 'Şahin\'le Sanayiye Düşen', desc: 'Modifiyeli Şahin ile sanayi ustasına düş.', reward: 350, check: () => state.stats.sahinBreakdowns >= 1 },
    { id: 'ps5_owner',     art: 'bolt',   title: 'Nöbet Çıkışı Keyif',  desc: 'Evine hem 4K Monitör hem PS5 Pro kur.', reward: 500, check: () => state.assets.hasPs5 && state.assets.hasMonitor },
    { id: 'clinic_boss',   art: 'clinic', title: 'Özel Klinik Patronu', desc: 'Kendi özel kliniğini aç.', reward: 1000, check: () => state.clinic.owned },
    { id: 'storm_shift',   art: 'bolt',   title: 'Fırtına Nöbetçisi',   desc: 'Yağmurlu veya fırtınalı gecede nöbet bitir.', reward: 350, check: () => state.stats.stormShifts >= 1 },
    { id: 'rich_doc',      art: 'coin',   title: 'TıpBank VIP',         desc: 'Hesabında aynı anda 20.000₺ biriktir.', reward: 1000, check: () => state.money >= 20000 }
  ];

  let toastTimer = null;
  function showAchToast(ach) {
    const el = document.getElementById('achToast');
    if (!el) return;
    el.innerHTML = `
      <div style="font-family:var(--font-pixel);font-size:9px;color:var(--accent-gold);font-weight:900;">YENİ ROZET AÇILDI</div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:2px;">
        ${renderBadgeArt(ach.art || 'crown', true)}
        <div>
          <div style="font-size:12px;font-weight:800;color:#fff;">${ach.title}</div>
          <div style="font-size:11px;color:var(--accent-green);">+${ach.reward}₺ bakiyeye işlendi</div>
        </div>
      </div>`;
    el.style.display = 'flex';
    paintMiniCanvases(el);
    playSfx('coin');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = 'none'; }, 4000);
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
    const body = openSidePanel(`ROZETLER & İSTATİSTİK (${state.achievements.length}/${ACHIEVEMENTS.length})`);
    const modeTxt = state.timePressure ? 'Süre Baskılı' : 'Rahat Mod';
    body.innerHTML = `
      <div class="card-box" style="padding:10px;font-size:12px;line-height:1.55;">
        <div style="color:var(--accent-cyan);font-weight:800;margin-bottom:3px;">KARİYER İSTATİSTİKLERİ (${modeTxt})</div>
        • Kurtarılan Hasta: <strong>${state.totalSaved}</strong> | Hızlı Kurtarma: <strong>${state.stats.fastSaves}</strong><br>
        • Benzersiz Vaka: <strong>${state.usedCaseIds.length}/${ALL_CASES.length}</strong> | Doğru E-Reçete: <strong>${state.stats.prescriptionsWritten}</strong><br>
        • Oyun Jetonu: <strong>${(state.gameCoins || 0).toLocaleString('tr-TR')}</strong> | Klinik Geliri: <strong>${state.clinic.totalEarned.toLocaleString('tr-TR')}₺</strong>
      </div>`;

    addChoice(body, 'Paylaşılabilir Epikriz Kartını Oluştur', () => openEpicrisisCard(state.finalReached ? 'victory' : 'shift'), 'purple');
    addChoice(body, '5 Aşamalı Kariyer Hedeflerini Gör', () => renderCareerGoalsDrawer(), 'success');

    ACHIEVEMENTS.forEach(ach => {
      const done = state.achievements.includes(ach.id);
      const card = document.createElement('div');
      card.className = 'badge-card' + (done ? ' unlocked' : '');
      card.innerHTML = `
        <div class="badge-ico">${renderBadgeArt(ach.art, done)}</div>
        <div style="flex:1;">
          <div style="font-size:12.5px;font-weight:800;color:${done ? 'var(--accent-gold)' : '#94a3b8'};">${ach.title} ${done ? '[AÇIK]' : ''}</div>
          <div style="font-size:11px;color:#ced4da;">${ach.desc}</div>
        </div>
        <div style="font-family:var(--font-pixel);font-size:10.5px;color:var(--accent-green);font-weight:800;">+${ach.reward}₺</div>`;
      body.appendChild(card);
    });
    paintMiniCanvases(body);
  }

  /* --- 13. MEVCUT FONKSİYONLARA GÜVENLİ BAĞLANTILAR (HOOKS) --- */
  const origOpenDrawer = window.openDrawer;
  window.openDrawer = function (type) {
    overlayOpenCount = Math.max(1, overlayOpenCount + 1);
    setCaseTimerPaused(true);
    if (type === 'clinic') { renderClinicDrawer(); return; }
    if (type === 'achievements') { renderAchievementsDrawer(); return; }
    if (type === 'arcadeShop') { renderArcadeShopDrawer(); return; }
    if (type === 'careerGoals') { renderCareerGoalsDrawer(); return; }
    origOpenDrawer(type);
  };

  if (typeof window.openSidePanel === 'function') {
    const origOpenSidePanel = window.openSidePanel;
    window.openSidePanel = function () {
      overlayOpenCount = Math.max(1, overlayOpenCount + 1);
      setCaseTimerPaused(true);
      return origOpenSidePanel.apply(this, arguments);
    };
  }

  if (typeof window.closeDrawer === 'function') {
    const origCloseDrawer = window.closeDrawer;
    window.closeDrawer = function () {
      const res = origCloseDrawer.apply(this, arguments);
      overlayOpenCount = 0;
      setCaseTimerPaused(false);
      return res;
    };
  }

  const origSay = window.say;
  window.say = function (speaker, text, badgeText, badgeClass, pitch) {
    let fixedSpeaker = speaker;
    const explicitAge = extractExplicitAge(text);
    if (explicitAge && typeof fixedSpeaker === 'string' && /\(\d{1,3}\)/.test(fixedSpeaker)) {
      fixedSpeaker = fixedSpeaker.replace(/\(\d{1,3}\)/, `(${explicitAge})`);
      if (state.currentPatient) syncPatientAgeWithComplaint(state.currentPatient);
    }

    const spStr = String(fixedSpeaker || '').toUpperCase();
    const bgStr = String(badgeText || '').toUpperCase();
    if (/İNTÖRN|BERK|KONSÜLTASYON|UZMAN İPUCU|SÜPERVİZYON/.test(spStr + ' ' + bgStr)) {
      dialogueAutoPaused = true;
    } else if (/KIRMIZI ALAN|SARI ALAN|YEŞİL ALAN/.test(bgStr)) {
      dialogueAutoPaused = false;
    }

    if (/NÖBET SONU|VARDİYA ÖZET|MESLEKTEN MEN|OYUN BİTTİ/.test(spStr + ' ' + bgStr)) {
      stopCaseTimer();
    }

    origSay(fixedSpeaker, text, badgeText, badgeClass, pitch);

    if (badgeText === 'ONURLU') { state.stats.bribesRefused++; checkAchievements(); }
    else if (badgeText === 'GÜVENLİ' && String(fixedSpeaker).includes('GÜVENLİK')) { state.stats.whiteCodes++; checkAchievements(); }
    else if (badgeText === 'ARIZA' && state.assets.car.includes('Şahin')) { state.stats.sahinBreakdowns++; checkAchievements(); }
  };

  /* Sade, tekrarsız Game Over seçenekleri */
  function renderCleanGameOverPanel() {
    const panel = document.getElementById('subPanel');
    if (!panel) return;
    panel.innerHTML = '';

    if (state.timePressure) {
      const tip = document.createElement('div');
      tip.className = 'gameover-tip-box';
      tip.innerHTML = 'Süre baskısı hızlı geldiyse <strong>Rahat Mod (Süresiz)</strong> ile vakaları acele etmeden inceleyebilirsin.';
      panel.appendChild(tip);

      addChoice(panel, 'Rahat Mod (Süresiz) ile Başla', () => {
        localStorage.setItem('abd_prefer_relaxed', '1');
        window.location.reload();
      }, 'success');
    }

    addChoice(panel, 'Başlangıç Ekranına Dön', () => {
      window.location.reload();
    }, 'purple');

    addChoice(panel, 'Aynı Modda Tekrar Dene', () => {
      const prevTimed = state.timePressure;
      const prevName = state.docName;
      state = createFreshState();
      state.timePressure = prevTimed;
      state.docName = prevName;
      updateHud(); saveCareer(); nextPatient();
    }, 'danger');

    addChoice(panel, 'Epikriz Kartını Gör', () => openEpicrisisCard('gameover'));
  }

  if (typeof window.triggerGameOver === 'function') {
    const origTriggerGameOver = window.triggerGameOver;
    window.triggerGameOver = function () {
      stopCaseTimer();
      caseFinished = true;
      savedActivePatient = null;
      origTriggerGameOver.apply(this, arguments);
      renderCleanGameOverPanel();
    };
  }

  const origCompleteCase = window.completeCase;
  window.completeCase = function (success, msg) {
    // Aynı bitmiş vaka için ikinci kez uyarı/işlem tetiklenmesini engelle
    if (caseFinished) {
      ensureNextCaseButton();
      return;
    }

    const ratio = getCaseRemainingRatio();
    stopCaseTimer();
    caseFinished = true;
    savedActivePatient = null;
    savedTimeLeft = 0;
    savedTimeTotal = 0;
    dialogueAutoPaused = false;

    let finalMsg = msg;
    if (success && state.timePressure && ratio >= 0.45) {
      state.money += 80;
      state.stats.fastSaves++;
      addTx('Hızlı Müdahale Bonusu (Süre Baskısı)', 80, 'pos');
      finalMsg += '\nHIZ BONUSU: +80₺ (Sürenin yarısı dolmadan kurtardın.)';
    }
    origCompleteCase(success, finalMsg);
    checkAchievements();
    checkCareerGoals();

    if (state.warnings >= 3) {
      stopCaseTimer();
      setTimeout(renderCleanGameOverPanel, 40);
    } else if (!inShiftSummary) {
      setTimeout(ensureNextCaseButton, 40);
    }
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
    inShiftSummary = true;
    caseFinished = true;
    stopCaseTimer();
    savedActivePatient = null;
    savedTimeLeft = 0;
    savedTimeTotal = 0;
    dialogueAutoPaused = false;

    ensureExpansionState(state);
    const finishedDay = state.day;
    const wrongBeforeReset = state.dailyWrong;
    const wasStormy = state.weather === 'rain' || state.weather === 'storm';
    if (wasStormy) state.stats.stormShifts++;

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

    if (state.gameGear.proChair) {
      state.stress = Math.max(0, state.stress - 10);
    }

    rollNewWeather();
    origEndOfShift();

    // Gelir ve giderleri bordro yattıktan SONRA uygula (TıpBorsa sıfırlama ile kira kaçırma açığı kapalı)
    const clinicIncome = calcClinicShiftIncome();
    if (clinicIncome > 0) {
      state.money += clinicIncome;
      state.clinic.totalEarned += clinicIncome;
      addTx(`Özel Klinik Pasif Geliri (${state.clinic.name})`, clinicIncome, 'pos');
    }

    const livingCost = 350;
    state.money = Math.max(0, state.money - livingCost);
    addTx('Günlük Kira, Elektrik & Yaşam Gideri', -livingCost, 'neg');

    let clinicUpkeep = 0;
    if (clinicIncome > 0) {
      clinicUpkeep = Math.round(clinicIncome * 0.30);
      state.money = Math.max(0, state.money - clinicUpkeep);
      addTx('Özel Klinik İşletme & Personel Gideri', -clinicUpkeep, 'neg');
    }
    updateHud();
    saveCareer();

    state.currentPatient = null;
    stopCaseTimer();
    setTimeout(stopCaseTimer, 60);

    const extraLines = [];
    if (crisisBonus > 0) extraLines.push(`• Kriz Gecesi Başarı Primi: +${crisisBonus}₺ & +6 İtibar`);
    if (clinicIncome > 0) extraLines.push(`• ${state.clinic.name}: +${clinicIncome.toLocaleString('tr-TR')}₺ (Gider: -${clinicUpkeep.toLocaleString('tr-TR')}₺)`);
    extraLines.push(`• Günlük Kira & Yaşam Gideri: -${livingCost}₺`);

    if (typeof window.appendToSay === 'function') {
      window.appendToSay(extraLines.join('\n'));
    }

    const panel = document.getElementById('subPanel');
    if (panel) {
      addChoice(panel, 'Nöbet Epikriz Kartını Paylaş (PNG / Kopyala)', () => openEpicrisisCard('shift'), 'success');
      addChoice(panel, 'Özel Kliniğini Yönet & Büyüt', () => openDrawer('clinic'), 'purple');
    }
    checkAchievements();
    checkCareerGoals();
  };

  /* --- 14. OYUN İÇİ SÜRE BASKISI / RAHAT MOD GEÇİŞ BUTONU --- */
  function updateTimeModeBtn() {
    const btn = document.getElementById('btnTimeModeHud');
    if (!btn) return;
    if (state.timePressure) {
      btn.innerHTML = `${customIcon('pulse', 11, '#e29595')} Süreli`;
      btn.title = 'Süre Baskılı Mod Aktif — Rahat Moda geçmek için tıkla';
      btn.style.borderColor = 'rgba(226, 149, 149, 0.45)';
      btn.style.color = '#e2e8f0';
    } else {
      btn.innerHTML = `${customIcon('check', 11, '#94a3b8')} Rahat`;
      btn.title = 'Rahat Mod (Süresiz) Aktif — Süre Baskısına geçmek için tıkla';
      btn.style.borderColor = 'rgba(148, 163, 184, 0.35)';
      btn.style.color = '#cbd5e1';
    }
  }

  function toggleTimePressureInGame() {
    state.timePressure = !state.timePressure;
    saveCareer();
    updateTimeModeBtn();
    playSfx('msg');

    if (!state.timePressure) {
      stopCaseTimer();
    } else if (!inShiftSummary && !caseFinished && state.location === 'er' && state.currentPatient && state.warnings < 3) {
      startCaseTimer(state.currentPatient, savedTimeLeft > 1 ? savedTimeLeft : null, savedTimeTotal > 0 ? savedTimeTotal : null);
    }

    const el = document.getElementById('achToast');
    if (el) {
      el.innerHTML = `
        <div style="font-family:var(--font-pixel);font-size:9px;color:#cbd5e1;font-weight:800;">MOD DEĞİŞTİRİLDİ</div>
        <div style="font-size:12px;font-weight:800;color:#fff;">${state.timePressure ? 'Süre Baskılı Mod' : 'Rahat Mod (Süresiz)'}</div>
        <div style="font-size:11px;color:#94a3b8;">${state.timePressure ? 'Geri sayım aktif. Hızlı kurtarmada +80₺ bonus kazanırsın.' : 'Geri sayım kapalı, vakaları acele etmeden inceleyebilirsin.'}</div>`;
      el.style.display = 'flex';
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2600);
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
