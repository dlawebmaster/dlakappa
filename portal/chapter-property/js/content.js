/* ===================================================================
   content.js — All Course Content Data
   Chapter Property Accountability Training
   Policy Reference: POL-PROP-2026-01
   =================================================================== */

'use strict';

const COURSE = {
  title: 'Chapter Property Accountability Training',
  organization: 'Denton-Lewisville (TX) Alumni Chapter',
  fraternity: 'Kappa Alpha Psi Fraternity, Inc.',
  policyRef: 'POL-PROP-2026-01',
  duration: '30 minutes',
  passingScore: 80,
  version: '1.0',

  objectives: [
    'Identify the legal ownership structure of chapter property and distinguish stewardship from ownership.',
    'Classify any chapter asset using the Property Control Number (PCN) system and the Rack-Shelf-Bin location system.',
    'Match each chapter role to its primary property accountability responsibilities.',
    'Apply the four-level security architecture and correctly identify access requirements for assets at each security level.',
    'Execute the correct sequence of steps for equipment check-out and return.',
    'Select the appropriate response to a damage, loss, or security breach scenario.',
    'Distinguish routine maintenance from capital replacement and identify the correct approval pathway.',
  ],

  modules: [
    // ================================================================
    // MODULE 1 — Ownership, Governance, and Roles
    // ================================================================
    {
      id: 'm1',
      number: 1,
      title: 'Ownership, Governance, and Roles',
      duration: '7 min',
      icon: '',
      objectives: [
        'Identify the chapter as the exclusive legal owner of all chapter property.',
        'Distinguish stewardship from ownership in role-based scenarios.',
        'Match each named role to its primary property-related responsibilities.',
        'Identify when emergency access is authorized and what documentation is required.',
      ],
      slides: [
        // Slide 0 — Intro
        {
          id: 'm1-s0',
          type: 'intro',
          title: 'Ownership, Governance, and Roles',
          lead: 'Before you can work with chapter property the right way, you need to understand who actually owns it — and who is responsible for what.',
          content: `<p>Every tangible asset owned by, purchased by, or donated to the Denton-Lewisville Alumni Chapter is governed by a clear accountability system. This module establishes the foundation: legal ownership, executive oversight, and the specific responsibilities assigned to each role in the chapter.</p>
          <p>Understanding this structure is not just policy compliance — it protects the chapter's assets, ensures financial transparency, and makes sure that irreplaceable items are never left in an ambiguous custody situation.</p>`,
          objectives: [0, 1, 2, 3],
        },
        // Slide 1 — Legal Ownership
        {
          id: 'm1-s1',
          type: 'content',
          title: 'Who Owns Chapter Property?',
          lead: 'One principle overrides everything else: committee assignment is not ownership.',
          content: `<p>All chapter property — regardless of which committee purchased it, raised the funds for it, or uses it day to day — is the <strong>exclusive legal property of the Denton-Lewisville (TX) Alumni Chapter</strong>.</p>

          <div class="callout callout-key">
            <div class="callout-title">Key Principle</div>
            Committee assignment confers <strong>stewardship and operational access</strong> — never personal or committee ownership. When a committee chair leaves office, the assets stay with the chapter.
          </div>

          <h3>Governance Structure</h3>
          <p>Three layers of authority govern chapter property:</p>
          <ul>
            <li><strong>Fraternal Ownership</strong> — The chapter holds exclusive legal title to all assets, regardless of funding source or committee assignment.</li>
            <li><strong>Executive Committee Oversight</strong> — Led by the Polemarch, the Executive Committee maintains administrative oversight of all capital assets and property dispositions in accordance with chapter bylaws.</li>
            <li><strong>Property Management Directorate</strong> — Day-to-day operational administration, supply room control, and custody tracking are delegated to the Chapter Property Manager (CPM) and Assistant Chapter Property Manager (ACPM).</li>
          </ul>

          <div class="callout callout-info">
            <div class="callout-title">Why This Matters</div>
            When a committee purchases assets using fundraising revenue, those assets immediately belong to the chapter — not the committee's bank account, not the committee chair. This protects both the chapter and individual members from legal and financial disputes over custody.
          </div>`,
        },
        // Slide 2 — Roles (interactive matching)
        {
          id: 'm1-s2',
          type: 'interaction',
          interactionType: 'matching',
          title: 'Roles & Responsibilities',
          lead: 'Match each role to its primary property accountability responsibility.',
          instruction: 'Click a role on the left, then click its matching responsibility on the right. All five must be matched correctly.',
          pairs: [
            {
              role: 'Chapter Property Manager (CPM)',
              responsibility: 'Maintains the Master Property Book; oversees custody forms, quarterly inventories, and intake/return inspections.',
            },
            {
              role: 'Assistant Chapter Property Manager (ACPM)',
              responsibility: 'Manages bin labeling, maintenance logs, and assists with physical check-in/check-out inspections.',
            },
            {
              role: 'Committee Chairs',
              responsibility: 'Submits equipment requests; maintains Committee Sub-Ledgers; reports loss or damage immediately.',
            },
            {
              role: 'Chapter Historian',
              responsibility: 'Maintains physical and ledger custody of Level D Restricted / Historical assets; conducts annual preservation inspections.',
            },
            {
              role: 'Keeper of Exchequer',
              responsibility: 'Reconciles Master Property Book valuations with financial ledgers annually; oversees capital equipment replacement funding.',
            },
          ],
        },
        // Slide 3 — Key Control & Emergency Access
        {
          id: 'm1-s3',
          type: 'content',
          title: 'Key Control & Emergency Access',
          lead: 'Access to chapter property storage is strictly controlled — and for good reason.',
          content: `<h3>Who Has Access?</h3>
          <p>Access codes, physical keys, gate codes, and container combinations are strictly restricted. The CPM maintains an active <strong>Key Control Register (Form KCR-1)</strong> listing every individual granted facility or container access.</p>

          <h3>When Must Codes Be Rotated?</h3>
          <p>Access codes for Level 1 facilities and Level 3/4 locks must be changed:</p>
          <ul>
            <li><strong>Annually on July 1</strong> — the start of each fraternal administration year.</li>
            <li><strong>Immediately</strong> upon any change, resignation, or removal of a CPM, ACPM, or Executive Officer.</li>
            <li><strong>Immediately</strong> upon any suspected compromise or security breach.</li>
          </ul>

          <div class="callout callout-warning">
            <div class="callout-title">Common Mistake</div>
            Annual rotation on July 1 is the <em>minimum</em>. A mid-year CPM resignation requires immediate code rotation — waiting until July 1 is a security violation.
          </div>

          <h3>Emergency Access Procedure</h3>
          <p>If emergency access is required and <strong>neither the CPM nor ACPM is available</strong>:</p>
          <ul>
            <li>Access may be granted only by <strong>joint written authorization</strong> (email or text) from the <strong>Polemarch AND Vice Polemarch</strong>.</li>
            <li>Verbal authorization is not sufficient.</li>
            <li>Every emergency entry must be <strong>logged in the storage access register within 24 hours</strong>.</li>
          </ul>`,
        },
        // Slide 4 — Knowledge Check
        {
          id: 'm1-s4',
          type: 'knowledge-check',
          title: 'Module 1 Knowledge Check',
          questions: [
            {
              text: 'The Golf Tournament Committee used its own fundraising revenue to purchase 45 embroidered polo shirts. The outgoing committee chair tells a new member the shirts belong to the GT Committee, not the chapter. What is the correct response?',
              options: [
                { text: 'The chair is correct — funds raised by a committee purchase assets for that committee.', correct: false },
                { text: 'The shirts belong to the chapter. Committee assignment is stewardship only, not ownership.', correct: true },
                { text: 'Ownership depends on how the funds were raised and whether the chapter was involved.', correct: false },
                { text: 'Only items purchased with chapter general funds belong to the chapter.', correct: false },
              ],
              correctFeedback: 'Correct. Section 1.3(1) of the policy is clear: all chapter property is the exclusive legal property of the chapter regardless of funding source. Committee assignment grants operational access — never ownership. When a chair leaves, the assets stay.',
              incorrectFeedback: 'Not quite. Section 1.3(1) states that all chapter property belongs to the chapter regardless of which committee raised the funds. Think of committee assignment as a loan, not a deed of ownership.',
            },
            {
              text: 'The CPM resigns in January. When must the facility access codes be changed?',
              options: [
                { text: 'At the next regularly scheduled rotation on July 1.', correct: false },
                { text: 'Within 30 days of the CPM\'s resignation.', correct: false },
                { text: 'Immediately upon the CPM\'s resignation — rotation cannot wait.', correct: true },
                { text: 'Only if the CPM\'s access badge has not been returned.', correct: false },
              ],
              correctFeedback: 'Correct. Section 2.2(3) requires immediate code rotation upon any change, resignation, or removal of a CPM, ACPM, or Executive Officer. Waiting for the annual July 1 rotation would leave the storage facility vulnerable.',
              incorrectFeedback: 'Incorrect. Per Section 2.2(3), code rotation is required immediately upon any CPM change — not at the next scheduled annual rotation. Every day of delay is a potential security gap.',
            },
          ],
        },
      ],
    },

    // ================================================================
    // MODULE 2 — The Property Book: Coding, Classification & Location
    // ================================================================
    {
      id: 'm2',
      number: 2,
      title: 'The Property Book: Coding, Classification & Location',
      duration: '8 min',
      icon: '',
      objectives: [
        'Decode any Property Control Number (PCN) using its three components.',
        'Construct a correct PCN for a described asset.',
        'Interpret a storage location code to identify the correct rack, shelf, and bin.',
        'Classify any given asset by its correct security level (A through D).',
      ],
      slides: [
        // Slide 0 — Intro
        {
          id: 'm2-s0',
          type: 'intro',
          title: 'The Property Book: Coding, Classification & Location',
          lead: 'Every chapter asset has a unique identity. This module gives you the skills to read, decode, and use the chapter\'s property management system.',
          content: `<p>The Master Property Book (MPB) is the official register of all chapter tangible property. Every item in storage has a unique Property Control Number (PCN), a storage location code, and a security classification — and knowing how to read these systems means you can find, identify, and properly handle any chapter asset.</p>`,
          objectives: [0, 1, 2, 3],
        },
        // Slide 1 — PCN Decoder interaction
        {
          id: 'm2-s1',
          type: 'interaction',
          interactionType: 'pcn-decoder',
          title: 'The Property Control Number (PCN)',
          lead: 'Click each segment of the PCN to reveal what it means.',
          samplePCN: 'DLA-GT-AP-004',
          segments: [
            { code: 'DLA', label: 'Chapter Prefix', meaning: 'Denton-Lewisville Alumni — the chapter identifier prefix applied to every PCN.' },
            { code: 'GT', label: 'Ownership Code', meaning: 'Golf Tournament Assigned — identifies which chapter department owns or is responsible for this asset.' },
            { code: 'AP', label: 'Category Code', meaning: 'Apparel & Wearables — identifies the type of asset (polo shirts, sweaters, cardigans, ties).' },
            { code: '004', label: 'Item ID', meaning: 'Sequential item number 004 — uniquely identifies this specific item or lot within its category.' },
          ],
          instruction: 'Click each colored segment of the PCN above to learn what it represents.',
        },
        // Slide 2 — Code Reference
        {
          id: 'm2-s2',
          type: 'content',
          title: 'Ownership & Category Code Reference',
          lead: 'Every PCN is built from a standard set of codes. Use this reference whenever you need to identify or create a PCN.',
          content: `
          <div class="code-grid">
            <div class="code-section">
              <div class="code-section-title">Ownership Codes</div>
              <div class="code-item"><span class="code-badge">CH</span><span class="code-desc">General Chapter Asset (Shared)</span></div>
              <div class="code-item"><span class="code-badge">KL</span><span class="code-desc">Kappa League Assigned</span></div>
              <div class="code-item"><span class="code-badge">GR</span><span class="code-desc">Guide Right Assigned</span></div>
              <div class="code-item"><span class="code-badge">GT</span><span class="code-desc">Golf Tournament Assigned</span></div>
              <div class="code-item"><span class="code-badge">HI</span><span class="code-desc">Historical / Archival Asset</span></div>
              <div class="code-item"><span class="code-badge">AD</span><span class="code-desc">Administrative Property</span></div>
              <div class="code-item"><span class="code-badge">MK</span><span class="code-desc">Marketing &amp; Communications</span></div>
            </div>
            <div class="code-section">
              <div class="code-section-title">Category Codes</div>
              <div class="code-item"><span class="code-badge">SE</span><span class="code-desc">Shelter &amp; Event Equipment</span></div>
              <div class="code-item"><span class="code-badge">AP</span><span class="code-desc">Apparel &amp; Wearables</span></div>
              <div class="code-item"><span class="code-badge">AC</span><span class="code-desc">Accessories &amp; Regalia</span></div>
              <div class="code-item"><span class="code-badge">EL</span><span class="code-desc">Electronics &amp; A/V Equipment</span></div>
              <div class="code-item"><span class="code-badge">PR</span><span class="code-desc">Print &amp; Promotional Materials</span></div>
              <div class="code-item"><span class="code-badge">ST</span><span class="code-desc">Storage &amp; Handling Equipment</span></div>
            </div>
          </div>

          <div class="callout callout-info">
            <div class="callout-title">Example: Building a PCN</div>
            The chapter purchases a new set of retractable marketing banners. The correct PCN would be: <strong>DLA-MK-SE-XXX</strong> (Marketing, Shelter/Event Equipment). The CPM assigns the sequential item number when recording it in the Master Property Book.
          </div>`,
        },
        // Slide 3 — Storage Location System
        {
          id: 'm2-s3',
          type: 'content',
          title: 'Storage Location System',
          lead: 'Every item in the storage facility has an address. Knowing the location code system means you can find — or return — any item correctly.',
          content: `<h3>Location Code Format</h3>
          <p>Every storage position follows the format: <strong>Rack – Shelf – Bin</strong></p>
          <ul>
            <li><strong>Rack 1 - Shelf 1 - Bin 1:</strong> Rack 1, Bottom Shelf, First Bin (Large Heavy-Duty Tote)</li>
            <li><strong>Rack 2 - Shelf 3 - Bin 2:</strong> Rack 2, Third Shelf Level, Second Bin (Medium Clear Tote)</li>
            <li><strong>FL-01:</strong> Floor Position 01 — staging area for heavy equipment like the 20×20 tent frame</li>
            <li><strong>FL-02:</strong> Floor Position 02 — AV equipment (65" TV, rolling AV stand)</li>
          </ul>

          <h3>Container Classes</h3>
          <div class="table-wrapper">
            <table class="data-table">
              <thead><tr><th>Class</th><th>Specifications</th><th>Primary Usage</th></tr></thead>
              <tbody>
                <tr><td><strong>Class L (Large)</strong></td><td>27–30 Gallon Black/Yellow Totes</td><td>Tent canopies, sidewalls, large apparel lots</td></tr>
                <tr><td><strong>Class M (Medium)</strong></td><td>12–15 Gallon Clear Latching Containers</td><td>Cardigans, sweaters, packaged polo shirts</td></tr>
                <tr><td><strong>Class S (Small)</strong></td><td>5–8 Gallon Clear Stackable Containers</td><td>Lapel pins, cufflinks, ties, stickers, office supplies</td></tr>
                <tr><td><strong>Class H (Hard Case)</strong></td><td>Padded Rolling Flight/Road Cases</td><td>Television, AV electronics, sound equipment</td></tr>
              </tbody>
            </table>
          </div>
          <div class="callout callout-warning">
            <div class="callout-title">Return Rule</div>
            Items must always be <strong>returned to their assigned bin</strong>, not placed in a convenient empty space. Misplaced items delay future retrievals and distort inventory counts.
          </div>`,
        },
        // Slide 4 — Security Classification
        {
          id: 'm2-s4',
          type: 'content',
          title: 'Security Classification Matrix',
          lead: 'Every asset has a security level that determines who can access it and what documentation is required.',
          content: `<div class="table-wrapper">
            <table class="data-table">
              <thead><tr><th>Level</th><th>Definition</th><th>Examples</th><th>Access Requirement</th></tr></thead>
              <tbody>
                <tr>
                  <td><strong>Level A</strong></td>
                  <td>General Property</td>
                  <td>Polo shirts, stickers, coolers, stationery, lap pins</td>
                  <td>Standard CPM check-out</td>
                </tr>
                <tr>
                  <td><strong>Level B</strong></td>
                  <td>Controlled Property</td>
                  <td>Tents, banners, flags, AV stand, cufflinks</td>
                  <td>Signed Equipment Custody Form (ECF-1)</td>
                </tr>
                <tr>
                  <td><strong>Level C</strong></td>
                  <td>Secure Property</td>
                  <td>65" Smart TV, sound systems, 20×20 tent frame</td>
                  <td>CPM + Committee Chair approval required</td>
                </tr>
                <tr>
                  <td><strong>Level D</strong></td>
                  <td>Restricted Property</td>
                  <td>Ritual books, original Charter, historic relics</td>
                  <td><strong>Two-Person Integrity — Polemarch + CPM only</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="callout callout-key">
            <div class="callout-title">Level D: The Highest Standard</div>
            Level D Restricted assets require the physical presence of <strong>both</strong> the Polemarch and the CPM. No other combination of officers or members qualifies. These items are irreplaceable — the original Chapter Charter and ritual paraphernalia cannot be reconstructed or replaced if lost or damaged.
          </div>`,
        },
        // Slide 5 — Knowledge Check
        {
          id: 'm2-s5',
          type: 'knowledge-check',
          title: 'Module 2 Knowledge Check',
          questions: [
            {
              text: 'What does the PCN "DLA-CH-EL-018" tell you about the item?',
              options: [
                { text: 'Golf Tournament electronics asset, item number 018.', correct: false },
                { text: 'General chapter electronics asset, item number 018.', correct: true },
                { text: 'Administrative promotional asset, item number 018.', correct: false },
                { text: 'Marketing electrical asset, sequential ID 018.', correct: false },
              ],
              correctFeedback: 'Correct. DLA is the chapter prefix. CH = General Chapter Asset (Shared). EL = Electronics & A/V. 018 is the sequential item ID. This is the 65" Smart LED Presentation Television.',
              incorrectFeedback: 'Incorrect. Break the PCN into its parts: DLA (chapter prefix) – CH (General Chapter, Shared) – EL (Electronics & A/V) – 018 (item number). The ownership code CH indicates a shared general chapter asset, not Golf Tournament (GT), Administrative (AD), or Marketing (MK).',
            },
            {
              text: 'A member needs item DLA-CH-AP-007 (Official Chapter Crest Cardigans). The property book shows its location as "Rack 2 - Shelf 3 - Bin 1." Where should the member look?',
              options: [
                { text: 'Rack 2, top shelf, first bin from the left.', correct: false },
                { text: 'Rack 2, third shelf level from the bottom, first bin position.', correct: true },
                { text: 'Floor position 2, adjacent to Rack 2.', correct: false },
                { text: 'Rack 3, Shelf 2, any bin with cardigans visible.', correct: false },
              ],
              correctFeedback: 'Correct. Location code Rack 2 - Shelf 3 - Bin 1 means: navigate to Rack 2, count up to the third shelf level, then find bin position 1 on that shelf. Shelves are counted from the bottom up.',
              incorrectFeedback: 'Incorrect. The location code Rack 2 - Shelf 3 - Bin 1 specifies: Rack 2 → third shelf level (counted from the bottom) → bin position 1 on that shelf. Never substitute a different rack or floor position based on a guess.',
            },
            {
              text: 'The chapter\'s 65" Smart LED Presentation Television is classified as Level C. What does this mean for access?',
              options: [
                { text: 'Any chapter member may check out the TV with a standard sign-out.', correct: false },
                { text: 'The TV requires a signed Equipment Custody Form only.', correct: false },
                { text: 'The CPM and the requesting Committee Chair must both approve the check-out.', correct: true },
                { text: 'Only the Polemarch and CPM together may authorize access.', correct: false },
              ],
              correctFeedback: 'Correct. Level C (Secure Property) requires approval from both the CPM and the Committee Chair — not a standard check-out, and not the Polemarch-level Two-Person Integrity required for Level D.',
              incorrectFeedback: 'Incorrect. Level C is Secure Property — it requires CPM + Committee Chair approval. Standard check-out applies to Level A. Signed ECF-1 applies to Level B. Two-Person Integrity (Polemarch + CPM) applies to Level D only.',
            },
          ],
        },
      ],
    },

    // ================================================================
    // MODULE 3 — Security Architecture & Access Control
    // ================================================================
    {
      id: 'm3',
      number: 3,
      title: 'Security Architecture & Access Control',
      duration: '6 min',
      icon: '',
      objectives: [
        'Describe each of the four physical security levels and its controls.',
        'Identify the correct access and custody requirement for each security classification.',
        'Apply Key Control Register requirements including mandatory rotation triggers.',
        'Determine whether a proposed access action is authorized or unauthorized.',
      ],
      slides: [
        // Slide 0 — Intro
        {
          id: 'm3-s0',
          type: 'intro',
          title: 'Security Architecture & Access Control',
          lead: 'The chapter\'s Four-Level Physical Security System is not bureaucracy — it\'s a defense-in-depth strategy that protects assets worth thousands of dollars and items that can never be replaced.',
          content: `<p>From the front gate to the individual item, each security layer adds protection. Understanding what each level controls — and what happens when those controls are bypassed — is essential for every chapter member and officer.</p>`,
          objectives: [0, 1, 2, 3],
        },
        // Slide 1 — Security Levels Accordion
        {
          id: 'm3-s1',
          type: 'interaction',
          interactionType: 'accordion',
          title: 'The Four-Level Security System',
          lead: 'Click each security level to explore its controls and why each layer matters.',
          items: [
            {
              badge: '1',
              title: 'Level 1: Facility Access Security',
              subtitle: 'Perimeter and building entry controls',
              content: `<p>The outermost security layer controls who can enter the storage facility at all.</p>
              <div class="level-controls">
                <strong>Controls Include:</strong>
                <ul>
                  <li>Facility keypad access code</li>
                  <li>Gated perimeter security</li>
                  <li>Exterior surveillance lighting</li>
                  <li>Building access keycard or physical key</li>
                </ul>
              </div>
              <p>Only individuals listed on the Key Control Register (Form KCR-1) are authorized to use these access credentials.</p>`,
            },
            {
              badge: '2',
              title: 'Level 2: Storage Room Security',
              subtitle: 'Dedicated chapter storage space within the facility',
              content: `<p>Inside the building, the chapter's dedicated storage room has its own hardened access controls.</p>
              <div class="level-controls">
                <strong>Controls Include:</strong>
                <ul>
                  <li>High-security commercial padlocks</li>
                  <li>Locked door or cage with restricted access</li>
                  <li>Access limited strictly to CPM and Executive Officers</li>
                </ul>
              </div>
              <p>Even someone with Level 1 facility access cannot enter the storage room without explicit Level 2 authorization.</p>`,
            },
            {
              badge: '3',
              title: 'Level 3: Container Security',
              subtitle: 'Lockable enclosures inside the storage room',
              content: `<p>High-value assets inside the storage room are protected by a third layer of physical containment.</p>
              <div class="level-controls">
                <strong>Controls Include:</strong>
                <ul>
                  <li>Locked metal cabinets</li>
                  <li>Pelican hard cases with padlocks</li>
                  <li>Fireproof safes (for Level D assets)</li>
                  <li>Keyless combination locks</li>
                </ul>
              </div>
              <p>Level D Restricted assets — the Chapter Charter and ritual paraphernalia — are secured in Rack 4, Shelf 1 (Safe).</p>`,
            },
            {
              badge: '4',
              title: 'Level 4: Individual Item Security & Tamper Seals',
              subtitle: 'Physical security affixed directly to assets',
              content: `<p>The innermost layer physically secures individual high-value or restricted items, even within their containers.</p>
              <div class="level-controls">
                <strong>Controls Include:</strong>
                <ul>
                  <li>Braided steel security cables</li>
                  <li>Tamper-evident pull-seals with unique serial numbers</li>
                  <li>Equipment locks</li>
                </ul>
              </div>
              <p>If a tamper seal shows signs of breach, it must be documented on Form PDR-1 and reported to the CPM within 24 hours.</p>`,
            },
          ],
        },
        // Slide 2 — Branching scenario
        {
          id: 'm3-s2',
          type: 'interaction',
          interactionType: 'branching',
          title: 'Scenario: Emergency Access Request',
          scenario: {
            context: `It is the evening before a major chapter event. The CPM and ACPM are both unavailable and cannot be reached. A committee chair urgently needs to enter the storage facility to retrieve the <strong>65-inch Smart TV (Level C)</strong> and the <strong>Original Chapter Charter (Level D)</strong>.

He has memorized the Level 1 keypad code and proposes to bring a fellow member along so two people are present. "Two witnesses makes it okay," he says.`,
            question: 'What is the correct course of action?',
            choices: [
              {
                text: 'Allow entry. Two people are present, and both items are needed for a legitimate chapter event.',
                correct: false,
                feedback: 'Incorrect. Having two people present does not substitute for proper authorization. Two-person integrity requires specifically the Polemarch and CPM for Level D assets — not any two members. Without joint written authorization from the Polemarch and Vice Polemarch, no emergency access is permitted.',
              },
              {
                text: 'Obtain joint written authorization from the Polemarch AND Vice Polemarch before entering. The Level C TV may be retrieved under this authorization; the Level D Charter requires CPM + Polemarch presence and cannot be retrieved tonight.',
                correct: true,
                feedback: 'Correct. Emergency access requires joint written authorization from both the Polemarch and Vice Polemarch — email or text is acceptable, verbal approval is not. Even with that authorization, the Level D Charter cannot be retrieved without the physical presence of both the Polemarch and CPM. The emergency entry must also be logged in the access register within 24 hours. This may mean the Charter is not available for tonight\'s event — and that is the correct operational outcome when proper custody procedures cannot be followed.',
              },
              {
                text: 'Call the Polemarch for verbal approval. Verbal authorization from the chapter\'s highest officer is sufficient for an emergency.',
                correct: false,
                feedback: 'Incorrect. Section 2.2(4) requires joint written authorization — email or text — from both the Polemarch and Vice Polemarch. Verbal approval from the Polemarch alone does not meet this requirement. Written documentation creates an accountable record of emergency access.',
              },
              {
                text: 'No access is permitted under any circumstances without the physical presence of the CPM.',
                correct: false,
                feedback: 'Incorrect. Emergency access is possible under the correct authorization procedure: joint written authorization from the Polemarch and Vice Polemarch. However, this authorization applies to the facility and Level C/B assets — Level D items still require Two-Person Integrity with the Polemarch and CPM specifically.',
              },
            ],
          },
        },
        // Slide 3 — Knowledge Check
        {
          id: 'm3-s3',
          type: 'knowledge-check',
          title: 'Module 3 Knowledge Check',
          questions: [
            {
              text: 'Which security level controls access to the fireproof safe where the Chapter Charter and ritual paraphernalia are stored?',
              options: [
                { text: 'Level 1 — Facility perimeter access.', correct: false },
                { text: 'Level 2 — Storage room door lock.', correct: false },
                { text: 'Level 3 — Locked container / fireproof safe inside the storage room.', correct: true },
                { text: 'Level 4 — Individual tamper seals on the items themselves.', correct: false },
              ],
              correctFeedback: 'Correct. The fireproof safe is a Level 3 Container Security control. The Charter and ritual items (Level D assets) sit inside this safe, which itself sits inside the Level 2 storage room, which requires Level 1 facility access to reach.',
              incorrectFeedback: 'Incorrect. The fireproof safe is a Level 3 (Container Security) control — it is a lockable enclosure located inside the storage room. Level 1 = facility perimeter, Level 2 = storage room door, Level 3 = containers within the room, Level 4 = individual item security like tamper seals.',
            },
            {
              text: 'True or False: Access codes only need to be rotated once per year on July 1st, even if the ACPM resigns in February.',
              options: [
                { text: 'True — annual rotation on July 1 is the only required rotation schedule.', correct: false },
                { text: 'False — codes must be rotated immediately upon the resignation of any CPM, ACPM, or Executive Officer.', correct: true },
              ],
              correctFeedback: 'Correct. The annual July 1 rotation is the minimum, not the only trigger. Section 2.2(3) requires immediate rotation upon any change, resignation, or removal of the CPM, ACPM, or Executive Officers — and upon any suspected breach.',
              incorrectFeedback: 'Incorrect. The statement is false. July 1 is the annual rotation baseline. Any mid-year change to the CPM, ACPM, or Executive Officers requires immediate code rotation under Section 2.2(3). Waiting would leave former officers with valid access credentials.',
            },
          ],
        },
      ],
    },

    // ================================================================
    // MODULE 4 — Operational Procedures, Audits & Financial Accountability
    // ================================================================
    {
      id: 'm4',
      number: 4,
      title: 'Operational Procedures, Audits & Financial Accountability',
      duration: '6 min',
      icon: '',
      objectives: [
        'Apply the correct check-out sequence including lead times, Form ECF-1, and joint inspection.',
        'Evaluate whether a returned item meets return standards.',
        'Select the correct form and reporting timeline for damage or loss.',
        'Identify the correct audit type for a given triggering condition.',
        'Distinguish routine maintenance from capital replacement and identify the approval pathway for each.',
      ],
      slides: [
        // Slide 0 — Intro
        {
          id: 'm4-s0',
          type: 'intro',
          title: 'Operational Procedures, Audits & Financial Accountability',
          lead: 'Knowing the rules is one thing. Applying them correctly in real operational situations is what actually protects chapter assets.',
          content: `<p>This module converts policy language into practiced procedure. You will work through the full lifecycle of an equipment check-out — including what happens when something goes wrong — and learn the financial thresholds that govern maintenance and capital replacement decisions.</p>`,
          objectives: [0, 1, 2, 3, 4],
        },
        // Slide 1 — Check-Out Process
        {
          id: 'm4-s1',
          type: 'content',
          title: 'Equipment Request & Check-Out Procedure',
          lead: 'No chapter property leaves the storage facility without an executed Equipment Custody Form (Form ECF-1).',
          content: `<h3>Step 1: Submit the Equipment Request Form (ERF-1)</h3>
          <p>Committees requiring equipment must submit <strong>Form ERF-1</strong> to the CPM at least <strong>14 calendar days</strong> prior to the event. Late requests may not be fulfilled.</p>

          <h3>Step 2: Inter-Committee Borrowing Rules</h3>
          <p>If a committee needs equipment assigned to another committee (e.g., Guide Right needs Golf Tournament tents), approval is required from:</p>
          <ul>
            <li>The <strong>Chair of the assigned committee</strong>, AND</li>
            <li>The <strong>CPM</strong></li>
          </ul>
          <p>Scheduling conflicts between committees are resolved by the <strong>Vice Polemarch</strong>.</p>

          <h3>Step 3: Joint Inspection</h3>
          <p>Before any item is released, the CPM or ACPM and the borrower jointly inspect the equipment for pre-existing damage and completeness.</p>

          <h3>Step 4: Sign Form ECF-1</h3>
          <p>The borrower signs the <strong>Equipment Custody Form (Form ECF-1)</strong>, acknowledging receipt and accepting personal operational responsibility for safeguarding the items.</p>

          <h3>Step 5: Update the Property Book</h3>
          <p>The CPM marks each item as <strong>CHECKED OUT</strong> in the Property Book, recording the borrower's name, event title, and expected return date.</p>`,
        },
        // Slide 2 — Return Standards
        {
          id: 'm4-s2',
          type: 'content',
          title: 'Equipment Return & Serviceability Standards',
          lead: 'Returning equipment on time and in proper condition is a direct obligation — not a courtesy.',
          content: `<h3>Return Window</h3>
          <p>All equipment must be returned within <strong>48 hours</strong> following the conclusion of the event. Extensions must be granted in writing by the CPM before the deadline passes.</p>

          <h3>The Four Return Standards</h3>
          <p>Every item must be returned meeting ALL four conditions:</p>

          <div class="callout callout-key">
            <div class="callout-title">Return Checklist: All Four Required</div>
            <strong>Clean</strong> — Free of dirt, mud, and event debris.<br>
            <strong>Dry</strong> — Tents, banners, and sidewalls must be 100% dry to prevent mold and mildew.<br>
            <strong>Complete</strong> — All stakes, poles, ropes, remote controls, cables, and bags accounted for.<br>
            <strong>Repackaged</strong> — Folded neatly and placed back into the correct designated bin or case.
          </div>

          <h3>Return Sign-Off</h3>
          <p>The CPM or ACPM re-inspects the returned items and signs the <strong>Return Release</strong> section of Form ECF-1. Only after this signature is the borrower's custody responsibility officially cleared.</p>

          <div class="callout callout-warning">
            <div class="callout-title">Wet Tent Rule</div>
            A tent returned while even slightly damp will develop mold and mildew within days in a sealed bin. The CPM will not accept a wet return — the borrowing committee must dry the tent fully before custody is transferred back.
          </div>`,
        },
        // Slide 3 — Audits & Damage Reporting
        {
          id: 'm4-s3',
          type: 'content',
          title: 'Audits, Damage Reporting & Financial Accountability',
          lead: 'Chapter assets are regularly audited, and any loss or damage triggers a formal reporting process.',
          content: `<h3>Audit Schedule</h3>
          <div class="table-wrapper">
            <table class="data-table">
              <thead><tr><th>Audit Type</th><th>Frequency</th><th>Scope</th><th>Conducted By</th></tr></thead>
              <tbody>
                <tr><td><strong>Quarterly Inspection</strong></td><td>End of each quarter</td><td>100% of Level C and Level D property</td><td>CPM</td></tr>
                <tr><td><strong>Annual Wall-to-Wall</strong></td><td>June (end of fraternal year)</td><td>Complete physical count of all chapter assets</td><td>CPM + Keeper of Exchequer + Executive Officer</td></tr>
                <tr><td><strong>Change-of-Custody Audit</strong></td><td>Immediately upon new CPM or ACPM appointment</td><td>Full inventory verification</td><td>Incoming and outgoing CPM</td></tr>
              </tbody>
            </table>
          </div>

          <h3>Damage & Loss Reporting</h3>
          <p>Any lost, stolen, or damaged property must be documented on <strong>Form PDR-1 (Property Damage / Loss Report) within 24 hours</strong> of discovery.</p>
          <p>If property is lost or damaged due to failure to follow return procedures or gross misuse, the Executive Committee will review the incident. The responsible individual or committee may be assessed repair or replacement costs.</p>

          <h3>Financial Thresholds</h3>
          <div class="table-wrapper">
            <table class="data-table">
              <thead><tr><th>Category</th><th>Threshold</th><th>Approval Pathway</th></tr></thead>
              <tbody>
                <tr><td>Routine Maintenance</td><td>Under $500</td><td>CPM approval + committee operational budget</td></tr>
                <tr><td>Capital Replacement</td><td>$3,000 or more</td><td>CPM written recommendation → Executive Committee endorsement → Chapter membership vote</td></tr>
              </tbody>
            </table>
          </div>`,
        },
        // Slide 4 — Case Study
        {
          id: 'm4-s4',
          type: 'interaction',
          interactionType: 'case-study',
          title: 'Case Study: An Event Cycle',
          intro: 'Brother Marcus is chair of the Community Service Committee. He is planning a chapter outreach event and needs the 10×15 pop-up tent, 3 rolling coolers, and 4 retractable banner displays. Work through each step with him.',
          steps: [
            {
              title: 'Step 1: Submitting the Request',
              context: 'The event is in 10 days. Marcus submits Form ERF-1 to the CPM today.',
              question: 'Is this within the required lead time, and what should Marcus do?',
              choices: [
                { text: 'Yes, 10 days is within the 14-day requirement.', correct: false, feedback: 'Incorrect. 14 calendar days are required. 10 days is short — Marcus is out of compliance. He should submit immediately and contact the CPM directly to explain the situation and request approval. The CPM may or may not fulfill the request on a shortened timeline.' },
                { text: 'No — 14 calendar days are required. Marcus should submit immediately and contact the CPM directly to request an exception.', correct: true, feedback: 'Correct. The 14-day lead time exists so the CPM can schedule check-out, coordinate any inter-committee borrowing, and prepare the equipment. Marcus is already non-compliant but should still submit immediately and communicate directly.' },
              ],
            },
            {
              title: 'Step 2: Inter-Committee Borrowing',
              context: 'The retractable banner displays (PCN: DLA-CH-SE-013) are assigned to Marketing (MK). Marcus needs them for Community Service.',
              question: 'Who must approve the transfer?',
              choices: [
                { text: 'Only the CPM needs to approve the transfer since it\'s within the chapter.', correct: false, feedback: 'Incorrect. Inter-committee borrowing requires two approvals: the Chair of the assigned committee (Marketing, in this case) AND the CPM. One approval alone is insufficient.' },
                { text: 'The Marketing Committee Chair AND the CPM must both approve.', correct: true, feedback: 'Correct. Section 7.1(2) requires both the Chair of the assigned committee and the CPM to approve inter-committee borrowing. Scheduling conflicts are resolved by the Vice Polemarch.' },
              ],
            },
            {
              title: 'Step 3: Return Inspection',
              context: 'After the event, Marcus returns the equipment. On inspection, one cooler has grass debris inside and the tent fabric is still damp.',
              question: 'Can the CPM sign the Return Release on Form ECF-1?',
              choices: [
                { text: 'Yes — minor debris and slight dampness are acceptable; perfect condition isn\'t realistic after outdoor events.', correct: false, feedback: 'Incorrect. The return standards are non-negotiable: equipment must be returned Clean, Dry, Complete, and Repackaged. A damp tent stored in a bin will develop mold within days. The CPM cannot sign the Return Release until both conditions are corrected.' },
                { text: 'No — the cooler must be cleaned and the tent must be 100% dry before the Return Release can be signed.', correct: true, feedback: 'Correct. All four return standards (Clean, Dry, Complete, Repackaged) must be met before the CPM signs the Return Release. Marcus remains on the hook for custody until the items pass inspection.' },
              ],
            },
            {
              title: 'Step 4: Damage Discovered',
              context: 'During the inspection, the CPM notices a bent tent stake on the 10×15 pop-up tent.',
              question: 'What form must be filed and within what timeframe?',
              choices: [
                { text: 'Form ERF-1 must be filed when the committee requests replacement equipment.', correct: false, feedback: 'Incorrect. Form ERF-1 is the Equipment Request Form. Damage and loss are reported on Form PDR-1 (Property Damage/Loss Report), filed within 24 hours of discovery.' },
                { text: 'Form PDR-1 (Property Damage/Loss Report) must be filed within 24 hours.', correct: true, feedback: 'Correct. Any damage, loss, or stolen property triggers Form PDR-1 within 24 hours of discovery. The Executive Committee may review incidents of negligence and assess repair or replacement costs to the responsible party.' },
              ],
            },
          ],
        },
        // Slide 5 — Knowledge Check
        {
          id: 'm4-s5',
          type: 'knowledge-check',
          title: 'Module 4 Knowledge Check',
          questions: [
            {
              text: 'Which audit type is triggered immediately when a new CPM is appointed?',
              options: [
                { text: 'Annual Wall-to-Wall Inventory conducted each June.', correct: false },
                { text: 'Quarterly Inspection focused on Level C and D assets.', correct: false },
                { text: 'Change-of-Custody Audit conducted whenever a new CPM or ACPM is appointed.', correct: true },
                { text: 'A chapter-called special inventory at the next general meeting.', correct: false },
              ],
              correctFeedback: 'Correct. The Change-of-Custody Audit is performed immediately whenever a new CPM or ACPM is appointed. This protects both the incoming and outgoing officeholder by establishing a verified baseline at the point of transfer.',
              incorrectFeedback: 'Incorrect. A new CPM appointment triggers a Change-of-Custody Audit — conducted immediately, not at a scheduled quarterly or annual time. This establishes a verified handoff record for both officeholders.',
            },
            {
              text: 'The chapter\'s 20×20 heavy-duty frame tent ($3,500 replacement cost) has reached the end of its 10-year useful life. What is the correct approval pathway for replacement?',
              options: [
                { text: 'The CPM approves the replacement from the committee\'s operational budget.', correct: false },
                { text: 'The CPM and Keeper of Exchequer jointly approve without membership involvement.', correct: false },
                { text: 'The Executive Committee approves this independently as a standard capital decision.', correct: false },
                { text: 'The CPM submits a written recommendation; the Executive Committee endorses it; the chapter membership votes to approve.', correct: true },
              ],
              correctFeedback: 'Correct. Capital replacements of $3,000 or more require all three steps: CPM written recommendation → Executive Committee endorsement → chapter membership vote in accordance with financial bylaws. No single officer or body can approve this independently.',
              incorrectFeedback: 'Incorrect. The $3,500 replacement cost meets the capital replacement threshold (≥$3,000). This requires: a written CPM recommendation, Executive Committee endorsement, AND a chapter membership vote. Routine maintenance under $500 can be approved by the CPM alone.',
            },
            {
              text: 'A committee chair discovers on Friday evening that a lapel pin case went missing during the event that ended Thursday. What must happen first?',
              options: [
                { text: 'Report the loss verbally to the CPM at the next chapter meeting.', correct: false },
                { text: 'File Form PDR-1 (Property Damage/Loss Report) within 24 hours of discovery.', correct: true },
                { text: 'File Form ECF-1 and note the missing item under the return section.', correct: false },
                { text: 'Wait 7 days to confirm the item is truly lost before filing a report.', correct: false },
              ],
              correctFeedback: 'Correct. Any lost, stolen, or damaged property triggers Form PDR-1 within 24 hours of discovery — not 24 hours from when the event ended, but 24 hours from when the loss was discovered. The clock started Friday evening.',
              incorrectFeedback: 'Incorrect. Loss discovery triggers Form PDR-1 (Property Damage/Loss Report) within 24 hours of discovery. ECF-1 is the Equipment Custody Form for check-outs. Verbal reports and waiting periods are not acceptable — formal documentation protects the chapter and the individual.',
            },
          ],
        },
      ],
    },
  ],

  // ==================================================================
  // FINAL ASSESSMENT — 10 Questions
  // ==================================================================
  assessment: {
    title: 'Final Assessment',
    instructions: 'Answer all 10 questions. You need a score of 80% (8 of 10 correct) to pass. You will receive feedback after submitting each answer. After the assessment, you will see a detailed results breakdown.',
    passingScore: 80,
    questions: [
      // Q1 — Ownership (Obj. 1)
      {
        id: 'q1',
        objectiveIndex: 0,
        objectiveLabel: 'Obj. 1: Ownership & Governance',
        type: 'mc',
        text: 'The Golf Tournament Committee raised its own funds and used them to purchase 45 embroidered polo shirts (DLA-GT-AP-004). The outgoing committee chair tells a new member the shirts belong to the GT Committee and that the new member should take one home since "the chapter has nothing to do with it." What do you tell them?',
        options: [
          { text: 'The chair is correct — funds raised by a committee purchase assets for that committee.' },
          { text: 'The shirts belong to the chapter. Committee assignment is stewardship, not ownership.' },
          { text: 'Ownership depends on how the funds were raised and whether the chapter was officially involved.' },
          { text: 'Only items purchased with chapter general funds belong to the chapter.' },
        ],
        correctIndex: 1,
        correctFeedback: 'Correct. Section 1.3(1): All chapter property is the exclusive legal property of the Denton-Lewisville Alumni Chapter regardless of funding source. Committee assignment confers operational stewardship — never ownership. The shirts cannot be taken home by the chair or any member.',
        incorrectFeedback: 'Incorrect. Section 1.3(1) is clear: all chapter property belongs to the chapter regardless of which committee raised the funds. Taking any item home without a proper check-out is a custody violation. Review Module 1 on ownership and governance.',
      },
      // Q2 — Roles Matching (Obj. 3)
      {
        id: 'q2',
        objectiveIndex: 2,
        objectiveLabel: 'Obj. 3: Roles & Responsibilities',
        type: 'matching',
        text: 'Match each chapter role to its primary property accountability responsibility.',
        pairs: [
          { role: 'Chapter Property Manager (CPM)', responsibility: 'Maintains the Master Property Book and oversees all custody forms, inventories, and intake/return inspections.' },
          { role: 'Keeper of Exchequer', responsibility: 'Reconciles Master Property Book valuations with financial ledgers annually and oversees capital equipment replacement funding.' },
          { role: 'Committee Chairs', responsibility: 'Submits equipment requests and maintains Committee Sub-Ledgers; reports loss or damage immediately.' },
          { role: 'Chapter Historian', responsibility: 'Maintains physical and ledger custody of Level D Restricted / Historical assets and conducts annual preservation inspections.' },
        ],
        correctFeedback: 'Correct. Each role has a distinct, non-overlapping accountability function. The CPM manages the day-to-day property system; the Keeper of Exchequer ties property valuations to the financial ledger; Committee Chairs manage their committee\'s assigned assets; the Historian safeguards irreplaceable Level D items.',
        incorrectFeedback: 'Incorrect. Review Module 1. The CPM maintains the Property Book; the Keeper of Exchequer handles financial reconciliation; Committee Chairs submit requests and maintain sub-ledgers; the Chapter Historian holds custody of Level D Historical assets.',
      },
      // Q3 — PCN Decoding (Obj. 2)
      {
        id: 'q3',
        objectiveIndex: 1,
        objectiveLabel: 'Obj. 2: PCN & Location System',
        type: 'mc',
        text: 'The PCN for the chapter\'s 65-inch Smart LED Presentation Television is DLA-AD-EL-018. Based on this PCN, which statement is correct?',
        options: [
          { text: 'It is a Marketing asset classified as an accessory, item number 018.' },
          { text: 'It is a Historical asset classified as electronics, item number 018.' },
          { text: 'It is an Administrative asset classified as electronics, item number 018.' },
          { text: 'It is a General Chapter asset classified as apparel, item number 018.' },
        ],
        correctIndex: 2,
        correctFeedback: 'Correct. DLA = chapter prefix; AD = Administrative Property; EL = Electronics & A/V; 018 = item number. This is exactly how PCNs are read — each segment has a defined meaning from the code reference table.',
        incorrectFeedback: 'Incorrect. Decode the PCN segment by segment: DLA (chapter prefix) – AD (Administrative Property, not Marketing or Historical) – EL (Electronics & A/V, not Accessories or Apparel) – 018 (item number). Review Module 2 on the PCN code reference.',
      },
      // Q4 — Location Code (Obj. 2)
      {
        id: 'q4',
        objectiveIndex: 1,
        objectiveLabel: 'Obj. 2: PCN & Location System',
        type: 'mc',
        text: 'The property book lists the Kappa League Branded Backpacks (DLA-KL-AP-005) at location "Rack 2 - Shelf 2 - Bin 1." A member is looking for these backpacks. Which description correctly follows the location code?',
        options: [
          { text: 'Floor position 2, near Rack 2, in the first staging area.' },
          { text: 'Rack 2, the top shelf, first bin from the left.' },
          { text: 'Rack 2, counting up from the bottom to the second shelf level, bin position 1.' },
          { text: 'Any rack on the second aisle, second shelf, first available bin.' },
        ],
        correctIndex: 2,
        correctFeedback: 'Correct. Location codes are read as: Rack number → Shelf level (counted from the bottom) → Bin position on that shelf. Rack 2 - Shelf 2 - Bin 1 means navigate to Rack 2, count up to the second shelf, find bin position 1.',
        incorrectFeedback: 'Incorrect. Location codes follow a strict format: Rack (identifies which rack unit) → Shelf (numbered from the bottom up) → Bin (position on that shelf). FL-XX codes indicate floor positions. "Rack 2 - Shelf 2 - Bin 1" means: Rack 2, second shelf from the bottom, first bin. Review Module 2.',
      },
      // Q5 — Security Level (Obj. 4)
      {
        id: 'q5',
        objectiveIndex: 3,
        objectiveLabel: 'Obj. 4: Security Architecture',
        type: 'mc',
        text: 'A committee chair needs to access the Original Chapter Charter Document & Historic Ceremonial Relics (DLA-HI-AC-020) stored in Rack 4 - Shelf 1 (Safe). Which access requirement applies?',
        options: [
          { text: 'Standard CPM check-out with a signed Form ECF-1.' },
          { text: 'CPM approval plus the requesting Committee Chair\'s signature.' },
          { text: 'Joint written authorization from the Polemarch and Vice Polemarch.' },
          { text: 'Two-Person Integrity: physical presence of both the Polemarch and the CPM.' },
        ],
        correctIndex: 3,
        correctFeedback: 'Correct. The Chapter Charter is classified Level D — Restricted Property. Level D requires Two-Person Integrity with specifically the Polemarch and CPM present. No other combination of officers qualifies. This is the highest custody standard in the policy.',
        incorrectFeedback: 'Incorrect. The Charter (DLA-HI-AC-020) is a Level D Restricted asset. Level D requires Two-Person Integrity — the physical co-presence of the Polemarch and the CPM. Joint written authorization from the Polemarch and Vice Polemarch is the emergency access procedure for the facility, not for Level D items. Review Module 2 (Security Classification Matrix) and Module 3.',
      },
      // Q6 — Key Rotation (Obj. 4)
      {
        id: 'q6',
        objectiveIndex: 3,
        objectiveLabel: 'Obj. 4: Security Architecture',
        type: 'mc',
        text: 'True or False: If the ACPM resigns in March, the chapter may wait until July 1 to rotate facility access codes since that is the scheduled annual rotation date.',
        options: [
          { text: 'True — July 1 is the designated rotation date and it applies to all personnel changes.' },
          { text: 'False — codes must be rotated immediately upon any change, resignation, or removal of the ACPM.' },
        ],
        correctIndex: 1,
        correctFeedback: 'Correct — the statement is False. Section 2.2(3) requires immediate code rotation upon any change, resignation, or removal of a CPM, ACPM, or Executive Officer. Waiting for July 1 would leave a former ACPM with valid access credentials for months.',
        incorrectFeedback: 'Incorrect — the answer is False. The July 1 annual rotation is the minimum baseline, not the only trigger. Any mid-year personnel change requires immediate rotation. A resigned ACPM retaining valid access codes is a security breach, not a procedural convenience.',
      },
      // Q7 — Emergency Access (Obj. 4)
      {
        id: 'q7',
        objectiveIndex: 3,
        objectiveLabel: 'Obj. 4: Security Architecture',
        type: 'mc',
        text: 'Neither the CPM nor the ACPM can be reached the night before a major event. A committee chair needs emergency access to retrieve Level B and Level C equipment. What is the correct procedure?',
        options: [
          { text: 'Any two Executive Officers may jointly authorize emergency facility access verbally.' },
          { text: 'Obtain joint written authorization (email or text) from both the Polemarch AND Vice Polemarch; log the entry within 24 hours.' },
          { text: 'No access is ever possible without the physical presence of the CPM or ACPM.' },
          { text: 'The committee chair may self-authorize if the equipment is needed for an official chapter event.' },
        ],
        correctIndex: 1,
        correctFeedback: 'Correct. Section 2.2(4): Emergency access requires joint written authorization from the Polemarch AND Vice Polemarch — both officers, in writing (email or text). Every emergency entry must then be logged within 24 hours. Verbal authorization is not sufficient.',
        incorrectFeedback: 'Incorrect. Emergency access requires joint written authorization from the Polemarch AND Vice Polemarch — not verbal authorization, not a single officer, not self-authorization. The entry must also be logged in the storage access register within 24 hours. Review Module 3.',
      },
      // Q8 — Sequencing (Obj. 5)
      {
        id: 'q8',
        objectiveIndex: 4,
        objectiveLabel: 'Obj. 5: Check-Out Procedure',
        type: 'sequencing',
        text: 'Place the equipment check-out steps in the correct order by clicking them 1 through 4.',
        items: [
          { text: 'CPM marks the item as CHECKED OUT in the Property Book with borrower name and expected return date.', correctPosition: 4 },
          { text: 'Borrower signs Form ECF-1 (Equipment Custody Form), accepting personal custody responsibility.', correctPosition: 3 },
          { text: 'CPM/ACPM and borrower conduct a joint pre-release inspection of the equipment.', correctPosition: 2 },
          { text: 'Committee submits Form ERF-1 (Equipment Request Form) at least 14 calendar days before the event.', correctPosition: 1 },
        ],
        correctFeedback: 'Correct sequence. The 14-day lead time exists so the CPM can prepare; the joint inspection protects both parties by documenting pre-existing conditions; ECF-1 formalizes custody transfer; the property book update creates the official record.',
        incorrectFeedback: 'Incorrect sequence. The correct order is: (1) Submit ERF-1 at least 14 days in advance → (2) Joint inspection by CPM/ACPM and borrower → (3) Borrower signs Form ECF-1 → (4) CPM marks item as CHECKED OUT in the Property Book. Review Module 4.',
      },
      // Q9 — Damage Reporting (Obj. 6)
      {
        id: 'q9',
        objectiveIndex: 5,
        objectiveLabel: 'Obj. 6: Damage & Loss Reporting',
        type: 'mc',
        text: 'During post-event return inspection, the CPM discovers that a retractable banner display has a broken locking mechanism. What is the correct immediate action?',
        options: [
          { text: 'Note the damage verbally to the committee chair and schedule a repair at the next available opportunity.' },
          { text: 'Complete Form PDR-1 (Property Damage/Loss Report) within 24 hours of discovery.' },
          { text: 'Complete Form ECF-1 and annotate the damage in the Return Release section.' },
          { text: 'Wait 7 days to see if the damage can be repaired before filing a formal report.' },
        ],
        correctIndex: 1,
        correctFeedback: 'Correct. Any lost, stolen, or damaged property triggers Form PDR-1 within 24 hours of discovery. ECF-1 is the custody form for check-outs and returns — it does not substitute for formal damage reporting. Verbal notes and waiting periods are not compliant.',
        incorrectFeedback: 'Incorrect. Damage discovery requires Form PDR-1 (Property Damage/Loss Report) within 24 hours — not verbal notation, not a repurposed ECF-1, and not a waiting period. The Executive Committee uses PDR-1 records to determine whether repair or replacement costs should be assessed. Review Module 4.',
      },
      // Q10 — Financial Threshold (Obj. 7)
      {
        id: 'q10',
        objectiveIndex: 6,
        objectiveLabel: 'Obj. 7: Financial Accountability',
        type: 'mc',
        text: 'The chapter\'s 20×20 heavy-duty frame tent (DLA-CH-SE-002, replacement cost $3,500) has reached the end of its 10-year useful life. Which describes the correct capital replacement approval pathway?',
        options: [
          { text: 'The CPM may approve the purchase from the event committee\'s operational budget.' },
          { text: 'The CPM and Keeper of Exchequer jointly approve the expenditure without membership involvement.' },
          { text: 'The Executive Committee votes to approve independently as a standard capital decision.' },
          { text: 'The CPM submits a written recommendation; the Executive Committee endorses it; the chapter membership votes to approve in accordance with chapter financial bylaws.' },
        ],
        correctIndex: 3,
        correctFeedback: 'Correct. Capital replacements of $3,000 or more require all three steps: (1) CPM written recommendation → (2) Executive Committee endorsement → (3) Chapter membership vote in accordance with financial bylaws. No single officer or body has unilateral authority for this expenditure.',
        incorrectFeedback: 'Incorrect. The $3,500 cost exceeds the $3,000 capital replacement threshold. This requires the full three-step pathway: CPM written recommendation → Executive Committee endorsement → Chapter membership vote. Routine maintenance under $500 may be approved by the CPM alone. Review Module 4.',
      },
    ],
  },
};
