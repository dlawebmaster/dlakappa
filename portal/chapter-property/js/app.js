/* ===================================================================
   app.js — Main Application Controller
   Chapter Property Accountability Training
   =================================================================== */
'use strict';

const App = (() => {
  // Current state
  let _currentView = 'landing';
  let _currentModule = null;
  let _currentSlide = 0;
  let _kcState = {};       // tracks KC answers per module
  let _interactionDone = {}; // tracks which interactions are completed

  // ----------------------------------------------------------------
  // Initialization
  // ----------------------------------------------------------------
  function init() {
    Progress.load();
    _currentView = 'landing';
  }

  // ----------------------------------------------------------------
  // Panel Management (Rise-style two-pane)
  // ----------------------------------------------------------------
  function showPanel(panelId) {
    /* Hosted in the DLA Course Player: the player's course page replaces the old overview */
    if (window.__cpHost && panelId === 'overview' && !window.__cpHost.drawing) { window.__cpHost.home(); return; }
    // Hide all panels
    document.querySelectorAll('.course-panel').forEach(p => {
      p.classList.remove('active');
      p.setAttribute('aria-hidden', 'true');
    });

    // Show target panel
    const panel = document.getElementById('panel-' + panelId);
    if (panel) {
      panel.classList.add('active');
      panel.removeAttribute('aria-hidden');
    }

    _currentView = panelId;

    // Scroll the right content to top on panel change
    const main = document.getElementById('course-main');
    if (main) main.scrollTop = 0;

    // Update sidebar active highlights
    updateSidebarActive(panelId);

    // Always refresh sidebar progress + nav items
    updateSidebarProgress();

    // Panel-specific actions
    if (panelId === 'overview') renderOverviewCTA();
    if (panelId === 'certificate') renderCertificate();
  }

  // ----------------------------------------------------------------
  // View Management (thin wrapper for backward compat)
  // ----------------------------------------------------------------
  function showView(viewId) {
    if (viewId === 'landing') {
      // Return to landing (reset screen)
      const courseApp = document.getElementById('course-app');
      if (courseApp) {
        courseApp.classList.add('hidden');
        courseApp.setAttribute('aria-hidden', 'true');
      }
      const landing = document.getElementById('view-landing');
      if (landing) landing.style.display = '';
      _currentView = 'landing';
      return;
    }
    // Map legacy view IDs to panel IDs
    const panelMap = {
      menu: 'overview',
      module: 'module',
      assessment: 'assessment',
      results: 'results',
      certificate: 'certificate',
    };
    showPanel(panelMap[viewId] || viewId);
  }

  // ----------------------------------------------------------------
  // Sidebar Rendering
  // ----------------------------------------------------------------
  function updateSidebarActive(panelId) {
    // Remove all active states
    document.querySelectorAll('.cs-item').forEach(el => {
      el.classList.remove('cs-item--active');
      el.removeAttribute('aria-current');
    });

    // Determine which sidebar item to activate
    let targetId = 'cs-overview';
    if (panelId === 'module' && _currentModule !== null) {
      targetId = 'cs-mod-' + _currentModule;
    } else if (panelId === 'assessment' || panelId === 'results') {
      targetId = 'cs-assessment';
    } else if (panelId === 'overview') {
      targetId = 'cs-overview';
    }

    const el = document.getElementById(targetId);
    if (el) {
      el.classList.add('cs-item--active');
      el.setAttribute('aria-current', 'page');
    }
  }

  function renderSidebarModules() {
    const container = document.getElementById('cs-modules');
    if (!container) return;

    container.innerHTML = COURSE.modules.map((mod, i) => {
      const completed = Progress.isModuleCompleted(mod.id);
      const unlocked = Progress.isModuleUnlocked(i);
      const visited = Progress.getModuleVisitedCount(mod.id);
      const inProgress = !completed && visited > 0;
      const isActive = (_currentView === 'module' && _currentModule === i);

      let stateClasses = 'cs-item';
      if (isActive) stateClasses += ' cs-item--active';
      if (completed) stateClasses += ' cs-item--completed';
      else if (!unlocked) stateClasses += ' cs-item--locked';

      let iconHtml;
      if (completed) {
        iconHtml = `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
          <circle cx="11" cy="11" r="10" fill="#2d5a2e"/>
          <path d="M7 11l3 3 5-5" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
      } else {
        iconHtml = `<span class="cs-num-circle">${mod.number}</span>`;
      }

      return `<button class="${stateClasses}" id="cs-mod-${i}" role="listitem"
        onclick="${unlocked ? 'App.openModule(' + i + ')' : ''}"
        ${!unlocked ? 'disabled aria-disabled="true"' : ''}
        aria-label="Module ${mod.number}: ${escHtml(mod.title)}${completed ? ', Completed' : (inProgress ? ', In Progress' : (unlocked ? ', Available' : ', Locked — complete previous module first'))}"
        ${isActive ? 'aria-current="page"' : ''}>
        <span class="cs-item-icon" aria-hidden="true">${iconHtml}</span>
        <span class="cs-item-label">Module ${mod.number}: ${escHtml(mod.title)}</span>
      </button>`;
    }).join('');
  }

  function renderSidebarAssessment() {
    const container = document.getElementById('cs-assessment-item');
    if (!container) return;

    const unlocked = Progress.isAssessmentUnlocked();
    const data = Progress.get();
    const hasPassed = data.assessment && data.assessment.passed;
    const isActive = (_currentView === 'assessment' || _currentView === 'results');

    let stateClasses = 'cs-item';
    if (isActive) stateClasses += ' cs-item--active';
    if (hasPassed) stateClasses += ' cs-item--completed';
    else if (!unlocked) stateClasses += ' cs-item--locked';

    let iconHtml;
    if (hasPassed) {
      iconHtml = `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="10" fill="#2d5a2e"/>
        <path d="M7 11l3 3 5-5" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    } else {
      iconHtml = `<span class="cs-num-circle" style="font-size:0.55rem;letter-spacing:-0.02em;">✓?</span>`;
    }

    const labelText = hasPassed
      ? 'Final Assessment — ' + data.assessment.score + '%'
      : 'Final Assessment';

    const ariaLabel = hasPassed
      ? 'Final Assessment, Passed with ' + data.assessment.score + '%'
      : (unlocked ? 'Final Assessment, Ready to take' : 'Final Assessment, Complete all modules to unlock');

    container.innerHTML = `<button class="${stateClasses}" id="cs-assessment"
      onclick="${unlocked ? 'App.startAssessment()' : ''}"
      ${!unlocked ? 'disabled aria-disabled="true"' : ''}
      aria-label="${ariaLabel}"
      ${isActive ? 'aria-current="page"' : ''}>
      <span class="cs-item-icon" aria-hidden="true">${iconHtml}</span>
      <span class="cs-item-label">${labelText}</span>
    </button>`;
  }

  function updateSidebarProgress() {
    const pct = Progress.getOverallProgress();
    const fill = document.getElementById('cs-fill');
    const pctEl = document.getElementById('cs-pct');
    if (fill) fill.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
    renderSidebarModules();
    renderSidebarAssessment();
  }

  // ----------------------------------------------------------------
  // Overview Panel
  // ----------------------------------------------------------------
  function renderOverviewCTA() {
    const ctaWrap = document.getElementById('overview-cta-wrap');
    if (!ctaWrap) return;

    const data = Progress.get();

    if (data.assessment && data.assessment.passed) {
      ctaWrap.innerHTML = `<button class="btn btn-primary btn-lg" onclick="App.showPanel('certificate')">
        View Certificate &rarr;
      </button>`;
      return;
    }

    // Find first incomplete module
    const firstIncomplete = COURSE.modules.findIndex(m => !Progress.isModuleCompleted(m.id));
    const anyVisited = Object.keys(data.modules).length > 0;

    if (anyVisited && firstIncomplete > 0) {
      const mod = COURSE.modules[firstIncomplete !== -1 ? firstIncomplete : 0];
      ctaWrap.innerHTML = `<button class="btn btn-primary btn-lg" onclick="App.openModule(${firstIncomplete !== -1 ? firstIncomplete : 0})">
        Resume Course &rarr;
      </button>`;
    } else if (firstIncomplete === -1) {
      // All modules done, assessment unlocked
      ctaWrap.innerHTML = `<button class="btn btn-primary btn-lg" onclick="App.startAssessment()">
        Take Final Assessment &rarr;
      </button>`;
    } else {
      ctaWrap.innerHTML = `<button class="btn btn-primary btn-lg" onclick="App.openModule(0)">
        Start Module 1 &rarr;
      </button>`;
    }
  }

  // ----------------------------------------------------------------
  // Landing Page
  // ----------------------------------------------------------------
  function startCourse() {
    const nameInput = document.getElementById('learner-name');
    const errorEl = document.getElementById('name-error');
    const name = nameInput ? nameInput.value.trim() : '';

    if (!name || name.length < 2) {
      if (errorEl) {
        errorEl.textContent = 'Please enter your full name (at least 2 characters).';
        errorEl.classList.add('visible');
      }
      if (nameInput) nameInput.focus();
      return;
    }
    if (errorEl) errorEl.classList.remove('visible');

    Progress.setLearnerName(name);

    // Hide landing, show course app
    const landing = document.getElementById('view-landing');
    if (landing) landing.style.display = 'none';
    const courseApp = document.getElementById('course-app');
    if (courseApp) {
      courseApp.classList.remove('hidden');
      courseApp.removeAttribute('aria-hidden');
    }

    // Initialize sidebar and show overview
    renderSidebarModules();
    renderSidebarAssessment();
    showPanel('overview');
  }

  function resumeCourse() {
    const data = Progress.get();
    if (data.assessment && data.assessment.passed) {
      showPanel('certificate');
    } else {
      showPanel('overview');
    }
  }

  function changeName() {
    Progress.reset();
    // Hide course app, show landing
    const courseApp = document.getElementById('course-app');
    if (courseApp) {
      courseApp.classList.add('hidden');
      courseApp.setAttribute('aria-hidden', 'true');
    }
    const landing = document.getElementById('view-landing');
    if (landing) landing.style.display = '';
    // Clear name input
    const nameInput = document.getElementById('learner-name');
    if (nameInput) nameInput.value = '';
    _currentView = 'landing';
  }

  // ----------------------------------------------------------------
  // Module View
  // ----------------------------------------------------------------
  function openModule(moduleIndex) {
    _currentModule = moduleIndex;
    _currentSlide = 0;
    _kcState = {};
    _interactionDone = {};

    const mod = COURSE.modules[moduleIndex];
    showPanel('module');
    renderModuleUI(mod);
    renderSlide(mod, 0);
  }

  function renderModuleUI(mod) {
    // Topbar title and meta (back button is static in HTML)
    const topbarTitle = document.querySelector('.topbar-title');
    if (topbarTitle) topbarTitle.textContent = `Module ${mod.number}: ${mod.title}`;
    const topbarMeta = document.querySelector('.topbar-meta');
    if (topbarMeta) topbarMeta.textContent = mod.duration;

    // Build topbar dots
    renderTopbarDots(mod);
  }

  // No-op: inner module sidebar removed in new layout
  function renderSidebarSlides(mod) {
    return; // module inner sidebar no longer exists
  }

  function renderTopbarDots(mod) {
    const container = document.querySelector('.topbar-dots');
    if (!container) return;
    container.innerHTML = mod.slides.map((_, i) => {
      const isVisited = Progress.get().modules[mod.id] &&
        Progress.get().modules[mod.id].visitedSlides.includes(i);
      let cls = i === _currentSlide ? 'active' : (isVisited ? 'done' : '');
      return `<span class="topbar-dot ${cls}" aria-hidden="true"></span>`;
    }).join('');
  }

  function renderSlide(mod, slideIndex) {
    _currentSlide = slideIndex;
    Progress.visitSlide(mod.id, slideIndex);

    const slide = mod.slides[slideIndex];
    const container = document.querySelector('.slide-container');
    if (!container) return;

    // Update topbar dots and counter
    renderTopbarDots(mod);
    const counter = document.getElementById('slide-counter');
    if (counter) counter.textContent = `${slideIndex + 1} / ${mod.slides.length}`;

    // Render slide content based on type
    switch (slide.type) {
      case 'intro': renderIntroSlide(container, slide, mod); break;
      case 'content': renderContentSlide(container, slide); break;
      case 'interaction': renderInteractionSlide(container, slide); break;
      case 'knowledge-check': renderKCSlide(container, slide, mod); break;
      default: renderContentSlide(container, slide);
    }

    // Update nav buttons
    updateNavButtons(mod, slideIndex);

    // Scroll slide area to top
    const slideArea = document.querySelector('.module-slide-area');
    if (slideArea) slideArea.scrollTop = 0;
  }

  function renderIntroSlide(container, slide, mod) {
    container.innerHTML = `
      <div class="slide-type-tag" aria-label="Module introduction">Module Introduction</div>
      <h1 class="slide-title">${escHtml(slide.title)}</h1>
      <p class="slide-lead">${escHtml(slide.lead)}</p>
      <div class="slide-content">${slide.content}</div>
      <h2 style="font-size:0.9rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--brand-muted);margin:1.5rem 0 0.75rem;">Module Objectives</h2>
      <div class="objectives-grid">
        ${mod.objectives.map((obj, i) => `
          <div class="objective-item">
            <div class="objective-num" aria-hidden="true">${i + 1}</div>
            <div>${escHtml(obj)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderContentSlide(container, slide) {
    container.innerHTML = `
      <div class="slide-type-tag" aria-label="Content screen">Content</div>
      <h1 class="slide-title">${escHtml(slide.title)}</h1>
      ${slide.lead ? `<p class="slide-lead">${escHtml(slide.lead)}</p>` : ''}
      <div class="slide-content">${slide.content}</div>
    `;
  }

  function renderInteractionSlide(container, slide) {
    switch (slide.interactionType) {
      case 'pcn-decoder': renderPCNDecoder(container, slide); break;
      case 'matching': renderMatchingInteraction(container, slide); break;
      case 'accordion': renderAccordionInteraction(container, slide); break;
      case 'branching': renderBranchingScenario(container, slide); break;
      case 'case-study': renderCaseStudy(container, slide); break;
      default: container.innerHTML = `<p>Interaction: ${slide.interactionType}</p>`;
    }
  }

  // PCN Decoder
  function renderPCNDecoder(container, slide) {
    container.innerHTML = `
      <div class="slide-type-tag">Interactive: PCN Decoder</div>
      <h1 class="slide-title">${escHtml(slide.title)}</h1>
      <p class="slide-lead">${escHtml(slide.lead)}</p>
      <div class="pcn-decoder">
        <div class="pcn-display" role="group" aria-label="Property Control Number segments">
          ${slide.segments.map((seg, i) => `
            ${i > 0 ? '<span class="pcn-separator" aria-hidden="true">–</span>' : ''}
            <button class="pcn-segment" id="pcn-seg-${i}" onclick="App.revealPCN(${i})"
              aria-label="Click to learn about segment: ${escHtml(seg.code)}">${escHtml(seg.code)}</button>
          `).join('')}
        </div>
        <p class="pcn-instruction" aria-live="polite">Click each segment to reveal its meaning.</p>
        <div class="pcn-panels" id="pcn-panels">
          ${slide.segments.map((seg, i) => `
            <div class="pcn-panel" id="pcn-panel-${i}" role="region" aria-label="${escHtml(seg.label)}">
              <div class="pcn-panel-label">${escHtml(seg.label)}</div>
              <div class="pcn-panel-code">${escHtml(seg.code)}</div>
              <div class="pcn-panel-meaning pcn-panel-blank">Click the segment above to reveal.</div>
            </div>
          `).join('')}
        </div>
      </div>
      <div id="pcn-all-revealed" class="hidden">
        <div class="callout callout-key" style="margin-top:1rem;">
          <div class="callout-title">PCN Format</div>
          Every PCN follows: <strong>DLA – [Ownership Code] – [Category Code] – [Item ID]</strong>. Use this structure to read or build any PCN in the Master Property Book.
        </div>
      </div>
    `;
    container.dataset.segments = JSON.stringify(slide.segments);
    _interactionDone['pcn-decoder'] = { revealed: 0, total: slide.segments.length };
  }

  function revealPCN(index) {
    const container = document.querySelector('.slide-container');
    const segments = JSON.parse(container.dataset.segments || '[]');
    if (!segments[index]) return;

    const seg = segments[index];
    const segBtn = document.getElementById(`pcn-seg-${index}`);
    const panel = document.getElementById(`pcn-panel-${index}`);
    if (!panel) return;

    document.querySelectorAll('.pcn-segment').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.pcn-panel').forEach(p => p.classList.remove('active-panel'));
    if (segBtn) segBtn.classList.add('active');
    panel.classList.add('active-panel');

    const meaningEl = panel.querySelector('.pcn-panel-meaning');
    if (meaningEl) { meaningEl.textContent = seg.meaning; meaningEl.classList.remove('pcn-panel-blank'); }

    if (!_interactionDone['pcn-decoder']) _interactionDone['pcn-decoder'] = { revealed: 0, total: segments.length };
    const id = _interactionDone['pcn-decoder'];
    if (!id.revealedSet) id.revealedSet = new Set();
    id.revealedSet.add(index);

    if (id.revealedSet.size === id.total) {
      const allRevealed = document.getElementById('pcn-all-revealed');
      if (allRevealed) allRevealed.classList.remove('hidden');
    }
  }

  // Role Matching Interaction
  function renderMatchingInteraction(container, slide) {
    const shuffledPairs = [...slide.pairs].sort(() => Math.random() - 0.5);

    container.innerHTML = `
      <div class="slide-type-tag">Interactive: Matching Activity</div>
      <h1 class="slide-title">${escHtml(slide.title)}</h1>
      <p class="slide-lead">${escHtml(slide.lead)}</p>
      <div class="matching-container">
        <div class="matching-instruction" role="note">
          ${escHtml(slide.instruction)}
        </div>
        <div class="matching-cols" id="matching-cols">
          <div>
            <div class="matching-col-label" id="roles-label">Roles</div>
            <div class="matching-items" id="match-roles-left" role="group" aria-labelledby="roles-label">
              ${slide.pairs.map((p, i) => `
                <button class="match-item" data-role="${i}" onclick="App.matchLeft(${i})"
                  aria-label="Role: ${escHtml(p.role)}">
                  ${escHtml(p.role)}
                </button>
              `).join('')}
            </div>
          </div>
          <div>
            <div class="matching-col-label" id="resp-label">Responsibilities</div>
            <div class="matching-items" id="match-resps-right" role="group" aria-labelledby="resp-label">
              ${shuffledPairs.map((p, i) => {
                const origIndex = slide.pairs.findIndex(x => x.role === p.role);
                return `<button class="match-item" data-resp="${origIndex}" onclick="App.matchRight(${origIndex})"
                  aria-label="Responsibility: ${escHtml(p.responsibility)}">
                  ${escHtml(p.responsibility)}
                </button>`;
              }).join('')}
            </div>
          </div>
        </div>
        <div id="match-feedback" class="matching-result" aria-live="polite"></div>
      </div>
    `;

    _interactionDone['matching'] = { selectedRole: null, matched: 0, total: slide.pairs.length };
  }

  let _matchState = { selectedRole: null };

  function matchLeft(roleIndex) {
    if (!_interactionDone['matching']) return;
    const roleBtn = document.querySelector(`#match-roles-left [data-role="${roleIndex}"]`);
    if (!roleBtn || roleBtn.classList.contains('matched')) return;

    document.querySelectorAll('#match-roles-left .match-item').forEach(b => {
      if (!b.classList.contains('matched')) b.classList.remove('selected');
    });
    roleBtn.classList.add('selected');
    _matchState.selectedRole = roleIndex;
  }

  function matchRight(respIndex) {
    if (_matchState.selectedRole === null) return;
    const state = _interactionDone['matching'];
    if (!state) return;

    const respBtn = document.querySelector(`#match-resps-right [data-resp="${respIndex}"]`);
    if (!respBtn || respBtn.classList.contains('matched')) return;

    const roleIndex = _matchState.selectedRole;
    const correct = roleIndex === respIndex;

    if (correct) {
      const roleBtn = document.querySelector(`#match-roles-left [data-role="${roleIndex}"]`);
      if (roleBtn) { roleBtn.classList.remove('selected'); roleBtn.classList.add('matched'); roleBtn.disabled = true; }
      respBtn.classList.add('matched'); respBtn.disabled = true;
      state.matched++;
      _matchState.selectedRole = null;

      if (state.matched === state.total) {
        const fb = document.getElementById('match-feedback');
        if (fb) {
          fb.className = 'matching-result show correct';
          fb.innerHTML = '<strong>✓ All roles matched correctly!</strong> Each role in the chapter\'s property management system has a distinct, non-overlapping accountability function. Knowing who is responsible for what prevents custody gaps.';
        }
      }
    } else {
      respBtn.classList.add('incorrect-flash');
      setTimeout(() => respBtn.classList.remove('incorrect-flash'), 500);
      const roleBtn = document.querySelector(`#match-roles-left [data-role="${roleIndex}"]`);
      if (roleBtn) roleBtn.classList.remove('selected');
      _matchState.selectedRole = null;
    }
  }

  // Accordion Interaction
  function renderAccordionInteraction(container, slide) {
    container.innerHTML = `
      <div class="slide-type-tag">Interactive: Security Levels</div>
      <h1 class="slide-title">${escHtml(slide.title)}</h1>
      <p class="slide-lead">${escHtml(slide.lead)}</p>
      <div class="accordion" role="list">
        ${slide.items.map((item, i) => `
          <div class="accordion-item" role="listitem">
            <button class="accordion-trigger" id="acc-trigger-${i}"
              onclick="App.toggleAccordion(${i})"
              aria-expanded="false"
              aria-controls="acc-panel-${i}">
              <span class="accordion-badge" aria-hidden="true">${escHtml(item.badge)}</span>
              <span>
                <span class="accordion-title">${escHtml(item.title)}</span>
                <span class="accordion-subtitle"> — ${escHtml(item.subtitle)}</span>
              </span>
              <span class="accordion-chevron" aria-hidden="true">▾</span>
            </button>
            <div class="accordion-panel" id="acc-panel-${i}" role="region" aria-labelledby="acc-trigger-${i}">
              ${item.content}
            </div>
          </div>
        `).join('')}
      </div>
      <div class="callout callout-key" style="margin-top:1rem;">
        <div class="callout-title">Defense in Depth</div>
        Each layer assumes the previous layer might be compromised. An unauthorized person who breaches Level 1 still faces Level 2, then Level 3, then Level 4. No single access failure exposes the most sensitive assets.
      </div>
    `;
  }

  function toggleAccordion(index) {
    const trigger = document.getElementById(`acc-trigger-${index}`);
    const panel = document.getElementById(`acc-panel-${index}`);
    if (!trigger || !panel) return;

    const isOpen = trigger.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('.accordion-trigger').forEach(t => t.setAttribute('aria-expanded', 'false'));
    document.querySelectorAll('.accordion-panel').forEach(p => p.classList.remove('open'));
    if (!isOpen) {
      trigger.setAttribute('aria-expanded', 'true');
      panel.classList.add('open');
    }
  }

  // Branching Scenario
  function renderBranchingScenario(container, slide) {
    const sc = slide.scenario;
    container.innerHTML = `
      <div class="slide-type-tag">Scenario: Decision Point</div>
      <h1 class="slide-title">${escHtml(slide.title)}</h1>
      <div class="scenario-box">
        <div class="scenario-label">Scenario</div>
        <div class="scenario-text">${sc.context}</div>
      </div>
      <p class="scenario-question">${escHtml(sc.question)}</p>
      <div class="scenario-choices" role="group" aria-label="Answer choices">
        ${sc.choices.map((c, i) => {
          const letters = ['A','B','C','D'];
          return `<button class="choice-btn" onclick="App.selectBranch(${i})" data-correct="${c.correct}"
            aria-label="Choice ${letters[i]}: ${escHtml(c.text)}">
            <span class="choice-letter" aria-hidden="true">${letters[i]}</span>
            <span class="choice-text">${escHtml(c.text)}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="scenario-feedback" id="scenario-feedback" role="alert" aria-live="polite"></div>
    `;
    container.dataset.choices = JSON.stringify(sc.choices);
  }

  function selectBranch(index) {
    const container = document.querySelector('.slide-container');
    const choices = JSON.parse(container.dataset.choices || '[]');
    const choice = choices[index];
    if (!choice) return;

    const btns = document.querySelectorAll('.choice-btn');
    btns.forEach(b => b.disabled = true);

    const btn = btns[index];
    if (btn) btn.classList.add(choice.correct ? 'correct' : 'incorrect');
    if (choice.correct) {
      btns.forEach((b, i) => { if (choices[i].correct) b.classList.add('correct'); });
    }

    const fb = document.getElementById('scenario-feedback');
    if (fb) {
      fb.className = `scenario-feedback show ${choice.correct ? 'correct-fb' : 'incorrect-fb'}`;
      fb.innerHTML = `<div class="feedback-title">${choice.correct ? '✓ Correct' : '✗ Incorrect'}</div>${escHtml(choice.feedback)}`;
    }

    _interactionDone['branching'] = true;
  }

  // Case Study
  function renderCaseStudy(container, slide) {
    container.innerHTML = `
      <div class="slide-type-tag">Guided Case Study</div>
      <h1 class="slide-title">${escHtml(slide.title)}</h1>
      <p style="font-size:0.95rem;color:var(--brand-muted);margin-bottom:1.5rem;line-height:1.6;">${escHtml(slide.intro)}</p>
      <div class="case-study" id="case-study-container">
        ${slide.steps.map((step, si) => `
          <div class="case-study-step${si > 0 ? ' locked-step' : ''}" id="cs-step-${si}">
            <div class="step-header">
              <div class="step-num" id="cs-num-${si}">${si + 1}</div>
              <div class="step-title">${escHtml(step.title)}</div>
            </div>
            <p class="step-context">${escHtml(step.context)}</p>
            <p class="scenario-question" style="font-size:0.9rem;">${escHtml(step.question)}</p>
            <div class="scenario-choices" id="cs-choices-${si}" role="group" aria-label="Step ${si + 1} choices">
              ${step.choices.map((c, ci) => {
                const letters = ['A','B'];
                return `<button class="choice-btn" onclick="App.selectCaseStep(${si},${ci})"
                  data-correct="${c.correct}" data-si="${si}">
                  <span class="choice-letter" aria-hidden="true">${letters[ci]}</span>
                  <span class="choice-text">${escHtml(c.text)}</span>
                </button>`;
              }).join('')}
            </div>
            <div class="scenario-feedback" id="cs-fb-${si}" role="alert" aria-live="polite"></div>
          </div>
        `).join('')}
      </div>
    `;
    _interactionDone['case-study'] = { currentStep: 0, totalSteps: slide.steps.length };
  }

  function selectCaseStep(stepIndex, choiceIndex) {
    const step = document.getElementById(`cs-step-${stepIndex}`);
    const btns = step ? step.querySelectorAll('.choice-btn') : [];
    btns.forEach(b => b.disabled = true);

    const slide = COURSE.modules[_currentModule].slides[_currentSlide];
    const choice = slide.steps[stepIndex].choices[choiceIndex];

    btns.forEach((b, i) => {
      if (slide.steps[stepIndex].choices[i].correct) b.classList.add('correct');
      else if (i === choiceIndex) b.classList.add('incorrect');
    });

    const fb = document.getElementById(`cs-fb-${stepIndex}`);
    if (fb) {
      fb.className = `scenario-feedback show ${choice.correct ? 'correct-fb' : 'incorrect-fb'}`;
      fb.innerHTML = `<div class="feedback-title">${choice.correct ? '✓' : '✗'}</div>${escHtml(choice.feedback)}`;
    }

    const num = document.getElementById(`cs-num-${stepIndex}`);
    if (num) num.classList.add('completed-step');

    const nextStep = document.getElementById(`cs-step-${stepIndex + 1}`);
    if (nextStep) {
      setTimeout(() => {
        nextStep.classList.remove('locked-step');
        nextStep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 600);
    } else {
      _interactionDone['case-study'].done = true;
    }
  }

  // Knowledge Check
  function renderKCSlide(container, slide, mod) {
    const savedAnswers = Progress.getKCAnswers(mod.id);

    container.innerHTML = `
      <div class="slide-type-tag">Knowledge Check</div>
      <h1 class="slide-title">${escHtml(slide.title)}</h1>
      <div class="knowledge-check">
        <div class="kc-header">
          <span class="kc-badge">Knowledge Check</span>
          <span class="kc-count">${slide.questions.length} question${slide.questions.length > 1 ? 's' : ''}</span>
        </div>
        ${slide.questions.map((q, qi) => renderKCQuestion(q, qi, savedAnswers)).join('<hr class="kc-separator">')}
        <div class="kc-results" id="kc-results" aria-live="polite"></div>
      </div>
    `;
    _kcState = { answers: [], totalQ: slide.questions.length };
  }

  function renderKCQuestion(q, qi, savedAnswers) {
    const letters = ['A','B','C','D'];
    return `
      <div class="kc-question" id="kc-q-${qi}">
        <p class="kc-question-text">${qi + 1}. ${escHtml(q.text)}</p>
        <div class="kc-options" role="group" aria-label="Question ${qi + 1} choices" id="kc-opts-${qi}">
          ${q.options.map((opt, oi) => `
            <button class="kc-option" data-qi="${qi}" data-oi="${oi}"
              onclick="App.selectKC(${qi},${oi})"
              aria-label="Option ${letters[oi]}: ${escHtml(opt.text)}">
              <span class="kc-letter" aria-hidden="true">${letters[oi]}</span>
              <span>${escHtml(opt.text)}</span>
            </button>
          `).join('')}
        </div>
        <div class="kc-feedback" id="kc-fb-${qi}" role="alert" aria-live="polite"></div>
        <button class="btn btn-primary btn-sm kc-submit-btn" id="kc-submit-${qi}"
          onclick="App.submitKC(${qi})" disabled>
          Check Answer
        </button>
      </div>
    `;
  }

  let _kcSelected = {};

  function selectKC(qIndex, optIndex) {
    const opts = document.querySelectorAll(`#kc-opts-${qIndex} .kc-option`);
    opts.forEach(b => b.classList.remove('selected'));
    const chosen = document.querySelector(`#kc-opts-${qIndex} [data-oi="${optIndex}"]`);
    if (chosen) chosen.classList.add('selected');
    _kcSelected[qIndex] = optIndex;

    const submitBtn = document.getElementById(`kc-submit-${qIndex}`);
    if (submitBtn) submitBtn.disabled = false;
  }

  function submitKC(qIndex) {
    const mod = COURSE.modules[_currentModule];
    const slide = mod.slides[_currentSlide];
    const q = slide.questions[qIndex];
    const selectedOI = _kcSelected[qIndex];
    if (selectedOI === undefined) return;

    const correct = q.options[selectedOI].correct;
    const opts = document.querySelectorAll(`#kc-opts-${qIndex} .kc-option`);
    opts.forEach((b, i) => {
      b.disabled = true;
      if (q.options[i].correct) b.classList.add('correct-ans');
      else if (i === selectedOI && !q.options[i].correct) b.classList.add('incorrect-ans');
    });

    const fb = document.getElementById(`kc-fb-${qIndex}`);
    if (fb) {
      fb.className = `kc-feedback show ${correct ? 'correct-fb' : 'incorrect-fb'}`;
      fb.innerHTML = correct ? q.correctFeedback : q.incorrectFeedback;
    }
    const submitBtn = document.getElementById(`kc-submit-${qIndex}`);
    if (submitBtn) submitBtn.disabled = true;

    if (!_kcState.answers) _kcState.answers = [];
    _kcState.answers[qIndex] = { qIndex, selectedOI, correct };

    const allAnswered = slide.questions.every((_, i) => _kcState.answers[i] !== undefined);
    if (allAnswered) {
      const correctCount = _kcState.answers.filter(a => a && a.correct).length;
      const kcResults = document.getElementById('kc-results');
      if (kcResults) {
        kcResults.className = 'kc-results show';
        const passing = correctCount === slide.questions.length;
        kcResults.innerHTML = `
          <div class="kc-score-circle ${passing ? 'passing' : 'failing'}" aria-label="${correctCount} of ${slide.questions.length} correct">
            ${correctCount}/${slide.questions.length}
          </div>
          <div class="kc-result-msg">${passing ? 'Great work! You answered all questions correctly.' : `You got ${correctCount} of ${slide.questions.length} correct. Review the feedback above before continuing.`}</div>
        `;
      }
      Progress.saveKCAnswers(mod.id, _kcState.answers);
    }
  }

  // ----------------------------------------------------------------
  // Module Navigation
  // ----------------------------------------------------------------
  function updateNavButtons(mod, slideIndex) {
    const backBtn = document.getElementById('nav-back-btn');
    const fwdBtn = document.getElementById('nav-forward-btn');
    const counter = document.getElementById('slide-counter');

    if (counter) counter.textContent = `${slideIndex + 1} / ${mod.slides.length}`;

    if (backBtn) {
      backBtn.disabled = false;
      if (slideIndex === 0) {
        // First slide: back goes to overview
        backBtn.onclick = () => showPanel('overview');
        backBtn.innerHTML = '← Overview';
      } else {
        backBtn.onclick = () => goToSlide(slideIndex - 1);
        backBtn.innerHTML = '← Back';
      }
    }

    const isLastSlide = slideIndex === mod.slides.length - 1;
    if (fwdBtn) {
      if (isLastSlide) {
        fwdBtn.innerHTML = 'Complete Module &rarr;';
        fwdBtn.onclick = () => completeModule(_currentModule);
        fwdBtn.className = 'btn btn-primary nav-forward-btn';
      } else {
        fwdBtn.innerHTML = 'Next &rarr;';
        fwdBtn.onclick = () => goToSlide(slideIndex + 1);
        fwdBtn.className = 'btn btn-primary nav-forward-btn';
      }
    }
  }

  function goToSlide(index) {
    const mod = COURSE.modules[_currentModule];
    if (index < 0 || index >= mod.slides.length) return;
    renderSlide(mod, index);
  }

  function completeModule(moduleIndex) {
    const mod = COURSE.modules[moduleIndex];
    Progress.completeModule(mod.id);
    updateSidebarProgress();
    if (window.__cpHost) { window.__cpHost.moduleDone(moduleIndex); return; }
    showPanel('overview');
  }

  // ----------------------------------------------------------------
  // Assessment
  // ----------------------------------------------------------------
  function startAssessment() {
    Assessment.init();
    showPanel('assessment');
    renderAssessmentHeader();
    renderAssessmentBody();
  }

  function renderAssessmentHeader() {
    const header = document.querySelector('.assessment-header');
    if (!header) return;
    header.innerHTML = `
      <div class="assessment-title">${escHtml(COURSE.assessment.title)}</div>
      <div class="assessment-meta-bar">
        <span>10 questions</span>
        <span>·</span>
        <span>Passing score: ${COURSE.assessment.passingScore}%</span>
      </div>
      <div class="assessment-progress-bar" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" aria-label="Assessment progress">
        <div class="assessment-progress-fill" style="width:0%"></div>
      </div>
    `;
  }

  function renderAssessmentBody() {
    const body = document.querySelector('.assessment-body');
    if (!body) return;
    body.innerHTML = `<div id="question-body-wrap"></div>`;
    Assessment.renderQuestion(document.getElementById('question-body-wrap'));
  }

  // ----------------------------------------------------------------
  // Results
  // ----------------------------------------------------------------
  function showResults(results) {
    const data = Progress.get();
    const certNumber = Certificate.generateNumber(data.learnerName);
    Progress.saveAssessment(results.score, results.passed, results.answers, certNumber);
    if (window.__cpHost) window.__cpHost.assessed(results.passed, results.score);
    showPanel('results');
    renderResults(results);
    updateSidebarProgress();
  }

  function renderResults(results) {
    const data = Progress.get();

    // Hero
    const hero = document.querySelector('.results-hero');
    if (hero) {
      hero.className = `results-hero ${results.passed ? 'passing' : 'failing'}`;
      hero.innerHTML = `
        <div class="results-status">${results.passed ? 'Assessment Passed' : 'Assessment Not Yet Passed'}</div>
        <div class="results-score-display" aria-label="Score: ${results.score} percent">${results.score}%</div>
        <div class="results-score-label">${results.correct} of ${results.total} correct · ${results.passed ? 'Certificate Earned' : `${COURSE.assessment.passingScore}% needed to pass`}</div>
      `;
    }

    // Breakdown
    const breakdown = document.querySelector('.objective-breakdown');
    if (breakdown) {
      breakdown.innerHTML = results.objectiveResults
        .filter(r => r.passed !== null)
        .map(r => `
          <div class="obj-row">
            <span class="obj-icon" aria-hidden="true">${r.passed ? '✓' : '✗'}</span>
            <span class="obj-label">${escHtml(r.label || r.objective)}</span>
            <span class="obj-result ${r.passed ? 'pass' : 'fail'}">${r.passed ? 'Passed' : 'Review'}</span>
          </div>
        `).join('');
    }

    // Actions
    const actions = document.querySelector('.results-actions');
    if (actions) {
      actions.innerHTML = results.passed
        ? `<button class="btn btn-primary" onclick="App.viewCertificate()" style="font-size:1rem;padding:0.75rem 1.5rem;">View &amp; Print Certificate</button>
           <button class="btn btn-secondary" onclick="App.showPanel('overview')">Back to Overview</button>
           <button class="btn-danger-ghost" onclick="App.changeName()" style="margin-top:0.5rem;display:block;width:100%;text-align:center;">Start Over / Change Name</button>`
        : `<button class="btn btn-primary" onclick="App.startAssessment()">Retake Assessment</button>
           <button class="btn btn-secondary" onclick="App.showPanel('overview')">Review Modules</button>`;
    }

    // Remediation links for failed objectives
    if (!results.passed) {
      const failedObjectives = results.objectiveResults.filter(r => r.passed === false);
      const remContainer = document.querySelector('.remediation-links');
      if (remContainer && failedObjectives.length > 0) {
        remContainer.innerHTML = `<p>Suggested review areas:</p>` +
          failedObjectives.map(r => {
            const modIndex = getModuleForObjective(r);
            const mod = modIndex !== null ? COURSE.modules[modIndex] : null;
            return mod ? `<a href="#" onclick="App.openModule(${modIndex}); return false;">
              Module ${mod.number}: ${escHtml(mod.title)}</a>` : '';
          }).join('');
      }
    }
  }

  function getModuleForObjective(objResult) {
    const label = objResult.label || '';
    if (label.includes('Obj. 1') || label.includes('Obj. 3')) return 0;
    if (label.includes('Obj. 2')) return 1;
    if (label.includes('Obj. 4')) return 2;
    if (label.includes('Obj. 5') || label.includes('Obj. 6') || label.includes('Obj. 7')) return 3;
    return null;
  }

  function viewCertificate() {
    if (window.__cpHost && !window.__cpHost.drawing) { window.__cpHost.cert(); return; }
    showPanel('certificate');
  }

  // ----------------------------------------------------------------
  // Certificate
  // ----------------------------------------------------------------
  function renderCertificate() {
    const data = Progress.get();
    if (!data.assessment || !data.assessment.passed) return;
    Certificate.render(
      data.learnerName,
      data.assessment.score,
      data.assessment.completedAt,
      data.assessment.certNumber
    );
  }

  // ----------------------------------------------------------------
  // Reset
  // ----------------------------------------------------------------
  function confirmReset() {
    if (confirm('Reset all progress and start over? This will return you to the start screen.')) {
      Progress.reset();
      showView('landing');
      const nameInput = document.getElementById('learner-name');
      if (nameInput) nameInput.value = '';
    }
  }

  // ----------------------------------------------------------------
  // Utility
  // ----------------------------------------------------------------
  function escHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Expose public API
  return {
    init,
    showView,
    showPanel,
    startCourse,
    resumeCourse,
    changeName,
    openModule,
    goToSlide,
    completeModule,
    startAssessment,
    showResults,
    viewCertificate,
    renderCertificate,
    renderSidebarModules,
    renderSidebarAssessment,
    updateSidebarProgress,
    confirmReset,
    // Interaction handlers
    revealPCN,
    matchLeft,
    matchRight,
    toggleAccordion,
    selectBranch,
    selectCaseStep,
    selectKC,
    submitKC,
  };
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => App.init());
