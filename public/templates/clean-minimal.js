// ============================================================
//  Template: Clean Minimal
//  File:     templates/clean-minimal.js
// ============================================================

window.EXTRA_TEMPLATES = window.EXTRA_TEMPLATES || [];

window.EXTRA_TEMPLATES.push({
  id:       'minimal',
  name:     'Clean Minimal',
  badge:    null,
  columns:  'single',
  headshot: false,

  renderMini: function(data, palette) {
    const p = palette;
    const fullName = data.firstName+' '+data.lastName;
    const miniSectionTitle = (label) =>
      `<div style="font-size:5.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;
        color:${p.sectionColor};border-bottom:0.5px solid ${p.sectionBorder};
        padding-bottom:1px;margin:6px 0 3px;">${label}</div>`;
    const miniText   = (t, extra='') => `<div style="font-size:4.5px;color:#495057;${extra}">${_esc(t)}</div>`;
    const miniBullet = (t) => `<div style="font-size:4.5px;color:#495057;padding-left:5px;">• ${_esc(t)}</div>`;
    const jobsHtml = data.jobs.map(j =>
      `<div style="margin-bottom:4px">
        ${miniText(j.company+' | '+j.location,'font-weight:700')}
        ${miniText(j.position)}
        ${miniText(j.start+' – '+j.end,'color:#aaa')}
        ${j.bullets.slice(0,2).map(b => miniBullet(b.substring(0,70))).join('')}
      </div>`).join('');
    const eduHtml = data.education.map(e =>
      miniText(e.institution+' | '+e.degree+(e.end?' · '+e.end:''))).join('');

    return `
      <div style="font-size:5.5px;line-height:1.4;background:white;width:100%;min-height:400px;padding:12px;">
        <div style="font-size:10px;font-weight:300;letter-spacing:0.2em;text-transform:uppercase;margin-bottom:2px;">${fullName}</div>
        <div style="font-size:4.5px;color:#888;margin-bottom:1px;">${data.headline}</div>
        <div style="font-size:4px;color:#adb5bd;border-top:0.5px solid #dee2e6;padding-top:3px;margin-top:3px;margin-bottom:8px;">${data.email} | ${data.phone} | ${data.city}</div>
        ${miniSectionTitle('Professional Summary')}${miniText(data.summary.substring(0,150))}
        ${miniSectionTitle('Work Experience')}${jobsHtml}
        ${miniSectionTitle('Skills')}<div style="font-size:4.5px;color:#495057">${data.skills.join(' · ')}</div>
        ${miniSectionTitle('Education')}${eduHtml}
      </div>`;
  },

  renderLive: function(data, palette) {
    const p = palette;
    const name = (data.firstName+' '+data.lastName).trim()||'Your Name';
    const contact = [data.email,data.phone,
      data.city&&data.country?data.city+', '+data.country:(data.city||data.country),
      data.linkedin,data.website].filter(Boolean).join('  •  ');

    const F = _liveF();
    const sectionTitleColored = (label) =>
      `<div style="font-size:${F.sectionHd};font-weight:800;text-transform:uppercase;letter-spacing:0.12em;
        color:${p.sectionColor};border-bottom:2px solid ${p.sectionBorder};padding-bottom:6px;
        margin:22px 0 12px;font-family:'Sora',sans-serif;">${label}</div>`;

    return `
      <div style="font-family:'Sora',sans-serif;background:white;padding:48px 56px;min-height:1122px;">
        <div style="margin-bottom:28px;">
          <div style="font-size:${F.name};font-weight:300;letter-spacing:0.22em;text-transform:uppercase;font-family:'Sora',sans-serif;color:#111;">${_esc(name)}</div>
          ${data.headline?`<div style="font-size:${F.headline};color:#888;font-family:'Sora',sans-serif;margin-top:5px;letter-spacing:0.04em;">${_esc(data.headline)}</div>`:''}
          <div style="font-size:${F.contact};color:#999;border-top:1.5px solid #dee2e6;padding-top:12px;margin-top:12px;font-family:'Sora',sans-serif;">${_esc(contact)}</div>
        </div>
        ${data.summary?sectionTitleColored('Professional Summary')+_liveText(data.summary,F):''}
        ${_liveJobs(data.jobs,p,F)?sectionTitleColored('Work Experience')+_liveJobs(data.jobs,p,F):''}
        ${_liveEdu(data.education,F)?sectionTitleColored('Education')+_liveEdu(data.education,F):''}
        ${data.skills.length?sectionTitleColored('Skills')+`<div style="font-size:${F.body};color:#495057;font-family:'Sora',sans-serif;line-height:2.2;">${data.skills.join('  ·  ')}</div>`:''}
        ${_liveExtras(data,p,F,true)}
      </div>`;
  }
});
