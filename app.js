(() => {
  const STORAGE_KEY = "work_planner_v1";

  const firebaseConfig = window.FIREBASE_CONFIG || null;

  let fbAuth = null;
  let fbDb = null;
  let currentUser = null;
  let unsubscribeSnapshot = null;

  if (typeof firebase !== "undefined" && firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY") {
    firebase.initializeApp(firebaseConfig);
    fbAuth = firebase.auth();
    fbDb = firebase.firestore();
  }

  const DAY_TYPES = [
    { id: "SW", label: "Smart Working", short: "SW", cls: "type-SW" },
    { id: "PRESENZA", label: "Presenza", short: "Presenza", cls: "type-PRESENZA" },
    { id: "FERIE", label: "Ferie", short: "Ferie", cls: "type-FERIE" },
    { id: "FERIE_HALF", label: "Mezza Ferie (0,5)", short: "½ Ferie", cls: "type-FERIE" },
    { id: "CHIUSURA", label: "Chiusura Aziendale", short: "Chiusura (Ferie)", cls: "type-CHIUSURA" },
    { id: "ROL", label: "Permesso / ROL", short: "ROL", cls: "type-CORSO_OFF" },
    { id: "TRASFERTA", label: "Trasferta", short: "Trasferta", cls: "type-TRASFERTA" },
    { id: "CORSO_ON", label: "Corso on site", short: "Corso On", cls: "type-CORSO_ON" },
    { id: "CORSO_OFF", label: "Corso off site", short: "Corso Off", cls: "type-CORSO_OFF" },
    { id: "FORFAIT", label: "Recupero Forfait", short: "Forfait", cls: "type-FORFAIT" },
  ];

  const MONTH_NAMES_I18N = {
    it: ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  };
  const DOW_NAMES_I18N = {
    it: ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"],
    en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  };
  let MONTH_NAMES = MONTH_NAMES_I18N.it;
  let DOW_NAMES = DOW_NAMES_I18N.it;

  const I18N = {
    it: {
      appTitle: "MyWorkPlan",
      appSub: "Ottimizzazione viaggi, ferie, forfait trimestrali e costi mensili",
      today: "Oggi",
      tabDual: "Calendario",
      tabYear: "Panoramica Anno",
      tabCosts: "Costi & Consuntivo",
      tabSettings: "Impostazioni & Festività",
      brushOff: "🖌️ Pennello: OFF",
      brushOn: "🖌️ Pennello: ON",
      clear: "🧹 Svuota",
      login: "Accedi",
      logout: "Esci",
      local: "Locale",
      planTitle: "📅 Pianificazione Automatica",
      planDesc: "Compila i giorni liberi alternando settimane di Smart Working e Presenza, massimizzando lo SW e riducendo i viaggi A/R.",
      planBtn: "📅 Pianifica",
      prev: "◀ Prec",
      next: "Succ ▶",
      exportCsv: "📊 Esporta CSV",
      kpiFerie: "Ferie + Chiusure",
      kpiForfait: "Recupero Forfait",
      kpiCosts: "Viaggi & Costi",
      remaining: "Residui",
      remainingSingle: "Residuo",
      daysUnit: "giorni",
      exceededBy: "Superato di",
      availableQuarter: "Disponibili nel trimestre",
      quarterExceeded: "Limite trimestrale superato!",
      tripsUnit: "viaggi A/R",
      nightsUnit: "notti",
      onsiteShort: "Presenza",
      tripsShort: "Viaggi A/R",
      costShort: "Costo",
      excess: "Eccesso",
      costsTitle: "Previsione & Consuntivo Costi",
      costsDisabled: "Calcolo costi disabilitato nelle Impostazioni (esportazione CSV comunque disponibile).",
      highwayLabel: "Autostrada A/R",
      hotelLabel: "Pernottamento",
      nightUnit: "notte",
      yearTotal: "Totale Anno",
      thMonth: "Mese",
      thOnsite: "Giorni in Sede",
      thTrips: "Viaggi A/R",
      thNights: "Pernottamenti",
      thActual: "Consuntivo (€)",
      thForecast: "Previsione (€)",
      thTotal: "Totale (€)",
      totalRow: "TOTALE",
      settingsParamsTitle: "⚙️ Parametri Aziendali & Costi",
      lblSwMode: "Modalità limite Smart Working",
      optSwFixed: "Giorni fissi al mese",
      optSwPercent: "Percentuale (%) dei giorni lavorativi",
      optSwWeek: "Giorni a settimana (media mensile)",
      lblMaxSw: "Valore limite Smart Working (giorni o %)",
      lblMaxFerie: "Giorni Ferie disponibili all'anno",
      lblMaxForfait: "Max giorni Recupero Forfait per trimestre",
      lblHighway: "Costo Autostrada A/R per viaggio (€)",
      lblHotel: "Costo Pernottamento per notte (€)",
      lblNightMode: "Modalità calcolo pernottamenti",
      optNightBetween: "Notti tra primo e ultimo giorno in sede (N giorni - 1)",
      optNightEvery: "Una notte per ogni giorno in sede (incluso arrivo sera prima)",
      lblEnableCosts: "Abilita calcolo costi, viaggi A/R e pernottamenti",
      btnSaveSettings: "Salva Impostazioni",
      settingsHolidaysTitle: "🎉 Festività Nazionali & Locali",
      settingsHolidaysDesc: "Le festività nazionali italiane sono calcolate automaticamente. Aggiungi qui eventuali festività locali (es. Santo Patrono).",
      btnAdd: "Aggiungi",
      settingsClosuresTitle: "Chiusure Industriali / Giorni Segnalati (selezionabili)",
      settingsClosuresDesc: "Questi giorni vengono evidenziati nel calendario ma restano modificabili per inserire Ferie, Presenza o altro.",
      settingsNatHolidays: "Festività Nazionali",
      settingsCustomTypesTitle: "🎨 Tipi di Giornata Personalizzati",
      settingsCustomTypesDesc: "Crea nuove tipologie con colore e regola personalizzata.",
      lblColor: "Colore",
      ruleNone: "Nessuna regola speciale",
      ruleFerie: "Consuma 1 giorno di Ferie",
      ruleFerieHalf: "Consuma 0,5 giorni di Ferie",
      ruleOnsite: "Conta come Presenza (viaggio A/R)",
      ruleSw: "Conta come Smart Working",
      ruleForfait: "Conta come Recupero Forfait",
      btnAddType: "Aggiungi Tipologia",
      settingsBackupTitle: "💾 Backup & Ripristino Dati",
      settingsBackupDesc: "I dati sono salvati automaticamente nel browser (LocalStorage). Puoi esportare o importare un file JSON di backup.",
      btnExportJson: "Esporta JSON",
      btnImportJson: "Importa JSON",
      btnResetData: "Reset Dati",
      settingsSupportTitle: "☕ Supporta il progetto",
      settingsSupportDesc: "MyWorkPlan è gratuito: se ti è utile puoi offrirmi un caffè!",
      btnSupportKofi: "☕ Supporta su Ko-fi",
      days: {
        SW: ["Smart Working", "SW"],
        PRESENZA: ["Presenza", "Presenza"],
        FERIE: ["Ferie", "Ferie"],
        FERIE_HALF: ["Mezza Ferie (0,5)", "½ Ferie"],
        CHIUSURA: ["Chiusura Aziendale", "Chiusura (Ferie)"],
        ROL: ["Permesso / ROL", "ROL"],
        TRASFERTA: ["Trasferta", "Trasferta"],
        CORSO_ON: ["Corso on site", "Corso On"],
        CORSO_OFF: ["Corso off site", "Corso Off"],
        FORFAIT: ["Recupero Forfait", "Forfait"]
      }
    },
    en: {
      appTitle: "MyWorkPlan",
      appSub: "Trip optimization, leave tracking, quarterly forfait & monthly costs",
      today: "Today",
      tabDual: "Calendar",
      tabYear: "Year Overview",
      tabCosts: "Costs & Forecast",
      tabSettings: "Settings & Holidays",
      brushOff: "🖌️ Brush: OFF",
      brushOn: "🖌️ Brush: ON",
      clear: "🧹 Clear",
      login: "Sign In",
      logout: "Sign Out",
      local: "Local",
      planTitle: "📅 Auto Planning",
      planDesc: "Fills free weekdays alternating Smart Working and On-Site weeks, maximizing WFH and minimizing round trips.",
      planBtn: "📅 Plan",
      prev: "◀ Prev",
      next: "Next ▶",
      exportCsv: "📊 Export CSV",
      kpiFerie: "Leave + Closures",
      kpiForfait: "Forfait Recovery",
      kpiCosts: "Trips & Costs",
      remaining: "Remaining",
      remainingSingle: "Remaining",
      daysUnit: "days",
      exceededBy: "Exceeded by",
      availableQuarter: "Available in quarter",
      quarterExceeded: "Quarterly limit exceeded!",
      tripsUnit: "round trips",
      nightsUnit: "nights",
      onsiteShort: "On-Site",
      tripsShort: "Trips",
      costShort: "Cost",
      excess: "Excess",
      costsTitle: "Costs Forecast & Actuals",
      costsDisabled: "Cost calculation disabled in Settings (CSV export still available).",
      highwayLabel: "Highway R/T",
      hotelLabel: "Accommodation",
      nightUnit: "night",
      yearTotal: "Year Total",
      thMonth: "Month",
      thOnsite: "On-Site Days",
      thTrips: "Round Trips",
      thNights: "Nights",
      thActual: "Actuals (€)",
      thForecast: "Forecast (€)",
      thTotal: "Total (€)",
      totalRow: "TOTAL",
      settingsParamsTitle: "⚙️ Company & Cost Settings",
      lblSwMode: "Smart Working limit mode",
      optSwFixed: "Fixed days per month",
      optSwPercent: "Percentage (%) of working days",
      optSwWeek: "Days per week (monthly avg)",
      lblMaxSw: "Smart Working limit value (days or %)",
      lblMaxFerie: "Annual Leave days available",
      lblMaxForfait: "Max Forfait Recovery days per quarter",
      lblHighway: "Highway Round-Trip cost (€)",
      lblHotel: "Accommodation cost per night (€)",
      lblNightMode: "Overnight calculation mode",
      optNightBetween: "Nights between first & last on-site day (N - 1)",
      optNightEvery: "One night per on-site day (evening-before arrival)",
      lblEnableCosts: "Enable trips, nights & cost calculation",
      btnSaveSettings: "Save Settings",
      settingsHolidaysTitle: "🎉 National & Local Holidays",
      settingsHolidaysDesc: "Italian national holidays are calculated automatically. Add any local holidays here.",
      btnAdd: "Add",
      settingsClosuresTitle: "Industrial Closures / Marked Days (editable)",
      settingsClosuresDesc: "These days are highlighted on the calendar but remain editable for Leave, On-Site, etc.",
      settingsNatHolidays: "National Holidays",
      settingsCustomTypesTitle: "🎨 Custom Day Types",
      settingsCustomTypesDesc: "Create custom day types with your own color and rule.",
      lblColor: "Color",
      ruleNone: "No special rule",
      ruleFerie: "Consumes 1 Leave day",
      ruleFerieHalf: "Consumes 0.5 Leave day",
      ruleOnsite: "Counts as On-Site (round trip)",
      ruleSw: "Counts as Smart Working",
      ruleForfait: "Counts as Forfait Recovery",
      btnAddType: "Add Type",
      settingsBackupTitle: "💾 Backup & Restore Data",
      settingsBackupDesc: "Data is saved automatically in your browser. You can export or import a JSON backup file.",
      btnExportJson: "Export JSON",
      btnImportJson: "Import JSON",
      btnResetData: "Reset Data",
      settingsSupportTitle: "☕ Support the project",
      settingsSupportDesc: "MyWorkPlan is free: if you find it useful, you can buy me a coffee!",
      btnSupportKofi: "☕ Support on Ko-fi",
      days: {
        SW: ["Smart Working", "WFH"],
        PRESENZA: ["On-Site", "On-Site"],
        FERIE: ["Annual Leave", "Leave"],
        FERIE_HALF: ["Half Leave (0.5)", "½ Leave"],
        CHIUSURA: ["Company Closure", "Closure"],
        ROL: ["Time Off / ROL", "ROL"],
        TRASFERTA: ["Business Trip", "Trip"],
        CORSO_ON: ["On-Site Training", "Train On"],
        CORSO_OFF: ["Off-Site Training", "Train Off"],
        FORFAIT: ["Forfait Recovery", "Forfait"]
      }
    }
  };

  const defaultState = {
    config: {
      lang: "it",
      theme: "light",
      swMode: "fixed_month",
      maxSwPerMonth: 12,
      maxFeriePerYear: 26,
      maxForfaitPerQuarter: 3,
      enableCosts: true,
      highwayCost: 45,
      hotelCost: 90,
      nightMode: "nights_between",
    },
    days: {}, // "YYYY-MM-DD": typeId
    customHolidays: {}, // "YYYY-MM-DD": "Nome festività"
    industrialClosures: {}, // "YYYY-MM-DD": "Nome chiusura"
    customDayTypes: [], // [{ id, label, short, color, rule }]
  };

  let state = loadState();
  const now = new Date();
  let viewYear = now.getFullYear();
  let viewMonth = now.getMonth(); // 0-11
  let activeBrush = "SW";
  let brushMode = false;
  let activeView = "dual";

  // --- Persistence ---
  function getStorageKey() {
    return currentUser ? `${STORAGE_KEY}_${currentUser.uid}` : STORAGE_KEY;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(getStorageKey());
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        config: { ...defaultState.config, ...(parsed.config || {}) },
        days: parsed.days || {},
        customHolidays: parsed.customHolidays || {},
        industrialClosures: parsed.industrialClosures || {},
        customDayTypes: parsed.customDayTypes || [],
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    localStorage.setItem(getStorageKey(), JSON.stringify(state));
    if (fbDb && currentUser) {
      fbDb.collection("users").doc(currentUser.uid).collection("planner").doc("state")
        .set(state, { merge: true })
        .catch(err => console.error("Errore salvataggio Firestore:", err));
    }
  }

  // --- Date & Holiday Helpers ---
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function toISO(y, m, d) {
    return `${y}-${pad(m + 1)}-${pad(d)}`;
  }

  function getEasterDate(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month, day);
  }

  function getNationalHolidays(year) {
    const map = {
      [`${year}-01-01`]: "Capodanno",
      [`${year}-01-06`]: "Epifania",
      [`${year}-04-25`]: "Festa della Liberazione",
      [`${year}-05-01`]: "Festa dei Lavoratori",
      [`${year}-06-02`]: "Festa della Repubblica",
      [`${year}-08-15`]: "Ferragosto",
      [`${year}-11-01`]: "Tutti i Santi",
      [`${year}-12-08`]: "Immacolata Concezione",
      [`${year}-12-25`]: "Natale",
      [`${year}-12-26`]: "Santo Stefano",
    };
    const easter = getEasterDate(year);
    const easterMon = new Date(easter);
    easterMon.setDate(easter.getDate() + 1);
    map[toISO(easter.getFullYear(), easter.getMonth(), easter.getDate())] = "Pasqua";
    map[toISO(easterMon.getFullYear(), easterMon.getMonth(), easterMon.getDate())] = "Lunedì dell'Angelo";
    return map;
  }

  function getHolidayName(iso) {
    const y = Number(iso.slice(0, 4));
    const nat = getNationalHolidays(y);
    return nat[iso] || state.customHolidays[iso] || null;
  }

  function isWeekend(dateObj) {
    const dow = dateObj.getDay();
    return dow === 0 || dow === 6;
  }

  function getAllDayTypes() {
    return [...DAY_TYPES, ...(state.customDayTypes || [])];
  }

  function isOnSite(typeId) {
    if (typeId === "PRESENZA" || typeId === "CORSO_ON") return true;
    const ct = (state.customDayTypes || []).find(c => c.id === typeId);
    return ct ? ct.rule === "onsite" : false;
  }

  function getTypeRule(typeId) {
    if (typeId === "FERIE" || typeId === "CHIUSURA") return "ferie";
    if (typeId === "FERIE_HALF") return "ferie_half";
    if (typeId === "SW") return "sw";
    if (typeId === "FORFAIT") return "forfait";
    if (typeId === "PRESENZA" || typeId === "CORSO_ON") return "onsite";
    const ct = (state.customDayTypes || []).find(c => c.id === typeId);
    return ct ? ct.rule : "none";
  }

  function getEffectiveMaxSw(workdays) {
    const val = Number(state.config.maxSwPerMonth) || 0;
    if (state.config.swMode === "percent_month") {
      return Math.round(workdays * (val / 100));
    }
    if (state.config.swMode === "per_week") {
      return Math.round((workdays / 5) * val);
    }
    return val;
  }

  // --- Analytics & Cost Engine ---
  function analyzeMonth(year, month) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const counts = {
      SW: 0, PRESENZA: 0, FERIE: 0, CHIUSURA: 0,
      TRASFERTA: 0, CORSO_ON: 0, CORSO_OFF: 0, FORFAIT: 0,
      workdays: 0, planned: 0
    };

    // Build contiguous on-site blocks within the month
    // Note: weekends/holidays between two on-site workdays keep the block contiguous
    let blocks = [];
    let currentBlock = null;
    const todayISO = toISO(now.getFullYear(), now.getMonth(), now.getDate());

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const iso = toISO(year, month, d);
      const weekend = isWeekend(dateObj);
      const holiday = getHolidayName(iso);

      if (weekend) {
        currentBlock = null;
      } else if (!holiday) {
        counts.workdays++;
        const t = state.days[iso];
        if (t) {
          counts[t] = (counts[t] || 0) + 1;
          counts.planned++;
        }
        if (isOnSite(t)) {
          if (!currentBlock) {
            currentBlock = { days: [], isActual: true };
            blocks.push(currentBlock);
          }
          currentBlock.days.push(iso);
          if (iso > todayISO) currentBlock.isActual = false;
        } else {
          currentBlock = null;
        }
      }
    }

    let trips = blocks.length;
    let actualTrips = 0;
    let forecastTrips = 0;
    let nights = 0;
    let actualNights = 0;
    let forecastNights = 0;

    for (const b of blocks) {
      const n = state.config.nightMode === "every_day"
        ? b.days.length
        : Math.max(0, b.days.length - 1);
      nights += n;
      if (b.isActual) {
        actualTrips++;
        actualNights += n;
      } else {
        forecastTrips++;
        forecastNights += n;
      }
    }

    const hw = state.config.highwayCost;
    const ht = state.config.hotelCost;
    const actualCost = actualTrips * hw + actualNights * ht;
    const forecastCost = forecastTrips * hw + forecastNights * ht;

    return {
      counts,
      trips,
      nights,
      actualTrips,
      forecastTrips,
      actualNights,
      forecastNights,
      actualCost,
      forecastCost,
      totalCost: actualCost + forecastCost,
    };
  }

  function analyzeYear(year) {
    let ferieUsed = 0;
    const quarters = [0, 0, 0, 0]; // FORFAIT per Q1..Q4
    for (let m = 0; m < 12; m++) {
      const daysInMonth = new Date(year, m + 1, 0).getDate();
      const q = Math.floor(m / 3);
      for (let d = 1; d <= daysInMonth; d++) {
        const iso = toISO(year, m, d);
        const t = state.days[iso];
        const rule = getTypeRule(t);
        if (rule === "ferie") ferieUsed += 1;
        if (rule === "ferie_half") ferieUsed += 0.5;
        if (rule === "forfait") quarters[q]++;
      }
    }
    return { ferieUsed, quarters };
  }

  // --- Optimization Helper ---
  function getBridgeWeekSuggestion(year, month) {
    const lastDay = new Date(year, month + 1, 0);
    const lastDow = lastDay.getDay(); // 0=Sun..6=Sat
    // If month ends Mon(1), Tue(2), Wed(3), or Thu(4), the week bridges into next month
    if (lastDow >= 1 && lastDow <= 4) {
      const nextM = (month + 1) % 12;
      const nextY = month === 11 ? year + 1 : year;
      return {
        hasBridge: true,
        text: `${MONTH_NAMES[month]} termina di ${["Dom","Lun","Mar","Mer","Gio","Ven","Sab"][lastDow]}. ` +
              `Pianificando Presenza/Corso on-site nella settimana a cavallo con ${MONTH_NAMES[nextM]} ${nextY}, ` +
              `puoi coprire entrambi i mesi con un solo viaggio A/R e massimizzare lo Smart Working.`
      };
    }
    return {
      hasBridge: false,
      text: `Raggruppa i giorni di Presenza e Corso on-site in un'unica settimana contigua per ridurre i viaggi A/R.`
    };
  }

  function planMonthAlternating(year, month) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let currentSw = 0;
    const weeks = []; // Array of arrays of ISO dates (empty workdays grouped by week)
    let currentWeek = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const iso = toISO(year, month, d);
      const dow = dateObj.getDay(); // 0=Sun..6=Sat

      if (dow === 1 && currentWeek.length > 0) {
        weeks.push(currentWeek);
        currentWeek = [];
      }

      if (!isWeekend(dateObj) && !getHolidayName(iso)) {
        const t = state.days[iso];
        if (!t) {
          currentWeek.push(iso);
        } else if (t === "SW") {
          currentSw++;
        }
      }
    }
    if (currentWeek.length > 0) weeks.push(currentWeek);

    if (weeks.length === 0) return;

    let swRemaining = Math.max(0, getEffectiveMaxSw(weeks.reduce((s, w) => s + w.length, 0) + currentSw) - currentSw);

    // Alternate weeks: even index -> prefer SW, odd index -> prefer PRESENZA
    // First pass: assign SW to even weeks (up to swRemaining), PRESENZA to odd weeks
    const weekAssignments = weeks.map((w, idx) => (idx % 2 === 0 ? "SW" : "PRESENZA"));

    for (let i = 0; i < weeks.length; i++) {
      const w = weeks[i];
      if (weekAssignments[i] === "SW") {
        const takeSw = Math.min(swRemaining, w.length);
        for (let k = 0; k < takeSw; k++) {
          state.days[w[k]] = "SW";
          swRemaining--;
        }
        for (let k = takeSw; k < w.length; k++) {
          state.days[w[k]] = "PRESENZA";
        }
      } else {
        for (const iso of w) {
          state.days[iso] = "PRESENZA";
        }
      }
    }

    // Second pass: if swRemaining > 0, convert odd weeks (from last to first) to SW to maximize SW
    if (swRemaining > 0) {
      for (let i = weeks.length - 1; i >= 0 && swRemaining > 0; i--) {
        if (weekAssignments[i] === "PRESENZA") {
          const w = weeks[i];
          const takeSw = Math.min(swRemaining, w.length);
          for (let k = 0; k < takeSw; k++) {
            state.days[w[k]] = "SW";
            swRemaining--;
          }
        }
      }
    }

    saveState();
    renderAll();
  }

  // --- Rendering ---
  function renderPalette() {
    const container = document.getElementById("paletteChips");
    container.innerHTML = getAllDayTypes().map(t => {
      const style = t.color ? `style="background:${t.color};color:#0f172a;"` : "";
      return `
        <button class="chip ${t.cls || ""} ${activeBrush === t.id ? "selected" : ""}" ${style} data-type="${t.id}">
          ${t.label}
        </button>
      `;
    }).join("");

    container.querySelectorAll(".chip").forEach(btn => {
      btn.addEventListener("click", () => {
        activeBrush = btn.dataset.type;
        renderPalette();
      });
    });

    const clearBtn = document.getElementById("clearDayBtn");
    clearBtn.classList.toggle("selected", activeBrush === "");

    const dict = I18N[state.config.lang === "en" ? "en" : "it"];
    const toggleBtn = document.getElementById("brushToggleBtn");
    if (toggleBtn) {
      toggleBtn.textContent = brushMode ? dict.brushOn : dict.brushOff;
      toggleBtn.classList.toggle("btn-primary", brushMode);
      toggleBtn.classList.toggle("btn-secondary", !brushMode);
    }
  }

  function renderKPIs() {
    const dict = I18N[state.config.lang === "en" ? "en" : "it"];
    const cur = analyzeMonth(viewYear, viewMonth);
    const yr = analyzeYear(viewYear);
    const currentQ = Math.floor(viewMonth / 3);
    const maxSw = getEffectiveMaxSw(cur.counts.workdays);
    const swRemaining = maxSw - cur.counts.SW;
    const swOk = swRemaining >= 0;
    const ferieOk = yr.ferieUsed <= state.config.maxFeriePerYear;
    const forfaitOk = yr.quarters[currentQ] <= state.config.maxForfaitPerQuarter;

    document.getElementById("kpiStrip").innerHTML = `
      <div class="kpi-card ${swOk ? "ok" : "danger"}">
        <div class="kpi-title">Smart Working (${MONTH_NAMES[viewMonth]})</div>
        <div class="kpi-value">${cur.counts.SW} / ${maxSw}</div>
        <div class="kpi-sub">${swOk ? `${dict.remaining}: <strong>${swRemaining}</strong> ${dict.daysUnit}` : `⚠️ ${dict.exceededBy} <strong>${Math.abs(swRemaining)}</strong> ${dict.daysUnit}!`}</div>
      </div>
      <div class="kpi-card ${ferieOk ? "ok" : "danger"}">
        <div class="kpi-title">${dict.kpiFerie} (${viewYear})</div>
        <div class="kpi-value">${yr.ferieUsed} / ${state.config.maxFeriePerYear}</div>
        <div class="kpi-sub">${dict.remainingSingle}: ${state.config.maxFeriePerYear - yr.ferieUsed} ${dict.daysUnit}</div>
      </div>
      <div class="kpi-card ${forfaitOk ? "ok" : "danger"}">
        <div class="kpi-title">${dict.kpiForfait} (Q${currentQ + 1})</div>
        <div class="kpi-value">${yr.quarters[currentQ]} / ${state.config.maxForfaitPerQuarter}</div>
        <div class="kpi-sub">${forfaitOk ? dict.availableQuarter : `⚠️ ${dict.quarterExceeded}`}</div>
      </div>
      ${state.config.enableCosts ? `
      <div class="kpi-card">
        <div class="kpi-title">${dict.kpiCosts} (${MONTH_NAMES[viewMonth]})</div>
        <div class="kpi-value">€ ${cur.totalCost.toFixed(0)}</div>
        <div class="kpi-sub">${cur.trips} ${dict.tripsUnit} · ${cur.nights} ${dict.nightsUnit}</div>
      </div>` : ""}
    `;
  }

  function renderMonthCalendar(targetEl, year, month, navRole = null) {
    const stats = analyzeMonth(year, month);
    const maxSw = getEffectiveMaxSw(stats.counts.workdays);
    const swOver = stats.counts.SW > maxSw;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDow = (new Date(year, month, 1).getDay() + 6) % 7; // Mon=0..Sun=6
    const todayISO = toISO(now.getFullYear(), now.getMonth(), now.getDate());

    let cells = DOW_NAMES.map(d => `<div class="cal-dow">${d}</div>`).join("");
    for (let i = 0; i < firstDow; i++) {
      cells += `<div class="cal-cell empty"></div>`;
    }

    let swCounter = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const iso = toISO(year, month, d);
      const weekend = isWeekend(dateObj);
      const holiday = getHolidayName(iso);
      const assigned = state.days[iso];
      const typeObj = DAY_TYPES.find(t => t.id === assigned);

      let isSwExcess = false;
      if (!weekend && !holiday && assigned === "SW") {
        swCounter++;
        if (swCounter > state.config.maxSwPerMonth) {
          isSwExcess = true;
        }
      }

      let cls = "cal-cell";
      if (weekend) cls += " weekend";
      else if (holiday) cls += " holiday";
      else if (isSwExcess) cls += " sw-excess";
      else if (typeObj) cls += ` ${typeObj.cls}`;
      if (iso === todayISO) cls += " today";

      let body = "";
      if (holiday) {
        body = `<div class="holiday-name">${holiday}</div>`;
      } else if (weekend) {
        body = `<div class="holiday-name">Weekend</div>`;
      } else if (isSwExcess) {
        body = `<div class="cal-tag">⚠️ SW (+${swCounter - state.config.maxSwPerMonth})</div>`;
      } else if (typeObj) {
        body = `<div class="cal-tag">${typeObj.short}</div>`;
      }

      cells += `
        <div class="${cls}" data-iso="${iso}" data-editable="${!weekend && !holiday}">
          <div class="cal-day-num"><span>${d}</span></div>
          ${body}
        </div>
      `;
    }

    const swRemaining = state.config.maxSwPerMonth - stats.counts.SW;
    const swBadgeText = swOver
      ? `⚠️ SW: ${stats.counts.SW}/${state.config.maxSwPerMonth} (Eccesso: +${Math.abs(swRemaining)})`
      : `SW: ${stats.counts.SW}/${state.config.maxSwPerMonth} (Residui: ${swRemaining})`;

    const prevArrow = `<button class="btn btn-icon inline-month-nav" data-nav="prev" aria-label="Mese precedente">◀</button> `;
    const nextArrow = ` <button class="btn btn-icon inline-month-nav" data-nav="next" aria-label="Mese successivo">▶</button>`;

    targetEl.innerHTML = `
      <div class="month-header">
        <div class="month-title">${prevArrow}${MONTH_NAMES[month]} ${year}${nextArrow}</div>
        <div class="month-badges">
          <span class="badge ${swOver ? "danger" : "ok"}">${swBadgeText}</span>
          <span class="badge">Presenza: ${stats.counts.PRESENZA + stats.counts.CORSO_ON}</span>
          <span class="badge">Viaggi A/R: ${stats.trips}</span>
          <span class="badge">Costo: € ${stats.totalCost.toFixed(0)}</span>
        </div>
      </div>
      <div class="calendar-grid">${cells}</div>
    `;

    targetEl.querySelectorAll(".inline-month-nav").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.nav === "prev") goPrevMonth();
        else goNextMonth();
      });
    });

    const modal = document.getElementById("dayModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.getElementById("modalBody");
    const closeModal = () => { modal.hidden = true; };
    document.getElementById("modalCloseBtn").onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };

    const openDaySelector = iso => {
      const currentType = state.days[iso] || "";
      modalTitle.textContent = `Seleziona tipo: ${iso}`;
      modalBody.innerHTML = `
        <div class="modal-options">
          ${getAllDayTypes().map(t => {
            const st = t.color ? `style="background:${t.color};color:#0f172a;"` : "";
            return `
              <button class="modal-opt-btn ${t.cls || ""} ${currentType === t.id ? "active" : ""}" ${st} data-pick="${t.id}">
                ${t.label}
              </button>
            `;
          }).join("")}
          <button class="modal-opt-btn chip-clear ${currentType === "" ? "active" : ""}" data-pick="" style="grid-column: span 2;">
            🧹 Svuota giorno
          </button>
        </div>
      `;
      modalBody.querySelectorAll("[data-pick]").forEach(btn => {
        btn.addEventListener("click", () => {
          const pick = btn.dataset.pick;
          if (pick === "") delete state.days[iso];
          else {
            state.days[iso] = pick;
            if (pick === "SW") {
              const updated = analyzeMonth(year, month);
              if (updated.counts.SW > state.config.maxSwPerMonth) {
                alert(`⚠️ Attenzione: hai pianificato ${updated.counts.SW} giorni di Smart Working a ${MONTH_NAMES[month]} ${year}, superando il limite mensile di ${state.config.maxSwPerMonth} giorni!`);
              }
            }
          }
          saveState();
          closeModal();
          renderAll();
        });
      });
      modal.hidden = false;
    };

    const openDayDetails = iso => {
      const assigned = state.days[iso];
      const typeObj = DAY_TYPES.find(t => t.id === assigned);
      const holiday = getHolidayName(iso);
      const dObj = new Date(iso + "T00:00:00");
      const weekend = isWeekend(dObj);

      modalTitle.textContent = `Dettagli: ${iso}`;
      let desc = "Nessuna pianificazione inserita.";
      if (holiday) desc = `Festività: <strong>${holiday}</strong>`;
      else if (weekend) desc = "Fine settimana (giorno non lavorativo).";
      else if (typeObj) desc = `Tipo impostato: <strong>${typeObj.label}</strong>`;

      modalBody.innerHTML = `
        <div class="modal-details">
          <p>${desc}</p>
          ${typeObj && isOnSite(typeObj.id) ? "<p>📍 Conta come presenza in sede (viaggio A/R).</p>" : ""}
          ${typeObj && (typeObj.id === "FERIE" || typeObj.id === "CHIUSURA") ? "<p>🏖️ Consuma 1 giorno dal monte Ferie annuale.</p>" : ""}
          ${typeObj && typeObj.id === "FORFAIT" ? "<p>⏱️ Consuma 1 giorno di Recupero Forfait del trimestre.</p>" : ""}
        </div>
      `;
      modal.hidden = false;
    };

    targetEl.querySelectorAll('.cal-cell:not(.empty)').forEach(cell => {
      const iso = cell.dataset.iso;
      const editable = cell.dataset.editable === "true";
      let pressTimer = null;
      let longPressed = false;

      cell.addEventListener("touchstart", () => {
        longPressed = false;
        pressTimer = setTimeout(() => {
          longPressed = true;
          openDayDetails(iso);
        }, 500);
      }, { passive: true });

      cell.addEventListener("touchmove", () => {
        clearTimeout(pressTimer);
      }, { passive: true });

      cell.addEventListener("touchend", () => {
        clearTimeout(pressTimer);
      });

      cell.addEventListener("contextmenu", e => {
        e.preventDefault();
        openDayDetails(iso);
      });

      cell.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          cell.click();
        }
      });

      cell.addEventListener("click", () => {
        if (longPressed) {
          longPressed = false;
          return;
        }
        if (!editable) {
          openDayDetails(iso);
          return;
        }
        if (brushMode) {
          if (activeBrush === "") delete state.days[iso];
          else {
            state.days[iso] = activeBrush;
            if (activeBrush === "SW") {
              const updated = analyzeMonth(year, month);
              if (updated.counts.SW > state.config.maxSwPerMonth) {
                alert(`⚠️ Attenzione: hai pianificato ${updated.counts.SW} giorni di Smart Working a ${MONTH_NAMES[month]} ${year}, superando il limite mensile di ${state.config.maxSwPerMonth} giorni!`);
              }
            }
          }
          saveState();
          renderAll();
        } else {
          openDaySelector(iso);
        }
      });
    });
  }

  function renderDualView() {
    const dict = I18N[state.config.lang === "en" ? "en" : "it"];
    document.getElementById("optimizerBanner").innerHTML = `
      <div>
        <h3>${dict.planTitle} (${MONTH_NAMES[viewMonth]})</h3>
        <p>${dict.planDesc}</p>
      </div>
      <button id="planMonthBtn" class="btn btn-primary">${dict.planBtn} ${MONTH_NAMES[viewMonth]}</button>
    `;
    document.getElementById("planMonthBtn").addEventListener("click", () => {
      planMonthAlternating(viewYear, viewMonth);
    });

    renderMonthCalendar(document.getElementById("currentMonthCard"), viewYear, viewMonth, "prev");
    const nextM = (viewMonth + 1) % 12;
    const nextY = viewMonth === 11 ? viewYear + 1 : viewYear;
    renderMonthCalendar(document.getElementById("nextMonthCard"), nextY, nextM, "next");
  }

  function renderYearView() {
    const yr = analyzeYear(viewYear);
    const qHtml = yr.quarters.map((val, idx) => {
      const ok = val <= state.config.maxForfaitPerQuarter;
      return `
        <div class="quarter-card">
          <h4>Q${idx + 1} ${viewYear} (${MONTH_NAMES[idx*3].slice(0,3)} - ${MONTH_NAMES[idx*3+2].slice(0,3)})</h4>
          <p>Recupero Forfait: <strong class="${ok ? "" : "danger"}">${val} / ${state.config.maxForfaitPerQuarter}</strong></p>
        </div>
      `;
    }).join("");
    document.getElementById("yearQuartersSummary").innerHTML = qHtml;

    const grid = document.getElementById("yearGrid");
    grid.innerHTML = MONTH_NAMES.map((name, m) => {
      const st = analyzeMonth(viewYear, m);
      return `
        <div class="mini-month" data-month="${m}">
          <div class="mini-month-header">
            <span>${name}</span>
            <span class="badge">€ ${st.totalCost.toFixed(0)}</span>
          </div>
          <div class="mini-stats">
            <span class="mini-stat-pill type-SW">SW: ${st.counts.SW}</span>
            <span class="mini-stat-pill type-PRESENZA">Pres: ${st.counts.PRESENZA + st.counts.CORSO_ON}</span>
            <span class="mini-stat-pill type-FERIE">Ferie: ${st.counts.FERIE + st.counts.CHIUSURA}</span>
            <span class="mini-stat-pill type-FORFAIT">Forf: ${st.counts.FORFAIT}</span>
            <span class="mini-stat-pill">Viaggi: ${st.trips}</span>
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".mini-month").forEach(card => {
      card.addEventListener("click", () => {
        viewMonth = Number(card.dataset.month);
        switchView("dual");
      });
    });
  }

  function renderCostsView() {
    const dict = I18N[state.config.lang === "en" ? "en" : "it"];
    let totTrips = 0, totNights = 0, totActual = 0, totForecast = 0;
    const rows = MONTH_NAMES.map((name, m) => {
      const st = analyzeMonth(viewYear, m);
      totTrips += st.trips;
      totNights += st.nights;
      totActual += st.actualCost;
      totForecast += st.forecastCost;
      return `
        <tr>
          <td><strong>${name}</strong></td>
          <td>${st.counts.PRESENZA + st.counts.CORSO_ON}</td>
          <td>${st.trips}</td>
          <td>${st.nights}</td>
          <td>€ ${st.actualCost.toFixed(2)}</td>
          <td>€ ${st.forecastCost.toFixed(2)}</td>
          <td><strong>€ ${st.totalCost.toFixed(2)}</strong></td>
        </tr>
      `;
    }).join("");

    document.getElementById("costsHeader").innerHTML = `
      <div>
        <h2>${dict.costsTitle} ${viewYear}</h2>
        <p class="muted">${state.config.enableCosts ? `${dict.highwayLabel}: € ${state.config.highwayCost} · ${dict.hotelLabel}: € ${state.config.hotelCost}/${dict.nightUnit}` : dict.costsDisabled}</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <button id="exportCsvBtn" class="btn btn-secondary">${dict.exportCsv}</button>
        ${state.config.enableCosts ? `<div class="badge ok" style="font-size:14px;padding:6px 12px;">${dict.yearTotal}: € ${(totActual + totForecast).toFixed(2)}</div>` : ""}
      </div>
    `;

    document.getElementById("exportCsvBtn").addEventListener("click", () => {
      const header = ["Mese", "SW", "Presenza", "Ferie/Chiusure", "Mezza Ferie", "ROL", "Viaggi A/R", "Pernottamenti", "Consuntivo (€)", "Previsione (€)", "Totale (€)"];
      const csvRows = [header.join(";")];
      MONTH_NAMES.forEach((name, m) => {
        const st = analyzeMonth(viewYear, m);
        csvRows.push([
          name,
          st.counts.SW,
          st.counts.PRESENZA + st.counts.CORSO_ON,
          st.counts.FERIE + st.counts.CHIUSURA,
          st.counts.FERIE_HALF || 0,
          st.counts.ROL || 0,
          st.trips,
          st.nights,
          st.actualCost.toFixed(2),
          st.forecastCost.toFixed(2),
          st.totalCost.toFixed(2)
        ].join(";"));
      });
      const blob = new Blob(["\uFEFF" + csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `riepilogo-presenze-${viewYear}.csv`;
      a.click();
    });

    document.getElementById("costsTableWrap").innerHTML = `
      <table>
        <thead>
          <tr>
            <th>${dict.thMonth}</th>
            <th>${dict.thOnsite}</th>
            <th>${dict.thTrips}</th>
            <th>${dict.thNights}</th>
            <th>${dict.thActual}</th>
            <th>${dict.thForecast}</th>
            <th>${dict.thTotal}</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr>
            <td>${dict.totalRow} ${viewYear}</td>
            <td>-</td>
            <td>${totTrips}</td>
            <td>${totNights}</td>
            <td>€ ${totActual.toFixed(2)}</td>
            <td>€ ${totForecast.toFixed(2)}</td>
            <td>€ ${(totActual + totForecast).toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
    `;
  }

  function renderSettingsView() {
    document.getElementById("cfgSwMode").value = state.config.swMode || "fixed_month";
    document.getElementById("cfgMaxSw").value = state.config.maxSwPerMonth;
    document.getElementById("cfgMaxFerie").value = state.config.maxFeriePerYear;
    document.getElementById("cfgMaxForfait").value = state.config.maxForfaitPerQuarter;
    document.getElementById("cfgEnableCosts").checked = state.config.enableCosts !== false;
    document.getElementById("cfgHighwayCost").value = state.config.highwayCost;
    document.getElementById("cfgHotelCost").value = state.config.hotelCost;
    document.getElementById("cfgNightMode").value = state.config.nightMode;

    document.getElementById("holidaysYearLabel").textContent = viewYear;
    const nat = getNationalHolidays(viewYear);
    document.getElementById("nationalHolidaysList").innerHTML = Object.entries(nat)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([d, n]) => `<li><span><strong>${d}</strong> — ${n}</span><span class="badge">Nazionale</span></li>`)
      .join("");

    document.getElementById("customHolidaysList").innerHTML = Object.entries(state.customHolidays)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([d, n]) => `
        <li>
          <span><strong>${d}</strong> — ${n}</span>
          <button class="btn btn-icon" data-del-hol="${d}" title="Rimuovi">🗑️</button>
        </li>
      `).join("") || `<li class="muted">Nessuna festività locale aggiunta.</li>`;

    document.querySelectorAll("[data-del-hol]").forEach(btn => {
      btn.addEventListener("click", () => {
        delete state.customHolidays[btn.dataset.delHol];
        saveState();
        renderAll();
      });
    });

    document.getElementById("closuresList").innerHTML = Object.entries(state.industrialClosures || {})
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([d, n]) => `
        <li>
          <span><strong>${d}</strong> — 🏭 ${n}</span>
          <button class="btn btn-icon" data-del-closure="${d}" title="Rimuovi">🗑️</button>
        </li>
      `).join("") || `<li class="muted">Nessuna chiusura industriale aggiunta.</li>`;

    document.querySelectorAll("[data-del-closure]").forEach(btn => {
      btn.addEventListener("click", () => {
        delete state.industrialClosures[btn.dataset.delClosure];
        saveState();
        renderAll();
      });
    });

    document.getElementById("customTypesList").innerHTML = (state.customDayTypes || [])
      .map(ct => `
        <li>
          <span><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${ct.color};margin-right:6px;"></span><strong>${ct.label}</strong> (${ct.rule})</span>
          <button class="btn btn-icon" data-del-ct="${ct.id}" title="Rimuovi">🗑️</button>
        </li>
      `).join("") || `<li class="muted">Nessuna tipologia personalizzata.</li>`;

    document.querySelectorAll("[data-del-ct]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.customDayTypes = (state.customDayTypes || []).filter(c => c.id !== btn.dataset.delCt);
        saveState();
        renderAll();
      });
    });
  }

  function syncNavSelectors() {
    const mSel = document.getElementById("monthSelect");
    const ySel = document.getElementById("yearSelect");
    if (mSel.options.length === 0) {
      mSel.innerHTML = MONTH_NAMES.map((n, i) => `<option value="${i}">${n}</option>`).join("");
    }
    if (ySel.options.length === 0) {
      const base = now.getFullYear();
      let opts = "";
      for (let y = base - 2; y <= base + 5; y++) opts += `<option value="${y}">${y}</option>`;
      ySel.innerHTML = opts;
    }
    mSel.value = viewMonth;
    ySel.value = viewYear;
  }

  function switchView(viewId) {
    activeView = viewId;
    document.querySelectorAll(".tab-btn").forEach(b => {
      const isAct = b.dataset.view === viewId;
      b.classList.toggle("active", isAct);
      b.setAttribute("aria-selected", isAct ? "true" : "false");
    });
    document.querySelectorAll(".view-panel").forEach(p => p.classList.toggle("active", p.id === `view-${viewId}`));
    renderAll();
  }

  function applyThemeAndLang() {
    const lang = state.config.lang === "en" ? "en" : "it";
    const theme = state.config.theme === "dark" ? "dark" : "light";
    const dict = I18N[lang];

    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.lang = lang;

    MONTH_NAMES = MONTH_NAMES_I18N[lang];
    DOW_NAMES = DOW_NAMES_I18N[lang];
    DAY_TYPES.forEach(dt => {
      if (dict.days[dt.id]) {
        dt.label = dict.days[dt.id][0];
        dt.short = dict.days[dt.id][1];
      }
    });

    const h1 = document.querySelector(".brand h1");
    const sub = document.querySelector(".brand .subtitle");
    if (h1) h1.textContent = dict.appTitle;
    if (sub) sub.textContent = dict.appSub;

    const todayBtn = document.getElementById("todayBtn");
    const mobTodayBtn = document.getElementById("mobTodayBtn");
    const mobPrevBtn = document.getElementById("mobPrevBtn");
    const mobNextBtn = document.getElementById("mobNextBtn");
    if (todayBtn) todayBtn.textContent = dict.today;
    if (mobTodayBtn) mobTodayBtn.textContent = dict.today;
    if (mobPrevBtn) mobPrevBtn.textContent = dict.prev;
    if (mobNextBtn) mobNextBtn.textContent = dict.next;

    const tabMap = { dual: dict.tabDual, year: dict.tabYear, costs: dict.tabCosts, settings: dict.tabSettings };
    document.querySelectorAll(".tab-btn").forEach(b => {
      if (tabMap[b.dataset.view]) b.textContent = tabMap[b.dataset.view];
    });

    const clearBtn = document.getElementById("clearDayBtn");
    if (clearBtn) clearBtn.textContent = dict.clear;

    const themeBtn = document.getElementById("themeToggleBtn");
    document.querySelectorAll("[data-lang-choice]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.langChoice === lang);
    });
    if (themeBtn) themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";

    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    if (loginBtn) loginBtn.textContent = dict.login;
    if (logoutBtn) logoutBtn.textContent = dict.logout;

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
  }

  function renderAll() {
    applyThemeAndLang();
    syncNavSelectors();
    renderPalette();
    renderKPIs();
    if (activeView === "dual") renderDualView();
    else if (activeView === "year") renderYearView();
    else if (activeView === "costs") renderCostsView();
    else if (activeView === "settings") renderSettingsView();
  }

  // --- Event Listeners ---
  document.getElementById("monthSelect").addEventListener("change", e => {
    viewMonth = Number(e.target.value);
    renderAll();
  });

  document.getElementById("yearSelect").addEventListener("change", e => {
    viewYear = Number(e.target.value);
    renderAll();
  });

  function goPrevMonth() {
    if (viewMonth === 0) { viewMonth = 11; viewYear--; }
    else viewMonth--;
    renderAll();
  }

  function goNextMonth() {
    if (viewMonth === 11) { viewMonth = 0; viewYear++; }
    else viewMonth++;
    renderAll();
  }

  function goToday() {
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
    renderAll();
  }

  document.getElementById("prevMonthBtn").addEventListener("click", goPrevMonth);
  document.getElementById("nextMonthBtn").addEventListener("click", goNextMonth);
  document.getElementById("todayBtn").addEventListener("click", goToday);
  document.getElementById("mobPrevBtn").addEventListener("click", goPrevMonth);
  document.getElementById("mobNextBtn").addEventListener("click", goNextMonth);
  document.getElementById("mobTodayBtn").addEventListener("click", goToday);

  document.getElementById("clearDayBtn").addEventListener("click", () => {
    activeBrush = "";
    renderPalette();
  });

  document.getElementById("brushToggleBtn").addEventListener("click", () => {
    brushMode = !brushMode;
    renderPalette();
  });

  document.querySelectorAll("[data-lang-choice]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.config.lang = btn.dataset.langChoice === "en" ? "en" : "it";
      saveState();
      renderAll();
    });
  });

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    state.config.theme = state.config.theme === "dark" ? "light" : "dark";
    saveState();
    renderAll();
  });

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.getElementById("settingsForm").addEventListener("submit", e => {
    e.preventDefault();
    state.config.swMode = document.getElementById("cfgSwMode").value;
    state.config.maxSwPerMonth = Number(document.getElementById("cfgMaxSw").value);
    state.config.maxFeriePerYear = Number(document.getElementById("cfgMaxFerie").value);
    state.config.maxForfaitPerQuarter = Number(document.getElementById("cfgMaxForfait").value);
    state.config.enableCosts = document.getElementById("cfgEnableCosts").checked;
    state.config.highwayCost = Number(document.getElementById("cfgHighwayCost").value);
    state.config.hotelCost = Number(document.getElementById("cfgHotelCost").value);
    state.config.nightMode = document.getElementById("cfgNightMode").value;
    saveState();
    renderAll();
    alert("Impostazioni salvate!");
  });

  document.getElementById("holidayForm").addEventListener("submit", e => {
    e.preventDefault();
    const d = document.getElementById("customHolidayDate").value;
    const n = document.getElementById("customHolidayName").value.trim();
    if (d && n) {
      state.customHolidays[d] = n;
      saveState();
      e.target.reset();
      renderAll();
    }
  });

  document.getElementById("closureForm").addEventListener("submit", e => {
    e.preventDefault();
    const d = document.getElementById("closureDate").value;
    const n = document.getElementById("closureName").value.trim();
    if (d && n) {
      if (!state.industrialClosures) state.industrialClosures = {};
      state.industrialClosures[d] = n;
      saveState();
      e.target.reset();
      renderAll();
    }
  });

  document.getElementById("customTypeForm").addEventListener("submit", e => {
    e.preventDefault();
    const label = document.getElementById("ctLabel").value.trim();
    const color = document.getElementById("ctColor").value;
    const rule = document.getElementById("ctRule").value;
    if (label) {
      if (!state.customDayTypes) state.customDayTypes = [];
      state.customDayTypes.push({
        id: "CT_" + Date.now(),
        label,
        short: label.slice(0, 10),
        color,
        rule
      });
      saveState();
      e.target.reset();
      renderAll();
    }
  });

  document.getElementById("exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `pianificatore-presenze-${viewYear}.json`;
    a.click();
  });

  document.getElementById("importInput").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        state = {
          config: { ...defaultState.config, ...(imported.config || {}) },
          days: imported.days || {},
          customHolidays: imported.customHolidays || {},
        };
        saveState();
        renderAll();
        alert("Dati importati con successo!");
      } catch {
        alert("File JSON non valido.");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("resetDataBtn").addEventListener("click", () => {
    if (confirm("Vuoi davvero cancellare tutti i dati pianificati?")) {
      state = structuredClone(defaultState);
      saveState();
      renderAll();
    }
  });

  // Firebase Auth & Sync
  if (fbAuth) {
    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const authStatus = document.getElementById("authStatus");
    const authModal = document.getElementById("authModal");
    const authCloseBtn = document.getElementById("authModalCloseBtn");
    const emailAuthForm = document.getElementById("emailAuthForm");
    const emailSignUpBtn = document.getElementById("emailSignUpBtn");
    const googleSignInBtn = document.getElementById("googleSignInBtn");

    const closeAuthModal = () => { authModal.hidden = true; };
    authCloseBtn.addEventListener("click", closeAuthModal);
    authModal.addEventListener("click", e => { if (e.target === authModal) closeAuthModal(); });

    loginBtn.addEventListener("click", () => {
      authModal.hidden = false;
    });

    googleSignInBtn.addEventListener("click", () => {
      const provider = new firebase.auth.GoogleAuthProvider();
      fbAuth.signInWithPopup(provider)
        .then(closeAuthModal)
        .catch(err => alert("Errore login Google: " + err.message));
    });

    emailAuthForm.addEventListener("submit", e => {
      e.preventDefault();
      const email = document.getElementById("authEmail").value.trim();
      const pass = document.getElementById("authPassword").value;
      fbAuth.signInWithEmailAndPassword(email, pass)
        .then(closeAuthModal)
        .catch(err => alert("Errore accesso: " + err.message));
    });

    emailSignUpBtn.addEventListener("click", () => {
      const email = document.getElementById("authEmail").value.trim();
      const pass = document.getElementById("authPassword").value;
      if (!email || pass.length < 6) {
        alert("Inserisci un'email valida e una password di almeno 6 caratteri.");
        return;
      }
      fbAuth.createUserWithEmailAndPassword(email, pass)
        .then(closeAuthModal)
        .catch(err => alert("Errore registrazione: " + err.message));
    });

    logoutBtn.addEventListener("click", () => {
      fbAuth.signOut();
    });

    fbAuth.onAuthStateChanged(user => {
      currentUser = user;
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }

      if (user) {
        authStatus.textContent = `☁️ ${user.email}`;
        loginBtn.style.display = "none";
        logoutBtn.style.display = "inline-block";

        const docRef = fbDb.collection("users").doc(user.uid).collection("planner").doc("state");
        unsubscribeSnapshot = docRef.onSnapshot(doc => {
          if (doc.exists) {
            const data = doc.data();
            state = {
              config: { ...defaultState.config, ...(data.config || {}) },
              days: data.days || {},
              customHolidays: data.customHolidays || {},
            };
            localStorage.setItem(getStorageKey(), JSON.stringify(state));
            renderAll();
          } else {
            // First login: migrate local state to Firestore
            state = loadState();
            docRef.set(state).catch(err => console.error("Errore migrazione:", err));
            renderAll();
          }
        });
      } else {
        authStatus.textContent = "Locale";
        loginBtn.style.display = "inline-block";
        logoutBtn.style.display = "none";
        state = loadState();
        renderAll();
      }
    });
  }

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      const dm = document.getElementById("dayModal");
      const am = document.getElementById("authModal");
      if (dm && !dm.hidden) dm.hidden = true;
      if (am && !am.hidden) am.hidden = true;
    }
  });

  // Init
  renderAll();
})();
