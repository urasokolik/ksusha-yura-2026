/* =========================================================================
   MAIN APP CONTROLLER: Lock -> Gift -> Title -> Map -> Direct Gallery -> Finale
   ========================================================================= */

(function () {
  const DATA = window.GAME_DATA;
  const FX = window.SoundFX;
  const WORLD = window.PixelWorld;

  const STORAGE_KEY = 'ksusha_yura_2026_progress_v2';

  let currentStopIdx = 0; // 0..11 = months, 12 = final gift
  let openedMonths = new Set();
  let worldMap = null;
  let stopTitleAnim = null;
  let stopLockStars = null;
  let stopGiftStars = null;
  let stopFinaleStars = null;

  // Currently open month gallery
  let activeMonth = null;
  let activeEntryIdx = 0;

  // Secret unlock for NYE countdown (5 fast clicks or Ctrl+Shift+U)
  let secretClicks = 0;
  let secretClickTimer = null;
  let countdownInterval = null;
  let letterTimer = null;
  let letterDone = false;

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.openedMonths)) openedMonths = new Set(parsed.openedMonths);
      if (typeof parsed.currentStopIdx === 'number') currentStopIdx = parsed.currentStopIdx;
    } catch (e) {}
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          openedMonths: Array.from(openedMonths),
          currentStopIdx
        })
      );
    } catch (e) {}
  }

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  }

  // ==================== SCREEN 1: DATE LOCK ====================
  function initLockScreen() {
    stopLockStars = WORLD.startStarfield('lock-stars-canvas');
    const inpDay = document.getElementById('inp-day');
    const inpMonth = document.getElementById('inp-month');
    const inpYear = document.getElementById('inp-year');
    const form = document.getElementById('date-form');
    const errEl = document.getElementById('lock-error');
    const card = document.querySelector('.lock-card');

    inpDay.addEventListener('input', () => {
      inpDay.value = inpDay.value.replace(/\D/g, '');
      if (inpDay.value.length === 2) inpMonth.focus();
    });
    inpMonth.addEventListener('input', () => {
      inpMonth.value = inpMonth.value.replace(/\D/g, '');
      if (inpMonth.value.length === 2) inpYear.focus();
    });
    inpYear.addEventListener('input', () => {
      inpYear.value = inpYear.value.replace(/\D/g, '');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      FX.unlock();
      const d = parseInt(inpDay.value, 10);
      const m = parseInt(inpMonth.value, 10);
      const yRaw = inpYear.value.trim();
      const y = yRaw === '26' ? 2026 : parseInt(yRaw, 10);

      if (d === DATA.anniversary.day && m === DATA.anniversary.month && y === DATA.anniversary.year) {
        FX.success();
        errEl.style.color = '#2b7a36';
        errEl.textContent = 'Верно! Тот самый день ♥ Открываем подарок...';
        setTimeout(() => {
          if (stopLockStars) stopLockStars();
          openGiftScreen();
        }, 700);
      } else {
        FX.error();
        errEl.style.color = '#c1121f';
        errEl.textContent = 'Не та дата! Подсказка: январь 2026, и бабушка сказала «вы же давно уже» 😉';
        card.classList.remove('shake');
        void card.offsetWidth;
        card.classList.add('shake');
      }
    });

    setTimeout(() => inpDay.focus(), 150);
  }

  // ==================== SCREEN 2: GIFT BOX ====================
  function openGiftScreen() {
    showScreen('screen-gift');
    stopGiftStars = WORLD.startStarfield('gift-bg-canvas');
    WORLD.drawGiftBox(document.getElementById('gift-pixel-canvas'));

    const trigger = document.getElementById('gift-trigger');
    const boxWrap = document.getElementById('gift-box-wrap');
    const sunburst = document.getElementById('gift-sunburst');

    let clicked = false;
    function handleOpen() {
      if (clicked) return;
      clicked = true;
      FX.unlock();
      FX.success();
      sunburst.classList.add('active');
      boxWrap.classList.add('opening');
      setTimeout(() => {
        if (stopGiftStars) stopGiftStars();
        openTitleScreen();
      }, 720);
    }

    trigger.addEventListener('click', handleOpen);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') handleOpen();
    });
  }

  // ==================== SCREEN 3: TITLE SCREEN ====================
  function openTitleScreen() {
    showScreen('screen-title');
    stopTitleAnim = WORLD.startTitleScene('title-canvas');

    const btn = document.getElementById('btn-start-game');
    btn.onclick = () => {
      FX.click();
      if (stopTitleAnim) stopTitleAnim();
      openWorldMap();
    };
  }

  // ==================== SCREEN 4: WORLD MAP ====================
  function openWorldMap() {
    showScreen('screen-map');
    loadProgress();

    if (!worldMap) {
      worldMap = WORLD.createWorldMap(
        document.getElementById('map-canvas'),
        DATA.months,
        {
          onStopClicked(idx) {
            FX.click();
            goToStop(idx, true);
          }
        }
      );
      bindMapControls();
    }

    worldMap.setOpened(openedMonths);
    renderHud();
    updateBottomButton();

    worldMap.moveToStop(currentStopIdx, () => {
      updateBottomButton();
    });
  }

  function renderHud() {
    document.getElementById('hud-count').textContent = `${openedMonths.size} / ${DATA.months.length}`;
    const grid = document.getElementById('hud-months-grid');
    grid.innerHTML = '';

    DATA.months.forEach((m, idx) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'hud-month-pill';
      if (openedMonths.has(m.id)) pill.classList.add('opened');
      if (idx === currentStopIdx) pill.classList.add('current');
      pill.innerHTML = `<span>${m.short}</span><span>${openedMonths.has(m.id) ? '✓' : '·'}</span>`;
      pill.onclick = () => {
        FX.click();
        const tracker = document.getElementById('hud-tracker');
        if (tracker && window.innerWidth <= 720) tracker.classList.add('collapsed');
        goToStop(idx, true);
      };
      grid.appendChild(pill);
    });
  }

  function updateBottomButton() {
    const btn = document.getElementById('btn-main-action');
    const allOpened = openedMonths.size >= DATA.months.length;

    if (currentStopIdx >= DATA.months.length) {
      btn.textContent = allOpened ? '🎁 ОТКРЫТЬ ПОСЛЕДНИЙ ПОДАРОК' : '🔒 ОТКРОЙ ВСЕ 12 МЕСЯЦЕВ';
    } else {
      const m = DATA.months[currentStopIdx];
      if (!openedMonths.has(m.id)) {
        btn.textContent = `► ОТКРЫТЬ: ${m.name}`;
      } else {
        const nextUnopened = DATA.months.findIndex((x) => !openedMonths.has(x.id));
        if (nextUnopened !== -1) {
          btn.textContent = `► В ПУТЬ: ${DATA.months[nextUnopened].name}`;
        } else {
          btn.textContent = '✨ К ФИНАЛУ 2027 ►';
        }
      }
    }
  }

  function showChapterSplash(month, done) {
    const splash = document.getElementById('chapter-splash');
    document.getElementById('splash-chapter').textContent = `ГЛАВА ${month.num}`;
    document.getElementById('splash-month').textContent = month.name;
    document.getElementById('splash-sub').textContent = month.subtitle;
    splash.classList.remove('hidden');
    splash.style.animation = 'none';
    void splash.offsetWidth;
    splash.style.animation = '';

    setTimeout(() => {
      splash.classList.add('hidden');
      if (done) done();
    }, 1650);
  }

  function goToStop(idx, openOnArrive) {
    currentStopIdx = Math.max(0, Math.min(DATA.months.length, idx));
    saveProgress();
    renderHud();
    updateBottomButton();

    worldMap.moveToStop(currentStopIdx, () => {
      if (!openOnArrive) return;
      if (currentStopIdx < DATA.months.length) {
        const month = DATA.months[currentStopIdx];
        FX.chestOpen();
        const isFirstOpen = !openedMonths.has(month.id);
        if (isFirstOpen) {
          showChapterSplash(month, () => openMonthGallery(month));
        } else {
          openMonthGallery(month);
        }
      } else {
        handleFinalGiftAttempt();
      }
    });
  }

  function bindMapControls() {
    // Collapsible tracker on mobile (collapsed by default on screens <= 720px)
    const tracker = document.getElementById('hud-tracker');
    const trackerToggle = document.getElementById('hud-tracker-toggle');
    if (tracker && window.innerWidth <= 720) {
      tracker.classList.add('collapsed');
    }
    if (trackerToggle && tracker) {
      trackerToggle.onclick = () => {
        if (window.innerWidth <= 720) {
          FX.click();
          tracker.classList.toggle('collapsed');
        }
      };
    }

    document.getElementById('btn-main-action').onclick = () => {
      FX.click();
      const allOpened = openedMonths.size >= DATA.months.length;
      if (currentStopIdx >= DATA.months.length) {
        handleFinalGiftAttempt();
        return;
      }
      const m = DATA.months[currentStopIdx];
      if (!openedMonths.has(m.id)) {
        goToStop(currentStopIdx, true);
      } else {
        const nextUnopened = DATA.months.findIndex((x) => !openedMonths.has(x.id));
        if (nextUnopened !== -1) {
          goToStop(nextUnopened, true);
        } else if (allOpened) {
          runYearFlyover(() => goToStop(DATA.months.length, true));
        }
      }
    };

    document.getElementById('btn-prev-stop').onclick = () => {
      FX.click();
      goToStop(Math.max(0, currentStopIdx - 1), false);
    };

    document.getElementById('btn-next-stop').onclick = () => {
      FX.click();
      goToStop(Math.min(DATA.months.length, currentStopIdx + 1), false);
    };

    const btnSound = document.getElementById('btn-sound');
    btnSound.onclick = () => {
      const m = FX.toggleMute();
      btnSound.textContent = m ? '🔇' : '🔊';
    };

    document.getElementById('btn-overview').onclick = () => {
      FX.click();
      runYearFlyover();
    };

    document.getElementById('btn-help').onclick = () => {
      FX.click();
      document.getElementById('modal-help').classList.remove('hidden');
    };
    document.getElementById('btn-help-close').onclick = () => {
      FX.click();
      document.getElementById('modal-help').classList.add('hidden');
    };
  }

  function runYearFlyover(onFinish) {
    const banner = document.getElementById('flyover-banner');
    const polaroid = document.getElementById('flyover-polaroid');
    const img = document.getElementById('flyover-img');
    const cap = document.getElementById('flyover-caption');

    banner.classList.remove('hidden');

    worldMap.startFlyover(
      (monthIdx) => {
        const m = DATA.months[monthIdx];
        const photo = DATA.allPhotos.find((p) => p.monthId === m.id);
        if (photo) {
          img.src = photo.src;
          cap.textContent = m.name;
          polaroid.classList.remove('hidden');
        } else {
          polaroid.classList.add('hidden');
        }
      },
      () => {
        banner.classList.add('hidden');
        polaroid.classList.add('hidden');
        if (onFinish) onFinish();
      }
    );
  }

  // ==================== DIRECT MONTH GALLERY MODAL ====================
  function openMonthGallery(month) {
    activeMonth = month;
    activeEntryIdx = 0;

    openedMonths.add(month.id);
    saveProgress();
    worldMap.setOpened(openedMonths);
    renderHud();
    updateBottomButton();

    document.getElementById('memory-month-badge').textContent = `${month.name} 2026`;
    document.getElementById('memory-month-sub').textContent = month.subtitle;

    renderMemoryCard();
    document.getElementById('modal-memory').classList.remove('hidden');
  }

  function renderMemoryCard() {
    if (!activeMonth) return;
    const items = activeMonth.items;
    const item = items[activeEntryIdx];
    const imgEl = document.getElementById('memory-img');
    const chatEl = document.getElementById('memory-chat-visual');

    if (item.type === 'photo') {
      imgEl.src = item.src;
      imgEl.classList.remove('hidden');
      chatEl.classList.add('hidden');
    } else {
      imgEl.classList.add('hidden');
      chatEl.classList.remove('hidden');
      chatEl.innerHTML = `
        <div class="tg-header">
          <div class="tg-avatar">♥</div>
          <div>
            <div style="font-weight:700;color:#fff;">Любимая ❤️</div>
            <div style="font-size:11px;opacity:0.7;">Telegram · ${item.dateLabel}</div>
          </div>
        </div>
        ${item.messages
          .map(
            (m) => `
          <div class="tg-bubble ${m.from}">
            <div class="tg-sender">${m.name}</div>
            <div>${m.text.replace(/\n/g, '<br/>')}</div>
            <div class="tg-time">${m.time}</div>
          </div>
        `
          )
          .join('')}
      `;
    }

    document.getElementById('memory-caption').textContent = item.caption;
    document.getElementById('memory-date').textContent = item.dateLabel;
    document.getElementById('memory-counter').textContent =
      `${activeEntryIdx + 1} / ${items.length}`;

    const prevBtn = document.getElementById('btn-mem-prev');
    const nextBtn = document.getElementById('btn-mem-next');
    prevBtn.disabled = activeEntryIdx === 0;

    const remaining = items.length - 1 - activeEntryIdx;
    if (remaining > 0) {
      nextBtn.textContent = `дальше (${remaining} осталось) ►`;
    } else {
      const nextUnopened = DATA.months.findIndex((x) => !openedMonths.has(x.id));
      nextBtn.textContent = nextUnopened !== -1
        ? `готово! на карту к ${DATA.months[nextUnopened].short} ✓`
        : 'все 12 месяцев открыты! к финалу ✨';
    }
  }

  function closeMonthGallery() {
    document.getElementById('modal-memory').classList.add('hidden');
    updateBottomButton();
  }

  document.getElementById('btn-mem-prev').onclick = () => {
    if (activeMonth && activeEntryIdx > 0) {
      FX.click();
      activeEntryIdx--;
      renderMemoryCard();
    }
  };

  document.getElementById('btn-mem-next').onclick = () => {
    if (!activeMonth) return;
    FX.click();
    if (activeEntryIdx < activeMonth.items.length - 1) {
      activeEntryIdx++;
      renderMemoryCard();
    } else {
      closeMonthGallery();
    }
  };

  document.getElementById('btn-memory-close').onclick = () => {
    FX.click();
    closeMonthGallery();
  };

  // Keyboard navigation inside memory gallery
  window.addEventListener('keydown', (e) => {
    const memModal = document.getElementById('modal-memory');
    if (memModal && !memModal.classList.contains('hidden')) {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        document.getElementById('btn-mem-next').click();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        document.getElementById('btn-mem-prev').click();
      } else if (e.key === 'Escape') {
        closeMonthGallery();
      }
    }
  });

  // ==================== FINAL GIFT LOCK (NYE 2027) ====================
  function handleFinalGiftAttempt() {
    if (openedMonths.size < DATA.months.length) {
      FX.error();
      const missing = DATA.months.length - openedMonths.size;
      worldMap.setBubble(`Сначала открой все сундуки! Осталось ещё ${missing} ♥`);
      return;
    }

    if (Date.now() >= DATA.unlockTimestamp) {
      startFinale();
      return;
    }

    openFinalLockModal();
  }

  function openFinalLockModal() {
    const modal = document.getElementById('modal-final-lock');
    const cdEl = document.getElementById('nye-countdown');
    modal.classList.remove('hidden');

    function tick() {
      const diff = DATA.unlockTimestamp - Date.now();
      if (diff <= 0) {
        clearInterval(countdownInterval);
        modal.classList.add('hidden');
        startFinale();
        return;
      }
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      const pad = (n) => String(n).padStart(2, '0');
      cdEl.textContent = `${days} ДН ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }
    tick();
    clearInterval(countdownInterval);
    countdownInterval = setInterval(tick, 1000);
  }

  // Secret unlock: 5 quick clicks on countdown box
  document.getElementById('nye-countdown').addEventListener('click', () => {
    secretClicks++;
    clearTimeout(secretClickTimer);
    secretClickTimer = setTimeout(() => { secretClicks = 0; }, 1600);
    if (secretClicks >= 5) {
      secretClicks = 0;
      clearInterval(countdownInterval);
      document.getElementById('modal-final-lock').classList.add('hidden');
      FX.success();
      startFinale();
    }
  });

  // Secret keyboard shortcut Ctrl+Shift+U
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'U' || e.key === 'u' || e.key === 'Г' || e.key === 'г')) {
      clearInterval(countdownInterval);
      document.getElementById('modal-final-lock').classList.add('hidden');
      FX.success();
      startFinale();
    }
  });

  document.getElementById('btn-final-lock-ok').onclick = () => {
    FX.click();
    clearInterval(countdownInterval);
    document.getElementById('modal-final-lock').classList.add('hidden');
  };

  // ==================== SCREEN 5: FINALE ====================
  function showFinaleStage(stageId) {
    document.querySelectorAll('.finale-stage').forEach((s) => s.classList.add('hidden'));
    document.getElementById(stageId).classList.remove('hidden');
  }

  function startFinale() {
    showScreen('screen-finale');
    if (stopFinaleStars) stopFinaleStars();
    stopFinaleStars = WORLD.startStarfield('finale-stars-canvas');
    buildPhotoHeart();
  }

  function buildPhotoHeart() {
    showFinaleStage('finale-heart-stage');
    const container = document.getElementById('photo-heart-container');
    container.innerHTML = '';

    const photos = DATA.allPhotos;
    const total = photos.length;
    const cw = container.clientWidth || 350;
    const ch = container.clientHeight || 480;
    const pad = cw < 480 ? 48 : 80;
    const scaleX = Math.min(cw - pad, 640) / 34;
    const scaleY = Math.min(ch - pad, 520) / 33;

    photos.forEach((p, i) => {
      let t, ringScale;
      if (i < 28) {
        t = (i / 28) * Math.PI * 2;
        ringScale = 1.0;
      } else {
        t = ((i - 28) / Math.max(1, total - 28)) * Math.PI * 2 + 0.2;
        ringScale = 0.54;
      }

      const hx = 16 * Math.pow(Math.sin(t), 3) * ringScale;
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * ringScale;

      const leftPx = cw / 2 + hx * scaleX;
      const topPx = ch / 2 + hy * scaleY - 12;
      const rot = ((i % 7) - 3) * 4.5;

      const card = document.createElement('div');
      card.className = 'heart-polaroid';
      card.style.zIndex = String(10 + (i % 15));
      card.innerHTML = `<img src="${p.src}" alt="" loading="lazy" />`;

      card.onclick = () => {
        FX.click();
        document.getElementById('lightbox-img').src = p.src;
        document.getElementById('lightbox-caption').textContent = `${p.monthName}: ${p.caption}`;
        document.getElementById('heart-lightbox').classList.remove('hidden');
      };

      container.appendChild(card);

      setTimeout(() => {
        card.style.left = `${leftPx}px`;
        card.style.top = `${topPx}px`;
        card.style.transform = `translate(-50%, -50%) scale(1) rotate(${rot}deg)`;
        card.classList.add('placed');
      }, 80 + i * 55);
    });
  }

  document.getElementById('heart-lightbox').onclick = () => {
    document.getElementById('heart-lightbox').classList.add('hidden');
  };

  document.getElementById('btn-heart-next').onclick = () => {
    FX.click();
    showStatsStage();
  };

  function showStatsStage() {
    showFinaleStage('finale-stats-stage');
    const nums = document.querySelectorAll('.stat-num');
    nums.forEach((el, idx) => {
      const target = parseInt(el.dataset.target, 10);
      const duration = 1200 + idx * 220;
      const start = performance.now();
      function step(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = val.toLocaleString('ru-RU');
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  document.getElementById('btn-stats-next').onclick = () => {
    FX.click();
    showLetterStage();
  };

  function showLetterStage() {
    showFinaleStage('finale-letter-stage');
    const bodyEl = document.getElementById('letter-body');
    const hintEl = document.getElementById('letter-tap-hint');
    const paperEl = document.getElementById('letter-paper');
    const fullText = DATA.letterText;

    clearInterval(letterTimer);
    bodyEl.textContent = '';
    hintEl.style.display = 'block';
    letterDone = false;

    let pos = 0;
    letterTimer = setInterval(() => {
      if (pos >= fullText.length) {
        clearInterval(letterTimer);
        letterDone = true;
        hintEl.style.display = 'none';
        return;
      }
      bodyEl.textContent += fullText[pos];
      if (pos % 4 === 0 && fullText[pos] !== ' ' && fullText[pos] !== '\n') {
        FX.typeTick();
      }
      pos++;
      paperEl.scrollTop = paperEl.scrollHeight;
    }, 28);

    paperEl.onclick = () => {
      if (!letterDone) {
        clearInterval(letterTimer);
        bodyEl.textContent = fullText;
        letterDone = true;
        hintEl.style.display = 'none';
      }
    };
  }

  document.getElementById('btn-letter-next').onclick = () => {
    FX.click();
    clearInterval(letterTimer);
    showCreditsStage();
  };

  function showCreditsStage() {
    showFinaleStage('finale-credits-stage');
    const roll = document.getElementById('credits-roll');
    roll.style.animation = 'none';
    void roll.offsetWidth;
    roll.style.animation = '';
  }

  document.getElementById('btn-credits-replay').onclick = () => {
    FX.click();
    buildPhotoHeart();
  };

  document.getElementById('btn-credits-map').onclick = () => {
    FX.click();
    if (stopFinaleStars) stopFinaleStars();
    openWorldMap();
  };

  initLockScreen();
})();
