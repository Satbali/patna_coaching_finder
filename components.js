/**
 * PatnaPath - Pure UI Component Renderers
 * ---------------------------------------
 * Every function returns an HTML string from pure props — designed so you can
 * map each function 1-to-1 into a React JSX component later (e.g., InstituteCard.jsx).
 */

window.CoachingUI = (() => {
  const escapeHtml = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const getInitials = (name) => {
    const words = name
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .split(/\s+/)
      .filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  };

  const getIconSvg = (name) => {
    const icons = {
      compass:
        '<circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/>',
      sparkles:
        '<path d="M12 3l1.7 5.2a2 2 0 0 0 1.2 1.2L20 11l-5.1 1.6a2 2 0 0 0-1.2 1.2L12 19l-1.7-5.2a2 2 0 0 0-1.2-1.2L4 11l5.1-1.6a2 2 0 0 0 1.2-1.2L12 3z"/>',
      book:
        '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      atom:
        '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-45 12 12)"/>',
      "heart-pulse":
        '<path d="M19.5 12.6A5 5 0 0 0 12 6a5 5 0 0 0-7.5 6.6L12 20l7.5-7.4z"/><path d="M8 12h2l1.2-2.5L13 14l1-2h2"/>',
      briefcase:
        '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
      "message-circle":
        '<path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1-5.5A8.5 8.5 0 1 1 21 11.5z"/>',
      landmark:
        '<path d="M3 21h18"/><path d="M5 21V9l7-4 7 4v12"/><path d="M9 21v-6h6v6"/>',
      scale:
        '<path d="M12 3v18"/><path d="M5 7h14"/><path d="M6 7l-3 7h6l-3-7z"/><path d="M18 7l-3 7h6l-3-7z"/>',
      pin:
        '<path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
      heart:
        '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'
    };
    const path = icons[name] || icons.compass;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  };

  function CategoryChip({ category, active }) {
    return `
      <button
        type="button"
        class="cat-chip ${active ? "active" : ""}"
        data-category="${escapeHtml(category.id)}"
        title="${escapeHtml(category.description)}"
      >
        ${getIconSvg(category.icon)}
        <span>${escapeHtml(category.shortLabel)}</span>
      </button>
    `;
  }

  function AreaHubCard({ hub, count, active }) {
    return `
      <button
        type="button"
        class="area-hub-card ${active ? "active" : ""}"
        data-area-hub="${escapeHtml(hub.name)}"
      >
        <div class="area-hub-top">
          <span class="area-hub-name">${escapeHtml(hub.name)}</span>
          <span class="area-hub-count">${count}</span>
        </div>
        <span class="area-hub-tag">${escapeHtml(hub.tag)}</span>
      </button>
    `;
  }

  function InstituteCard({ inst, isSaved, isCompared }) {
    const sourceClass = inst.source === "Nextute" ? "badge-nextute" : "badge-edvizo";
    const visibleFacilities = inst.facilities.slice(0, 3);
    const extraFacilities = Math.max(0, inst.facilities.length - visibleFacilities.length);
    const feeIsMuted = inst.feeMin === null;
    const batchIsMuted = inst.batchSize === null;

    return `
      <article class="inst-card ${isCompared ? "is-compared" : ""}" style="--card-accent: ${escapeHtml(inst.accent)}">
        <div class="card-top">
          <div class="card-identity">
            <div class="card-avatar" aria-hidden="true">${escapeHtml(getInitials(inst.name))}</div>
            <div class="card-title-wrap">
              <h3 class="card-title">${escapeHtml(inst.name)}</h3>
              <div class="card-location">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
                <span>${escapeHtml(inst.area)}, Patna</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="bookmark-btn ${isSaved ? "saved" : ""}"
            data-toggle-save="${escapeHtml(inst.id)}"
            aria-label="${isSaved ? "Remove from saved" : "Save institute"}: ${escapeHtml(inst.name)}"
            aria-pressed="${isSaved ? "true" : "false"}"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>
            </svg>
          </button>
        </div>

        <div class="card-badges">
          <span class="badge ${sourceClass}">${escapeHtml(inst.source)}</span>
          <span class="badge badge-mode">${escapeHtml(inst.mode)}</span>
          ${inst.offer ? `<span class="badge badge-offer">${escapeHtml(inst.offer)}</span>` : ""}
        </div>

        <p class="card-summary">${escapeHtml(inst.summary)}</p>

        <div class="course-tags">
          ${inst.courses
            .slice(0, 4)
            .map((course) => `<span class="course-tag">${escapeHtml(course)}</span>`)
            .join("")}
        </div>

        <div class="card-metrics">
          <div class="metric-item">
            <span class="metric-label">Annual Fee</span>
            <span class="metric-value ${feeIsMuted ? "muted" : ""}">${escapeHtml(inst.feeLabel)}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">Batch Size</span>
            <span class="metric-value ${batchIsMuted ? "muted" : ""}">${escapeHtml(inst.batchLabel)}</span>
          </div>
        </div>

        <div class="facility-mini-row">
          ${
            visibleFacilities.length > 0
              ? visibleFacilities
                  .map((fac) => `<span class="facility-mini">${escapeHtml(fac)}</span>`)
                  .join("") +
                (extraFacilities > 0
                  ? `<span class="facility-mini more">+${extraFacilities} more</span>`
                  : "")
              : `<span class="facility-mini">Check directly for campus amenities</span>`
          }
        </div>

        <div class="card-actions">
          <button
            type="button"
            class="compare-toggle ${isCompared ? "active" : ""}"
            data-toggle-compare="${escapeHtml(inst.id)}"
            aria-pressed="${isCompared ? "true" : "false"}"
          >
            ${
              isCompared
                ? `<span>&#10003; Added to Compare</span>`
                : `<span>+ Compare</span>`
            }
          </button>

          <button
            type="button"
            class="btn-primary card-details-btn"
            data-open-detail="${escapeHtml(inst.id)}"
          >
            View Details
          </button>
        </div>
      </article>
    `;
  }

  function EmptyState() {
    return `
      <div class="empty-state">
        <div class="empty-state-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
        </div>
        <h3>No matching institutes found</h3>
        <p>Try removing one or two filters, switching the Patna locality, or searching a broader keyword like &ldquo;Foundation&rdquo; or &ldquo;Boring Road&rdquo;.</p>
        <button type="button" class="btn-primary" id="emptyResetBtn">Clear all filters</button>
      </div>
    `;
  }

  function DetailModalBody({ inst, isSaved, isCompared, submittedEnquiry }) {
    return `
      <div class="detail-hero">
        <div class="detail-avatar" style="background:${escapeHtml(inst.accent)}">${escapeHtml(getInitials(inst.name))}</div>
        <div>
          <p style="margin:0 0 6px;color:var(--ink-secondary);font-size:0.9rem;">
            <strong>${escapeHtml(inst.area)}, Patna</strong> &mdash; ${escapeHtml(inst.address)}
          </p>
          <div class="card-badges" style="margin-bottom:0;">
            <span class="badge badge-mode">${escapeHtml(inst.mode)}</span>
            <span class="badge badge-mode">${escapeHtml(inst.targetClasses)}</span>
            ${inst.offer ? `<span class="badge badge-offer">${escapeHtml(inst.offer)}</span>` : ""}
          </div>
        </div>
      </div>

      <p style="margin:0 0 18px;color:var(--ink-secondary);font-size:0.95rem;">${escapeHtml(inst.summary)}</p>

      <div class="detail-stats-grid">
        <div class="detail-stat-box">
          <span class="metric-label">Annual Fee</span>
          <div class="metric-value ${inst.feeMin === null ? "muted" : ""}">${escapeHtml(inst.feeLabel)}</div>
        </div>
        <div class="detail-stat-box">
          <span class="metric-label">Batch Size</span>
          <div class="metric-value ${inst.batchSize === null ? "muted" : ""}">${escapeHtml(inst.batchLabel)}</div>
        </div>
        <div class="detail-stat-box">
          <span class="metric-label">Reviews Note</span>
          <div class="metric-value muted" style="font-size:0.8rem;">${escapeHtml(inst.reviewNote)}</div>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:22px;">
        <button type="button" class="btn-secondary" data-toggle-save="${escapeHtml(inst.id)}">
          ${isSaved ? "&#9829; Saved in Shortlist" : "&#9825; Save to Shortlist"}
        </button>
        <button type="button" class="btn-secondary" data-toggle-compare="${escapeHtml(inst.id)}">
          ${isCompared ? "&#10003; Added to Compare" : "+ Add to Compare"}
        </button>
        <a
          class="btn-secondary"
          href="${escapeHtml(inst.sourceUrl)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          View on ${escapeHtml(inst.source)} &nearr;
        </a>
      </div>

      <div class="detail-section">
        <h3>Courses &amp; Subjects</h3>
        <div class="course-tags" style="margin-bottom:0;">
          ${inst.courses.map((c) => `<span class="course-tag">${escapeHtml(c)}</span>`).join("")}
          ${inst.subjects
            .filter((s) => !inst.courses.includes(s))
            .map((s) => `<span class="facility-mini">${escapeHtml(s)}</span>`)
            .join("")}
        </div>
      </div>

      <div class="detail-section">
        <h3>Highlights from ${escapeHtml(inst.source)}</h3>
        <ul class="highlight-list">
          ${inst.highlights
            .map(
              (h) => `
              <li>
                <span class="highlight-check" aria-hidden="true">&#10003;</span>
                <span>${escapeHtml(h)}</span>
              </li>`
            )
            .join("")}
        </ul>
      </div>

      <div class="detail-section">
        <h3>Listed Facilities</h3>
        ${
          inst.facilities.length > 0
            ? `<div class="facilities-detail-grid">${inst.facilities
                .map((f) => `<span class="course-tag">${escapeHtml(f)}</span>`)
                .join("")}</div>`
            : `<p class="section-hint">Facility details were not listed on the source snippet. Please ask the centre during your visit.</p>`
        }
      </div>

      <div class="enquiry-box">
        <h3 style="margin:0 0 4px;font-family:var(--font-display);font-size:1rem;">Request a Demo Class / Fee Enquiry</h3>
        <p style="margin:0;font-size:0.81rem;color:var(--ink-secondary);">
          Interactive demo form: saves your request locally in this browser (no data is sent to any server).
        </p>
        ${
          submittedEnquiry
            ? `<div class="enquiry-success">
                Enquiry saved locally for <strong>${escapeHtml(submittedEnquiry.studentName)}</strong> (${escapeHtml(submittedEnquiry.studentClass)}).
                Visit <a href="${escapeHtml(inst.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(inst.source)}</a> for official admission submission.
              </div>`
            : `
            <form id="detailEnquiryForm" data-inst-id="${escapeHtml(inst.id)}">
              <div class="enquiry-grid">
                <div class="form-field">
                  <label for="enqName">Student Name</label>
                  <input id="enqName" name="studentName" type="text" required placeholder="e.g., Aarav Kumar" />
                </div>
                <div class="form-field">
                  <label for="enqClass">Class / Target Exam</label>
                  <input id="enqClass" name="studentClass" type="text" required placeholder="e.g., Class 9 Foundation" />
                </div>
                <div class="form-field">
                  <label for="enqPhone">Parent Contact (optional)</label>
                  <input id="enqPhone" name="phone" type="tel" placeholder="Demo only — stored locally" />
                </div>
                <div class="form-field">
                  <label for="enqPref">Preferred Mode</label>
                  <select id="enqPref" name="preferredMode">
                    <option value="Offline Visit">Offline Visit</option>
                    <option value="Demo Class">Demo Class</option>
                    <option value="Fee Details">Fee Details</option>
                  </select>
                </div>
                <div class="form-field full">
                  <button type="submit" class="btn-primary" style="width:100%;">Save Demo Enquiry</button>
                </div>
              </div>
            </form>`
        }
      </div>
    `;
  }

  function CompareTable({ institutes }) {
    if (!institutes.length) {
      return `
        <div class="empty-state" style="border:none;padding:36px 16px;">
          <h3>Pick up to 3 coaching centres to compare</h3>
          <p>Click <strong>&ldquo;+ Compare&rdquo;</strong> on any institute card to compare yearly fees, batch sizes, localities, and facilities side by side.</p>
          <button type="button" class="btn-primary" data-close-modal="compareModal">Browse Institutes</button>
        </div>
      `;
    }

    const allFacilities = Array.from(
      new Set(institutes.flatMap((inst) => inst.facilities))
    );

    return `
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th class="row-label">Institute</th>
              ${institutes
                .map(
                  (inst) => `
                  <th>
                    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                      <div>
                        <div style="color:var(--ink);margin-bottom:4px;">${escapeHtml(inst.name)}</div>
                        <span class="badge ${inst.source === "Nextute" ? "badge-nextute" : "badge-edvizo"}">${escapeHtml(inst.source)}</span>
                      </div>
                      <button type="button" class="text-reset-btn" data-toggle-compare="${escapeHtml(inst.id)}" title="Remove from comparison">Remove</button>
                    </div>
                  </th>`
                )
                .join("")}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th class="row-label">Locality</th>
              ${institutes.map((i) => `<td><strong>${escapeHtml(i.area)}</strong><div style="font-size:0.78rem;color:var(--ink-muted);margin-top:2px;">${escapeHtml(i.address)}</div></td>`).join("")}
            </tr>
            <tr>
              <th class="row-label">Courses</th>
              ${institutes.map((i) => `<td>${i.courses.map((c) => `<span class="course-tag" style="display:inline-block;margin:0 4px 4px 0;">${escapeHtml(c)}</span>`).join("")}</td>`).join("")}
            </tr>
            <tr>
              <th class="row-label">Class Mode</th>
              ${institutes.map((i) => `<td>${escapeHtml(i.mode)}</td>`).join("")}
            </tr>
            <tr>
              <th class="row-label">Annual Fee</th>
              ${institutes.map((i) => `<td><strong class="${i.feeMin === null ? "muted" : ""}">${escapeHtml(i.feeLabel)}</strong></td>`).join("")}
            </tr>
            <tr>
              <th class="row-label">Batch Size</th>
              ${institutes.map((i) => `<td>${escapeHtml(i.batchLabel)}</td>`).join("")}
            </tr>
            <tr>
              <th class="row-label">Offers / Note</th>
              ${institutes.map((i) => `<td>${i.offer ? `<span class="badge badge-offer">${escapeHtml(i.offer)}</span>` : `<span class="no-mark">${escapeHtml(i.reviewNote)}</span>`}</td>`).join("")}
            </tr>
            ${allFacilities
              .map(
                (fac) => `
                <tr>
                  <th class="row-label">${escapeHtml(fac)}</th>
                  ${institutes
                    .map((i) =>
                      i.facilities.includes(fac)
                        ? `<td><span class="yes-mark">&#10003; Available</span></td>`
                        : `<td><span class="no-mark">&mdash; Not listed</span></td>`
                    )
                    .join("")}
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function ShortlistContent({ savedInstitutes, compareIds }) {
    if (!savedInstitutes.length) {
      return `
        <div class="empty-state" style="border:none;padding:40px 12px;">
          <h3>No saved institutes yet</h3>
          <p>Tap the heart icon on any institute card to build your personal shortlist for Patna coaching centres.</p>
          <button type="button" class="btn-primary" data-close-modal="shortlistDrawer">Explore Listings</button>
        </div>
      `;
    }

    return savedInstitutes
      .map(
        (inst) => `
        <div class="shortlist-item">
          <div class="shortlist-info">
            <h4>${escapeHtml(inst.name)}</h4>
            <p>${escapeHtml(inst.area)}, Patna &bull; ${escapeHtml(inst.feeLabel)}</p>
            <div class="shortlist-actions">
              <button type="button" class="pill-btn" data-open-detail="${escapeHtml(inst.id)}">View Details</button>
              <button type="button" class="pill-btn ${compareIds.includes(inst.id) ? "active" : ""}" data-toggle-compare="${escapeHtml(inst.id)}">
                ${compareIds.includes(inst.id) ? "&#10003; Comparing" : "+ Compare"}
              </button>
              <button type="button" class="pill-btn" data-toggle-save="${escapeHtml(inst.id)}" style="color:var(--accent-rose);">Remove</button>
            </div>
          </div>
          <span class="badge ${inst.source === "Nextute" ? "badge-nextute" : "badge-edvizo"}">${escapeHtml(inst.source)}</span>
        </div>`
      )
      .join("");
  }

  function HelperQuizBody({ draft, localities }) {
    const goalOptions = [
      { id: "foundation", title: "Foundation & Olympiads", desc: "Classes 6–10 early prep" },
      { id: "boards", title: "School & Board Exams", desc: "Class 9–12 CBSE / BSEB" },
      { id: "jee", title: "JEE (Engineering)", desc: "Physics, Chemistry, Math" },
      { id: "neet", title: "NEET (Medical)", desc: "Physics, Chemistry, Biology" },
      { id: "commerce", title: "Commerce, CUET & CA", desc: "Accounts, Econ, Business" },
      { id: "language", title: "Spoken English", desc: "Fluency, confidence & IELTS" }
    ];

    const budgetOptions = [
      { id: "all", title: "Show all budgets", desc: "Include institutes with unlisted fees" },
      { id: "under-15k", title: "Under ₹15k / year", desc: "Most budget-friendly" },
      { id: "15k-30k", title: "₹15k – ₹30k / year", desc: "Great for school & boards" },
      { id: "30k-60k", title: "₹30k – ₹60k / year", desc: "Mid-range JEE/NEET/prep" },
      { id: "60k-1l", title: "₹60k – ₹1L / year", desc: "Full-year intensive batches" }
    ];

    return `
      <form id="quizForm">
        <div>
          <span class="quiz-step-label">Step 1 of 3</span>
          <h3 class="quiz-question">What are you looking to learn?</h3>
          <div class="quiz-options">
            ${goalOptions
              .map(
                (opt) => `
                <button
                  type="button"
                  class="quiz-option ${draft.category === opt.id ? "selected" : ""}"
                  data-quiz-category="${escapeHtml(opt.id)}"
                >
                  <strong>${escapeHtml(opt.title)}</strong>
                  <span>${escapeHtml(opt.desc)}</span>
                </button>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <span class="quiz-step-label">Step 2 of 3</span>
          <h3 class="quiz-question">Which area of Patna is easiest to reach?</h3>
          <select id="quizAreaSelect" class="filter-select" style="margin-bottom:20px;">
            <option value="all" ${draft.area === "all" ? "selected" : ""}>Any area in Patna</option>
            ${localities
              .map(
                (loc) =>
                  `<option value="${escapeHtml(loc)}" ${draft.area === loc ? "selected" : ""}>${escapeHtml(loc)}</option>`
              )
              .join("")}
          </select>
        </div>

        <div>
          <span class="quiz-step-label">Step 3 of 3</span>
          <h3 class="quiz-question">What yearly fee budget works best?</h3>
          <div class="quiz-options">
            ${budgetOptions
              .map(
                (opt) => `
                <button
                  type="button"
                  class="quiz-option ${draft.feeRange === opt.id ? "selected" : ""}"
                  data-quiz-fee="${escapeHtml(opt.id)}"
                >
                  <strong>${escapeHtml(opt.title)}</strong>
                  <span>${escapeHtml(opt.desc)}</span>
                </button>`
              )
              .join("")}
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn-secondary" data-close-modal="quizModal">Cancel</button>
          <button type="submit" class="btn-primary">Show My Matches &rarr;</button>
        </div>
      </form>
    `;
  }

  return {
    escapeHtml,
    CategoryChip,
    AreaHubCard,
    InstituteCard,
    EmptyState,
    DetailModalBody,
    CompareTable,
    ShortlistContent,
    HelperQuizBody
  };
})();
