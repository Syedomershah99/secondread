
// SecondRead prototype in plain JavaScript, no libraries, no network calls
// Fills containers in index.html with language-switched explanations, follow-up tracker, doctor questions, clinician view.

// ============================================================================
// DATA: Sample report lines (the ONLY source of clinical facts)
// ============================================================================
const REPORT_LINES = [
  {id:"L1", text:"Reason for exam, cough for three weeks."},
  {id:"L2", text:"Comparison. No prior chest CT is available for comparison."},
  {id:"L3", text:"The lungs are clear except for a 7 mm nodule in the right lower lobe."},
  {id:"L4", text:"There is no fluid around the lungs."},
  {id:"L5", text:"The heart size is normal."},
  {id:"L6", text:"Impression. Small 7 mm nodule in the right lower lobe, likely benign in appearance."},
  {id:"L7", text:"Recommend repeat chest CT in 6 months to confirm the nodule is stable."}
];

const REPORT_DATE = new Date(2026, 10, 10); // Nov 10, 2026 (month is 0-indexed)
const EXAM_TYPE = "CT chest without contrast";
const PATIENT_NAME = "Test Patient (synthetic)";

// ============================================================================
// PLAIN-LANGUAGE EXPLANATIONS (keyed by language, each point has {text, source})
// ============================================================================
const EXPLANATIONS = {
  en: [
    {
      text: "The scan of your chest found a small spot, 7 mm wide (smaller than a pea), in the lower part of your right lung.",
      source: "L3"
    },
    {
      text: "The report describes the spot as 'likely benign in appearance.' 'Benign' is a word that means not cancer. This is the report's wording, not a new diagnosis from SecondRead.",
      source: "L6"
    },
    {
      text: "The report asks for one more chest scan in 6 months, to check that the spot has not changed.",
      source: "L7"
    },
    {
      text: "No earlier chest scan was available to compare this spot with.",
      source: "L2"
    },
    {
      text: "The rest of the lungs looked clear, there was no fluid around the lungs, and the heart size was normal.",
      source: "L3, L4, L5"
    }
  ],
  ur: [
    {
      text: "آپ کے سینے کے اسکین میں آپ کے دائیں پھیپھڑے کے نچلے حصے میں ایک چھوٹا سا دھبہ ملا ہے، جو 7 ملی میٹر چوڑا ہے (مٹر سے بھی چھوٹا)۔",
      source: "L3"
    },
    {
      text: "رپورٹ میں اس دھبے کو 'ممکنہ طور پر بے ضرر ظاہری شکل' کے طور پر بیان کیا گیا ہے۔ 'بے ضرر' کا مطلب ہے کینسر نہیں۔ یہ رپورٹ کی اپنی الفاظ ہیں، نہ کہ SecondRead کی طرف سے کوئی نئی تشخیص۔",
      source: "L6"
    },
    {
      text: "رپورٹ 6 ماہ میں ایک اور سینے کا اسکین کرنے کو کہتی ہے، تاکہ یہ چیک کیا جا سکے کہ دھبہ تبدیل نہیں ہوا۔",
      source: "L7"
    },
    {
      text: "اس دھبے کا موازنہ کرنے کے لیے کوئی پرانا سینے کا اسکین دستیاب نہیں تھا۔",
      source: "L2"
    },
    {
      text: "باقی پھیپھڑے صاف نظر آئے، پھیپھڑوں کے ارد گرد کوئی سیال نہیں تھا، اور دل کا سائز معمول کے مطابق تھا۔",
      source: "L3, L4, L5"
    }
  ],
  hi: [
    {
      text: "आपकी छाती के स्कैन में आपके दाहिने फेफड़े के निचले हिस्से में एक छोटा धब्बा मिला है, जो 7 मिलीमीटर चौड़ा है (मटर से भी छोटा)।",
      source: "L3"
    },
    {
      text: "रिपोर्ट में इस धब्बे को 'संभवतः सौम्य दिखावट' के रूप में वर्णित किया गया है। 'सौम्य' का अर्थ है कैंसर नहीं। यह रिपोर्ट की भाषा है, SecondRead की ओर से कोई नया निदान नहीं।",
      source: "L6"
    },
    {
      text: "रिपोर्ट 6 महीने में एक और छाती स्कैन करने के लिए कहती है, यह जांचने के लिए कि धब्बा नहीं बदला है।",
      source: "L7"
    },
    {
      text: "इस धब्बे की तुलना करने के लिए कोई पुराना छाती स्कैन उपलब्ध नहीं था।",
      source: "L2"
    },
    {
      text: "बाकी फेफड़े साफ दिखे, फेफड़ों के आसपास कोई तरल पदार्थ नहीं था, और हृदय का आकार सामान्य था।",
      source: "L3, L4, L5"
    }
  ],
  es: [
    {
      text: "El escaneo de su pecho encontró una mancha pequeña, de 7 mm de ancho (más pequeña que un guisante), en la parte inferior de su pulmón derecho.",
      source: "L3"
    },
    {
      text: "El informe describe la mancha como 'probablemente de apariencia benigna.' 'Benigno' es una palabra que significa que no es cáncer. Esta es la redacción del informe, no un nuevo diagnóstico de SecondRead.",
      source: "L6"
    },
    {
      text: "El informe pide un escaneo más del pecho en 6 meses, para verificar que la mancha no haya cambiado.",
      source: "L7"
    },
    {
      text: "No había disponible ningún escaneo anterior del pecho para comparar esta mancha.",
      source: "L2"
    },
    {
      text: "El resto de los pulmones se veían despejados, no había líquido alrededor de los pulmones, y el tamaño del corazón era normal.",
      source: "L3, L4, L5"
    }
  ]
};

// ============================================================================
// DOCTOR QUESTIONS (each with the gap it addresses)
// ============================================================================
const DOCTOR_QUESTIONS = [
  {
    question: "No earlier chest scan was available to compare with. Is there an older scan anywhere that we can compare this spot with?",
    gap: "Gap. L2 says no prior chest CT is available."
  },
  {
    question: "The report says the spot looks 'likely benign in appearance.' What would make you want the next scan sooner than 6 months?",
    gap: "Gap. The report gives no sooner-scan criteria."
  },
  {
    question: "My cough has lasted three weeks. What should I do if it gets worse before the 6-month scan?",
    gap: "Gap. The report gives no symptom guidance."
  },
  {
    question: "Do I need to do anything to prepare for the repeat chest CT?",
    gap: "Gap. The report gives no preparation instructions."
  },
  {
    question: "Who will tell me the result of the next scan, and how will I hear about it?",
    gap: "Gap. The report does not say how results are shared."
  }
];

// ============================================================================
// FOLLOW-UP CHECKLIST ITEMS
// ============================================================================
const CHECKLIST_ITEMS = [
  "Book the repeat chest CT",
  "Confirm the referral for the repeat scan, if your clinic needs one",
  "Attend the repeat chest CT on or around May 10, 2027",
  "Ask for the result and compare it with this report"
];

const STORAGE_KEY = "secondread-followup-v1";

// ============================================================================
// STATE
// ============================================================================
let currentLanguage = "en";
let checklistState = loadChecklistState();

// ============================================================================
// UTILITY: Escape HTML
// ============================================================================
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ============================================================================
// UTILITY: Get report line by id
// ============================================================================
function getLineById(id) {
  return REPORT_LINES.find(line => line.id === id);
}

// ============================================================================
// UTILITY: Parse follow-up interval from text
// ============================================================================
function parseReport(text) {
  const match = text.match(/in (\d+)\s*(month|months|week|weeks|year|years)/i);
  if (!match) return null;
  return {
    value: parseInt(match[1], 10),
    unit: match[2].toLowerCase().replace(/s$/, '') // normalize to singular
  };
}

// ============================================================================
// UTILITY: Add months to date
// ============================================================================
function addMonths(date, months) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

// ============================================================================
// UTILITY: Format date
// ============================================================================
function formatDate(date) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

// ============================================================================
// UTILITY: Calculate due date
// ============================================================================
function calculateDueDate() {
  // Parse L7 for follow-up interval
  const line7 = getLineById("L7");
  const parsed = parseReport(line7.text);
  if (!parsed) return null;
  
  if (parsed.unit === 'month') {
    return addMonths(REPORT_DATE, parsed.value);
  }
  // For weeks/years, convert to approximate months (not needed for this sample, but complete)
  if (parsed.unit === 'week') {
    const days = parsed.value * 7;
    const result = new Date(REPORT_DATE);
    result.setDate(result.getDate() + days);
    return result;
  }
  if (parsed.unit === 'year') {
    return addMonths(REPORT_DATE, parsed.value * 12);
  }
  return null;
}

// ============================================================================
// CHECKLIST STATE MANAGEMENT
// ============================================================================
function loadChecklistState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return CHECKLIST_ITEMS.map(() => false);
    }
  }
  return CHECKLIST_ITEMS.map(() => false);
}

function saveChecklistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(checklistState));
}

function toggleChecklistItem(index) {
  checklistState[index] = !checklistState[index];
  saveChecklistState();
  renderFollowUpTracker();
  renderFollowUpNag();
}

// ============================================================================
// RENDER: Tier badge
// ============================================================================
function renderTierBadge() {
  const container = document.getElementById('plain-language');
  if (!container) return;
  
  const badge = document.createElement('div');
  badge.className = 'tier-badge';
  badge.innerHTML = `
    <strong>Routine tier</strong>. The report recommends a repeat scan in 6 months (L7). 
    No emergency language appears in this report. 
    If a report does not support a tier, SecondRead says so instead of guessing.
    <br><small>(Tier wording stays in English in this prototype.)</small>
  `;
  
  container.insertBefore(badge, container.firstChild);
}

// ============================================================================
// RENDER: Plain-language explanations
// ============================================================================
function renderPlainLanguage() {
  const container = document.getElementById('plain-language');
  if (!container) return;
  
  // Clear existing content except tier badge
  const tierBadge = container.querySelector('.tier-badge');
  container.innerHTML = '';
  if (tierBadge) {
    container.appendChild(tierBadge);
  }
  
  const explanations = EXPLANATIONS[currentLanguage];
  if (!explanations) return;
  
  // Set dir and lang attributes for RTL languages
  if (currentLanguage === 'ur') {
    container.setAttribute('dir', 'rtl');
    container.setAttribute('lang', 'ur');
  } else {
    container.removeAttribute('dir');
    container.removeAttribute('lang');
  }
  
  const list = document.createElement('ol');
  list.className = 'explanation-list';
  
  explanations.forEach(item => {
    const li = document.createElement('li');
    
    const textP = document.createElement('p');
    textP.textContent = item.text;
    li.appendChild(textP);
    
    // Parse source ids (can be comma-separated like "L3, L4, L5")
    const sourceIds = item.source.split(',').map(s => s.trim());
    sourceIds.forEach(sourceId => {
      const line = getLineById(sourceId);
      if (line) {
        const blockquote = document.createElement('blockquote');
        blockquote.className = 'source-line';
        blockquote.textContent = `Source ${sourceId}. ${line.text}`;
        li.appendChild(blockquote);
      }
    });
    
    list.appendChild(li);
  });
  
  container.appendChild(list);
}

// ============================================================================
// RENDER: Language switcher
// ============================================================================
function renderLanguageSwitcher() {
  const buttons = document.querySelectorAll('.lang-btn');
  buttons.forEach(btn => {
    const lang = btn.getAttribute('data-lang');
    if (lang === currentLanguage) {
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    }
    
    btn.addEventListener('click', () => {
      currentLanguage = lang;
      renderLanguageSwitcher();
      renderPlainLanguage();
    });
  });
}

// ============================================================================
// RENDER: Follow-up nag banner
// ============================================================================
function renderFollowUpNag() {
  const container = document.getElementById('followup-nag');
  if (!container) return;
  
  const dueDate = calculateDueDate();
  if (!dueDate) {
    container.style.display = 'none';
    return;
  }
  
  const dueDateStr = formatDate(dueDate);
  const line7 = getLineById("L7");
  const firstItemChecked = checklistState[0]; // "Book the repeat chest CT"
  
  container.style.display = 'block';
  
  if (!firstItemChecked) {
    container.className = 'nag-banner nag-warning';
    container.innerHTML = `
      <strong>Reminder.</strong> Your repeat chest CT is not booked yet. 
      Due ${escapeHTML(dueDateStr)} 
      (from L7. "${escapeHTML(line7.text)}").
    `;
  } else {
    container.className = 'nag-banner nag-success';
    container.innerHTML = `
      <strong>Booked.</strong> Next, attend the scan on or around ${escapeHTML(dueDateStr)}.
    `;
  }
}

// ============================================================================
// RENDER: Follow-up tracker
// ============================================================================
function renderFollowUpTracker() {
  const container = document.getElementById('followup-tracker');
  if (!container) return;
  
  const dueDate = calculateDueDate();
  if (!dueDate) {
    container.innerHTML = '<p>No follow-up interval found in report.</p>';
    return;
  }
  
  const dueDateStr = formatDate(dueDate);
  const line7 = getLineById("L7");
  
  const checkedCount = checklistState.filter(c => c).length;
  const totalCount = CHECKLIST_ITEMS.length;
  const progressPercent = (checkedCount / totalCount) * 100;
  
  container.innerHTML = `
    <div class="tracker-header">
      <h3>Follow-up due ${escapeHTML(dueDateStr)}</h3>
      <blockquote class="source-line">Source L7. ${escapeHTML(line7.text)}</blockquote>
    </div>
    
    <div class="progress-summary">
      <strong>${checkedCount} of ${totalCount} done</strong>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${progressPercent}%"></div>
      </div>
    </div>
    
    <ul class="checklist">
      ${CHECKLIST_ITEMS.map((item, index) => `
        <li>
          <label>
            <input 
              type="checkbox" 
              ${checklistState[index] ? 'checked' : ''} 
              data-index="${index}"
            >
            ${escapeHTML(item)}
          </label>
        </li>
      `).join('')}
    </ul>
  `;
  
  // Attach event listeners to checkboxes
  container.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
      const index = parseInt(e.target.getAttribute('data-index'), 10);
      toggleChecklistItem(index);
    });
  });
}

// ============================================================================
// RENDER: Doctor questions
// ============================================================================
function renderDoctorQuestions() {
  const container = document.getElementById('doctor-questions');
  if (!container) return;
  
  const list = document.createElement('ol');
  list.className = 'questions-list';
  
  DOCTOR_QUESTIONS.forEach(item => {
    const li = document.createElement('li');
    
    const questionP = document.createElement('p');
    questionP.className = 'question-text';
    questionP.textContent = item.question;
    li.appendChild(questionP);
    
    const gapP = document.createElement('p');
    gapP.className = 'question-gap';
    gapP.textContent = item.gap;
    li.appendChild(gapP);
    
    list.appendChild(li);
  });
  
  container.appendChild(list);
}

// ============================================================================
// RENDER: SBAR
// ============================================================================
function renderSBAR() {
  const container = document.getElementById('sbar');
  if (!container) return;
  
  const l1 = getLineById("L1");
  const l2 = getLineById("L2");
  const l3 = getLineById("L3");
  const l4 = getLineById("L4");
  const l5 = getLineById("L5");
  const l6 = getLineById("L6");
  const l7 = getLineById("L7");
  
  container.innerHTML = `
    <div class="sbar-section">
      <h4>S. Situation</h4>
      <p>${escapeHTML(PATIENT_NAME)}, ${escapeHTML(EXAM_TYPE)}, ${formatDate(REPORT_DATE)}, for cough for three weeks.</p>
      <blockquote class="source-line">Source L1. ${escapeHTML(l1.text)}</blockquote>
    </div>
    
    <div class="sbar-section">
      <h4>B. Background</h4>
      <p>No prior chest CT available for comparison.</p>
      <blockquote class="source-line">Source L2. ${escapeHTML(l2.text)}</blockquote>
    </div>
    
    <div class="sbar-section">
      <h4>A. Assessment</h4>
      <p>7 mm nodule, right lower lobe, described as 'likely benign in appearance'; lungs otherwise clear; no fluid around the lungs; heart size normal.</p>
      <blockquote class="source-line">Source L3. ${escapeHTML(l3.text)}</blockquote>
      <blockquote class="source-line">Source L4. ${escapeHTML(l4.text)}</blockquote>
      <blockquote class="source-line">Source L5. ${escapeHTML(l5.text)}</blockquote>
      <blockquote class="source-line">Source L6. ${escapeHTML(l6.text)}</blockquote>
    </div>
    
    <div class="sbar-section">
      <h4>R. Recommendation</h4>
      <p>Repeat chest CT in 6 months to confirm the nodule is stable, as the report recommends.</p>
      <blockquote class="source-line">Source L7. ${escapeHTML(l7.text)}</blockquote>
    </div>
  `;
}

// ============================================================================
// RENDER: Draft note
// ============================================================================
function renderDraftNote() {
  const container = document.getElementById('draft-note');
  if (!container) return;
  
  const l1 = getLineById("L1");
  const l2 = getLineById("L2");
  const l3 = getLineById("L3");
  const l4 = getLineById("L4");
  const l5 = getLineById("L5");
  const l6 = getLineById("L6");
  const l7 = getLineById("L7");
  
  container.innerHTML = `
    <div class="draft-warning">
      <strong>DRAFT. For clinician review only, not a finished note</strong>
    </div>
    
    <div class="draft-content">
      <p><strong>Patient</strong> is ${escapeHTML(PATIENT_NAME)}</p>
      <p><strong>Exam:</strong> ${escapeHTML(EXAM_TYPE)}, ${formatDate(REPORT_DATE)}</p>
      <p><strong>Indication:</strong> ${escapeHTML(l1.text)}</p>
      
      <p><strong>Findings:</strong></p>
      <ul>
        <li>${escapeHTML(l2.text)}</li>
        <li>${escapeHTML(l3.text)}</li>
        <li>${escapeHTML(l4.text)}</li>
        <li>${escapeHTML(l5.text)}</li>
        <li>${escapeHTML(l6.text)}</li>
      </ul>
      
      <p><strong>Plan:</strong></p>
      <p>${escapeHTML(l7.text)}</p>
      
      <p class="draft-blank"><strong>[Clinician: confirm follow-up ordered]</strong></p>
      <p class="draft-blank"><strong>[Clinician: patient counselled on 6-month interval]</strong></p>
      <p class="draft-blank"><strong>[Clinician note. Smoking history and risk factors are not in report, confirm with patient]</strong></p>
    </div>
  `;
}

// ============================================================================
// RENDER: Clinician toggle
// ============================================================================
function renderClinicianToggle() {
  const toggle = document.getElementById('clinician-toggle');
  const view = document.getElementById('clinician-view');
  if (!toggle || !view) return;
  
  let isVisible = false;
  
  toggle.addEventListener('click', () => {
    isVisible = !isVisible;
    view.hidden = !isVisible;
    toggle.setAttribute('aria-pressed', isVisible.toString());
    toggle.textContent = isVisible ? 'Hide clinician view' : 'Show clinician view';
  });
}

// ============================================================================
// RENDER: User report notice
// ============================================================================
function renderUserReportNotice() {
  const textarea = document.getElementById('user-report');
  if (!textarea) return;
  
  textarea.addEventListener('input', (e) => {
    const pasted = e.target.value.trim();
    if (pasted.length > 0) {
      // Show notice that prototype only analyses sample report
      const container = document.getElementById('followup-tracker');
      if (container) {
        const notice = document.createElement('div');
        notice.className = 'user-report-notice';
        notice.textContent = 'This prototype analyses only the sample report above, so nothing is guessed from pasted text.';
        container.innerHTML = '';
        container.appendChild(notice);
      }
    } else {
      // Reload sample report tracker
      renderFollowUpTracker();
      renderFollowUpNag();
    }
  });
}

// ============================================================================
// INIT
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  // Render all sections
  renderTierBadge();
  renderPlainLanguage();
  renderLanguageSwitcher();
  renderFollowUpNag();
  renderFollowUpTracker();
  renderDoctorQuestions();
  renderSBAR();
  renderDraftNote();
  renderClinicianToggle();
  renderUserReportNotice();
});
