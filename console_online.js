/* ================= CONSOLE_ONLINE.JS — AÇIK DÜNYA, JOYSTICK, ONLINE P2P & KONSOL YÖNETİMİ =================
   Not: 4 PS5 konsol oyununun HD motorları (EA FC 27, GTA 6, NFS, Tekken 8) graphics_hd.js tarafından sağlanır.
   ========================================================================================================= */

const keys = {};
const worldJoyVec = { x: 0, y: 0 };
const arcadeJoyVec = { x: 0, y: 0 };

function isTypingInField() {
  const tag = document.activeElement?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

window.addEventListener('blur', () => {
  Object.keys(keys).forEach(k => keys[k] = false);
  worldJoyVec.x = 0; worldJoyVec.y = 0;
  arcadeJoyVec.x = 0; arcadeJoyVec.y = 0;
  const wk = document.getElementById('worldJoyKnob');
  const ak = document.getElementById('arcadeJoyKnob');
  if (wk) wk.style.transform = 'translate(0px, 0px)';
  if (ak) ak.style.transform = 'translate(0px, 0px)';
});

window.addEventListener('keydown', e => {
  if (isTypingInField()) return;
  const consoleOpen = document.getElementById('consoleOverlay').classList.contains('open');
  if (consoleOpen || state.location === 'world') {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  }
  keys[e.code] = true;
  if (e.repeat) return;

  if (e.code === 'KeyF' && consoleOpen) toggleBrowserFullscreen();
  if (e.code === 'KeyE') {
    if (activeArcadeMode === 'gta6') window.toggleGtaVehicle?.();
    else if (activeArcadeMode === 'fifa') window.triggerFifaPass?.();
    else if (activeArcadeMode === 'tekken') window.triggerTekkenKick?.();
  }
  if (e.code === 'Space') {
    if (activeArcadeMode === 'fifa') window.triggerFifaShot?.();
    else if (activeArcadeMode === 'tekken') window.triggerTekkenPunch?.();
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function bindVirtualJoystick(baseId, knobId, targetVec) {
  const base = document.getElementById(baseId);
  const knob = document.getElementById(knobId);
  if (!base || !knob) return;
  let activeId = null;

  function updateStick(clientX, clientY) {
    const r = base.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const maxR = r.width / 2 - 16;
    let dx = clientX - cx, dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    targetVec.x = dx / maxR; targetVec.y = dy / maxR;
  }

  function resetStick() {
    activeId = null;
    knob.style.transform = 'translate(0px, 0px)';
    targetVec.x = 0; targetVec.y = 0;
  }

  base.addEventListener('pointerdown', e => {
    e.preventDefault(); base.setPointerCapture(e.pointerId);
    activeId = e.pointerId; updateStick(e.clientX, e.clientY);
  });
  base.addEventListener('pointermove', e => { if (e.pointerId === activeId) updateStick(e.clientX, e.clientY); });
  base.addEventListener('pointerup', e => { if (e.pointerId === activeId) resetStick(); });
  base.addEventListener('pointercancel', resetStick);
}

bindVirtualJoystick('worldJoyWrap', 'worldJoyKnob', worldJoyVec);
bindVirtualJoystick('arcadeJoyBase', 'arcadeJoyKnob', arcadeJoyVec);

const padPrimary = document.getElementById('btnPadPrimary');
if (padPrimary) {
  padPrimary.addEventListener('pointerdown', e => {
    e.preventDefault(); keys['Space'] = true;
    if (activeArcadeMode === 'fifa') window.triggerFifaShot?.();
    if (activeArcadeMode === 'tekken') window.triggerTekkenPunch?.();
  });
  padPrimary.addEventListener('pointerup', e => { e.preventDefault(); keys['Space'] = false; });
  padPrimary.addEventListener('pointercancel', () => { keys['Space'] = false; });
}

const padSecondary = document.getElementById('btnPadSecondary');
if (padSecondary) {
  padSecondary.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (activeArcadeMode === 'gta6') window.toggleGtaVehicle?.();
    else if (activeArcadeMode === 'fifa') window.triggerFifaPass?.();
    else if (activeArcadeMode === 'tekken') window.triggerTekkenKick?.();
  });
}

/* ================= AÇIK DÜNYA HARİTA HAREKETİ ================= */
function enterOpenWorld() {
  window.stopCaseTimer?.();
  state.location = 'world';
  closeDrawer();
  document.getElementById('zoomHint').style.display = 'none';
  document.getElementById('worldJoyWrap').style.display = 'block';
  document.getElementById('sceneTag').textContent = 'AYDIN AÇIK DÜNYA — JOYSTICK / WASD İLE GEZ';
  say('AÇIK DÜNYA ŞEHİR HARİTASI', 'Joystick veya WASD ile Aydın sokaklarında yürü ya da arabanı sür!\n• 🕹️ İnternet Kafe: 150₺ (veya 🪙 Kafe Bileti/VIP) ile 4 Konsol Oyunu + Online P2P\n• 🖥️ PS5 & Monitör Mağazası: Evin için satın al\n• 🏠 Evim: Kendi sisteminle sınırsız 🪙 Jeton kas', 'KEŞİF', 't-green', 340);
  const p = document.getElementById('subPanel'); p.innerHTML = '';
  addChoice(p, '🕹️ İnternet Kafeye Gir (PS5 & Online P2P)', () => goLocation('icafe'));
  addChoice(p, '🖥️ Teknoloji Mağazasına Git (PS5 & Monitör Al)', () => goLocation('tech'), 'purple');
  addChoice(p, '🏠 Evime Git', () => goLocation('home'));
  addChoice(p, '🏥 Hastane Polikliniğine Dön', () => nextPatient(), 'success');
}

function updateOpenWorld() {
  const wp = state.worldPlayer;
  const spd = state.assets.car !== 'Yok (Belediye Otobüsü)' ? 2.5 : 1.6;
  let mx = worldJoyVec.x, my = worldJoyVec.y;
  if (keys['ArrowUp'] || keys['KeyW']) my = -1;
  if (keys['ArrowDown'] || keys['KeyS']) my = 1;
  if (keys['ArrowLeft'] || keys['KeyA']) mx = -1;
  if (keys['ArrowRight'] || keys['KeyD']) mx = 1;

  wp.x = Math.max(12, Math.min(466, wp.x + mx * spd));
  wp.y = Math.max(12, Math.min(166, wp.y + my * spd));

  for (const b of WORLD_BUILDINGS) {
    if (wp.x > b.x && wp.x < b.x + b.w && wp.y > b.y && wp.y < b.y + b.h) {
      wp.y += (wp.y < 90 ? 18 : -18);
      worldJoyVec.x = 0; worldJoyVec.y = 0;
      Object.keys(keys).forEach(k => keys[k] = false);
      document.getElementById('worldJoyWrap').style.display = 'none';
      if (b.id === 'er') nextPatient();
      else goLocation(b.id);
      break;
    }
  }
}

/* ================= ONLINE WEBRTC P2P ARKADAŞ DAVET ================= */
let peerConn = null, dataChannel = null, isP2PHost = false, p2pTick = 0;
let remotePlayerInput = { x: 0, y: 0 };

function openOnlineInviteModal() { document.getElementById('onlineInviteModal').classList.add('show'); }
function closeOnlineInviteModal() { document.getElementById('onlineInviteModal').classList.remove('show'); }

function setupDataChannel(dc) {
  dataChannel = dc;
  dc.onopen = () => {
    document.getElementById('p2pStatus').textContent = 'DURUM: BAĞLANDI! (2 Oyunculu Online Aktif ✓)';
    document.getElementById('p2pStatus').style.color = '#51cf66';
    playSfx('coin');
  };
  dc.onmessage = ev => {
    try {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'input') remotePlayerInput = msg.data;
      else if (msg.type === 'state' && !isP2PHost && activeArcadeMode === 'fifa') window.syncClientFifaState?.(msg.data);
    } catch (e) {}
  };
}

async function createP2PHostOffer() {
  isP2PHost = true;
  document.getElementById('p2pStatus').textContent = 'Oda kodu oluşturuluyor...';
  peerConn = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
  setupDataChannel(peerConn.createDataChannel('gameRoom'));
  peerConn.onicecandidate = e => {
    if (!e.candidate) {
      const token = btoa(JSON.stringify({ role: 'offer', sdp: peerConn.localDescription }));
      document.getElementById('p2pLocalCode').value = token;
      document.getElementById('p2pStatus').textContent = 'Kod hazır! Kopyalayıp arkadaşına gönder, cevabını aşağı yapıştır.';
    }
  };
  const offer = await peerConn.createOffer();
  await peerConn.setLocalDescription(offer);
}

async function acceptP2PRemoteCode() {
  const raw = document.getElementById('p2pRemoteCode').value.trim();
  if (!raw) { alert('Önce arkadaşından gelen kodu yapıştır!'); return; }
  try {
    const parsed = JSON.parse(atob(raw));
    if (parsed.role === 'offer') {
      isP2PHost = false;
      peerConn = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
      peerConn.ondatachannel = ev => setupDataChannel(ev.channel);
      peerConn.onicecandidate = e => {
        if (!e.candidate) {
          const ansToken = btoa(JSON.stringify({ role: 'answer', sdp: peerConn.localDescription }));
          document.getElementById('p2pLocalCode').value = ansToken;
          document.getElementById('p2pStatus').textContent = 'Cevap kodu oluştu! Kopyalayıp odayı kuran arkadaşına gönder.';
        }
      };
      await peerConn.setRemoteDescription(new RTCSessionDescription(parsed.sdp));
      const answer = await peerConn.createAnswer();
      await peerConn.setLocalDescription(answer);
    } else if (parsed.role === 'answer' && peerConn) {
      await peerConn.setRemoteDescription(new RTCSessionDescription(parsed.sdp));
      document.getElementById('p2pStatus').textContent = 'Bağlantı kuruluyor...';
    }
  } catch (e) { alert('Geçersiz davet kodu!'); }
}

function copyInviteCode() {
  const txt = document.getElementById('p2pLocalCode').value;
  if (!txt) return;
  navigator.clipboard?.writeText(txt);
  alert('Davet kodu panoya kopyalandı!');
}

/* ================= KONSOL YÖNETİMİ & TAKIM SEÇİMİ ================= */
let activeArcadeMode = null, arcadeIsCafeSession = false, arcadePitchOnly = false, arcadeAnimId = null;

function openConsole(defaultGame = 'fifa', isCafe = false, isPitchOnly = false) {
  closeDrawer();
  arcadeIsCafeSession = isCafe;
  arcadePitchOnly = isPitchOnly;
  document.getElementById('consoleOverlay').classList.add('open');
  if (defaultGame === 'fifa') openTeamSelectModal();
  else launchConsoleGame(defaultGame);
}

function switchConsoleGame(mode) {
  if (arcadePitchOnly && mode !== 'fifa') {
    alert('Halı sahadasın! GTA 6, NFS ve Tekken 8 oynamak için İnternet Kafeye git veya evine PS5 + 4K Monitör kur.');
    return;
  }
  if (!arcadeIsCafeSession && (!state.assets.hasPs5 || !state.assets.hasMonitor)) {
    alert('Evde PS5 ve Monitör kurulu değil!'); return;
  }
  launchConsoleGame(mode);
}

function closeConsole() {
  if (arcadeAnimId) { cancelAnimationFrame(arcadeAnimId); arcadeAnimId = null; }
  activeArcadeMode = null;
  arcadePitchOnly = false;
  arcadeJoyVec.x = 0; arcadeJoyVec.y = 0; keys['Space'] = false;
  const ak = document.getElementById('arcadeJoyKnob');
  if (ak) ak.style.transform = 'translate(0px, 0px)';
  if (dataChannel) { try { dataChannel.close(); } catch (e) {} dataChannel = null; }
  if (peerConn) { try { peerConn.close(); } catch (e) {} peerConn = null; }
  isP2PHost = false;
  remotePlayerInput = { x: 0, y: 0 };
  const p2pSt = document.getElementById('p2pStatus');
  if (p2pSt) { p2pSt.textContent = 'DURUM: Tek Oyunculu'; p2pSt.style.color = 'var(--accent-gold)'; }
  document.getElementById('teamSelectModal').classList.remove('show');
  document.getElementById('onlineInviteModal').classList.remove('show');
  document.getElementById('consoleOverlay').classList.remove('open');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

function toggleBrowserFullscreen() {
  const el = document.getElementById('consoleOverlay');
  if (!document.fullscreenElement) el.requestFullscreen().catch(() => {});
  else document.exitFullscreen().catch(() => {});
}

const TEAMS = [
  { id: 'gs',  name: 'GALATASARAY', primary: '#a90432', secondary: '#fdb912', away: '#111827' },
  { id: 'fb',  name: 'FENERBAHÇE',  primary: '#002d72', secondary: '#ffed00', away: '#f8f9fa' },
  { id: 'rm',  name: 'REAL MADRID', primary: '#ffffff', secondary: '#7048e8', away: '#1e1b4b' },
  { id: 'liv', name: 'LIVERPOOL',   primary: '#c8102e', secondary: '#00b2a9', away: '#0f172a' }
];
let selectedMyTeam = TEAMS[0];
let selectedOppTeam = TEAMS[2];

function openTeamSelectModal() {
  const myGrid = document.getElementById('myTeamGrid');
  const oppGrid = document.getElementById('oppTeamGrid');
  myGrid.innerHTML = ''; oppGrid.innerHTML = '';
  TEAMS.forEach(t => {
    const c1 = document.createElement('div');
    c1.className = 'team-card' + (selectedMyTeam.id === t.id ? ' selected' : '');
    c1.style.borderLeft = `6px solid ${t.primary}`;
    c1.textContent = t.name;
    c1.onclick = () => { selectedMyTeam = t; openTeamSelectModal(); };
    myGrid.appendChild(c1);

    const c2 = document.createElement('div');
    c2.className = 'team-card' + (selectedOppTeam.id === t.id ? ' selected' : '');
    c2.style.borderLeft = `6px solid ${t.primary}`;
    c2.textContent = t.name;
    c2.onclick = () => { selectedOppTeam = t; openTeamSelectModal(); };
    oppGrid.appendChild(c2);
  });
  document.getElementById('teamSelectModal').classList.add('show');
}

function confirmTeamsAndStartFifa() {
  document.getElementById('teamSelectModal').classList.remove('show');
  launchConsoleGame('fifa');
}

function launchConsoleGame(mode) {
  if (arcadeAnimId) { cancelAnimationFrame(arcadeAnimId); arcadeAnimId = null; }
  activeArcadeMode = mode;
  const c = document.getElementById('arcadeCanvas');
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = '#090d16';
  x.fillRect(0, 0, c.width, c.height);

  const invBtn = document.getElementById('btnConsoleInvite');
  if (invBtn) invBtn.style.display = (mode === 'fifa') ? 'inline-flex' : 'none';

  if (mode === 'fifa') {
    document.getElementById('consoleTitle').textContent = `⚽ EA FC 27: ${selectedMyTeam.name} vs ${selectedOppTeam.name}`;
    document.getElementById('arcadeHelp').textContent = 'Joystick / WASD: Dripling | E / Sarı Tuş: PAS AT | SPACE / Kırmızı Tuş: FALSOLU ŞUT';
    document.getElementById('btnPadSecondary').style.display = 'block';
    document.getElementById('btnPadSecondary').innerHTML = 'PAS AT<br>(E)';
    document.getElementById('btnPadPrimary').innerHTML = 'ŞUT ÇEK<br>(SPACE)';
    window.startFifaFull?.(c, x);
  } else if (mode === 'gta6') {
    document.getElementById('consoleTitle').textContent = '🔫 GTA 6: AYDIN VICE — 3. ŞAHIS (TPS) & SİLAH';
    document.getElementById('arcadeHelp').textContent = 'Joystick / WASD: Koş & Nişan Al | SPACE / Kırmızı Tuş: ATEŞ ET | E / Sarı Tuş: Arabaya Bin-İn';
    document.getElementById('btnPadSecondary').style.display = 'block';
    document.getElementById('btnPadSecondary').innerHTML = 'ARABA<br>(E)';
    document.getElementById('btnPadPrimary').innerHTML = 'ATEŞ ET<br>(SPACE)';
    window.startGta6ThirdPerson?.(c, x);
  } else if (mode === 'nfs') {
    document.getElementById('consoleTitle').textContent = '🏎️ NEED FOR SPEED: AYDIN GECE YARIŞI';
    document.getElementById('arcadeHelp').textContent = 'Joystick / A-D: Şerit Değiştir & Makas At | SPACE / Kırmızı Tuş: NİTRO TURBO';
    document.getElementById('btnPadSecondary').style.display = 'none';
    document.getElementById('btnPadPrimary').innerHTML = 'NİTRO<br>(SPACE)';
    window.startNfsNightRace?.(c, x);
  } else if (mode === 'tekken') {
    document.getElementById('consoleTitle').textContent = '🥊 TEKKEN 8: ACİL ARENA (1v1 DÖVÜŞ)';
    document.getElementById('arcadeHelp').textContent = 'Joystick / A-D: İleri-Geri | SPACE / Kırmızı Tuş: YUMRUK KOMBO | E / Sarı Tuş: DÖNER TEKME';
    document.getElementById('btnPadSecondary').style.display = 'block';
    document.getElementById('btnPadSecondary').innerHTML = 'TEKME<br>(E)';
    document.getElementById('btnPadPrimary').innerHTML = 'YUMRUK<br>(SPACE)';
    window.startTekkenArena?.(c, x);
  }
}
