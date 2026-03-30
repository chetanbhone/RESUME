// ============================================================
//  Template: Elegant Serif
//  File:     templates/elegant-serif.js
// ============================================================

window.EXTRA_TEMPLATES = window.EXTRA_TEMPLATES || [];

window.EXTRA_TEMPLATES.push({
  id:       'elegant',
  name:     'Elegant Serif',
  badge:    'New',
  columns:  'single',
  headshot: false,

  renderMini: function(data, palette) {
    const p = palette;
    const fullName = data.firstName+' '+data.lastName;
    const miniSectionTitle = (label) =>
      `<div style="font-size:5.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;
        color:${p.sectionColor};border-bottom:0.5px solid ${p.sectionBorder};
        padding-bottom:1px;margin:6px 0 3px;">${label}</div>`;
    const miniText = (t, extra='') => `<div style="font-size:4.5px;color:#495057;${extra}">${_esc(t)}</div>`;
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
      <div style="font-size:5.5px;line-height:1.6;background:white;width:100%;min-height:400px;padding:12px;">
        <div style="text-align:center;padding:8px 0;border-top:1.5px solid ${p.accent};border-bottom:1.5px solid ${p.accent};margin-bottom:8px;">
          <div style="font-size:9px;font-weight:400;letter-spacing:0.12em;font-family:Georgia,serif;">${fullName}</div>
          <div style="font-size:5px;color:${p.sectionColor};letter-spacing:0.1em;text-transform:uppercase;margin-top:2px;">${data.headline}</div>
          <div style="font-size:4px;color:#868e96;margin-top:3px;">${data.email} | ${data.phone} | ${data.city}</div>
        </div>
        ${miniSectionTitle('Professional Summary')}${miniText(data.summary.substring(0,150))}
        ${miniSectionTitle('Work Experience')}${jobsHtml}
        ${miniSectionTitle('Skills')}<div style="font-size:4.5px;color:#495057;font-style:italic;">${data.skills.join(' · ')}</div>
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
      <div style="font-family:Georgia,serif;background:white;padding:44px 56px;min-height:1122px;">
        <div style="text-align:center;padding:22px 0;border-top:2.5px solid ${p.accent};border-bottom:2.5px solid ${p.accent};margin-bottom:26px;">
          <div style="font-size:${F.name};font-weight:400;letter-spacing:0.12em;font-family:Georgia,serif;color:#111;">${_esc(name)}</div>
          <div style="font-size:${F.headline};color:${p.sectionColor};letter-spacing:0.12em;text-transform:uppercase;margin-top:8px;font-family:'Sora',sans-serif;font-weight:600;">${_esc(data.headline||'')}</div>
          <div style="font-size:${F.contact};color:#868e96;margin-top:8px;font-family:'Sora',sans-serif;">${_esc(contact)}</div>
        </div>
        ${data.summary?sectionTitleColored('Professional Summary')+`<div style="font-size:${F.body};color:#444;font-style:italic;line-height:1.8;font-family:Georgia,serif;margin-bottom:6px;">${_esc(data.summary)}</div>`:''}
        ${_liveJobs(data.jobs,p,F)?sectionTitleColored('Work Experience')+_liveJobs(data.jobs,p,F):''}
        ${data.skills.length?sectionTitleColored('Skills')+`<div style="font-size:${F.body};color:#495057;font-style:italic;font-family:Georgia,serif;line-height:2.2;">${data.skills.join('  ·  ')}</div>`:''}
        ${_liveEdu(data.education,F)?sectionTitleColored('Education')+_liveEdu(data.education,F):''}
        ${_liveExtras(data,p,F,true)}
      </div>`;
  }
});
