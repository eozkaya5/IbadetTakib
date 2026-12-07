// Tüm ekranların ve alt-pencere (modal) görünümlerinin HTML üreticisi

import {
  FAST_TYPES,
  MONTHS_TR,
  DAYS_SHORT_TR,
  getTodayStr,
  formatDateISO,
  formatDateTR,
  formatDateTimeTR,
  formatNumber,
  getActivePrayers,
  estimateFinishDate,
  computeStreak,
  escapeHTML,
  isStandaloneMode
} from './utils.js';

function renderProgressRing(percent) {
  const clamped = Math.max(0, Math.min(100, percent || 0));
  const r = 32;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  return `
    <div class="hero-ring" aria-label="İlerleme yüzde ${clamped}">
      <svg viewBox="0 0 78 78">
        <circle cx="39" cy="39" r="${r}" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="6.5" />
        <circle cx="39" cy="39" r="${r}" fill="none" stroke="#F5C85C" stroke-width="6.5"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
      </svg>
      <div class="hero-ring-label">
        <span>%${clamped}</span>
        <small>Kaza</small>
      </div>
    </div>
  `;
}

// 1. ÖZET (DASHBOARD)
export function renderDashboard(state, summary, { showInstallBanner }) {
  const activePrayers = getActivePrayers(state.settings.includeVitir);
  const today = getTodayStr();
  const todayDaily = state.prayers.daily[today] || {};
  const streak = computeStreak(state.logs, state.prayers.daily);
  const eta = estimateFinishDate(summary.totalPrayerDebt, state.settings.dailyKazaGoal);
  const goalPct = Math.min(100, Math.round((summary.todayKazaCount / Math.max(1, state.settings.dailyKazaGoal)) * 100));

  const dailyChips = activePrayers
    .map((p) => {
      const st = todayDaily[p.key] || null;
      const cls = st === 'done' ? 'status-done' : st === 'missed' ? 'status-missed' : '';
      const stateLabel = st === 'done' ? 'Kılındı ✓' : st === 'missed' ? 'Kaza (+1)' : 'Bekliyor';
      return `
        <button class="daily-chip ${cls}" data-action="cycle-daily" data-key="${p.key}" type="button">
          <span class="daily-chip-icon">${p.icon}</span>
          <span class="daily-chip-name">${p.label}</span>
          <span class="daily-chip-state">${stateLabel}</span>
        </button>
      `;
    })
    .join('');

  return `
    ${
      showInstallBanner && !isStandaloneMode()
        ? `
      <div class="install-banner">
        <div class="install-banner-text">
          <strong>Telefona Uygulama Olarak Kur</strong>
          <span>Android &amp; iOS ana ekranına ekle, internetsiz kullan.</span>
        </div>
        <button class="btn btn-gold btn-sm" data-action="trigger-install" type="button">Kur</button>
      </div>`
        : ''
    }

    <section class="hero-card">
      <div class="hero-top">
        <div>
          <div class="hero-badge">🔥 ${streak} Günlük Seri</div>
          <div class="hero-metric">${formatNumber(summary.totalPrayerDebt)} <span style="font-size:0.95rem;font-weight:600;opacity:0.85;">vakit</span></div>
          <div class="hero-sub">
            ${
              summary.totalPrayerDebt > 0
                ? `Yaklaşık ${formatNumber(summary.totalPrayerDebtDays)} gün namaz borcu`
                : 'Hiç namaz borcunuz görünmüyor'
            }
          </div>
        </div>
        ${renderProgressRing(summary.prayerProgressPct)}
      </div>

      <div class="hero-stats-row">
        <div class="hero-stat">
          <div class="hero-stat-val">${formatNumber(summary.totalPrayerKazaDone)}</div>
          <div class="hero-stat-lbl">Kılınan Kaza</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-val">${formatNumber(summary.totalFastDebt)} gün</div>
          <div class="hero-stat-lbl">Oruç Borcu</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-val">${formatNumber(summary.totalFastKazaDone)} gün</div>
          <div class="hero-stat-lbl">Tutulan Kaza</div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Bugünün Vakitleri</h2>
          <p class="card-subtitle">${summary.todayDoneCount} / ${summary.activeCount} vakit kılındı • Dokun: Kılındı → Kaza → Sıfırla</p>
        </div>
      </div>
      <div class="daily-grid">
        ${dailyChips}
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Günlük Kaza Hedefi</h2>
          <p class="card-subtitle">Bugün ${summary.todayKazaCount} / ${state.settings.dailyKazaGoal} vakit kaza kılındı</p>
        </div>
        <span class="badge badge-green">%${goalPct}</span>
      </div>
      <div class="progress-bar-track" style="margin-bottom:10px;">
        <div class="progress-bar-fill" style="width:${goalPct}%"></div>
      </div>
      <p class="card-subtitle" style="margin-bottom:12px;">
        ${eta.finished ? '✨ ' + eta.text : '📅 Tahmini bitiş: <strong>' + escapeHTML(eta.text) + '</strong>'}
      </p>
      <div class="btn-row">
        <button class="btn btn-primary" data-action="full-day-kaza" type="button" ${summary.totalPrayerDebt <= 0 ? 'disabled' : ''}>
          ✓ 1 Gün Kaza Kıldım
        </button>
        <button class="btn btn-soft" data-action="open-kaza-calc" type="button">
          🧮 Hesapla
        </button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Oruç Hızlı İşlemler</h2>
          <p class="card-subtitle">Kalan kaza orucu: <strong>${formatNumber(summary.totalFastDebt)} gün</strong></p>
        </div>
        <button class="btn btn-subtle btn-sm" data-action="goto-tab" data-tab="oruc" type="button">Tümü</button>
      </div>
      <div class="btn-row">
        <button class="btn btn-primary" data-action="quick-fast-kaza" type="button" ${summary.totalFastDebt <= 0 ? 'disabled' : ''}>
          🌙 1 Kaza Tuttum
        </button>
        <button class="btn btn-soft" data-action="open-record-fast" type="button">
          + Oruç Kaydet
        </button>
      </div>
    </section>
  `;
}

// 2. NAMAZ EKRANI
export function renderNamaz(state, summary) {
  const activePrayers = getActivePrayers(state.settings.includeVitir);

  const cards = activePrayers
    .map((p) => {
      const debt = state.prayers.debt[p.key] || 0;
      const done = state.prayers.completedKaza[p.key] || 0;
      return `
        <div class="prayer-card">
          <div class="prayer-left">
            <div class="prayer-icon-box" aria-hidden="true">${p.icon}</div>
            <div>
              <div class="prayer-name">${p.label}</div>
              <div class="prayer-meta">${p.rekat} • Kılınan: ${formatNumber(done)}</div>
            </div>
          </div>
          <div class="prayer-controls">
            <button class="step-btn step-btn-minus" data-action="prayer-kaza-minus" data-key="${p.key}" title="1 kaza kıldım (borçtan düş)" ${debt <= 0 ? 'disabled' : ''} type="button">−</button>
            <div class="counter-pill" data-action="open-prayer-adjust" data-key="${p.key}" title="Toplu düzenle">
              <div class="counter-val">${formatNumber(debt)}</div>
              <div class="counter-lbl">Borç</div>
            </div>
            <button class="step-btn step-btn-plus" data-action="prayer-debt-plus" data-key="${p.key}" title="1 borç ekle" type="button">+</button>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="mini-grid">
      <div class="mini-card">
        <div class="mini-card-label">Kalan Namaz Borcu</div>
        <div class="mini-card-value" style="color:var(--primary);">${formatNumber(summary.totalPrayerDebt)}</div>
        <div class="mini-card-sub">≈ ${formatNumber(summary.totalPrayerDebtDays)} gün (${summary.activeCount} vakit)</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Kılınan Kaza</div>
        <div class="mini-card-value" style="color:var(--gold);">${formatNumber(summary.totalPrayerKazaDone)}</div>
        <div class="mini-card-sub">İlerleme: %${summary.prayerProgressPct}</div>
      </div>
    </div>

    <div class="btn-row">
      <button class="btn btn-primary" data-action="full-day-kaza" type="button" ${summary.totalPrayerDebt <= 0 ? 'disabled' : ''}>
        ✓ 1 Tam Gün Kaza Düş
      </button>
      <button class="btn btn-soft" data-action="open-kaza-calc" type="button">
        🧮 Kaza Hesapla
      </button>
    </div>

    <section class="prayer-list">
      ${cards}
    </section>

    <p class="form-hint" style="text-align:center;margin:2px 0;">
      İpucu: Herhangi bir vaktin <strong>borç sayısına</strong> dokunarak toplu kaza düşebilir veya borç ekleyebilirsiniz.
    </p>
  `;
}

// 3. ORUÇ EKRANI
export function renderOruc(state, summary, { calYear, calMonth }) {
  // Takvim günleri oluştur
  const firstDay = new Date(calYear, calMonth, 1);
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Pazartesi = 0
  const todayStr = getTodayStr();

  // Ay içindeki kayıtları gün bazında grupla
  const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-`;
  const byDate = {};
  for (const rec of state.fasts.records) {
    if (rec.date && rec.date.startsWith(monthPrefix)) {
      if (!byDate[rec.date]) byDate[rec.date] = [];
      byDate[rec.date].push(rec);
    }
  }

  let calCells = DAYS_SHORT_TR.map((d) => `<div class="cal-dow">${d}</div>`).join('');
  for (let i = 0; i < startOffset; i++) {
    calCells += `<div class="cal-cell empty"></div>`;
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = formatDateISO(new Date(calYear, calMonth, day));
    const recs = byDate[iso] || [];
    const isToday = iso === todayStr;
    const dots = recs
      .slice(0, 3)
      .map((r) => `<span class="cal-dot" style="background:${FAST_TYPES[r.type]?.color || '#10B981'}"></span>`)
      .join('');
    calCells += `
      <button class="cal-cell ${isToday ? 'today' : ''}" data-action="open-record-fast" data-date="${iso}" type="button" title="${formatDateTR(iso)}">
        <span>${day}</span>
        ${dots ? `<span class="cal-dots">${dots}</span>` : ''}
      </button>
    `;
  }

  const recentFasts = state.fasts.records.slice(0, 20);
  const recordsHtml =
    recentFasts.length === 0
      ? `<div class="empty-state">Henüz oruç kaydı eklenmedi.<br/>Yukarıdaki <strong>Oruç Kaydet</strong> butonuyla başlayabilirsiniz.</div>`
      : recentFasts
          .map((r) => {
            const info = FAST_TYPES[r.type] || FAST_TYPES.kaza;
            return `
              <div class="list-item">
                <div class="list-item-main">
                  <div class="list-item-title">
                    <span class="badge" style="background:${info.badgeBg};color:${info.color};">${info.label}</span>
                    <span>${formatDateTR(r.date)}</span>
                  </div>
                  ${r.note ? `<div class="list-item-sub">${escapeHTML(r.note)}</div>` : ''}
                </div>
                <button class="icon-btn-sm" data-action="delete-fast-record" data-id="${r.id}" title="Kaydı Sil" aria-label="Kaydı Sil" type="button">🗑</button>
              </div>
            `;
          })
          .join('');

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Kaza Orucu Borçları</h2>
          <p class="card-subtitle">Tutulan kaza: ${formatNumber(summary.totalFastKazaDone)} gün • İlerleme %${summary.fastProgressPct}</p>
        </div>
        <button class="btn btn-subtle btn-sm" data-action="open-fast-debt" type="button">+ Borç Ekle</button>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin:8px 0 14px;">
        <div>
          <div style="font-size:2.1rem;font-weight:800;line-height:1;color:var(--primary);font-variant-numeric:tabular-nums;">
            ${formatNumber(summary.totalFastDebt)} <span style="font-size:0.95rem;font-weight:600;color:var(--text-secondary);">gün</span>
          </div>
          ${
            state.fasts.kefaretDebt > 0
              ? `<div class="card-subtitle" style="margin-top:4px;">Kefaret / Adak Borcu: <strong>${formatNumber(state.fasts.kefaretDebt)} gün</strong></div>`
              : ''
          }
        </div>
        <div class="prayer-controls">
          <button class="step-btn step-btn-minus" data-action="quick-fast-kaza" title="1 kaza orucu tuttum" ${summary.totalFastDebt <= 0 ? 'disabled' : ''} type="button">−</button>
          <button class="step-btn step-btn-plus" data-action="fast-debt-plus-one" title="1 kaza borcu ekle" type="button">+</button>
        </div>
      </div>

      <div class="progress-bar-track" style="margin-bottom:14px;">
        <div class="progress-bar-fill gold" style="width:${summary.fastProgressPct}%"></div>
      </div>

      <div class="btn-row">
        <button class="btn btn-primary" data-action="open-record-fast" type="button">
          🌙 Oruç Tuttum (Kaydet)
        </button>
      </div>
    </section>

    <div class="mini-grid">
      <div class="mini-card">
        <div class="mini-card-label">Ramazan + Kaza</div>
        <div class="mini-card-value">${formatNumber(summary.fastCountsByType.ramazan + summary.totalFastKazaDone)}</div>
        <div class="mini-card-sub">Ramazan: ${summary.fastCountsByType.ramazan} • Kaza: ${summary.totalFastKazaDone}</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Nafile &amp; Adak</div>
        <div class="mini-card-value">${formatNumber(summary.fastCountsByType.nafile + summary.fastCountsByType.adak)}</div>
        <div class="mini-card-sub">Nafile: ${summary.fastCountsByType.nafile} • Adak: ${summary.fastCountsByType.adak}</div>
      </div>
    </div>

    <section class="card">
      <div class="calendar-header">
        <button class="icon-btn-sm" data-action="cal-prev" aria-label="Önceki Ay" type="button">‹</button>
        <strong style="font-size:0.95rem;">${MONTHS_TR[calMonth]} ${calYear}</strong>
        <button class="icon-btn-sm" data-action="cal-next" aria-label="Sonraki Ay" type="button">›</button>
      </div>
      <div class="calendar-grid">
        ${calCells}
      </div>
      <p class="form-hint" style="margin:10px 0 0;text-align:center;">
        Takvimde bir güne dokunarak o tarih için oruç kaydı ekleyebilirsiniz.
      </p>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Tutulan Oruç Geçmişi</h2>
          <p class="card-subtitle">Toplam ${formatNumber(summary.totalFastsLogged)} kayıt</p>
        </div>
      </div>
      <div class="list-stack">
        ${recordsHtml}
      </div>
    </section>
  `;
}

// 4. İSTATİSTİK & GEÇMİŞ EKRANI
export function renderStats(state, summary) {
  const activePrayers = getActivePrayers(state.settings.includeVitir);
  const eta = estimateFinishDate(summary.totalPrayerDebt, state.settings.dailyKazaGoal);
  const streak = computeStreak(state.logs, state.prayers.daily);

  const maxDebt = Math.max(1, ...activePrayers.map((p) => state.prayers.debt[p.key] || 0));

  const bars = activePrayers
    .map((p) => {
      const debt = state.prayers.debt[p.key] || 0;
      const done = state.prayers.completedKaza[p.key] || 0;
      const pct = Math.round((debt / maxDebt) * 100);
      return `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px;">
            <span><strong>${p.icon} ${p.label}</strong></span>
            <span style="color:var(--text-secondary);">Borç: <strong>${formatNumber(debt)}</strong> • Kılınan: ${formatNumber(done)}</span>
          </div>
          <div class="progress-bar-track">
            <div class="progress-bar-fill" style="width:${debt > 0 ? Math.max(4, pct) : 0}%;background:${p.color};"></div>
          </div>
        </div>
      `;
    })
    .join('');

  const logsHtml =
    state.logs.length === 0
      ? `<div class="empty-state">Henüz işlem geçmişi oluşmadı.</div>`
      : state.logs
          .slice(0, 30)
          .map((l) => {
            const badgeCls = l.delta < 0 ? 'badge-green' : l.delta > 0 ? 'badge-red' : 'badge-gold';
            const badgeTxt = l.delta < 0 ? `${l.delta}` : l.delta > 0 ? `+${l.delta}` : 'Kayıt';
            return `
              <div class="list-item">
                <div class="list-item-main">
                  <div class="list-item-title">
                    <span>${l.category === 'namaz' ? '🕌' : '🌙'} ${escapeHTML(l.action)}</span>
                    <span class="badge ${badgeCls}">${badgeTxt}</span>
                  </div>
                  <div class="list-item-sub">${escapeHTML(l.detail)} • ${formatDateTimeTR(l.timestamp)}</div>
                </div>
              </div>
            `;
          })
          .join('');

  return `
    <div class="mini-grid">
      <div class="mini-card">
        <div class="mini-card-label">Aktif Seri</div>
        <div class="mini-card-value">🔥 ${streak} gün</div>
        <div class="mini-card-sub">Düzenli takip</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Günlük Vakit Kaydı</div>
        <div class="mini-card-value">${formatNumber(summary.totalDailyPrayersDone)}</div>
        <div class="mini-card-sub">Vaktinde kılınan</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Kılınan Kaza Namazı</div>
        <div class="mini-card-value" style="color:var(--primary);">${formatNumber(summary.totalPrayerKazaDone)}</div>
        <div class="mini-card-sub">Tamamlanma: %${summary.prayerProgressPct}</div>
      </div>
      <div class="mini-card">
        <div class="mini-card-label">Tutulan Oruçlar</div>
        <div class="mini-card-value" style="color:var(--gold);">${formatNumber(summary.totalFastsLogged)}</div>
        <div class="mini-card-sub">Kaza: ${summary.totalFastKazaDone} gün</div>
      </div>
    </div>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Tahmini Tamamlanma</h2>
          <p class="card-subtitle">Günlük hedef: ${state.settings.dailyKazaGoal} vakit kaza</p>
        </div>
      </div>
      <div class="calc-preview">
        <div class="calc-preview-big">${eta.finished ? '🎉 Tebrikler!' : escapeHTML(eta.dateStr)}</div>
        <div class="calc-preview-sub">${escapeHTML(eta.text)}</div>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Vakitlere Göre Borç Dağılımı</h2>
          <p class="card-subtitle">Kalan kaza vakitlerinin karşılaştırması</p>
        </div>
      </div>
      ${bars}
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Son İşlemler</h2>
          <p class="card-subtitle">Son 30 hareket kaydı</p>
        </div>
      </div>
      <div class="list-stack">
        ${logsHtml}
      </div>
    </section>
  `;
}

// 5. AYARLAR EKRANI
export function renderSettings(state) {
  const s = state.settings;
  return `
    <section class="card">
      <div class="card-header">
        <h2 class="card-title">İbadet Tercihleri</h2>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Vitir Namazını Dahil Et</strong>
          <span>Hanefi mezhebine göre vacip olan vitir namazı kazasını takip et</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-setting="includeVitir" ${s.includeVitir ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Günlük Kaza Hedefi (Vakit)</strong>
          <span>Tahmini bitiş tarihini hesaplamak için kullanılır (6 = 1 tam gün)</span>
        </div>
        <input class="form-input" type="number" min="1" max="60" style="width:76px;text-align:center;" data-setting="dailyKazaGoal" value="${s.dailyKazaGoal}" />
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <strong>Dokunmatik Titreşim</strong>
          <span>Sayaçlara basıldığında hafif haptik geri bildirim</span>
        </div>
        <label class="switch">
          <input type="checkbox" data-setting="haptics" ${s.haptics ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">Görünüm Teması</h2>
      </div>
      <div class="segmented">
        <button class="seg-btn ${s.theme === 'system' ? 'active' : ''}" data-action="set-theme" data-theme-val="system" type="button">Sistem</button>
        <button class="seg-btn ${s.theme === 'light' ? 'active' : ''}" data-action="set-theme" data-theme-val="light" type="button">Açık</button>
        <button class="seg-btn ${s.theme === 'dark' ? 'active' : ''}" data-action="set-theme" data-theme-val="dark" type="button">Koyu</button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Telefona Kurulum (Android &amp; iOS)</h2>
          <p class="card-subtitle">Ana ekrana ekleyerek internetsiz mobil uygulama olarak kullanın</p>
        </div>
      </div>
      <button class="btn btn-soft btn-block" data-action="open-install-guide" type="button">
        📱 Android &amp; iOS Kurulum Rehberi
      </button>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Veri Yedekleme &amp; Aktarım</h2>
          <p class="card-subtitle">Tüm verileriniz yalnızca cihazınızda güvenle saklanır</p>
        </div>
      </div>
      <div class="btn-row" style="margin-bottom:10px;">
        <button class="btn btn-primary" data-action="export-json" type="button">⬇ Yedeği İndir</button>
        <button class="btn btn-subtle" data-action="import-json" type="button">⬆ Yedek Yükle</button>
      </div>
      <button class="btn btn-danger-soft btn-block" data-action="reset-all" type="button">
        Tüm Verileri Sıfırla
      </button>
    </section>
  `;
}

// --- MODAL İÇERİKLERİ ---

export function renderKazaCalcModal(includeVitir) {
  const activeCount = includeVitir ? 6 : 5;
  return `
    <div class="segmented" style="margin-bottom:10px;">
      <button class="seg-btn active" data-calc-tab="duration" type="button">Süreye Göre</button>
      <button class="seg-btn" data-calc-tab="dates" type="button">Tarihe Göre</button>
    </div>

    <div id="calc-pane-duration">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="calc-years">Yıl</label>
          <input id="calc-years" class="form-input" type="number" min="0" max="80" value="1" />
        </div>
        <div class="form-group">
          <label class="form-label" for="calc-months">Ay</label>
          <input id="calc-months" class="form-input" type="number" min="0" max="11" value="0" />
        </div>
        <div class="form-group">
          <label class="form-label" for="calc-days">Gün</label>
          <input id="calc-days" class="form-input" type="number" min="0" max="365" value="0" />
        </div>
      </div>
    </div>

    <div id="calc-pane-dates" class="hidden">
      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label" for="calc-birth">Doğum Tarihi</label>
          <input id="calc-birth" class="form-input" type="date" />
        </div>
        <div class="form-group">
          <label class="form-label" for="calc-puberty">Buluğ Yaşı</label>
          <input id="calc-puberty" class="form-input" type="number" min="9" max="18" value="12" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="calc-start">Düzenli Namaza Başlama Tarihi</label>
        <input id="calc-start" class="form-input" type="date" value="${getTodayStr()}" />
      </div>
    </div>

    <div class="form-group">
      <label class="form-label" for="calc-exempt">Aylık Muafiyet Günü (Opsiyonel — Kadınlar için)</label>
      <input id="calc-exempt" class="form-input" type="number" min="0" max="15" value="0" />
      <span class="form-hint">Muaf olunan günlerdeki namazlar kaza edilmez; toplam günden otomatik düşülür.</span>
    </div>

    <div class="calc-preview">
      <div id="calc-result-days" class="calc-preview-big">365 Gün</div>
      <div id="calc-result-sub" class="calc-preview-sub">Her vakit için +365 (Toplam ${formatNumber(365 * activeCount)} vakit)</div>
    </div>

    <div class="form-group" style="margin-top:4px;">
      <label class="form-label" for="calc-mode">Uygulama Şekli</label>
      <select id="calc-mode" class="form-select">
        <option value="add">Mevcut borcun üzerine ekle</option>
        <option value="replace">Mevcut borcu bu sayı ile değiştir</option>
      </select>
    </div>

    <button id="btn-apply-kaza-calc" class="btn btn-primary btn-block" type="button">
      Hesaplanan Borcu Kaydet
    </button>
  `;
}

export function renderPrayerAdjustModal(prayer, currentDebt) {
  return `
    <p class="card-subtitle" style="margin:0 0 8px;">
      <strong>${prayer.icon} ${prayer.label}</strong> mevcut borcu: <strong>${formatNumber(currentDebt)}</strong> vakit
    </p>
    <div class="form-group">
      <label class="form-label" for="adjust-amount">Adet</label>
      <input id="adjust-amount" class="form-input" type="number" min="1" max="50000" value="5" />
    </div>
    <div class="btn-row" style="margin-bottom:8px;">
      <button class="btn btn-subtle btn-sm" data-quick-amt="5" type="button">5</button>
      <button class="btn btn-subtle btn-sm" data-quick-amt="10" type="button">10</button>
      <button class="btn btn-subtle btn-sm" data-quick-amt="30" type="button">30</button>
      <button class="btn btn-subtle btn-sm" data-quick-amt="100" type="button">100</button>
    </div>
    <div class="btn-row">
      <button id="btn-adjust-complete" class="btn btn-primary" data-key="${prayer.key}" type="button">✓ Kaza Kıldım (Düş)</button>
      <button id="btn-adjust-add" class="btn btn-soft" data-key="${prayer.key}" type="button">+ Borç Ekle</button>
    </div>
  `;
}

export function renderRecordFastModal(defaultDate) {
  return `
    <div class="form-group">
      <label class="form-label" for="fast-type">Oruç Türü</label>
      <select id="fast-type" class="form-select">
        <option value="kaza">Kaza Orucu (Borçtan 1 gün düşer)</option>
        <option value="ramazan">Ramazan Orucu (Farz)</option>
        <option value="nafile">Nafile Oruç (Pzt/Prş, Şevval, Eyyam-ı Biyd...)</option>
        <option value="adak">Adak Orucu</option>
        <option value="kefaret">Kefaret Orucu (Kefaret borcundan düşer)</option>
      </select>
    </div>
    <div class="form-group">
      <label class="form-label" for="fast-date">Tarih</label>
      <input id="fast-date" class="form-input" type="date" value="${defaultDate || getTodayStr()}" />
    </div>
    <div class="form-group">
      <label class="form-label" for="fast-note">Not (Opsiyonel)</label>
      <input id="fast-note" class="form-input" type="text" maxlength="80" placeholder="Örn: Pazartesi sünneti, 2024 Ramazan kazası..." />
    </div>
    <button id="btn-save-fast" class="btn btn-primary btn-block" type="button">Orucu Kaydet</button>
  `;
}

export function renderFastDebtModal() {
  return `
    <div class="form-group">
      <label class="form-label" for="fast-debt-kind">Borç Türü</label>
      <select id="fast-debt-kind" class="form-select">
        <option value="kaza">Kaza Orucu Borcu</option>
        <option value="kefaret">Kefaret / Adak Borcu</option>
      </select>
    </div>
    <div class="form-group">
      <label class="form-label" for="fast-debt-days">Gün Sayısı</label>
      <input id="fast-debt-days" class="form-input" type="number" min="1" max="5000" value="7" />
    </div>
    <div class="btn-row" style="margin-bottom:8px;">
      <button class="btn btn-subtle btn-sm" data-quick-fast="1" type="button">1 Gün</button>
      <button class="btn btn-subtle btn-sm" data-quick-fast="7" type="button">7 Gün</button>
      <button class="btn btn-subtle btn-sm" data-quick-fast="30" type="button">30 Gün</button>
      <button class="btn btn-subtle btn-sm" data-quick-fast="60" type="button">60 Gün</button>
    </div>
    <div class="form-group">
      <label class="form-label" for="fast-debt-note">Açıklama (Opsiyonel)</label>
      <input id="fast-debt-note" class="form-input" type="text" maxlength="80" placeholder="Örn: 2025 Ramazan yolculuk kazası" />
    </div>
    <button id="btn-save-fast-debt" class="btn btn-primary btn-block" type="button">Oruç Borcu Ekle</button>
  `;
}

export function renderInstallGuideModal(canDirectInstall) {
  return `
    ${
      canDirectInstall
        ? `<button id="btn-modal-direct-install" class="btn btn-primary btn-block" type="button">📲 Şimdi Tek Tıkla Kur</button>`
        : ''
    }
    <h3 style="margin:6px 0 4px;font-size:0.92rem;">🤖 Android (Chrome)</h3>
    <div class="install-step">
      <span class="install-step-num">1</span>
      <div>Uygulamayı <strong>Google Chrome</strong> ile açın.</div>
    </div>
    <div class="install-step">
      <span class="install-step-num">2</span>
      <div>Sağ üstteki <strong>⋮ (üç nokta)</strong> menüsüne dokunun ve <strong>"Uygulamayı yükle"</strong> veya <strong>"Ana ekrana ekle"</strong> seçeneğini seçin.</div>
    </div>

    <h3 style="margin:10px 0 4px;font-size:0.92rem;">🍎 iPhone / iPad (iOS Safari)</h3>
    <div class="install-step">
      <span class="install-step-num">1</span>
      <div>Uygulamayı <strong>Safari</strong> tarayıcısında açın.</div>
    </div>
    <div class="install-step">
      <span class="install-step-num">2</span>
      <div>Alt ortadaki <strong>Paylaş (⬆)</strong> simgesine dokunun, aşağı kaydırıp <strong>"Ana Ekrana Ekle"</strong> seçeneğine basın.</div>
    </div>
    <div class="install-step">
      <span class="install-step-num">3</span>
      <div>Sağ üstten <strong>"Ekle"</strong> deyin. İbadet Takip artık tam ekran, internetsiz çalışan bir iOS uygulaması olarak ana ekranınızda!</div>
    </div>
  `;
}
