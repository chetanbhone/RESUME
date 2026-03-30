// ============================================================
//  HOW TO ADD A NEW TEMPLATE
//
//  1. Copy this file and rename it, e.g. "templates/my-design.js"
//  2. Edit the id, name, and renderMini/renderLive functions below.
//  3. Add ONE line in index.html BEFORE templates-core.js:
//
//       <script src="templates/my-design.js"></script>
//
//  That's it — your template will auto-appear in the gallery.
//
//  HELPER FUNCTIONS available in renderLive (defined in templates-core.js):
//    _esc(str)                     — HTML-escape a string (always use this)
//    _liveF()                      — returns font-size token object {name, headline, body, …}
//    _liveText(text, F)            — body paragraph div
//    _liveJobs(jobs, palette, F)   — full work experience HTML
//    _liveEdu(edu, F)              — education HTML
//    _liveSkillTags(skills, p, F)  — pill-style skill tags
//    _liveSkillList(skills, p, F)  — two-column bulleted skill list
//    _liveExtras(data, p, F, col)  — certifications, languages, projects
// ============================================================

window.EXTRA_TEMPLATES = window.EXTRA_TEMPLATES || [];

window.EXTRA_TEMPLATES.push({
  id:      'creative-gradient',       // unique ID — no spaces
  name:    'Creative Gradient',       // label shown in gallery card
  badge:   'New',                     // 'Recommended', 'New', or null
  columns: 'single',                  // 'single' or 'two'
  headshot: false,                    // true if template shows a photo

  // ── Mini preview (shown in gallery card, ~4-6px fonts) ──────────────────
  renderMini: function(data, palette) {
    const p  = palette;
    const nm = data.firstName + ' ' + data.lastName;
    const miniSec = (label) =>
      `<div style="font-size:5.5px;font-weight:700;text-transform:uppercase;color:${p.sectionColor};
        border-bottom:0.5px solid ${p.sectionBorder};padding-bottom:1px;margin:5px 0 3px;">${label}</div>`;
    const mt = (t) => `<div style="font-size:4.5px;color:#495057;">${_esc(t)}</div>`;

    return `
      <div style="font-size:5.5px;line-height:1.4;font-family:'Sora',sans-serif;background:white;width:100%;min-height:400px;padding:0;">
        <div style="background:linear-gradient(135deg,${p.accent},${p.sectionColor});color:white;padding:14px 12px;text-align:center;">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;">${nm}</div>
          <div style="font-size:4.5px;opacity:0.8;margin-top:2px;">${data.headline}</div>
          <div style="font-size:4px;opacity:0.65;margin-top:2px;">${data.email}</div>
        </div>
        <div style="padding:8px 10px;">
          ${miniSec('Summary')}${mt((data.summary||'').substring(0,140))}
          ${miniSec('Experience')}
          ${data.jobs.map(j => `<div style="margin-bottom:3px;">
            <div style="font-size:4.5px;font-weight:700;">${j.position}</div>
            <div style="font-size:4px;color:#666;">${j.company} | ${j.start}–${j.end}</div>
          </div>`).join('')}
          ${miniSec('Skills')}
          <div style="display:flex;flex-wrap:wrap;gap:2px;">${data.skills.slice(0,6).map(s =>
            `<span style="font-size:4px;padding:1px 5px;background:${p.accent}25;color:${p.sectionColor};border-radius:3px;">${s}</span>`
          ).join('')}</div>
        </div>
      </div>`;
  },

  // ── Live preview & PDF export (full A4 size, ~14px body text) ──────────
  renderLive: function(data, palette) {
    const p  = palette;
    const F  = _liveF();
    const nm = (data.firstName + ' ' + data.lastName).trim() || 'Your Name';
    const contact = [data.email, data.phone,
      data.city && data.country ? data.city+', '+data.country : (data.city||data.country),
      data.linkedin].filter(Boolean).join('  •  ');

    const sec = (label) =>
      `<div style="font-size:${F.sectionHd};font-weight:800;text-transform:uppercase;letter-spacing:0.10em;
        color:${p.sectionColor};border-bottom:1.5px solid ${p.sectionBorder};padding-bottom:4px;
        margin:16px 0 9px;font-family:'Sora',sans-serif;">${label}</div>`;

    return `
      <div style="font-size:${F.body};line-height:1.55;font-family:'Sora',sans-serif;background:white;">
        <div style="background:linear-gradient(135deg,${p.accent} 0%,${p.sectionColor} 100%);color:white;padding:28px 32px;text-align:center;">
          <div style="font-size:${F.name};font-weight:800;letter-spacing:0.04em;font-family:'Sora',sans-serif;margin-bottom:6px;">${_esc(nm)}</div>
          ${data.headline?`<div style="font-size:${F.headline};opacity:0.85;font-family:'Sora',sans-serif;margin-bottom:5px;">${_esc(data.headline)}</div>`:''}
          <div style="font-size:${F.contact};opacity:0.7;font-family:'Sora',sans-serif;">${_esc(contact)||'your@email.com'}</div>
        </div>
        <div style="padding:18px 32px 24px;">
          ${data.summary?sec('Professional Summary')+_liveText(data.summary,F):''}
          ${_liveJobs(data.jobs,p,F)?sec('Work Experience')+_liveJobs(data.jobs,p,F):''}
          ${_liveEdu(data.education,F)?sec('Education')+_liveEdu(data.education,F):''}
          ${_liveSkillTags(data.skills,p,F)?sec('Skills')+_liveSkillTags(data.skills,p,F):''}
          ${_liveExtras(data,p,F,true)}
        </div>
      </div>`;
  }
});
