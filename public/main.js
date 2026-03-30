// ============================================================
//  ResumeNow — main.js v4.0
//
//  exportPDF() posts resume HTML to the Express/Puppeteer backend
//  (server.js → POST /api/export-pdf) and triggers a direct file
//  download.  The resulting PDF has:
//    ✓ Selectable / copy-able text
//    ✓ Clickable hyperlinks (LinkedIn, email, website)
//    ✓ Exact color fidelity — all background colors render
//    ✓ Crisp vector fonts at any zoom — no rasterisation
//    ✓ One-click download — no print dialog, no pop-up
// ============================================================

const state = {
  currentScreen: 'gallery',
  selectedTemplate: 'classic',
  currentStep: 1,
  data: {
    firstName:'',lastName:'',headline:'',email:'',phone:'',
    city:'',country:'',linkedin:'',website:'',summary:'',
    jobs:[], education:[], skills:[],
    certifications:[], languages:[], projects:[]
  }
};

let jobCount      = 0;
let eduCount      = 0;
let certCount     = 0;
let langCount     = 0;
let projCount     = 0;

const TOTAL_STEPS = 7;

// ─── GALLERY ─────────────────────────────────────────────────
function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const allTemplates = window.TEMPLATES;
  const countEl = document.getElementById('gallery-count');
  if (countEl) countEl.textContent = `All templates (${allTemplates.length})`;

  allTemplates.forEach(tmpl => {
    const badgeClass = tmpl.badge === 'New' ? 'template-badge new' : 'template-badge';
    const card = document.createElement('div');
    card.className = 'template-card' + (tmpl.id === state.selectedTemplate ? ' selected' : '');
    card.dataset.columns = tmpl.columns || 'single';
    card.dataset.headshot = tmpl.headshot ? 'yes' : 'no';
    card.innerHTML = `
      ${tmpl.badge ? `<div class="${badgeClass}">${tmpl.badge}</div>` : ''}
      <div class="template-preview">
        <div class="template-preview-inner">${getMiniResume(tmpl, SAMPLE_DATA)}</div>
      </div>
      <div class="template-footer">
        <div class="template-name">${tmpl.name}</div>
        <button class="btn-choose" onclick="event.stopPropagation();selectTemplate('${tmpl.id}')">Use This Template</button>
      </div>`;
    card.onclick = () => selectTemplate(tmpl.id);
    grid.appendChild(card);
  });
}

function applyFilters() {
  const colFilter = document.getElementById('filter-columns')?.value || 'all';
  const hsFilter  = document.getElementById('filter-headshot')?.value || 'all';
  const cards = document.querySelectorAll('.template-card');
  let visible = 0;
  cards.forEach(card => {
    const colMatch = colFilter === 'all' || card.dataset.columns === colFilter;
    const hsVal    = card.dataset.headshot;
    const hsMatch  = hsFilter === 'all' ||
      (hsFilter === 'headshot' && hsVal === 'yes') ||
      (hsFilter === 'no-headshot' && hsVal === 'no');
    card.style.display = (colMatch && hsMatch) ? '' : 'none';
    if (colMatch && hsMatch) visible++;
  });
  const countEl = document.getElementById('gallery-count');
  if (countEl) countEl.textContent = `Showing ${visible} template${visible !== 1 ? 's' : ''}`;
}

function selectTemplate(id) {
  state.selectedTemplate = id;
  startBuilder();
}

// ─── COLOR DOTS ──────────────────────────────────────────────
function initColorDots() {
  document.querySelectorAll('.color-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      window.activeColorKey = dot.dataset.colorKey;
      renderGallery();
      updatePreview();
    });
  });
}

// ─── SCREEN NAVIGATION ───────────────────────────────────────
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    if (s.id === 'screen-builder') s.style.display = 'none';
  });
  const el = document.getElementById(`screen-${name}`);
  if (!el) return;
  if (name === 'builder') { el.style.display = 'flex'; el.classList.add('active'); }
  else el.classList.add('active');
  state.currentScreen = name;
}

function goToGallery() {
  saveFormDataToState();
  showScreen('gallery');
  renderGallery();
}

// ─── SAVE FORM → STATE ────────────────────────────────────────
function saveFormDataToState() {
  const fields = ['firstName','lastName','headline','email','phone','city','country','linkedin','website','summary'];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el) state.data[id] = el.value;
  });
  state.data.jobs      = getJobsData();
  state.data.education = getEducationData();
}

// ─── RESTORE STATE → FORM ─────────────────────────────────────
function restoreFormFromState() {
  const fields = ['firstName','lastName','headline','email','phone','city','country','linkedin','website','summary'];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el && state.data[id] !== undefined) el.value = state.data[id];
  });
}

function startBuilder() {
  showScreen('builder');
  goToStep(1);
  restoreJobsFromState();
  restoreEducationFromState();
  renderSkills();
  restoreAdditionalFromState();
  restoreFormFromState();
  updatePreview();
}

// ─── RESTORE JOBS FROM STATE ──────────────────────────────────
function restoreJobsFromState() {
  document.getElementById('jobs-container').innerHTML = '';
  jobCount = 0;
  if (state.data.jobs && state.data.jobs.length > 0) {
    state.data.jobs.forEach(job => {
      addJob();
      const id = jobCount;
      const setVal = (field, val) => { const el = document.getElementById(field); if (el) el.value = val || ''; };
      setVal(`job-company-${id}`,  job.company);
      setVal(`job-position-${id}`, job.position);
      setVal(`job-location-${id}`, job.location);
      setVal(`job-start-${id}`,    job.start);
      setVal(`job-end-${id}`,      job.end);
      const descEl = document.getElementById(`job-desc-${id}`);
      if (descEl) descEl.value = (job.bullets || []).map(b => '• ' + b).join('\n');
      if (job.end === 'Present') {
        const cb = document.getElementById(`job-current-${id}`);
        const endEl = document.getElementById(`job-end-${id}`);
        if (cb) cb.checked = true;
        if (endEl) endEl.disabled = true;
      }
    });
  } else {
    addJob();
  }
}

// ─── RESTORE EDUCATION FROM STATE ─────────────────────────────
function restoreEducationFromState() {
  document.getElementById('education-container').innerHTML = '';
  eduCount = 0;
  if (state.data.education && state.data.education.length > 0) {
    state.data.education.forEach(edu => {
      addEducation();
      const id = eduCount;
      const setVal = (field, val) => { const el = document.getElementById(field); if (el) el.value = val || ''; };
      setVal(`edu-inst-${id}`,   edu.institution);
      setVal(`edu-degree-${id}`, edu.degree);
      setVal(`edu-field-${id}`,  edu.field);
      setVal(`edu-end-${id}`,    edu.end);
    });
  } else {
    addEducation();
  }
}

// ─── RESTORE ADDITIONAL FROM STATE ───────────────────────────
function restoreAdditionalFromState() {
  certCount = langCount = projCount = 0;
  document.getElementById('certifications-list').innerHTML = '';
  document.getElementById('languages-list').innerHTML = '';
  document.getElementById('projects-list').innerHTML = '';

  (state.data.languages || []).forEach(l => {
    const container = document.getElementById('languages-list');
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px;margin-bottom:8px;align-items:center;';
    row.innerHTML = `
      <input class="form-input" type="text" placeholder="e.g. Hindi" style="flex:1;"
        oninput="syncLanguages()" id="lang-name-${++langCount}" value="${l.lang || ''}">
      <select class="form-input" style="width:130px;" onchange="syncLanguages()" id="lang-level-${langCount}">
        <option${l.level==='Native'?' selected':''}>Native</option>
        <option${l.level==='Fluent'?' selected':''}>Fluent</option>
        <option${l.level==='Professional'?' selected':''}>Professional</option>
        <option${l.level==='Basic'?' selected':''}>Basic</option>
      </select>
      <button onclick="this.parentElement.remove();syncLanguages();"
        style="background:none;border:none;cursor:pointer;color:#9CA3AF;font-size:18px;padding:4px;" title="Remove">×</button>`;
    container.appendChild(row);
  });

  (state.data.certifications || []).forEach(cert => {
    const container = document.getElementById('certifications-list');
    const match = cert.match(/^(.+?)\s*\((\d{4})\)$/);
    const name = match ? match[1] : cert;
    const year = match ? match[2] : '';
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px;margin-bottom:8px;align-items:center;';
    row.innerHTML = `
      <input class="form-input" type="text" placeholder="e.g. AWS Certified Solutions Architect" style="flex:1;"
        oninput="syncCertifications()" id="cert-name-${++certCount}" value="${name}">
      <input class="form-input" type="text" placeholder="Year" style="width:80px;"
        oninput="syncCertifications()" id="cert-year-${certCount}" value="${year}">
      <button onclick="this.parentElement.remove();syncCertifications();"
        style="background:none;border:none;cursor:pointer;color:#9CA3AF;font-size:18px;padding:4px;" title="Remove">×</button>`;
    container.appendChild(row);
  });

  (state.data.projects || []).forEach(proj => {
    const container = document.getElementById('projects-list');
    const div = document.createElement('div');
    div.className = 'job-entry';
    div.style.marginBottom = '10px';
    div.innerHTML = `
      <div class="job-entry-header">
        <div class="job-entry-title">Project ${++projCount}</div>
        <button class="btn-remove-job" onclick="this.closest('.job-entry').remove();syncProjects()">×</button>
      </div>
      <div class="form-field">
        <label class="form-label">Project Name</label>
        <input class="form-input" type="text" placeholder="e.g. E-commerce Platform" oninput="syncProjects()" id="proj-name-${projCount}" value="${proj.name || ''}">
      </div>
      <div class="form-field" style="margin-top:10px;">
        <label class="form-label">Description</label>
        <textarea class="form-textarea" rows="3" placeholder="Built with React and Node.js…" oninput="syncProjects()" id="proj-desc-${projCount}">${proj.description || ''}</textarea>
      </div>`;
    container.appendChild(div);
  });
}

// ─── STEP NAVIGATION ─────────────────────────────────────────
function goToStep(step) {
  state.currentStep = step;
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  const stepEl = document.getElementById(`form-step-${step}`);
  if (stepEl) stepEl.classList.add('active');

  document.querySelectorAll('.sidebar-step').forEach((el, i) => {
    const num = i + 1;
    el.classList.remove('active','completed');
    if      (num < step)  el.classList.add('completed');
    else if (num === step) el.classList.add('active');
    el.querySelector('.step-indicator').textContent = num < step ? '✓' : num;
  });

  const btnNext = document.getElementById('btn-next');
  if (btnNext) btnNext.textContent = step === TOTAL_STEPS ? 'Finish ✓' : 'Continue →';

  const counter = document.getElementById('step-counter');
  if (counter) counter.textContent = `Step ${step} of ${TOTAL_STEPS}`;

  if (step === TOTAL_STEPS) updateFinalize();
  updatePreview();
  const formSide = document.getElementById('builder-form-side');
  if (formSide) formSide.scrollTop = 0;
}

function nextStep() {
  if (state.currentStep < TOTAL_STEPS) goToStep(state.currentStep + 1);
  else showToast('🎉 Resume complete! Download below.');
}

function prevStep() {
  if (state.currentStep > 1) goToStep(state.currentStep - 1);
  else goToGallery();
}

// ─── JOBS ────────────────────────────────────────────────────
function addJob() {
  jobCount++;
  const id = jobCount;
  const div = document.createElement('div');
  div.className = 'job-entry fade-up';
  div.id = `job-${id}`;
  div.innerHTML = `
    <div class="job-entry-header">
      <div class="job-entry-title">Work Experience ${id}</div>
      <button class="btn-remove-job" onclick="removeJob(${id})">×</button>
    </div>
    <div class="form-grid">
      <div class="form-field"><label class="form-label">Company</label>
        <input class="form-input" id="job-company-${id}" type="text" placeholder="e.g. Google" oninput="updatePreview()"></div>
      <div class="form-field"><label class="form-label">Position / Title</label>
        <input class="form-input" id="job-position-${id}" type="text" placeholder="e.g. Software Engineer" oninput="updatePreview()"></div>
      <div class="form-field"><label class="form-label">Location</label>
        <input class="form-input" id="job-location-${id}" type="text" placeholder="Mumbai, India" oninput="updatePreview()"></div>
      <div class="form-field"><label class="form-label">Start Date</label>
        <input class="form-input" id="job-start-${id}" type="text" placeholder="MM/YYYY" oninput="updatePreview()"></div>
      <div class="form-field"><label class="form-label">End Date</label>
        <input class="form-input" id="job-end-${id}" type="text" placeholder="MM/YYYY or Present" oninput="updatePreview()"></div>
      <div class="form-field" style="display:flex;align-items:flex-end;padding-bottom:4px;">
        <label class="checkbox-row">
          <input type="checkbox" id="job-current-${id}" onchange="toggleCurrent(${id})">
          <label for="job-current-${id}" style="cursor:pointer;">Currently working here</label>
        </label>
      </div>
      <div class="form-field full"><label class="form-label">Key Achievements / Responsibilities</label>
        <div style="position:relative;">
          <textarea class="form-textarea" id="job-desc-${id}" rows="4"
            placeholder="• Increased revenue by 30%&#10;• Led a cross-functional team of 8&#10;• Launched 3 new product features"
            oninput="updatePreview()" onblur="autoPolishExperience(${id})"></textarea>
          <div id="job-polish-status-${id}" style="display:none;position:absolute;bottom:8px;right:10px;font-size:11px;color:#9CA3AF;background:white;padding:2px 6px;border-radius:4px;">✨ Polishing...</div>
        </div>
      </div>
    </div>`;
  document.getElementById('jobs-container').appendChild(div);
}

function removeJob(id) { document.getElementById(`job-${id}`)?.remove(); updatePreview(); }

function toggleCurrent(id) {
  const cb  = document.getElementById(`job-current-${id}`);
  const end = document.getElementById(`job-end-${id}`);
  end.value    = cb.checked ? 'Present' : '';
  end.disabled = cb.checked;
  updatePreview();
}

// ─── EDUCATION ───────────────────────────────────────────────
function addEducation() {
  eduCount++;
  const id = eduCount;
  const div = document.createElement('div');
  div.className = 'job-entry fade-up';
  div.id = `edu-${id}`;
  div.innerHTML = `
    <div class="job-entry-header">
      <div class="job-entry-title">Education ${id}</div>
      <button class="btn-remove-job" onclick="document.getElementById('edu-${id}').remove();updatePreview()">×</button>
    </div>
    <div class="form-grid">
      <div class="form-field full"><label class="form-label">Institution / University</label>
        <input class="form-input" id="edu-inst-${id}" type="text" placeholder="e.g. IIT Bombay, University of Delhi" oninput="updatePreview()"></div>
      <div class="form-field"><label class="form-label">Degree</label>
        <input class="form-input" id="edu-degree-${id}" type="text" placeholder="B.Tech, MBA, B.Com…" oninput="updatePreview()"></div>
      <div class="form-field"><label class="form-label">Field of Study</label>
        <input class="form-input" id="edu-field-${id}" type="text" placeholder="Computer Science, Finance…" oninput="updatePreview()"></div>
      <div class="form-field"><label class="form-label">Graduation Year</label>
        <input class="form-input" id="edu-end-${id}" type="text" placeholder="2022" oninput="updatePreview()"></div>
    </div>`;
  document.getElementById('education-container').appendChild(div);
}

// ─── SKILLS ──────────────────────────────────────────────────
function addSkill() {
  const input = document.getElementById('skill-input');
  const val   = input.value.trim();
  if (!val || state.data.skills.includes(val)) { input.focus(); return; }
  state.data.skills.push(val);
  renderSkills(); updatePreview();
  input.value = ''; input.focus();
}

function removeSkill(skill) {
  state.data.skills = state.data.skills.filter(s => s !== skill);
  renderSkills(); updatePreview();
}

function renderSkills() {
  const c = document.getElementById('skills-container');
  if (!c) return;
  c.innerHTML = state.data.skills.map(s => `
    <div class="skill-tag">${s}
      <button class="skill-remove" onclick="removeSkill(${JSON.stringify(s)})">×</button>
    </div>`).join('');
}

function addSuggestedSkills() {
  ['Communication','Leadership','Problem Solving','MS Office','Teamwork'].forEach(s => {
    if (!state.data.skills.includes(s)) state.data.skills.push(s);
  });
  renderSkills(); updatePreview();
  showToast('Suggested skills added!');
}

// ─── ADDITIONAL ───────────────────────────────────────────────
function addLanguage() {
  const container = document.getElementById('languages-list');
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:10px;margin-bottom:8px;align-items:center;';
  row.innerHTML = `
    <input class="form-input" type="text" placeholder="e.g. Hindi" style="flex:1;"
      oninput="syncLanguages()" id="lang-name-${++langCount}">
    <select class="form-input" style="width:130px;" onchange="syncLanguages()" id="lang-level-${langCount}">
      <option>Native</option><option>Fluent</option><option>Professional</option><option>Basic</option>
    </select>
    <button onclick="this.parentElement.remove();syncLanguages();"
      style="background:none;border:none;cursor:pointer;color:#9CA3AF;font-size:18px;padding:4px;" title="Remove">×</button>`;
  container.appendChild(row);
}

function syncLanguages() {
  state.data.languages = [];
  document.querySelectorAll('[id^="lang-name-"]').forEach(el => {
    const id    = el.id.replace('lang-name-', '');
    const level = document.getElementById(`lang-level-${id}`);
    if (el.value.trim()) state.data.languages.push({ lang: el.value.trim(), level: level ? level.value : 'Fluent' });
  });
  updatePreview();
}

function addCertification() {
  const container = document.getElementById('certifications-list');
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:10px;margin-bottom:8px;align-items:center;';
  row.innerHTML = `
    <input class="form-input" type="text" placeholder="e.g. AWS Certified Solutions Architect" style="flex:1;"
      oninput="syncCertifications()" id="cert-name-${++certCount}">
    <input class="form-input" type="text" placeholder="Year" style="width:80px;"
      oninput="syncCertifications()" id="cert-year-${certCount}">
    <button onclick="this.parentElement.remove();syncCertifications();"
      style="background:none;border:none;cursor:pointer;color:#9CA3AF;font-size:18px;padding:4px;" title="Remove">×</button>`;
  container.appendChild(row);
}

function syncCertifications() {
  state.data.certifications = [];
  document.querySelectorAll('[id^="cert-name-"]').forEach(el => {
    const id   = el.id.replace('cert-name-', '');
    const year = document.getElementById(`cert-year-${id}`);
    if (el.value.trim()) {
      const label = year && year.value ? `${el.value.trim()} (${year.value.trim()})` : el.value.trim();
      state.data.certifications.push(label);
    }
  });
  updatePreview();
}

function addProject() {
  const container = document.getElementById('projects-list');
  const div = document.createElement('div');
  div.className = 'job-entry';
  div.style.marginBottom = '10px';
  div.innerHTML = `
    <div class="job-entry-header">
      <div class="job-entry-title">Project ${++projCount}</div>
      <button class="btn-remove-job" onclick="this.closest('.job-entry').remove();syncProjects()">×</button>
    </div>
    <div class="form-field">
      <label class="form-label">Project Name</label>
      <input class="form-input" type="text" placeholder="e.g. E-commerce Platform" oninput="syncProjects()" id="proj-name-${projCount}">
    </div>
    <div class="form-field" style="margin-top:10px;">
      <label class="form-label">Description</label>
      <textarea class="form-textarea" rows="3" placeholder="Built with React and Node.js…" oninput="syncProjects()" id="proj-desc-${projCount}"></textarea>
    </div>`;
  container.appendChild(div);
}

function syncProjects() {
  state.data.projects = [];
  document.querySelectorAll('[id^="proj-name-"]').forEach(el => {
    const id   = el.id.replace('proj-name-', '');
    const desc = document.getElementById(`proj-desc-${id}`);
    if (el.value.trim()) {
      state.data.projects.push({ name: el.value.trim(), description: desc ? desc.value.trim() : '' });
    }
  });
  updatePreview();
}

// ─── FORM DATA ───────────────────────────────────────────────
function getFormData() {
  return {
    firstName:      document.getElementById('firstName')?.value || '',
    lastName:       document.getElementById('lastName')?.value  || '',
    headline:       document.getElementById('headline')?.value  || '',
    email:          document.getElementById('email')?.value     || '',
    phone:          document.getElementById('phone')?.value     || '',
    city:           document.getElementById('city')?.value      || '',
    country:        document.getElementById('country')?.value   || '',
    linkedin:       document.getElementById('linkedin')?.value  || '',
    website:        document.getElementById('website')?.value   || '',
    summary:        document.getElementById('summary')?.value   || '',
    skills:         state.data.skills,
    jobs:           getJobsData(),
    education:      getEducationData(),
    certifications: state.data.certifications,
    languages:      state.data.languages,
    projects:       state.data.projects,
  };
}

function getJobsData() {
  const jobs = [];
  for (let i = 1; i <= jobCount; i++) {
    if (!document.getElementById(`job-${i}`)) continue;
    const company  = document.getElementById(`job-company-${i}`)?.value  || '';
    const position = document.getElementById(`job-position-${i}`)?.value || '';
    if (!company && !position) continue;
    jobs.push({
      company, position,
      location: document.getElementById(`job-location-${i}`)?.value || '',
      start:    document.getElementById(`job-start-${i}`)?.value    || '',
      end:      document.getElementById(`job-end-${i}`)?.value      || '',
      bullets:  (document.getElementById(`job-desc-${i}`)?.value||'').split('\n').map(l => l.replace(/^[•·\-\*]\s*/,'')).filter(l=>l.trim()),
    });
  }
  return jobs;
}

function getEducationData() {
  const edu = [];
  for (let i = 1; i <= eduCount; i++) {
    if (!document.getElementById(`edu-${i}`)) continue;
    const inst   = document.getElementById(`edu-inst-${i}`)?.value   || '';
    const degree = document.getElementById(`edu-degree-${i}`)?.value || '';
    if (!inst && !degree) continue;
    edu.push({
      institution: inst, degree,
      field: document.getElementById(`edu-field-${i}`)?.value || '',
      end:   document.getElementById(`edu-end-${i}`)?.value   || '',
    });
  }
  return edu;
}

// ─── PREVIEW ─────────────────────────────────────────────────
const A4_WIDTH  = 794;
const A4_HEIGHT = 1122;

function getPreviewScale() {
  const area = document.getElementById('preview-area');
  if (!area) return 1;
  const availW = area.clientWidth - 32;
  return Math.min(1, availW / A4_WIDTH);
}

function updatePreview() {
  const iframe = document.getElementById('preview-iframe');
  if (!iframe) return;

  const d       = getFormData();
  const allT    = window.TEMPLATES;
  const tmplDef = allT.find(t => t.id === state.selectedTemplate) || allT[0];
  const html    = getLiveResume(tmplDef, d);

  const fullHtml = buildPreviewDocument(html);

  const doc = iframe.contentDocument || iframe.contentWindow.document;
  doc.open();
  doc.write(fullHtml);
  doc.close();

  iframe.onload = () => setTimeout(applyPreviewScale, 100);
  setTimeout(applyPreviewScale, 200);
}

function buildPreviewDocument(resumeHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { width: ${A4_WIDTH}px; overflow-x: hidden; }
  body {
    width: ${A4_WIDTH}px;
    min-height: ${A4_HEIGHT}px;
    background: white;
    font-family: 'Sora', Georgia, sans-serif;
    overflow: hidden;
  }
</style>
</head>
<body>${resumeHtml}</body>
</html>`;
}

function applyPreviewScale() {
  const iframe    = document.getElementById('preview-iframe');
  const scaleWrap = document.getElementById('preview-scale-wrap');
  const outer     = document.getElementById('preview-paper-outer');
  if (!iframe || !scaleWrap || !outer) return;

  const scale = getPreviewScale();

  let contentH = A4_HEIGHT;
  try {
    const body = iframe.contentDocument?.body;
    if (body) contentH = Math.max(body.scrollHeight, A4_HEIGHT);
  } catch(e) {}

  iframe.style.width  = A4_WIDTH + 'px';
  iframe.style.height = contentH + 'px';

  scaleWrap.style.width           = A4_WIDTH + 'px';
  scaleWrap.style.height          = contentH + 'px';
  scaleWrap.style.transform       = `scale(${scale})`;
  scaleWrap.style.transformOrigin = 'top center';

  outer.style.height         = Math.ceil(contentH * scale + 48) + 'px';
  outer.style.width          = '100%';
  outer.style.display        = 'flex';
  outer.style.justifyContent = 'center';
}

window.addEventListener('resize', () => setTimeout(applyPreviewScale, 50));

// ─── FINALIZE ────────────────────────────────────────────────
function updateFinalize() {
  const d = getFormData();
  document.getElementById('final-name').textContent     = `${d.firstName} ${d.lastName}`.trim() || '—';
  document.getElementById('final-email').textContent    = d.email    || '—';
  document.getElementById('final-phone').textContent    = d.phone    || '—';
  document.getElementById('final-location').textContent = [d.city, d.country].filter(Boolean).join(', ') || '—';
  document.getElementById('final-exp').textContent      = d.jobs.length > 0 ? `${d.jobs.length} position${d.jobs.length > 1 ? 's' : ''}` : '—';
  document.getElementById('final-skills').textContent   = d.skills.length > 0 ? `${d.skills.length} skill${d.skills.length > 1 ? 's' : ''}` : '—';
}

// ─── AUTO-POLISH (Anthropic API) ─────────────────────────────
async function autoPolishExperience(id) {
  const el     = document.getElementById(`job-desc-${id}`);
  const status = document.getElementById(`job-polish-status-${id}`);
  if (!el) return;
  const raw = el.value.trim();
  if (!raw || raw.length < 20) return;

  if (status) status.style.display = 'block';
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: `You are a professional resume writer. The user has written their work experience in rough or poor English.
Polish it into clean, professional resume bullet points. Fix grammar, improve vocabulary, make it concise and impactful.
Keep the same number of bullet points as the original (or similar). Start each bullet with a strong action verb.
Return ONLY the polished bullet points, one per line, each starting with •. No extra text, no explanations.

User's raw input:
${raw}`
        }]
      })
    });
    const data = await response.json();
    const polished = (data.content || []).map(c => c.text || '').join('').trim();
    if (polished) {
      el.value = polished;
      updatePreview();
      showToast('✨ Experience polished!');
    }
  } catch(e) {
    // silently fail
  } finally {
    if (status) status.style.display = 'none';
  }
}

async function autoPolishSummary() {
  const el     = document.getElementById('summary');
  const status = document.getElementById('summary-polish-status');
  if (!el) return;
  const raw = el.value.trim();
  if (!raw || raw.length < 20) return;

  if (status) status.style.display = 'block';
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: `You are a professional resume writer. The user has written their professional summary in rough or poor English.
Polish it into a clean, confident 2-3 sentence resume summary. Fix grammar, improve vocabulary, make it impactful.
Return ONLY the polished paragraph. No bullet points, no extra text, no explanations.

User's raw input:
${raw}`
        }]
      })
    });
    const data = await response.json();
    const polished = (data.content || []).map(c => c.text || '').join('').trim();
    if (polished) {
      el.value = polished;
      updatePreview();
      showToast('✨ Summary polished!');
    }
  } catch(e) {
    // silently fail
  } finally {
    if (status) status.style.display = 'none';
  }
}

// ─── EXPORT — BACKEND PUPPETEER PDF ──────────────────────────
//
//  Sends the full rendered resume HTML to the Express backend.
//  The server uses Puppeteer (headless Chromium) to produce a
//  real vector PDF, which is streamed back as a file download.
//
//  Result:
//    ✓ Selectable / copy-able text
//    ✓ Clickable hyperlinks (email, LinkedIn, website)
//    ✓ Exact color fidelity — background colors, gradients
//    ✓ Crisp fonts at any zoom — no rasterisation
//    ✓ Direct download — no print dialog, no pop-up

// Always use a relative URL — the frontend is always served by the
// same Express server (public/ folder), so /api/export-pdf works
// in local dev, staging, and production without any changes.
const PDF_API_BASE = '';

async function exportPDF() {
  const d       = getFormData();
  const allT    = window.TEMPLATES;
  const tmplDef = allT.find(t => t.id === state.selectedTemplate) || allT[0];
  const name    = `${d.firstName || 'Resume'} ${d.lastName || ''}`.trim();
  const filename = (name || 'resume').toLowerCase().replace(/\s+/g, '-') + '-resume';

  // Disable the export button while generating
  const btn = document.querySelector('.btn-export-pdf');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Generating…'; }

  showToast('⏳ Generating PDF… please wait.');

  try {
    // Build the full printable HTML document (with real <a href> links)
    const resumeHtml  = buildPrintableResume(tmplDef, d);
    const fullHtml    = buildPrintDocument(resumeHtml, name || 'Resume');

    // POST to the backend
    const response = await fetch(`${PDF_API_BASE}/api/export-pdf`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ html: fullHtml, filename }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `Server error ${response.status}`);
    }

    // Convert the response stream to a Blob and trigger download
    const blob = await response.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${filename}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    showToast('✅ PDF downloaded successfully!');

  } catch (err) {
    console.error('[exportPDF]', err);
    showToast(`⚠️ PDF generation failed: ${err.message}`);
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg> Download PDF`; }
  }
}

// Build the complete HTML document sent to the Puppeteer backend.
// This is also used as the print source when falling back to browser print.
function buildPrintDocument(resumeHtml, title) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${_esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    /* Force all backgrounds to render in Puppeteer */
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }

  @page {
    size: A4 portrait;
    margin: 0;
  }

  html, body {
    width: 210mm;
    background: white;
    font-family: 'Sora', Georgia, sans-serif;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .print-wrapper {
    width: 210mm;
    min-height: 297mm;
  }

  /* Real clickable links — inherit color so they match template */
  a {
    color: inherit !important;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
</style>
</head>
<body>
  <div class="print-wrapper">
    ${resumeHtml}
  </div>
</body>
</html>`;
}

// Build resume HTML with real hyperlinks for email, linkedin, website
function buildPrintableResume(tmplDef, data) {
  // Get the standard HTML from the template
  let html = getLiveResume(tmplDef, data);

  // Post-process: wrap email addresses in mailto: links
  if (data.email) {
    const escapedEmail = data.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    html = html.replace(
      new RegExp(escapedEmail, 'g'),
      `<a href="mailto:${data.email}" style="color:inherit;text-decoration:underline;">${data.email}</a>`
    );
  }

  // Wrap LinkedIn URL
  if (data.linkedin) {
    const escapedLinkedIn = data.linkedin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const linkedInHref = data.linkedin.startsWith('http') ? data.linkedin : 'https://' + data.linkedin;
    html = html.replace(
      new RegExp(escapedLinkedIn, 'g'),
      `<a href="${linkedInHref}" target="_blank" style="color:inherit;text-decoration:underline;">${data.linkedin}</a>`
    );
  }

  // Wrap Website URL
  if (data.website) {
    const escapedWebsite = data.website.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const websiteHref = data.website.startsWith('http') ? data.website : 'https://' + data.website;
    html = html.replace(
      new RegExp(escapedWebsite, 'g'),
      `<a href="${websiteHref}" target="_blank" style="color:inherit;text-decoration:underline;">${data.website}</a>`
    );
  }

  return html;
}

// ─── RESET ───────────────────────────────────────────────────
function resetAll() {
  if (!confirm('Reset all resume data? This cannot be undone.')) return;
  ['firstName','lastName','headline','email','phone','city','country','linkedin','website','summary'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  state.data = {
    firstName:'',lastName:'',headline:'',email:'',phone:'',
    city:'',country:'',linkedin:'',website:'',summary:'',
    jobs:[], education:[], skills:[],
    certifications:[], languages:[], projects:[]
  };
  renderSkills();
  restoreJobsFromState();
  restoreEducationFromState();
  restoreAdditionalFromState();
  updatePreview();
  goToStep(1);
  showToast('🗑️ All data cleared.');
}

// ─── VALIDATION ──────────────────────────────────────────────
function validateEmail(input) {
  input.classList.toggle('valid', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value));
}
function validateField(input) {
  input.classList.toggle('valid', !!input.value.trim());
}

// ─── TOAST ───────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

// ─── INIT ─────────────────────────────────────────────────────
initColorDots();
renderGallery();