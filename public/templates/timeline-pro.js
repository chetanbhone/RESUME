// ============================================================
//  Template: Timeline Pro
//  File:     templates/timeline-pro.js
// ============================================================

window.EXTRA_TEMPLATES = window.EXTRA_TEMPLATES || [];

window.EXTRA_TEMPLATES.push({
  id:       'timeline',
  name:     'Timeline Pro',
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
    const eduHtml = data.education.map(e =>
      miniText(e.institution+' | '+e.degree+(e.end?' · '+e.end:''))).join('');

    return `
      <div style="font-size:5.5px;line-height:1.4;background:white;width:100%;min-height:400px;padding:12px;">
        <div style="border-left:2px solid ${p.accent};padding-left:8px;margin-bottom:6px;">
          <div style="font-size:9px;font-weight:800;">${fullName}</div>
          <div style="font-size:5px;color:${p.accent};font-weight:600;">${data.headline}</div>
          <div style="font-size:4px;color:#868e96;">${data.email} | ${data.city}</div>
        </div>
        ${miniSectionTitle('Professional Summary')}${miniText(data.summary.substring(0,120))}
        ${miniSectionTitle('Work Experience')}
        ${data.jobs.map(j => `
          <div style="display:flex;gap:4px;margin-bottom:4px;">
            <div style="width:6px;height:6px;border-radius:50%;background:${p.accent};margin-top:2px;flex-shrink:0;"></div>
            <div>
              ${miniText(j.position,'font-weight:700')}
              ${miniText(j.company+' | '+j.start+'–'+j.end,'color:#868e96')}
            </div>
          </div>`).join('')}
        ${miniSectionTitle('Skills')}
        <div style="display:flex;flex-wrap:wrap;gap:2px;">${data.skills.slice(0,6).map(s =>
          `<span style="font-size:4px;padding:1px 5px;background:${p.accent}20;color:${p.sectionColor};border-radius:3px;">${_esc(s)}</span>`).join('')}</div>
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

    const timelineJobs = data.jobs.length > 0 ? data.jobs.map(j => `
      <div style="display:flex;gap:18px;margin-bottom:22px;">
        <div style="display:flex;flex-direction:column;align-items:center;flex-shrink:0;">
          <div style="width:14px;height:14px;border-radius:50%;background:${p.accent};margin-top:4px;"></div>
          <div style="width:2px;flex:1;background:${p.accent}40;margin-top:4px;"></div>
        </div>
        <div>
          <div style="font-size:${F.jobTitle};font-weight:700;font-family:'Sora',sans-serif;color:#111;">${_esc(j.position)}</div>
          <div style="font-size:${F.company};color:#666;font-family:'Sora',sans-serif;font-style:italic;margin-top:2px;">${_esc(j.company)}${j.location?', '+_esc(j.location):''} | ${_esc(j.start)} – ${_esc(j.end)}</div>
          ${j.bullets.map(b => `<div style="font-size:${F.body};color:#444;padding-left:16px;position:relative;margin-top:5px;line-height:1.6;font-family:'Sora',sans-serif;"><span style="position:absolute;left:2px;color:${p.sectionColor}">•</span>${_esc(b)}</div>`).join('')}
        </div>
      </div>`).join('') : '';

    return `
      <div style="font-family:'Sora',sans-serif;background:white;padding:44px 48px;min-height:1122px;">
        <div style="border-left:5px solid ${p.accent};padding-left:22px;margin-bottom:28px;">
          <div style="font-size:${F.name};font-weight:800;font-family:'Sora',sans-serif;color:#111;">${_esc(name)}</div>
          <div style="font-size:${F.headline};color:${p.sectionColor};font-weight:600;font-family:'Sora',sans-serif;margin-top:4px;">${_esc(data.headline||'')}</div>
          <div style="font-size:${F.contact};color:#868e96;font-family:'Sora',sans-serif;margin-top:5px;">${_esc(contact)}</div>
        </div>
        ${data.summary?sectionTitleColored('Professional Summary')+_liveText(data.summary,F):''}
        ${timelineJobs?sectionTitleColored('Work Experience')+timelineJobs:''}
        ${_liveSkillTags(data.skills,p,F)?sectionTitleColored('Skills')+_liveSkillTags(data.skills,p,F):''}
        ${_liveEdu(data.education,F)?sectionTitleColored('Education')+_liveEdu(data.education,F):''}
        ${_liveExtras(data,p,F,true)}
      </div>`;
  }
});
