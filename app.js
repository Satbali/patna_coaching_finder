/**
 * PatnaPath - Application State & Interaction Controller
 * ------------------------------------------------------
 * Structured around a single unidirectional state object + pure render pass,
 * mirroring React's `useState` / `useMemo` / `useEffect` pattern for easy migration.
 */

(() => {
  const {
    CATEGORIES,
    FEE_RANGES,
    FACILITY_LIST,
    AREA_HUBS,
    INSTITUTES,
    LOCALITIES,
    localityCounts
  } = window.CoachingData;
  const UI = window.CoachingUI;

  const STORAGE_KEYS = {
    saved: "patnapath_saved_v1",
    compare: "patnapath_compare_v1",
    enquiries: "patnapath_enquiries_v1"
  };

  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private mode issues
    }
  }

  // Single state store (becomes React state / context later)
  const state = {
    search: "",
    category: "all",
    area: "all",
    source: "all",
    mode: "all",
    feeRange: "all",
    kidFriendlyOnly: false,
    facilities: [],
    sort: "recommended",
    savedIds: readStorage(STORAGE_KEYS.saved, []),
    compareIds: readStorage(STORAGE_KEYS.compare, []).slice(0, 3),
    enquiries: readStorage(STORAGE_KEYS.enquiries, {}),
    activeDetailId: null,
    quizDraft: {
      category: "foundation",
      area: "all",
      feeRange: "all"
    }
  };

  // DOM Cache
  const els = {
    brandHomeBtn: document.getElementById("brandHomeBtn"),
    searchForm: document.getElementById("searchForm"),
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    heroAreaSelect: document.getElementById("heroAreaSelect"),
    quickCategories: document.getElementById("quickCategories"),
    areaHubsRow: document.getElementById("areaHubsRow"),
    clearAreaHubBtn: document.getElementById("clearAreaHubBtn"),
    statInstitutes: document.getElementById("statInstitutes"),
    statAreas: document.getElementById("statAreas"),
    statSchool: document.getElementById("statSchool"),

    filtersPanel: document.getElementById("filtersPanel"),
    filterBackdrop: document.getElementById("filterBackdrop"),
    openFiltersMobileBtn: document.getElementById("openFiltersMobileBtn"),
    closeFiltersMobileBtn: document.getElementById("closeFiltersMobileBtn"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    kidFriendlyToggle: document.getElementById("kidFriendlyToggle"),
    sourceFilterPills: document.getElementById("sourceFilterPills"),
    sidebarAreaSelect: document.getElementById("sidebarAreaSelect"),
    modeFilterPills: document.getElementById("modeFilterPills"),
    feeRangeSelect: document.getElementById("feeRangeSelect"),
    facilityChecks: document.getElementById("facilityChecks"),

    resultsCount: document.getElementById("resultsCount"),
    sortSelect: document.getElementById("sortSelect"),
    activeChips: document.getElementById("activeChips"),
    cardsGrid: document.getElementById("cardsGrid"),

    compareTray: document.getElementById("compareTray"),
    trayNames: document.getElementById("trayNames"),
    trayCompareBtn: document.getElementById("trayCompareBtn"),
    trayClearBtn: document.getElementById("trayClearBtn"),

    navCompareCount: document.getElementById("navCompareCount"),
    navSavedCount: document.getElementById("navSavedCount"),
    openCompareNavBtn: document.getElementById("openCompareNavBtn"),
    openShortlistBtn: document.getElementById("openShortlistBtn"),
    openQuizBtn: document.getElementById("openQuizBtn"),
    openQuizHeroBtn: document.getElementById("openQuizHeroBtn"),

    detailModal: document.getElementById("detailModal"),
    detailModalSourceBadge: document.getElementById("detailModalSourceBadge"),
    detailModalTitle: document.getElementById("detailModalTitle"),
    detailModalBody: document.getElementById("detailModalBody"),

    compareModal: document.getElementById("compareModal"),
    compareModalBody: document.getElementById("compareModalBody"),

    quizModal: document.getElementById("quizModal"),
    quizModalBody: document.getElementById("quizModalBody"),

    shortlistDrawer: document.getElementById("shortlistDrawer"),
    shortlistBody: document.getElementById("shortlistBody"),

    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("visible");
    }, 2400);
  }

  function openModal(modalEl) {
    modalEl.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalEl) {
    modalEl.classList.remove("open");
    const anyOpen = document.querySelector(".modal-backdrop.open");
    if (!anyOpen) document.body.style.overflow = "";
  }

  function setMobileFiltersOpen(isOpen) {
    els.filtersPanel.classList.toggle("open", isOpen);
    els.filterBackdrop.classList.toggle("open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  function populateStaticControls() {
    // Hero stats
    els.statInstitutes.textContent = String(INSTITUTES.length);
    els.statAreas.textContent = String(LOCALITIES.length);
    els.statSchool.textContent = String(INSTITUTES.filter((i) => i.kidFriendly).length);

    // Locality selects (Hero + Sidebar)
    const areaOptions = [
      `<option value="all">All Patna Areas (${INSTITUTES.length})</option>`,
      ...LOCALITIES.map(
        (loc) =>
          `<option value="${UI.escapeHtml(loc)}">${UI.escapeHtml(loc)} (${localityCounts[loc]})</option>`
      )
    ].join("");
    els.heroAreaSelect.innerHTML = areaOptions;
    els.sidebarAreaSelect.innerHTML = areaOptions;

    // Fee ranges
    els.feeRangeSelect.innerHTML = FEE_RANGES.map(
      (r) => `<option value="${UI.escapeHtml(r.id)}">${UI.escapeHtml(r.label)}</option>`
    ).join("");

    // Facilities checkboxes
    els.facilityChecks.innerHTML = FACILITY_LIST.map(
      (fac) => `
      <label class="check-row">
        <input type="checkbox" value="${UI.escapeHtml(fac)}" data-facility-check />
        <span>${UI.escapeHtml(fac)}</span>
      </label>`
    ).join("");
  }

  function matchesFeeRange(inst, rangeId) {
    if (rangeId === "all") return true;
    if (rangeId === "unlisted") return inst.feeMin === null;
    const range = FEE_RANGES.find((r) => r.id === rangeId);
    if (!range || inst.feeMin === null) return false;
    // Overlap check between [inst.feeMin, inst.feeMax] and [range.min, range.max]
    return inst.feeMin <= range.max && inst.feeMax >= range.min;
  }

  function getFilteredInstitutes() {
    const query = state.search.trim().toLowerCase();

    const filtered = INSTITUTES.filter((inst) => {
      if (state.kidFriendlyOnly && !inst.kidFriendly) return false;
      if (state.category !== "all" && !inst.categories.includes(state.category)) return false;
      if (state.area !== "all" && inst.area !== state.area) return false;
      if (state.source !== "all" && inst.source !== state.source) return false;
      if (state.mode !== "all" && inst.mode !== state.mode) return false;
      if (!matchesFeeRange(inst, state.feeRange)) return false;

      if (state.facilities.length > 0) {
        const hasAll = state.facilities.every((f) => inst.facilities.includes(f));
        if (!hasAll) return false;
      }

      if (query) {
        const haystack = [
          inst.name,
          inst.area,
          inst.address,
          inst.source,
          inst.mode,
          inst.summary,
          inst.targetClasses,
          ...inst.courses,
          ...inst.subjects,
          ...inst.facilities
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    // Sort
    return filtered.sort((a, b) => {
      switch (state.sort) {
        case "kids-first":
          if (a.kidFriendly !== b.kidFriendly) return a.kidFriendly ? -1 : 1;
          return (a.batchSize ?? 999) - (b.batchSize ?? 999);
        case "fee-low":
          if (a.feeMin === null && b.feeMin === null) return a.name.localeCompare(b.name);
          if (a.feeMin === null) return 1;
          if (b.feeMin === null) return -1;
          return a.feeMin - b.feeMin;
        case "fee-high":
          if (a.feeMax === null && b.feeMax === null) return a.name.localeCompare(b.name);
          if (a.feeMax === null) return 1;
          if (b.feeMax === null) return -1;
          return b.feeMax - a.feeMax;
        case "batch-small":
          if (a.batchSize === null && b.batchSize === null) return a.name.localeCompare(b.name);
          if (a.batchSize === null) return 1;
          if (b.batchSize === null) return -1;
          return a.batchSize - b.batchSize;
        case "name-az":
          return a.name.localeCompare(b.name);
        case "recommended":
        default: {
          // Prioritize kid-friendly institutes with rich published fee/facility data
          const score = (i) =>
            (i.kidFriendly ? 20 : 0) +
            (i.feeMin !== null ? 15 : 0) +
            Math.min(i.facilities.length * 2, 14) +
            (i.offer ? 5 : 0);
          return score(b) - score(a) || a.name.localeCompare(b.name);
        }
      }
    });
  }

  function renderActiveChips() {
    const chips = [];
    if (state.search.trim()) {
      chips.push({ key: "search", label: `Search: "${state.search.trim()}"` });
    }
    if (state.category !== "all") {
      const cat = CATEGORIES.find((c) => c.id === state.category);
      chips.push({ key: "category", label: `Course: ${cat ? cat.shortLabel : state.category}` });
    }
    if (state.area !== "all") {
      chips.push({ key: "area", label: `Area: ${state.area}` });
    }
    if (state.source !== "all") {
      chips.push({ key: "source", label: `Source: ${state.source}` });
    }
    if (state.mode !== "all") {
      chips.push({ key: "mode", label: `Mode: ${state.mode}` });
    }
    if (state.feeRange !== "all") {
      const fee = FEE_RANGES.find((r) => r.id === state.feeRange);
      chips.push({ key: "feeRange", label: fee ? fee.label : state.feeRange });
    }
    if (state.kidFriendlyOnly) {
      chips.push({ key: "kidFriendlyOnly", label: "School & Kids Focus" });
    }
    state.facilities.forEach((fac) => {
      chips.push({ key: `facility:${fac}`, label: fac });
    });

    if (!chips.length) {
      els.activeChips.innerHTML = "";
      return;
    }

    els.activeChips.innerHTML =
      chips
        .map(
          (c) => `
          <span class="active-chip">
            ${UI.escapeHtml(c.label)}
            <button type="button" data-remove-chip="${UI.escapeHtml(c.key)}" aria-label="Remove filter ${UI.escapeHtml(c.label)}">&times;</button>
          </span>`
        )
        .join("") +
      `<button type="button" class="text-reset-btn" id="inlineResetBtn">Clear all</button>`;
  }

  function renderCompareTray() {
    const selected = state.compareIds
      .map((id) => INSTITUTES.find((i) => i.id === id))
      .filter(Boolean);

    els.navCompareCount.textContent = String(selected.length);
    els.navSavedCount.textContent = String(state.savedIds.length);

    if (!selected.length) {
      els.compareTray.classList.remove("visible");
      return;
    }

    els.trayNames.innerHTML = selected
      .map(
        (inst) => `
        <span class="tray-pill">
          ${UI.escapeHtml(inst.name)}
          <button type="button" data-toggle-compare="${UI.escapeHtml(inst.id)}" aria-label="Remove ${UI.escapeHtml(inst.name)}">&times;</button>
        </span>`
      )
      .join("");
    els.trayCompareBtn.textContent = `Compare (${selected.length}/3)`;
    els.compareTray.classList.add("visible");
  }

  function syncControlsFromState() {
    els.searchInput.value = state.search;
    els.searchClearBtn.classList.toggle("visible", state.search.length > 0);
    els.heroAreaSelect.value = state.area;
    els.sidebarAreaSelect.value = state.area;
    els.feeRangeSelect.value = state.feeRange;
    els.kidFriendlyToggle.checked = state.kidFriendlyOnly;
    els.sortSelect.value = state.sort;
    els.clearAreaHubBtn.hidden = state.area === "all";

    els.sourceFilterPills.querySelectorAll("[data-source]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.source === state.source);
    });
    els.modeFilterPills.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === state.mode);
    });
    els.facilityChecks.querySelectorAll("[data-facility-check]").forEach((cb) => {
      cb.checked = state.facilities.includes(cb.value);
    });
  }

  function render() {
    syncControlsFromState();

    // Quick category chips
    els.quickCategories.innerHTML = CATEGORIES.map((category) =>
      UI.CategoryChip({ category, active: state.category === category.id })
    ).join("");

    // Area hub strip
    els.areaHubsRow.innerHTML = AREA_HUBS.map((hub) =>
      UI.AreaHubCard({
        hub,
        count: localityCounts[hub.name] || 0,
        active: state.area === hub.name
      })
    ).join("");

    // Filtered results
    const results = getFilteredInstitutes();
    els.resultsCount.innerHTML = `Showing <span>${results.length}</span> ${results.length === 1 ? "institute" : "institutes"}`;

    renderActiveChips();

    if (!results.length) {
      els.cardsGrid.innerHTML = UI.EmptyState();
    } else {
      els.cardsGrid.innerHTML = results
        .map((inst) =>
          UI.InstituteCard({
            inst,
            isSaved: state.savedIds.includes(inst.id),
            isCompared: state.compareIds.includes(inst.id)
          })
        )
        .join("");
    }

    renderCompareTray();

    // Refresh open modal views if visible
    if (els.compareModal.classList.contains("open")) {
      const selected = state.compareIds
        .map((id) => INSTITUTES.find((i) => i.id === id))
        .filter(Boolean);
      els.compareModalBody.innerHTML = UI.CompareTable({ institutes: selected });
    }
    if (els.shortlistDrawer.classList.contains("open")) {
      const saved = state.savedIds
        .map((id) => INSTITUTES.find((i) => i.id === id))
        .filter(Boolean);
      els.shortlistBody.innerHTML = UI.ShortlistContent({
        savedInstitutes: saved,
        compareIds: state.compareIds
      });
    }
    if (els.detailModal.classList.contains("open") && state.activeDetailId) {
      renderDetailModal(state.activeDetailId, false);
    }
  }

  function renderDetailModal(instId, shouldOpen = true) {
    const inst = INSTITUTES.find((i) => i.id === instId);
    if (!inst) return;
    state.activeDetailId = instId;

    els.detailModalTitle.textContent = inst.name;
    els.detailModalSourceBadge.textContent = `Sourced from ${inst.source}`;
    els.detailModalSourceBadge.className = `badge ${inst.source === "Nextute" ? "badge-nextute" : "badge-edvizo"}`;
    els.detailModalBody.innerHTML = UI.DetailModalBody({
      inst,
      isSaved: state.savedIds.includes(inst.id),
      isCompared: state.compareIds.includes(inst.id),
      submittedEnquiry: state.enquiries[inst.id] || null
    });

    if (shouldOpen) openModal(els.detailModal);
  }

  function resetAllFilters() {
    state.search = "";
    state.category = "all";
    state.area = "all";
    state.source = "all";
    state.mode = "all";
    state.feeRange = "all";
    state.kidFriendlyOnly = false;
    state.facilities = [];
    state.sort = "recommended";
    render();
    showToast("All filters reset");
  }

  function toggleSaved(instId) {
    const inst = INSTITUTES.find((i) => i.id === instId);
    if (!inst) return;
    const idx = state.savedIds.indexOf(instId);
    if (idx === -1) {
      state.savedIds = [...state.savedIds, instId];
      showToast(`Saved ${inst.name}`);
    } else {
      state.savedIds = state.savedIds.filter((id) => id !== instId);
      showToast(`Removed ${inst.name} from Saved`);
    }
    writeStorage(STORAGE_KEYS.saved, state.savedIds);
    render();
  }

  function toggleCompare(instId) {
    const inst = INSTITUTES.find((i) => i.id === instId);
    if (!inst) return;
    if (state.compareIds.includes(instId)) {
      state.compareIds = state.compareIds.filter((id) => id !== instId);
      showToast(`Removed ${inst.name} from compare`);
    } else {
      if (state.compareIds.length >= 3) {
        showToast("You can compare up to 3 institutes at once");
        return;
      }
      state.compareIds = [...state.compareIds, instId];
      showToast(`Added ${inst.name} to compare (${state.compareIds.length}/3)`);
    }
    writeStorage(STORAGE_KEYS.compare, state.compareIds);
    render();
  }

  function scrollToResults() {
    document.getElementById("directory").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bindEvents() {
    // Search form
    els.searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.search = els.searchInput.value;
      state.area = els.heroAreaSelect.value;
      render();
      scrollToResults();
    });

    els.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      els.searchClearBtn.classList.toggle("visible", state.search.length > 0);
      render();
    });

    els.searchClearBtn.addEventListener("click", () => {
      state.search = "";
      render();
      els.searchInput.focus();
    });

    els.heroAreaSelect.addEventListener("change", (e) => {
      state.area = e.target.value;
      render();
    });

    els.sidebarAreaSelect.addEventListener("change", (e) => {
      state.area = e.target.value;
      render();
    });

    els.clearAreaHubBtn.addEventListener("click", () => {
      state.area = "all";
      render();
    });

    els.feeRangeSelect.addEventListener("change", (e) => {
      state.feeRange = e.target.value;
      render();
    });

    els.kidFriendlyToggle.addEventListener("change", (e) => {
      state.kidFriendlyOnly = e.target.checked;
      render();
    });

    els.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      render();
    });

    els.resetFiltersBtn.addEventListener("click", resetAllFilters);

    els.brandHomeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Mobile filter drawer
    els.openFiltersMobileBtn.addEventListener("click", () => setMobileFiltersOpen(true));
    els.closeFiltersMobileBtn.addEventListener("click", () => setMobileFiltersOpen(false));
    els.filterBackdrop.addEventListener("click", () => setMobileFiltersOpen(false));

    // Source pills
    els.sourceFilterPills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-source]");
      if (!btn) return;
      state.source = btn.dataset.source;
      render();
    });

    // Mode pills
    els.modeFilterPills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mode]");
      if (!btn) return;
      state.mode = btn.dataset.mode;
      render();
    });

    // Facilities checkboxes
    els.facilityChecks.addEventListener("change", (e) => {
      const cb = e.target.closest("[data-facility-check]");
      if (!cb) return;
      if (cb.checked) {
        if (!state.facilities.includes(cb.value)) {
          state.facilities = [...state.facilities, cb.value];
        }
      } else {
        state.facilities = state.facilities.filter((f) => f !== cb.value);
      }
      render();
    });

    // Compare tray buttons
    els.trayCompareBtn.addEventListener("click", () => {
      const selected = state.compareIds
        .map((id) => INSTITUTES.find((i) => i.id === id))
        .filter(Boolean);
      els.compareModalBody.innerHTML = UI.CompareTable({ institutes: selected });
      openModal(els.compareModal);
    });

    els.trayClearBtn.addEventListener("click", () => {
      state.compareIds = [];
      writeStorage(STORAGE_KEYS.compare, state.compareIds);
      render();
    });

    els.openCompareNavBtn.addEventListener("click", () => {
      const selected = state.compareIds
        .map((id) => INSTITUTES.find((i) => i.id === id))
        .filter(Boolean);
      els.compareModalBody.innerHTML = UI.CompareTable({ institutes: selected });
      openModal(els.compareModal);
    });

    els.openShortlistBtn.addEventListener("click", () => {
      const saved = state.savedIds
        .map((id) => INSTITUTES.find((i) => i.id === id))
        .filter(Boolean);
      els.shortlistBody.innerHTML = UI.ShortlistContent({
        savedInstitutes: saved,
        compareIds: state.compareIds
      });
      openModal(els.shortlistDrawer);
    });

    const openQuiz = () => {
      state.quizDraft = {
        category: state.category === "all" ? "foundation" : state.category,
        area: state.area,
        feeRange: state.feeRange === "unlisted" ? "all" : state.feeRange
      };
      els.quizModalBody.innerHTML = UI.HelperQuizBody({
        draft: state.quizDraft,
        localities: LOCALITIES
      });
      openModal(els.quizModal);
    };

    els.openQuizBtn.addEventListener("click", openQuiz);
    els.openQuizHeroBtn.addEventListener("click", openQuiz);

    // Global delegated click handling
    document.addEventListener("click", (e) => {
      const catBtn = e.target.closest("[data-category]");
      if (catBtn) {
        state.category = catBtn.dataset.category;
        render();
        return;
      }

      const hubBtn = e.target.closest("[data-area-hub]");
      if (hubBtn) {
        const chosen = hubBtn.dataset.areaHub;
        state.area = state.area === chosen ? "all" : chosen;
        render();
        scrollToResults();
        return;
      }

      const saveBtn = e.target.closest("[data-toggle-save]");
      if (saveBtn) {
        toggleSaved(saveBtn.dataset.toggleSave);
        return;
      }

      const cmpBtn = e.target.closest("[data-toggle-compare]");
      if (cmpBtn) {
        toggleCompare(cmpBtn.dataset.toggleCompare);
        return;
      }

      const detailBtn = e.target.closest("[data-open-detail]");
      if (detailBtn) {
        closeModal(els.shortlistDrawer);
        renderDetailModal(detailBtn.dataset.openDetail, true);
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        const modal = document.getElementById(closeBtn.dataset.closeModal);
        if (modal) closeModal(modal);
        return;
      }

      const chipRemove = e.target.closest("[data-remove-chip]");
      if (chipRemove) {
        const key = chipRemove.dataset.removeChip;
        if (key === "search") state.search = "";
        else if (key === "category") state.category = "all";
        else if (key === "area") state.area = "all";
        else if (key === "source") state.source = "all";
        else if (key === "mode") state.mode = "all";
        else if (key === "feeRange") state.feeRange = "all";
        else if (key === "kidFriendlyOnly") state.kidFriendlyOnly = false;
        else if (key.startsWith("facility:")) {
          const fac = key.slice("facility:".length);
          state.facilities = state.facilities.filter((f) => f !== fac);
        }
        render();
        return;
      }

      if (e.target.closest("#emptyResetBtn") || e.target.closest("#inlineResetBtn")) {
        resetAllFilters();
        return;
      }

      const quizCat = e.target.closest("[data-quiz-category]");
      if (quizCat) {
        state.quizDraft.category = quizCat.dataset.quizCategory;
        els.quizModalBody.querySelectorAll("[data-quiz-category]").forEach((b) => {
          b.classList.toggle("selected", b.dataset.quizCategory === state.quizDraft.category);
        });
        return;
      }

      const quizFee = e.target.closest("[data-quiz-fee]");
      if (quizFee) {
        state.quizDraft.feeRange = quizFee.dataset.quizFee;
        els.quizModalBody.querySelectorAll("[data-quiz-fee]").forEach((b) => {
          b.classList.toggle("selected", b.dataset.quizFee === state.quizDraft.feeRange);
        });
        return;
      }

      // Clicking modal backdrop closes it
      if (e.target.classList.contains("modal-backdrop")) {
        closeModal(e.target);
      }
    });

    // Quiz form & Enquiry form submit delegation
    document.addEventListener("submit", (e) => {
      if (e.target.id === "quizForm") {
        e.preventDefault();
        const areaSelect = document.getElementById("quizAreaSelect");
        state.category = state.quizDraft.category;
        state.area = areaSelect ? areaSelect.value : "all";
        state.feeRange = state.quizDraft.feeRange;
        state.kidFriendlyOnly = false;
        closeModal(els.quizModal);
        render();
        scrollToResults();
        showToast("Showing your matched coaching options!");
      }

      if (e.target.id === "detailEnquiryForm") {
        e.preventDefault();
        const instId = e.target.dataset.instId;
        const fd = new FormData(e.target);
        const record = {
          studentName: String(fd.get("studentName") || "").trim(),
          studentClass: String(fd.get("studentClass") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          preferredMode: String(fd.get("preferredMode") || "Offline Visit"),
          savedAt: new Date().toISOString()
        };
        state.enquiries[instId] = record;
        writeStorage(STORAGE_KEYS.enquiries, state.enquiries);
        renderDetailModal(instId, false);
        showToast("Demo enquiry saved locally!");
      }
    });

    // Escape key closes open modal / mobile filter drawer
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      document.querySelectorAll(".modal-backdrop.open").forEach((m) => closeModal(m));
      setMobileFiltersOpen(false);
    });
  }

  // Boot
  populateStaticControls();
  bindEvents();
  render();
})();
