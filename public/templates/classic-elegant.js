// ============================================================
//  Template: Classic Elegant
//  File:     templates/classic-elegant.js
// ============================================================

window.EXTRA_TEMPLATES = window.EXTRA_TEMPLATES || [];

window.EXTRA_TEMPLATES.push({
  id:       'classic',
  name:     'Classic Elegant',
  badge:    'Recommended',
  columns:  'single',
  headshot: false,

  renderMini: function(data, palette) {
    const p = palette;
    const fullName = data.firstName + ' ' + data.lastName;
    const miniSectionTitle = (label) =>
      `<div style="font-size:5.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;
        color:${p.sectionColor};border-bottom:0.5px solid ${p.sectionBorder};
        padding-bottom:1px;margin:6px 0 3px;">${label}</div>`;
    const miniText   = (t, extra='') => `<div style="font-size:4.5px;color:#495057;${extra}">${_esc(t)}</div>`;
    const miniBullet = (t) => `<div style="font-size:4.5px;color:#495057;padding-left:5px;">• ${_esc(t)}</div>`;

    const skillsHtml = data.skills.slice(0,8).map(s => miniBullet(s)).join('');
    const jobsHtml   = data.jobs.map(j =>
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
        <div style="text-align:center;padding:8px 0;border-bottom:1px solid #dee2e6;margin-bottom:6px;">
          <div style="font-size:9px;font-weight:700;letter-spacing:0.1em;">${fullName}</div>
          <div style="font-size:4.5px;color:#555;font-weight:600;margin:2px 0;">${data.headline}</div>
          <div style="font-size:4px;color:#868e96;">${data.email} | ${data.phone} | ${data.city}</div>
        </div>
        ${miniSectionTitle('Professional Summary')}${miniText(data.summary.substring(0,180))}
        ${miniSectionTitle('Skills')}<div style="display:grid;grid-template-columns:1fr 1fr;gap:1px">${skillsHtml}</div>
        ${miniSectionTitle('Work Experience')}${jobsHtml}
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

    const sectionTitle = (label) =>
      `<div style="font-size:${F.sectionHd};font-weight:800;text-transform:uppercase;letter-spacing:0.12em;
        color:#111;border-bottom:2px solid #222;padding-bottom:6px;margin:22px 0 12px;
        font-family:'Sora',sans-serif;">${label}</div>`;

    return `
      <div style="font-family:'Sora',sans-serif;background:white;min-height:1122px;">
        <div style="text-align:center;padding:40px 48px 22px;border-bottom:2.5px solid #dee2e6;">
          <div style="font-size:${F.name};font-weight:800;letter-spacing:0.06em;font-family:'Sora',sans-serif;
            text-transform:uppercase;color:#111;margin-bottom:8px;">${_esc(name)}</div>
          ${data.headline?`<div style="font-size:${F.headline};font-weight:600;color:${p.sectionColor};font-family:'Sora',sans-serif;margin-bottom:8px;">${_esc(data.headline)}</div>`:''}
          <div style="font-size:${F.contact};color:#555;font-family:'Sora',sans-serif;">${_esc(contact)||'your@email.com  •  +00 000 000 000'}</div>
        </div>
        <div style="padding:24px 48px 40px;">
          ${data.summary?sectionTitle('Professional Summary')+_liveText(data.summary,F):''}
          ${_liveJobs(data.jobs,p,F)?sectionTitle('Work Experience')+_liveJobs(data.jobs,p,F):''}
          ${_liveEdu(data.education,F)?sectionTitle('Education')+_liveEdu(data.education,F):''}
          ${_liveSkillTags(data.skills,p,F)?sectionTitle('Skills')+_liveSkillTags(data.skills,p,F):''}
          ${_liveExtras(data,p,F,false)}
        </div>
      </div>`;
  }
});
