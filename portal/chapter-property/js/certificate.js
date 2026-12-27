/* ===================================================================
   certificate.js — Certificate Generation & Print
   =================================================================== */
'use strict';

const Certificate = (() => {
  function generateNumber(name) {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    const datePart = `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}`;
    // Simple deterministic hash from name + date
    let hash = 0;
    const str = name + datePart;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    const num = Math.abs(hash) % 99999;
    return `CERT-${datePart}-${String(num).padStart(5, '0')}`;
  }

  function formatDate(isoString) {
    const d = isoString ? new Date(isoString) : new Date();
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function render(learnerName, score, completedAt, certNumber) {
    const el = document.getElementById('cert-display');
    if (!el) return;

    el.innerHTML = `
      <div class="cert-outer">
        <div class="cert-header">
          <div class="cert-org-name">Certificate of Completion</div>
          <div class="cert-chapter">Denton-Lewisville (TX) Alumni Chapter</div>
          <div class="cert-fraternity">Kappa Alpha Psi Fraternity, Inc.</div>
        </div>

        <div class="cert-body">
          <div class="cert-label">This certifies that</div>
          <div class="cert-certifies">&nbsp;</div>
          <div class="cert-name">${escHtml(learnerName)}</div>
          <div class="cert-certifies">has successfully completed</div>
          <div class="cert-course-title">Chapter Property Accountability Training</div>

          <div class="cert-divider"></div>

          <p class="cert-statement">
            Demonstrating knowledge and understanding of the Chapter Property Accountability Manual &amp; Operational Policy (POL-PROP-2026-01), including asset classification, security architecture, custody procedures, and financial accountability standards.
          </p>

          <div class="cert-meta">
            <div class="cert-meta-item">
              <div class="cert-meta-label">Date Completed</div>
              <div class="cert-meta-value">${formatDate(completedAt)}</div>
            </div>
            <div class="cert-meta-item">
              <div class="cert-meta-label">Final Score</div>
              <div class="cert-meta-value">${score}%</div>
            </div>
            <div class="cert-meta-item">
              <div class="cert-meta-label">Policy Reference</div>
              <div class="cert-meta-value">POL-PROP-2026-01</div>
            </div>
          </div>

          <div class="cert-policy" style="margin-top:0.5rem;font-size:0.72rem;color:#888;">
            This certificate reflects self-reported completion of an online training course and does not constitute a fraternal credential or guarantee of policy compliance.
          </div>
        </div>

        <div class="cert-footer">
          <div class="cert-footer-text">
            Denton-Lewisville (TX) Alumni Chapter | Kappa Alpha Psi Fraternity, Inc. | Property Accountability Training v1.0
          </div>
          <div class="cert-number">${escHtml(certNumber)}</div>
        </div>
      </div>
    `;
  }

  function print() {
    window.print();
  }

  function escHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { generateNumber, render, print, formatDate };
})();
