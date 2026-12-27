/* ===================================================================
   assessment.js — Final Assessment Engine
   =================================================================== */
'use strict';

const Assessment = (() => {
  let _questions = [];
  let _currentIndex = 0;
  let _answers = [];       // { qId, selectedIndex, correct, userOrder }
  let _answered = false;
  let _seqOrder = [];      // for sequencing questions, tracks click order

  function init() {
    _questions = shuffleQuestions(COURSE.assessment.questions);
    _currentIndex = 0;
    _answers = [];
    _answered = false;
    _seqOrder = [];
    _matchSelected = { role: null, resp: null };
  }

  function shuffleQuestions(qs) {
    // Shuffle order on subsequent attempts but keep first attempt in order
    return [...qs]; // Keep authored order for first attempt
  }

  function getCurrentQuestion() {
    return _questions[_currentIndex];
  }

  function getProgress() {
    return { current: _currentIndex + 1, total: _questions.length };
  }

  function isLastQuestion() {
    return _currentIndex === _questions.length - 1;
  }

  function isAnswered() {
    return _answered;
  }

  // Tracking for matching question
  let _matchSelected = { role: null, resp: null };
  let _matchPairs = {};  // role -> resp mappings

  function renderQuestion(container) {
    const q = getCurrentQuestion();
    _answered = false;
    _seqOrder = [];
    _matchSelected = { role: null, resp: null };
    _matchPairs = {};

    const prog = getProgress();
    const pct = Math.round(((prog.current - 1) / prog.total) * 100);

    container.innerHTML = `
      <div class="question-counter">Question ${prog.current} of ${prog.total}</div>
      <div class="question-text">${escHtml(q.text)}</div>
      <div id="question-body"></div>
      <div class="q-feedback" id="q-feedback" role="alert" aria-live="polite"></div>
      <div class="assessment-nav">
        <button class="btn btn-primary" id="btn-submit-q" onclick="Assessment.submitAnswer()">Submit Answer</button>
        <button class="btn btn-primary hidden" id="btn-next-q" onclick="Assessment.nextQuestion()">
          ${isLastQuestion() ? 'View Results' : 'Next Question →'}
        </button>
      </div>
    `;

    // Update progress bar
    const fill = document.querySelector('.assessment-progress-fill');
    if (fill) fill.style.width = pct + '%';

    const body = document.getElementById('question-body');
    if (q.type === 'mc') renderMC(body, q);
    else if (q.type === 'matching') renderMatching(body, q);
    else if (q.type === 'sequencing') renderSequencing(body, q);
  }

  function renderMC(container, q) {
    const optHtml = q.options.map((opt, i) => {
      const letters = ['A','B','C','D','E'];
      return `<button class="q-option" data-index="${i}" onclick="Assessment.selectMC(${i})" aria-pressed="false">
        <span class="q-letter" aria-hidden="true">${letters[i]}</span>
        <span>${escHtml(opt.text)}</span>
      </button>`;
    }).join('');
    container.innerHTML = `<div class="question-options" role="group" aria-label="Answer choices">${optHtml}</div>`;
  }

  function renderMatching(container, q) {
    // Shuffle responsibilities
    const shuffledResps = [...q.pairs].sort(() => Math.random() - 0.5);
    container.innerHTML = `
      <p class="aseq-instruction">Click a role on the left, then click its matching responsibility on the right. Match all pairs.</p>
      <div class="assessment-matching">
        <div>
          <div class="asmatch-col-label">Roles</div>
          <div class="asmatch-items" id="match-roles">
            ${q.pairs.map((p,i) => `
              <button class="asmatch-item" data-role="${i}" onclick="Assessment.matchClick('role',${i})">${escHtml(p.role)}</button>
            `).join('')}
          </div>
        </div>
        <div>
          <div class="asmatch-col-label">Responsibilities</div>
          <div class="asmatch-items" id="match-resps">
            ${shuffledResps.map((p,i) => {
              const origIndex = q.pairs.findIndex(x => x.role === p.role);
              return `<button class="asmatch-item" data-resp="${origIndex}" onclick="Assessment.matchClick('resp',${origIndex})">${escHtml(p.responsibility)}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
      <div id="match-status" class="aseq-instruction" aria-live="polite"></div>
    `;
    // Hide submit until all matched
    document.getElementById('btn-submit-q').disabled = true;
  }

  function renderSequencing(container, q) {
    const shuffled = [...q.items].sort(() => Math.random() - 0.5);
    container.dataset.items = JSON.stringify(shuffled);
    container.innerHTML = `
      <div class="assessment-sequencing">
        <p class="aseq-instruction">Click each step in the correct order (1 = first, ${q.items.length} = last).</p>
        <div class="aseq-items" id="seq-items">
          ${shuffled.map((item, i) => `
            <button class="aseq-item" data-idx="${i}" data-correct="${item.correctPosition}" onclick="Assessment.seqClick(${i})">
              <span class="aseq-rank" id="seq-rank-${i}" aria-hidden="true">?</span>
              <span>${escHtml(item.text)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    document.getElementById('btn-submit-q').disabled = true;
  }

  // Called when user clicks a matching item
  function matchClick(side, index) {
    if (_answered) return;
    const q = getCurrentQuestion();

    if (side === 'role') {
      // Deselect previous selection on same side
      document.querySelectorAll('#match-roles .asmatch-item').forEach(b => {
        if (!b.classList.contains('asmatch-matched')) b.classList.remove('asmatch-selected');
      });
      _matchSelected.role = index;
      const btn = document.querySelector(`#match-roles [data-role="${index}"]`);
      if (btn && !btn.classList.contains('asmatch-matched')) btn.classList.add('asmatch-selected');
    } else {
      // Deselect previous resp selection
      document.querySelectorAll('#match-resps .asmatch-item').forEach(b => {
        if (!b.classList.contains('asmatch-matched')) b.classList.remove('asmatch-selected');
      });
      _matchSelected.resp = index;
      const btn = document.querySelector(`#match-resps [data-resp="${index}"]`);
      if (btn && !btn.classList.contains('asmatch-matched')) btn.classList.add('asmatch-selected');
    }

    // If both sides selected, attempt a match
    if (_matchSelected.role !== null && _matchSelected.resp !== null) {
      if (_matchSelected.role === _matchSelected.resp) {
        // Correct match
        const roleBtn = document.querySelector(`#match-roles [data-role="${_matchSelected.role}"]`);
        const respBtn = document.querySelector(`#match-resps [data-resp="${_matchSelected.resp}"]`);
        if (roleBtn) { roleBtn.classList.remove('asmatch-selected'); roleBtn.classList.add('asmatch-matched'); roleBtn.disabled = true; }
        if (respBtn) { respBtn.classList.remove('asmatch-selected'); respBtn.classList.add('asmatch-matched'); respBtn.disabled = true; }
        _matchPairs[_matchSelected.role] = _matchSelected.resp;
      } else {
        // Wrong match — flash
        const roleBtn = document.querySelector(`#match-roles [data-role="${_matchSelected.role}"]`);
        const respBtn = document.querySelector(`#match-resps [data-resp="${_matchSelected.resp}"]`);
        if (roleBtn) { roleBtn.classList.add('asmatch-wrong'); setTimeout(() => roleBtn.classList.remove('asmatch-wrong', 'asmatch-selected'), 600); }
        if (respBtn) { respBtn.classList.add('asmatch-wrong'); setTimeout(() => respBtn.classList.remove('asmatch-wrong', 'asmatch-selected'), 600); }
      }
      _matchSelected = { role: null, resp: null };

      // Check if all matched
      const matched = Object.keys(_matchPairs).length;
      const status = document.getElementById('match-status');
      if (status) status.textContent = `${matched} of ${q.pairs.length} matched`;
      if (matched === q.pairs.length) {
        const submitBtn = document.getElementById('btn-submit-q');
        if (submitBtn) submitBtn.disabled = false;
      }
    }
  }

  // Called when user clicks a sequencing item
  let _seqClicks = [];
  function seqClick(idx) {
    if (_answered) return;
    const btn = document.querySelector(`[data-idx="${idx}"]`);
    if (!btn || btn.classList.contains('aseq-placed')) return;

    _seqClicks = _seqClicks || [];
    const rank = _seqClicks.length + 1;
    _seqClicks.push(idx);
    btn.classList.add('aseq-placed');
    const rankEl = document.getElementById(`seq-rank-${idx}`);
    if (rankEl) { rankEl.textContent = rank; rankEl.classList.add('filled'); }

    const q = getCurrentQuestion();
    if (_seqClicks.length === q.items.length) {
      const submitBtn = document.getElementById('btn-submit-q');
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  function selectMC(index) {
    if (_answered) return;
    document.querySelectorAll('.q-option').forEach(b => {
      b.classList.remove('q-selected');
      b.setAttribute('aria-pressed', 'false');
    });
    const btn = document.querySelector(`[data-index="${index}"]`);
    if (btn) { btn.classList.add('q-selected'); btn.setAttribute('aria-pressed', 'true'); }
  }

  function submitAnswer() {
    if (_answered) return;
    const q = getCurrentQuestion();
    let correct = false;
    let feedbackText = '';

    if (q.type === 'mc') {
      const selected = document.querySelector('.q-option.q-selected');
      if (!selected) {
        showError('Please select an answer before submitting.');
        return;
      }
      const idx = parseInt(selected.dataset.index);
      correct = (idx === q.correctIndex);
      _answers.push({ qId: q.id, objectiveIndex: q.objectiveIndex, objectiveLabel: q.objectiveLabel, selectedIndex: idx, correct });

      document.querySelectorAll('.q-option').forEach((b, i) => {
        b.disabled = true;
        if (i === q.correctIndex) b.classList.add('q-correct');
        else if (b.classList.contains('q-selected')) b.classList.add('q-incorrect');
      });
      feedbackText = correct ? q.correctFeedback : q.incorrectFeedback;

    } else if (q.type === 'matching') {
      // All pairs must be matched (auto-submitted when all matched)
      correct = Object.keys(_matchPairs).length === q.pairs.length &&
        Object.keys(_matchPairs).every(k => parseInt(k) === _matchPairs[k]);
      _answers.push({ qId: q.id, objectiveIndex: q.objectiveIndex, objectiveLabel: q.objectiveLabel, correct });
      feedbackText = correct ? q.correctFeedback : q.incorrectFeedback;

    } else if (q.type === 'sequencing') {
      // Compare seqClicks order against correctPosition
      const items = document.querySelectorAll('.aseq-item');
      let allCorrect = true;
      _seqClicks.forEach((idx, rankIdx) => {
        const expectedPos = parseInt(document.querySelector(`[data-idx="${idx}"]`).dataset.correct);
        const isCorrect = expectedPos === (rankIdx + 1);
        if (!isCorrect) allCorrect = false;
        const rankEl = document.getElementById(`seq-rank-${idx}`);
        if (rankEl) {
          rankEl.classList.remove('filled');
          rankEl.classList.add(isCorrect ? 'correct-r' : 'wrong-r');
        }
        const btn = document.querySelector(`[data-idx="${idx}"]`);
        if (btn) {
          btn.classList.remove('aseq-placed');
          btn.classList.add(isCorrect ? 'aseq-correct' : 'aseq-incorrect');
          btn.disabled = true;
        }
      });
      correct = allCorrect;
      _answers.push({ qId: q.id, objectiveIndex: q.objectiveIndex, objectiveLabel: q.objectiveLabel, correct });
      feedbackText = correct ? q.correctFeedback : q.incorrectFeedback;
    }

    _answered = true;
    _seqClicks = [];

    // Show feedback
    const fb = document.getElementById('q-feedback');
    if (fb) {
      fb.className = `q-feedback show ${correct ? 'correct-fb' : 'incorrect-fb'}`;
      fb.innerHTML = `<strong>${correct ? '✓ Correct' : '✗ Incorrect'}</strong> ${escHtml(feedbackText)}`;
    }

    // Toggle buttons
    const submitBtn = document.getElementById('btn-submit-q');
    const nextBtn = document.getElementById('btn-next-q');
    if (submitBtn) submitBtn.classList.add('hidden');
    if (nextBtn) nextBtn.classList.remove('hidden');
  }

  function nextQuestion() {
    if (_currentIndex < _questions.length - 1) {
      _currentIndex++;
      const container = document.getElementById('question-body-wrap');
      if (container) renderQuestion(container);
    } else {
      // Calculate results
      const results = calculateResults();
      App.showResults(results);
    }
  }

  function calculateResults() {
    const total = _answers.length;
    const correct = _answers.filter(a => a.correct).length;
    const pct = Math.round((correct / total) * 100);
    const passed = pct >= COURSE.assessment.passingScore;

    // Per-objective breakdown
    const objResults = COURSE.objectives.map((obj, i) => {
      const relevant = _answers.filter(a => a.objectiveIndex === i);
      if (relevant.length === 0) return { objective: obj, passed: null };
      const allPass = relevant.every(a => a.correct);
      return { objective: obj, passed: allPass, label: relevant[0].objectiveLabel };
    });

    return { score: pct, passed, correct, total, answers: _answers, objectiveResults: objResults };
  }

  function showError(msg) {
    const fb = document.getElementById('q-feedback');
    if (fb) {
      fb.className = 'q-feedback show incorrect-fb';
      fb.innerHTML = msg;
    }
  }

  function escHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { init, renderQuestion, selectMC, matchClick, seqClick, submitAnswer, nextQuestion, calculateResults };
})();
