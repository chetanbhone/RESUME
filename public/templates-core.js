// ============================================================
//  ResumeNow — templates-core.js
//
//  This file contains:
//    • Color palettes
//    • Shared rendering helper functions used by ALL templates
//    • The TEMPLATES getter (merges all template files)
//    • SAMPLE_DATA for gallery previews
//
//  HOW TO ADD A NEW TEMPLATE:
//  ─────────────────────────────────────────────────────────
//  1. Create a file in the templates/ folder, e.g.:
//         templates/my-design.js
//
//  2. Inside that file, push your template to EXTRA_TEMPLATES:
//         window.EXTRA_TEMPLATES = window.EXTRA_TEMPLATES || [];
//         window.EXTRA_TEMPLATES.push({ id, name, badge, columns,
//           headshot, renderMini(data, palette), renderLive(data, palette) });
//
//  3. Add ONE line in index.html BEFORE this script:
//         <script src="templates/my-design.js"></script>
//
//  Helper functions available inside renderLive / renderMini:
//    _esc(str)                     — always HTML-escape user strings
//    _liveF()                      — font-size tokens object
//    _liveText(text, F)            — body paragraph div
//    _liveJobs(jobs, p, F)         — full work experience HTML
//    _liveEdu(edu, F)              — education HTML
//    _liveSkillTags(skills, p, F)  — pill-style skill tags
//    _liveSkillList(skills, p, F)  — two-column bulleted skill list
//    _liveExtras(data, p, F, col)  — certifications, languages, projects
// ============================================================

// ─── COLOR PALETTES ─────────────────────────────────────────
const COLOR_PALETTES = {
  white:    { label:'White',     swatch:'#f8f9fa', accent:'#1a2744', contrast:'#ffffff', sectionColor:'#3b5bdb', sectionBorder:'#3b5bdb', headerBg:'#1a2744', headerText:'#ffffff' },
  black:    { label:'Black',     swatch:'#212529', accent:'#212529', contrast:'#ffffff', sectionColor:'#212529', sectionBorder:'#212529', headerBg:'#212529', headerText:'#ffffff' },
  gray:     { label:'Gray',      swatch:'#868e96', accent:'#495057', contrast:'#ffffff', sectionColor:'#495057', sectionBorder:'#868e96', headerBg:'#495057', headerText:'#ffffff' },
  blue:     { label:'Blue',      swatch:'#1971c2', accent:'#1971c2', contrast:'#ffffff', sectionColor:'#1971c2', sectionBorder:'#1971c2', headerBg:'#1971c2', headerText:'#ffffff' },
  darkblue: { label:'Dark Blue', swatch:'#1864ab', accent:'#1864ab', contrast:'#ffffff', sectionColor:'#1864ab', sectionBorder:'#1864ab', headerBg:'#1864ab', headerText:'#ffffff' },
  teal:     { label:'Teal',      swatch:'#0c8599', accent:'#0c8599', contrast:'#ffffff', sectionColor:'#0c8599', sectionBorder:'#0c8599', headerBg:'#0c8599', headerText:'#ffffff' },
  green:    { label:'Green',     swatch:'#2f9e44', accent:'#2f9e44', contrast:'#ffffff', sectionColor:'#2f9e44', sectionBorder:'#2f9e44', headerBg:'#2f9e44', headerText:'#ffffff' },
  orange:   { label:'Orange',    swatch:'#e67700', accent:'#c05c00', contrast:'#ffffff', sectionColor:'#e67700', sectionBorder:'#e67700', headerBg:'#c05c00', headerText:'#ffffff' },
  red:      { label:'Red',       swatch:'#c92a2a', accent:'#c92a2a', contrast:'#ffffff', sectionColor:'#c92a2a', sectionBorder:'#c92a2a', headerBg:'#c92a2a', headerText:'#ffffff' },
};

window.activeColorKey = 'white';
function getActivePalette() {
  return COLOR_PALETTES[window.activeColorKey] || COLOR_PALETTES.white;
}

// ─── TEMPLATES REGISTRY ──────────────────────────────────────
// All templates are defined in individual files in templates/
// and push themselves into window.EXTRA_TEMPLATES before this
// script runs. The getter below merges them all.

function getTemplates() {
  return (window.EXTRA_TEMPLATES || []);
}

Object.defineProperty(window, 'TEMPLATES', {
  get: getTemplates,
  configurable: true
});

// ─── SAMPLE DATA (for gallery mini previews) ─────────────────
const SAMPLE_DATA = {
  firstName: 'MICHAEL', lastName: 'HARRIS',
  headline: 'Digital Marketing | SEO | SEM | Content Marketing',
  email: 'michael.harris@email.com',
  phone: '+61 412 345 678',
  city: 'Sydney', country: 'Australia',
  linkedin: 'linkedin.com/in/michaelharris',
  website: '',
  summary: 'Results-oriented marketing professional with over 5 years of experience in digital marketing, brand strategy, and content creation. Proven ability to drive brand growth, increase online engagement, and deliver data-driven results.',
  skills: ['Digital Marketing Strategy','SEO & SEM','Google Analytics','Social Media Marketing','Content Creation','Budget Management','Data Analysis','Google Ads'],
  jobs: [{
    company:'XYZ Corporation', position:'Marketing Manager',
    location:'Sydney, NSW', start:'01/2022', end:'Present',
    bullets:['Led a team of 5 in creating digital marketing strategies across multiple platforms.','Achieved a 35% increase in website traffic and 50% boost in social media engagement.','Managed a marketing budget of $200,000, ensuring maximum ROI.']
  },{
    company:'ABC Solutions', position:'Digital Marketing Specialist',
    location:'Melbourne, VIC', start:'06/2018', end:'12/2021',
    bullets:['Developed SEO and SEM strategies that increased organic search traffic by 25%.','Created and managed Google Ads campaigns, resulting in a 20% increase in qualified leads.']
  }],
  education: [{ institution:'University of Sydney', degree:'Bachelor of Marketing', field:'', location:'Sydney, NSW', end:'2018' }],
  certifications: ['Google Analytics Certified','Facebook Blueprint Certification'],
  languages: [{ lang:'English', level:'Native' },{ lang:'Hindi', level:'Fluent' }],
  projects: []
};

// ─── HTML ESCAPE ─────────────────────────────────────────────
function _esc(str) {
  return (str||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── SHARED LIVE FONT TOKENS ─────────────────────────────────
// Call inside renderLive to get consistent font sizes.
function _liveF() {
  return {
    name:      '32px',
    nameSmall: '28px',
    headline:  '15px',
    contact:   '13px',
    sectionHd: '12px',
    jobTitle:  '15px',
    company:   '14px',
    date:      '13px',
    body:      '14px',
    sub:       '13px',
    skill:     '13px',
    sideLabel: '11px',
    sideBody:  '13px',
    sideName:  '22px',
  };
}

// ─── SHARED LIVE HTML BUILDERS ────────────────────────────────

function _liveText(t, F) {
  return `<div style="font-size:${F.body};color:#444;line-height:1.7;font-family:'Sora',sans-serif;margin-bottom:6px;">${_esc(t)}</div>`;
}

function _liveJobs(jobs, p, F) {
  if (!jobs || !jobs.length) return '';
  return jobs.map(j => `
    <div style="margin-bottom:20px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:4px;">
        <div>
          <div style="font-size:${F.jobTitle};font-weight:700;color:#111;font-family:'Sora',sans-serif;">${_esc(j.position||'Position')}</div>
          <div style="font-size:${F.company};font-weight:600;color:#444;font-family:'Sora',sans-serif;margin-top:2px;">${_esc(j.company)}${j.location?', '+_esc(j.location):''}</div>
        </div>
        <div style="font-size:${F.date};color:#666;font-family:'Sora',sans-serif;white-space:nowrap;font-style:italic;margin-top:2px;">${_esc(j.start)} – ${_esc(j.end)}</div>
      </div>
      <div style="margin-top:8px;">
        ${(j.bullets||[]).map(b =>
          `<div style="font-size:${F.body};color:#444;padding-left:18px;position:relative;margin-bottom:5px;line-height:1.6;font-family:'Sora',sans-serif;">
            <span style="position:absolute;left:3px;color:${p.sectionColor};">•</span>${_esc(b)}
          </div>`
        ).join('')}
      </div>
    </div>`).join('');
}

function _liveEdu(education, F) {
  if (!education || !education.length) return '';
  return education.map(e => `
    <div style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:4px;">
      <div>
        <div style="font-size:${F.jobTitle};font-weight:700;color:#111;font-family:'Sora',sans-serif;">${_esc(e.degree||'Degree')}</div>
        <div style="font-size:${F.company};color:#555;font-family:'Sora',sans-serif;margin-top:2px;">${_esc(e.institution)}${e.field?' — '+_esc(e.field):''}</div>
      </div>
      ${e.end?`<div style="font-size:${F.date};color:#666;font-family:'Sora',sans-serif;white-space:nowrap;font-style:italic;margin-top:2px;">Graduated ${_esc(e.end)}</div>`:''}
    </div>`).join('');
}

function _liveSkillTags(skills, p, F) {
  if (!skills || !skills.length) return '';
  return `<div style="display:flex;flex-wrap:wrap;gap:7px;">${skills.map(s =>
    `<span style="padding:5px 16px;background:${p.accent}18;color:${p.sectionColor};border-radius:20px;font-size:${F.skill};font-weight:600;font-family:'Sora',sans-serif;border:1px solid ${p.sectionColor}35;">${_esc(s)}</span>`
  ).join('')}</div>`;
}

function _liveSkillList(skills, p, F) {
  if (!skills || !skills.length) return '';
  return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;">${skills.map(s =>
    `<div style="font-size:${F.body};color:#444;font-family:'Sora',sans-serif;padding:2px 0;">• ${_esc(s)}</div>`
  ).join('')}</div>`;
}

function _liveExtras(data, p, F, colored) {
  const sectionColor = colored ? p.sectionColor : '#111';
  const borderColor  = colored ? p.sectionBorder : '#222';
  const sec = (label) =>
    `<div style="font-size:${F.sectionHd};font-weight:800;text-transform:uppercase;letter-spacing:0.12em;
      color:${sectionColor};border-bottom:2px solid ${borderColor};padding-bottom:6px;
      margin:22px 0 12px;font-family:'Sora',sans-serif;">${label}</div>`;

  const certHtml = (data.certifications||[]).map(c =>
    `<div style="font-size:${F.body};color:#444;padding-left:18px;position:relative;margin-bottom:5px;font-family:'Sora',sans-serif;">
      <span style="position:absolute;left:3px;color:${p.sectionColor};">•</span>${_esc(c)}
    </div>`).join('');

  const langHtml = (data.languages||[]).map(l =>
    `<div style="font-size:${F.body};color:#444;font-family:'Sora',sans-serif;margin-bottom:4px;">
      <strong style="color:#222;">${_esc(l.lang)}</strong> — ${_esc(l.level)}
    </div>`).join('');

  const projHtml = (data.projects||[]).map(pr =>
    `<div style="margin-bottom:14px;">
      <div style="font-size:${F.jobTitle};font-weight:700;color:#111;font-family:'Sora',sans-serif;">${_esc(pr.name)}</div>
      <div style="font-size:${F.body};color:#555;line-height:1.6;font-family:'Sora',sans-serif;margin-top:4px;">${_esc(pr.description)}</div>
    </div>`).join('');

  return `
    ${certHtml ? sec('Certifications') + certHtml : ''}
    ${langHtml ? sec('Languages') + langHtml : ''}
    ${projHtml ? sec('Projects') + projHtml : ''}
  `;
}

// ─── DELEGATION WRAPPERS ─────────────────────────────────────
// main.js calls getMiniResume() and getLiveResume() — these
// delegate to the template's own renderMini / renderLive.

function getMiniResume(tmplOrId, data) {
  const allT = window.TEMPLATES;
  let tmpl;
  if (typeof tmplOrId === 'string') {
    tmpl = allT.find(t => t.id === tmplOrId);
  } else {
    tmpl = tmplOrId;
  }
  if (!tmpl) tmpl = allT[0];
  if (!tmpl) return '<div style="padding:12px;color:#aaa;">No template found</div>';
  return tmpl.renderMini(data, getActivePalette());
}

function getLiveResume(tmplOrId, data) {
  const allT = window.TEMPLATES;
  let tmpl;
  if (typeof tmplOrId === 'string') {
    tmpl = allT.find(t => t.id === tmplOrId);
  } else {
    tmpl = tmplOrId;
  }
  if (!tmpl) tmpl = allT[0];
  if (!tmpl) return '<div>No template found</div>';
  return tmpl.renderLive(data, getActivePalette());
}
