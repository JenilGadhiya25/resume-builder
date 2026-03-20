const puppeteer = require('puppeteer');
const Resume = require('../models/Resume');

const generateHTML = (resume) => {
  const { personalInfo, experience, education, skills, projects, certifications } = resume;
  const themeColor = resume.theme || '#6366f1';

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Arial', sans-serif; font-size: 13px; color: #333; line-height: 1.5; }
  .header { background: ${themeColor}; color: white; padding: 30px; }
  .header h1 { font-size: 28px; font-weight: 700; }
  .header .title { font-size: 16px; opacity: 0.9; margin-top: 4px; }
  .contact { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 12px; font-size: 12px; }
  .contact span { opacity: 0.9; }
  .body { display: flex; }
  .sidebar { width: 30%; background: #f8f9fa; padding: 20px; }
  .main { width: 70%; padding: 20px; }
  .section { margin-bottom: 20px; }
  .section-title { font-size: 14px; font-weight: 700; color: ${themeColor}; text-transform: uppercase; letter-spacing: 1px; border-bottom: 2px solid ${themeColor}; padding-bottom: 4px; margin-bottom: 12px; }
  .item { margin-bottom: 14px; }
  .item-header { display: flex; justify-content: space-between; align-items: flex-start; }
  .item-title { font-weight: 600; font-size: 14px; }
  .item-subtitle { color: #666; font-size: 12px; }
  .item-date { color: #888; font-size: 11px; white-space: nowrap; }
  .item-desc { margin-top: 6px; color: #555; font-size: 12px; }
  .skill-tag { display: inline-block; background: ${themeColor}20; color: ${themeColor}; padding: 3px 10px; border-radius: 12px; font-size: 11px; margin: 3px; }
  .summary { color: #555; font-size: 13px; line-height: 1.6; }
</style>
</head>
<body>
<div class="header">
  <h1>${personalInfo.fullName || 'Your Name'}</h1>
  <div class="title">${personalInfo.jobTitle || ''}</div>
  <div class="contact">
    ${personalInfo.email ? `<span>✉ ${personalInfo.email}</span>` : ''}
    ${personalInfo.phone ? `<span>📞 ${personalInfo.phone}</span>` : ''}
    ${personalInfo.location ? `<span>📍 ${personalInfo.location}</span>` : ''}
    ${personalInfo.linkedin ? `<span>LinkedIn: ${personalInfo.linkedin}</span>` : ''}
    ${personalInfo.github ? `<span>GitHub: ${personalInfo.github}</span>` : ''}
  </div>
</div>
<div class="body">
  <div class="sidebar">
    ${skills?.length ? `<div class="section"><div class="section-title">Skills</div>${skills.map(s => `<span class="skill-tag">${s.name}</span>`).join('')}</div>` : ''}
    ${education?.length ? `<div class="section"><div class="section-title">Education</div>${education.map(e => `<div class="item"><div class="item-title">${e.degree} ${e.field}</div><div class="item-subtitle">${e.institution}</div><div class="item-date">${e.startDate} - ${e.endDate || 'Present'}</div>${e.gpa ? `<div class="item-desc">GPA: ${e.gpa}</div>` : ''}</div>`).join('')}</div>` : ''}
    ${certifications?.length ? `<div class="section"><div class="section-title">Certifications</div>${certifications.map(c => `<div class="item"><div class="item-title">${c.name}</div><div class="item-subtitle">${c.issuer}</div><div class="item-date">${c.date}</div></div>`).join('')}</div>` : ''}
  </div>
  <div class="main">
    ${personalInfo.summary ? `<div class="section"><div class="section-title">Summary</div><p class="summary">${personalInfo.summary}</p></div>` : ''}
    ${experience?.length ? `<div class="section"><div class="section-title">Experience</div>${experience.map(e => `<div class="item"><div class="item-header"><div><div class="item-title">${e.position}</div><div class="item-subtitle">${e.company}${e.location ? ` · ${e.location}` : ''}</div></div><div class="item-date">${e.startDate} - ${e.current ? 'Present' : e.endDate}</div></div>${e.description ? `<div class="item-desc">${e.description}</div>` : ''}</div>`).join('')}</div>` : ''}
    ${projects?.length ? `<div class="section"><div class="section-title">Projects</div>${projects.map(p => `<div class="item"><div class="item-header"><div class="item-title">${p.name}</div></div>${p.technologies ? `<div class="item-subtitle">${p.technologies}</div>` : ''}${p.description ? `<div class="item-desc">${p.description}</div>` : ''}</div>`).join('')}</div>` : ''}
  </div>
</div>
</body></html>`;
};

exports.generatePDF = async (req, res) => {
  let browser;
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });

    browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(generateHTML(resume), { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '0', right: '0', bottom: '0', left: '0' } });

    res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${resume.title || 'resume'}.pdf"` });
    res.send(pdf);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  } finally {
    if (browser) await browser.close();
  }
};
