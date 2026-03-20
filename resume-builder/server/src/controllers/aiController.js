const OpenAI = require('openai');

const getClient = () => new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const chat = async (messages) => {
  const client = getClient();
  const res = await client.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages,
    temperature: 0.7,
    max_tokens: 500,
  });
  return res.choices[0].message.content.trim();
};

exports.generateSummary = async (req, res) => {
  try {
    const { jobTitle, skills, experience } = req.body;
    const prompt = `Write a professional resume summary for a ${jobTitle} with skills in ${skills?.join(', ')} and ${experience} years of experience. Keep it 3-4 sentences, impactful and ATS-friendly.`;
    const summary = await chat([{ role: 'user', content: prompt }]);
    res.json({ success: true, summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.improveDescription = async (req, res) => {
  try {
    const { description, role } = req.body;
    const prompt = `Improve this job description for a ${role} position to be more impactful, quantified, and ATS-friendly. Use action verbs. Return only the improved text:\n\n${description}`;
    const improved = await chat([{ role: 'user', content: prompt }]);
    res.json({ success: true, improved });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.suggestSkills = async (req, res) => {
  try {
    const { jobTitle, existingSkills } = req.body;
    const prompt = `Suggest 10 relevant technical and soft skills for a ${jobTitle} role. Existing skills: ${existingSkills?.join(', ')}. Return as a JSON array of strings only.`;
    const raw = await chat([{ role: 'user', content: prompt }]);
    let skills = [];
    try { skills = JSON.parse(raw.match(/\[.*\]/s)?.[0] || '[]'); } catch { skills = raw.split('\n').filter(Boolean); }
    res.json({ success: true, skills });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.matchJobs = async (req, res) => {
  try {
    const { skills, experience, jobTitle } = req.body;
    const prompt = `Based on skills: ${skills?.join(', ')}, ${experience} years experience, and target role: ${jobTitle}, suggest 5 job titles and companies that would be a good match. Return as JSON array with {title, company, matchScore} fields.`;
    const raw = await chat([{ role: 'user', content: prompt }]);
    let jobs = [];
    try { jobs = JSON.parse(raw.match(/\[.*\]/s)?.[0] || '[]'); } catch { jobs = []; }
    res.json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getResumeFeedback = async (req, res) => {
  try {
    const { resumeData } = req.body;
    const prompt = `Review this resume data and provide a score out of 100 and 5 specific improvement tips. Resume: ${JSON.stringify(resumeData)}. Return JSON: {score: number, tips: string[]}`;
    const raw = await chat([{ role: 'user', content: prompt }]);
    let result = { score: 70, tips: [] };
    try { result = JSON.parse(raw.match(/\{.*\}/s)?.[0] || '{}'); } catch { result = { score: 70, tips: ['Improve your summary', 'Add more skills'] }; }
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
