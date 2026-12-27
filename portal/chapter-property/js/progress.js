/* ===================================================================
   progress.js — Progress Tracking Module
   Uses localStorage for persistence across browser sessions.
   =================================================================== */

'use strict';

const DLA_PROGRESS_KEY = 'DLA_PROP_2026_progress';

const Progress = (() => {
  let _data = null;

  function _default() {
    return {
      learnerName: '',
      started: false,
      startedAt: null,
      modules: {},       // moduleId -> { visitedSlides: [], completed: bool }
      kcAnswers: {},     // moduleId -> [{ qIdx, selected, correct }]
      assessment: null,  // { score, passed, answers[], completedAt, certNumber }
    };
  }

  function load() {
    _data = _default();
    return _data;
  }

  function save() {
    // Session-only: no localStorage persistence
  }

  function get() { return _data; }

  function setLearnerName(name) {
    _data.learnerName = name.trim();
    _data.started = true;
    if (!_data.startedAt) _data.startedAt = new Date().toISOString();
    save();
  }

  function visitSlide(moduleId, slideIndex) {
    if (!_data.modules[moduleId]) {
      _data.modules[moduleId] = { visitedSlides: [], completed: false };
    }
    const mod = _data.modules[moduleId];
    if (!mod.visitedSlides.includes(slideIndex)) {
      mod.visitedSlides.push(slideIndex);
    }
    save();
  }

  function completeModule(moduleId) {
    if (!_data.modules[moduleId]) {
      _data.modules[moduleId] = { visitedSlides: [], completed: false };
    }
    _data.modules[moduleId].completed = true;
    save();
  }

  function isModuleCompleted(moduleId) {
    return _data.modules[moduleId] && _data.modules[moduleId].completed;
  }

  function getModuleVisitedCount(moduleId) {
    if (!_data.modules[moduleId]) return 0;
    return _data.modules[moduleId].visitedSlides.length;
  }

  // A module is unlocked if the previous module is complete (or it's module 0)
  function isModuleUnlocked(moduleIndex) {
    if (moduleIndex === 0) return true;
    const modules = Object.keys(COURSE.modules);
    const prevId = COURSE.modules[moduleIndex - 1].id;
    return isModuleCompleted(prevId);
  }

  function isAssessmentUnlocked() {
    return COURSE.modules.every(m => isModuleCompleted(m.id));
  }

  function saveKCAnswers(moduleId, answers) {
    _data.kcAnswers[moduleId] = answers;
    save();
  }

  function getKCAnswers(moduleId) {
    return _data.kcAnswers[moduleId] || null;
  }

  function saveAssessment(score, passed, answers, certNumber) {
    _data.assessment = {
      score,
      passed,
      answers,
      completedAt: new Date().toISOString(),
      certNumber,
    };
    save();
  }

  function getOverallProgress() {
    // Returns 0-100
    const total = COURSE.modules.length;
    const done = COURSE.modules.filter(m => isModuleCompleted(m.id)).length;
    const assessmentDone = _data.assessment && _data.assessment.passed ? 1 : 0;
    return Math.round(((done + assessmentDone) / (total + 1)) * 100);
  }

  function reset() {
    _data = _default();
  }

  return { load, get, save, setLearnerName, visitSlide, completeModule,
           isModuleCompleted, getModuleVisitedCount, isModuleUnlocked,
           isAssessmentUnlocked, saveKCAnswers, getKCAnswers,
           saveAssessment, getOverallProgress, reset };
})();
