const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');
const auth = require('../middleware/auth');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

router.post('/suggest', auth, async (req, res) => {
    try {
        const { resumeData } = req.body;
        const prompt = `
You are a professional resume expert. Analyze this resume and give 5 specific improvement suggestions.
Resume Data:
- Name: ${resumeData.personalInfo?.name}
- Summary: ${resumeData.summary}
- Experience: ${resumeData.experience?.map(e => `${e.position} at ${e.company}: ${e.description}`).join(', ')}
- Skills: ${resumeData.skills?.join(', ')}
- Projects: ${resumeData.projects?.map(p => `${p.name}: ${p.description}`).join(', ')}

Give exactly 5 suggestions in this JSON format only, no extra text:
{
  "score": <number 1-100>,
  "suggestions": [
    {"type": "summary", "issue": "issue here", "fix": "fix here"},
    {"type": "experience", "issue": "issue here", "fix": "fix here"},
    {"type": "skills", "issue": "issue here", "fix": "fix here"},
    {"type": "projects", "issue": "issue here", "fix": "fix here"},
    {"type": "general", "issue": "issue here", "fix": "fix here"}
  ]
}`;

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 1000
        });

        const content = completion.choices[0].message.content;
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        const result = JSON.parse(jsonMatch[0]);
        res.json(result);
    } catch (err) {
        console.error('AI error:', err);
        res.status(500).json({ message: 'AI suggestion failed', error: err.message });
    }
});

module.exports = router;
