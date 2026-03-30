// ============================================================
//  Template: Executive Gold
//  File:     templates/executive-gold.js
// ============================================================

window.EXTRA_TEMPLATES = window.EXTRA_TEMPLATES || [];

window.EXTRA_TEMPLATES.push({
  id:       'executive',
  name:     'Executive Gold',
  badge:    null,
  columns:  'single',
  headshot: true,

  renderMini: function(data, palette) {
    const p = palette;
    const fullName = data.firstName+' '+data.lastName;
    const initials = (data.firstName[0]||'')+(data.lastName[0]||'');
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
      <div style="font-size:5.5px;line-height:1.4;background:white;width:100%;min-height:400px;padding:0;">
        <div style="background:${p.accent};color:white;padding:8px 10px;display:flex;align-items:center;gap:8px;">
          <div style="width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,0.2);
            display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;">${initials}</div>
          <div>
            <div style="font-size:8px;font-weight:700;">${fullName}</div>
            <div style="font-size:4.5px;color:rgba(255,255,255,0.75);">${data.headline}</div>
            <div style="font-size:3.5px;color:rgba(255,255,255,0.6);margin-top:1px;">${data.email} | ${data.phone}</div>
          </div>
        </div>
        <div style="padding:0 12px 12px;">
          ${miniSectionTitle('Professional Summary')}${miniText(data.summary.substring(0,180))}
          ${miniSectionTitle('Skills')}<div style="display:grid;grid-template-columns:1fr 1fr">${skillsHtml}</div>
          ${miniSectionTitle('Work Experience')}${jobsHtml}
          ${miniSectionTitle('Education')}${eduHtml}
        </div>
      </div>`;
  },

  renderLive: function(data, palette) {
    const p = palette;
    const name = (data.firstName+' '+data.lastName).trim()||'Your Name';
    const initials = (data.firstName[0]||'')+(data.lastName[0]||'');
    const contact = [data.email,data.phone,
      data.city&&data.country?data.city+', '+data.country:(data.city||data.country),
      data.linkedin,data.website].filter(Boolean).join('  •  ');

    const F = _liveF();
    const sectionTitleColored = (label) =>
      `<div style="font-size:${F.sectionHd};font-weight:800;text-transform:uppercase;letter-spacing:0.12em;
        color:${p.sectionColor};border-bottom:2px solid ${p.sectionBorder};padding-bottom:6px;
        margin:22px 0 12px;font-family:'Sora',sans-serif;">${label}</div>`;

    return `
      <div style="font-family:'Sora',sans-serif;background:white;min-height:1122px;">
        <div style="background:${p.accent};color:white;padding:32px 48px;display:flex;align-items:center;gap:24px;">
          <div style="width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,0.2);
            display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;
            font-family:'Sora',sans-serif;flex-shrink:0;">${_esc(initials)||'?'}</div>
          <div>
            <div style="font-size:${F.name};font-weight:700;font-family:'Sora',sans-serif;margin-bottom:5px;">${_esc(name)}</div>
            ${data.headline?`<div style="font-size:${F.headline};color:rgba(255,255,255,0.85);font-family:'Sora',sans-serif;margin-bottom:4px;">${_esc(data.headline)}</div>`:''}
            <div style="font-size:${F.contact};color:rgba(255,255,255,0.7);font-family:'Sora',sans-serif;">${_esc(contact)||'your@email.com'}</div>
          </div>
        </div>
        <div style="padding:24px 48px 40px;">
          ${data.summary?sectionTitleColored('Professional Summary')+_liveText(data.summary,F):''}
          ${_liveJobs(data.jobs,p,F)?sectionTitleColored('Work Experience')+_liveJobs(data.jobs,p,F):''}
          ${_liveSkillList(data.skills,p,F)?sectionTitleColored('Skills')+_liveSkillList(data.skills,p,F):''}
          ${_liveEdu(data.education,F)?sectionTitleColored('Education')+_liveEdu(data.education,F):''}
          ${_liveExtras(data,p,F,true)}
        </div>
      </div>`;
  }
});
