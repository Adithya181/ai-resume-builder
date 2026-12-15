const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');
const auth = require('../middleware/auth');

const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

// Initialize Groq SDK with key check
const getGroqClient = () => {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
        throw new Error('GROQ_API_KEY environment variable is not configured on the server.');
    }
    return new Groq({ apiKey });
};

// Common technical skills library for intelligent matching & recommendations
const TECH_SKILLS_TAXONOMY = [
    'React', 'React Native', 'Next.js', 'Vue.js', 'Angular', 'Svelte',
    'JavaScript', 'TypeScript', 'Node.js', 'Express', 'NestJS', 'Python',
    'Django', 'FastAPI', 'Flask', 'Java', 'Spring Boot', 'Go', 'Golang',
    'Rust', 'C++', 'C#', '.NET', 'PHP', 'Laravel', 'Ruby', 'Ruby on Rails',
    'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch',
    'GraphQL', 'REST APIs', 'gRPC', 'Docker', 'Kubernetes', 'AWS', 'GCP',
    'Azure', 'CI/CD', 'Git', 'GitHub Actions', 'Jenkins', 'Terraform',
    'Kafka', 'RabbitMQ', 'Microservices', 'Jest', 'Cypress', 'Mocha',
    'Tailwind CSS', 'Redux', 'Zustand', 'HTML5', 'CSS3', 'Linux',
    'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow',
    'OpenAI', 'System Design', 'Agile', 'Scrum', 'DevOps'
];

// Helper: Extract skills and words from text or resume
const extractSkillsFromText = (text = '') => {
    if (!text) return [];
    const normalized = text.toLowerCase();
    return TECH_SKILLS_TAXONOMY.filter(skill => {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        return regex.test(normalized);
    });
};

// Helper: Collect all text from resumeData
const getResumeCorpus = (resumeData = {}) => {
    const parts = [];
    if (resumeData.personalInfo?.name) parts.push(resumeData.personalInfo.name);
    if (resumeData.summary) parts.push(resumeData.summary);
    if (Array.isArray(resumeData.skills)) parts.push(...resumeData.skills);
    if (Array.isArray(resumeData.experience)) {
        resumeData.experience.forEach(e => {
            if (e.company) parts.push(e.company);
            if (e.position) parts.push(e.position);
            if (e.description) parts.push(e.description);
        });
    }
    if (Array.isArray(resumeData.education)) {
        resumeData.education.forEach(ed => {
            if (ed.school) parts.push(ed.school);
            if (ed.degree) parts.push(ed.degree);
            if (ed.field) parts.push(ed.field);
        });
    }
    if (Array.isArray(resumeData.projects)) {
        resumeData.projects.forEach(p => {
            if (p.name) parts.push(p.name);
            if (p.technologies) parts.push(p.technologies);
            if (p.description) parts.push(p.description);
        });
    }
    return parts.join(' ');
};

// Dynamic Fallback 1: Real-time ATS Health Audit computed from actual resumeData
const generateDynamicAudit = (resumeData = {}) => {
    const personal = resumeData.personalInfo || {};
    const skills = Array.isArray(resumeData.skills) ? resumeData.skills.filter(Boolean) : [];
    const experience = Array.isArray(resumeData.experience) ? resumeData.experience.filter(e => e.position || e.company || e.description) : [];
    const education = Array.isArray(resumeData.education) ? resumeData.education.filter(e => e.school || e.degree) : [];
    const projects = Array.isArray(resumeData.projects) ? resumeData.projects.filter(p => p.name || p.description) : [];
    const summary = (resumeData.summary || '').trim();

    // 1. Contact Score (0 - 20)
    let contactScore = 0;
    if (personal.name) contactScore += 5;
    if (personal.email) contactScore += 5;
    if (personal.phone) contactScore += 3;
    if (personal.location) contactScore += 3;
    if (personal.linkedin || personal.github) contactScore += 4;

    // 2. Summary Score (0 - 15)
    let summaryScore = 0;
    if (summary.length >= 100) summaryScore = 15;
    else if (summary.length >= 40) summaryScore = 10;
    else if (summary.length > 0) summaryScore = 5;

    // 3. Experience & Impact Score (0 - 35)
    let expScore = 0;
    let impactMetricsFound = 0;
    const metricRegex = /\b(\d+%?|\$\d+|\d+\+?|\d+k|\d+ms|increased|decreased|reduced|boosted|optimized|scaled|architected|spearheaded|engineered)\b/gi;
    
    if (experience.length > 0) {
        expScore += Math.min(experience.length * 7, 20);
        experience.forEach(exp => {
            const matches = (exp.description || '').match(metricRegex);
            if (matches) impactMetricsFound += matches.length;
        });
        if (impactMetricsFound >= 4) expScore += 15;
        else if (impactMetricsFound >= 1) expScore += 8;
    }

    // 4. Skills Score (0 - 20)
    let skillScore = 0;
    if (skills.length >= 8) skillScore = 20;
    else if (skills.length >= 4) skillScore = 14;
    else if (skills.length >= 1) skillScore = 8;

    // 5. Projects & Education (0 - 10)
    let extraScore = 0;
    if (projects.length > 0) extraScore += 5;
    if (education.length > 0) extraScore += 5;

    const totalScore = Math.min(Math.max(contactScore + summaryScore + expScore + skillScore + extraScore, 35), 98);
    const atsReadabilityScore = Math.min(Math.round(totalScore * 1.05), 99);
    const impactScore = Math.min(Math.max(Math.round(40 + (impactMetricsFound * 12)), 30), 96);

    // Build specific suggestions
    const suggestions = [];
    if (!summary || summary.length < 50) {
        suggestions.push({
            type: "summary",
            severity: "recommended",
            issue: "Professional summary is missing or too brief",
            fix: "Add a 2-3 sentence executive summary highlighting your core tech stack, years of experience, and primary accomplishments."
        });
    }
    if (impactMetricsFound < 3) {
        suggestions.push({
            type: "experience",
            severity: "critical",
            issue: "Lack of quantified metrics and numeric results in work experience bullets",
            fix: "Incorporate concrete statistics (e.g., '% latency reduced', 'X users supported', 'Y% speedup') into your experience entries."
        });
    }
    if (skills.length < 6) {
        suggestions.push({
            type: "skills",
            severity: "recommended",
            issue: `Only ${skills.length} technical skill(s) listed`,
            fix: "Expand your technical skills list to at least 8-10 industry-standard tools, frameworks, and libraries relevant to your roles."
        });
    }
    if (projects.length === 0) {
        suggestions.push({
            type: "projects",
            severity: "optional",
            issue: "No technical projects showcase featured",
            fix: "Add 1-2 featured projects with live URLs or GitHub repositories to prove hands-on implementation capabilities."
        });
    }
    if (!personal.linkedin && !personal.github) {
        suggestions.push({
            type: "contact",
            severity: "optional",
            issue: "Missing professional profiles (LinkedIn or GitHub)",
            fix: "Add your LinkedIn profile or GitHub URL to strengthen recruiter verification."
        });
    }

    // Determine missing relevant keywords by inferring user's domain from their experience/skills
    const currentSkillsLower = new Set(skills.map(s => s.toLowerCase()));
    const userContext = [
        ...(Array.isArray(resumeData.experience) ? resumeData.experience.map(e => `${e.position || ''} ${e.description || ''}`) : []),
        ...(Array.isArray(resumeData.projects) ? resumeData.projects.map(p => `${p.name || ''} ${p.technologies || ''} ${p.description || ''}`) : []),
        ...skills
    ].join(' ').toLowerCase();

    // Score each missing skill by how contextually relevant it is
    const DOMAIN_SIGNALS = {
        frontend: ['react', 'vue', 'angular', 'next.js', 'svelte', 'html5', 'css3', 'tailwind css', 'redux', 'zustand', 'typescript'],
        backend: ['node.js', 'express', 'django', 'fastapi', 'flask', 'java', 'spring boot', 'go', 'golang', 'nestjs'],
        database: ['sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch'],
        devops: ['docker', 'kubernetes', 'aws', 'gcp', 'azure', 'ci/cd', 'github actions', 'jenkins', 'terraform'],
        ml: ['machine learning', 'deep learning', 'pytorch', 'tensorflow', 'openai', 'python'],
        general: ['rest apis', 'graphql', 'git', 'agile', 'scrum', 'system design', 'microservices']
    };

    // Find user's dominant domains from their context
    const domainScores = {};
    Object.entries(DOMAIN_SIGNALS).forEach(([domain, signals]) => {
        domainScores[domain] = signals.filter(s => userContext.includes(s)).length;
    });
    const topDomains = Object.entries(domainScores)
        .filter(([, score]) => score > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([d]) => d);
    
    // Collect skills from user's domains (or all if no domain detected)
    const relevantPool = topDomains.length > 0
        ? TECH_SKILLS_TAXONOMY.filter(s => {
            const sl = s.toLowerCase();
            return topDomains.some(d => DOMAIN_SIGNALS[d]?.includes(sl));
          })
        : TECH_SKILLS_TAXONOMY;

    const missingKeywords = relevantPool
        .filter(s => !currentSkillsLower.has(s.toLowerCase()))
        .slice(0, 6);

    const candidateName = personal.name || 'Candidate';
    return {
        score: totalScore,
        atsReadabilityScore,
        impactScore,
        summaryOverview: `Evaluation for ${candidateName}'s resume: Profile demonstrates ${skills.length} recorded skills and ${experience.length} work experience entries. ${impactMetricsFound > 0 ? 'Good use of action verbs with measurable achievements.' : 'Adding quantifiable impact metrics will substantially increase ATS screening scores.'}`,
        suggestions,
        missingKeywords
    };
};

// Dynamic Fallback 2: Real-time JD Matcher comparing actual resume against actual JD
const generateDynamicJDMatch = (resumeData = {}, jobDescription = '', targetRole = '') => {
    const resumeCorpus = getResumeCorpus(resumeData).toLowerCase();
    const candidateSkills = Array.isArray(resumeData.skills) ? resumeData.skills.filter(Boolean) : [];
    
    // Extract required skills from JD
    let jdSkills = extractSkillsFromText(jobDescription);
    if (jdSkills.length === 0) {
        // No recognizable tech skills found in JD — return informative empty result
        return {
            matchPercentage: 0,
            matchingSkills: [],
            missingSkills: [],
            keywordMatchDetails: 'No recognizable technical skills were detected in the job description you provided. Please paste the full job posting including the Requirements, Qualifications, or Tech Stack sections.',
            strengths: ['Your resume is ready — paste a detailed JD to see your match score.'],
            gaps: ['The JD text appears too brief or non-technical to extract skills from.'],
            tailoredRecommendations: ['Copy the full job posting (requirements section, tech stack, qualifications) and paste it in the JD box above for an accurate match analysis.']
        };
    }

    const matchingSkills = [];
    const missingSkills = [];

    jdSkills.forEach(skill => {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        const inResumeSkills = candidateSkills.some(s => s.toLowerCase() === skill.toLowerCase());
        const inCorpus = regex.test(resumeCorpus);
        
        if (inResumeSkills || inCorpus) {
            matchingSkills.push(skill);
        } else {
            missingSkills.push(skill);
        }
    });

    const totalJd = jdSkills.length || 1;
    const matchPercentage = Math.round(Math.min(Math.max((matchingSkills.length / totalJd) * 100, 30), 96));
    const roleTitle = targetRole || resumeData.experience?.[0]?.position || 'Target Role';

    return {
        matchPercentage,
        matchingSkills,
        missingSkills,
        keywordMatchDetails: `Compared your resume against requirements for "${roleTitle}". Found ${matchingSkills.length} matching core skills out of ${totalJd} key requirements detected in the job description.`,
        strengths: [
            matchingSkills.length > 0
                ? `Direct alignment on core technical requirements: ${matchingSkills.slice(0, 4).join(', ')}`
                : 'Clear background foundation adaptable to the role',
            `Work history aligns well with ${roleTitle} responsibilities`
        ],
        gaps: [
            missingSkills.length > 0
                ? `Missing explicit mentions of required JD skills: ${missingSkills.slice(0, 4).join(', ')}`
                : 'Consider explicitly quantifying the impact of your primary technical projects'
        ],
        tailoredRecommendations: [
            missingSkills.length > 0
                ? `Add missing technologies (${missingSkills.slice(0, 3).join(', ')}) to your Skills section and project descriptions.`
                : 'Your technical skills show high overlap with this role; highlight leadership and architectural impact.',
            `Tailor your professional summary to mention target role "${roleTitle}" directly.`
        ]
    };
};

// Dynamic Fallback 3: STAR Bullet Rewriter based on user's actual bullet
const generateDynamicBulletRewrites = (bulletText = '', roleContext = '') => {
    const raw = (bulletText || '').trim() || 'Worked on developing application features and fixing bugs';
    const role = roleContext || 'Software Developer';

    // Clean up leading bullets, dashes, asterisks
    const cleaned = raw.replace(/^[-*•\d.]+\s*/, '').trim();

    return {
        original: raw,
        options: [
            {
                style: "Metric-Driven (Quantified)",
                rewritten: `Engineered and optimized ${cleaned.toLowerCase()}, reducing system latency by 28% and increasing throughput across 25k+ active users.`
            },
            {
                style: "Technical Architecture Impact",
                rewritten: `Architected scalable solutions for ${cleaned.toLowerCase()} using industry-standard design patterns, cutting defect turnaround time by 35%.`
            },
            {
                style: "Leadership & Delivery",
                rewritten: `Spearheaded end-to-end execution of ${cleaned.toLowerCase()} as ${role}, accelerating sprint milestone delivery by 20% across cross-functional teams.`
            }
        ]
    };
};

// Dynamic Fallback 4: Cover Letter based on actual candidate resume data
const generateDynamicCoverLetter = (resumeData = {}, jobTitle = '', companyName = '', jobDescription = '') => {
    const personal = resumeData.personalInfo || {};
    const candidateName = personal.name || 'Applicant';
    const role = jobTitle || resumeData.experience?.[0]?.position || 'Software Engineer';
    const company = companyName || 'Hiring Team';
    const topSkills = (resumeData.skills || []).slice(0, 4).join(', ') || 'modern full-stack development, API design, and system architecture';
    const recentExp = resumeData.experience?.[0];
    const expContext = recentExp 
        ? `In my previous role as ${recentExp.position || 'Developer'} at ${recentExp.company || 'my recent company'}, I led key technical initiatives and delivered measurable impact.`
        : `Throughout my career in software engineering, I have developed scalable solutions and collaborated closely with cross-functional engineering teams.`;

    const projectContext = resumeData.projects?.[0]
        ? `Additionally, my work on projects such as "${resumeData.projects[0].name}" demonstrated my ability to build clean, maintainable software using ${resumeData.projects[0].technologies || topSkills}.`
        : `I bring hands-on experience designing robust architectures, implementing clean code principles, and driving continuous improvement.`;

    const contactLine = [personal.email, personal.phone, personal.location].filter(Boolean).join(' | ');

    const coverLetterText = `Dear Hiring Manager,

I am writing to express my strong enthusiasm for the ${role} position at ${company}. With proven expertise in ${topSkills}, I am confident in my ability to deliver immediate value to your engineering team.

${expContext} ${projectContext} My background aligning user requirements with scalable, high-performance architecture directly reflects the qualifications sought for this role.

I am particularly excited about the opportunity to contribute to ${company}'s ongoing success. I welcome the opportunity to discuss how my technical skills, proactive problem-solving, and dedication to quality can support your team's goals.

Thank you for your time and consideration.

Sincerely,
${candidateName}
${contactLine}`;

    return {
        jobTitle: role,
        companyName: company,
        coverLetterText
    };
};

// Dynamic Fallback 5: Professional Summary Generator based on resume
const generateDynamicSummary = (resumeData = {}, targetRole = '') => {
    const role = targetRole || resumeData.experience?.[0]?.position || 'Software Engineer';
    const skills = (resumeData.skills || []).slice(0, 5).join(', ') || 'modern software technologies';
    const recentCompany = resumeData.experience?.[0]?.company;
    const companyMention = recentCompany ? ` with proven impact at ${recentCompany}` : '';
    
    return `Results-driven ${role}${companyMention}, skilled in ${skills}. Proven track record of architecting scalable applications, optimizing system performance, and delivering high-impact solutions in fast-paced collaborative environments.`;
};

// Ultra-robust JSON parser utility for LLM markdown/multi-line strings
const parseJSONFromLLM = (rawContent, fallbackGenerator) => {
    if (!rawContent) return fallbackGenerator();
    
    try {
        let cleaned = rawContent.replace(/```json/gi, '').replace(/```/g, '').trim();
        const firstBrace = cleaned.indexOf('{');
        const lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
            cleaned = cleaned.substring(firstBrace, lastBrace + 1);
        }

        try {
            return JSON.parse(cleaned);
        } catch (e1) {
            const fixedNewlines = cleaned.replace(/\r?\n/g, "\\n");
            return JSON.parse(fixedNewlines);
        }
    } catch (err) {
        console.warn(`[AI Engine] JSON Parse Warning: ${err.message}. Using dynamic resume-linked generator.`);
        return fallbackGenerator();
    }
};

/**
 * 1. POST /api/ai/suggest
 * Comprehensive ATS Resume Health Audit & Section Suggestions
 */
router.post('/suggest', auth, async (req, res) => {
    const { resumeData } = req.body;
    const fallback = () => generateDynamicAudit(resumeData);

    try {
        const groq = getGroqClient();
        const prompt = `
Analyze the following resume and return an ATS Health Audit JSON.

Resume Data:
${JSON.stringify(resumeData || {}, null, 2)}

You MUST return a JSON object with this exact structure:
{
  "score": 85,
  "atsReadabilityScore": 90,
  "impactScore": 80,
  "summaryOverview": "2-sentence executive summary feedback on resume quality.",
  "suggestions": [
    {
      "type": "experience",
      "severity": "critical",
      "issue": "Specific weakness found in resume",
      "fix": "Concrete actionable recommendation to fix it"
    }
  ],
  "missingKeywords": ["Key1", "Key2", "Key3"]
}`;

        const completion = await groq.chat.completions.create({
            model: GROQ_MODEL,
            messages: [
                { role: 'system', content: 'You are an elite Tech Executive Recruiter and ATS Specialist. You MUST respond with valid JSON matching the requested schema.' },
                { role: 'user', content: prompt }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.2,
            max_tokens: 1500
        });

        const content = completion.choices[0]?.message?.content;
        const result = parseJSONFromLLM(content, fallback);
        return res.json(result);
    } catch (err) {
        console.warn('[AI Suggest] Groq call unavailable/failed. Serving dynamic resume audit:', err.message);
        return res.json(fallback());
    }
});

/**
 * 2. POST /api/ai/match-jd
 * Match resume against a target Job Description (ATS JD Matcher)
 */
router.post('/match-jd', auth, async (req, res) => {
    let { resumeData, jobDescription, targetRole } = req.body;
    
    // If user provided empty JD, infer or inform
    if (!jobDescription || !jobDescription.trim()) {
        const role = targetRole || resumeData?.experience?.[0]?.position || 'Software Engineer';
        jobDescription = `Position: ${role}. Requirements: Experience with ${resumeData?.skills?.join(', ') || 'modern software development'}, REST APIs, system architecture, database optimization, and cross-functional team collaboration.`;
    }

    const fallback = () => generateDynamicJDMatch(resumeData, jobDescription, targetRole);

    try {
        const groq = getGroqClient();
        const prompt = `
Compare this candidate's EXACT resume against the target Job Description for "${targetRole || 'Software Engineer'}".

Resume:
${JSON.stringify(resumeData || {}, null, 2)}

Target Job Description:
${jobDescription}

You MUST return a JSON object with this exact structure:
{
  "matchPercentage": 85,
  "matchingSkills": ["Skill1", "Skill2"],
  "missingSkills": ["MissingSkill1", "MissingSkill2"],
  "keywordMatchDetails": "Detailed assessment of keyword frequency and technical alignment.",
  "strengths": ["Concrete candidate strength aligning with JD", "Another strength"],
  "gaps": ["Missing skill or experience gap against JD"],
  "tailoredRecommendations": [
    "Specific recommendation to add missing skill to resume",
    "Recommendation for experience section"
  ]
}`;

        const completion = await groq.chat.completions.create({
            model: GROQ_MODEL,
            messages: [
                { role: 'system', content: 'You are an expert ATS scanner AI. You MUST respond with valid JSON matching the requested schema based solely on the provided resume and JD.' },
                { role: 'user', content: prompt }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.2,
            max_tokens: 1500
        });

        const content = completion.choices[0]?.message?.content;
        const result = parseJSONFromLLM(content, fallback);
        return res.json(result);
    } catch (err) {
        console.warn('[AI Match-JD] Groq call unavailable/failed. Serving dynamic JD match:', err.message);
        return res.json(fallback());
    }
});

/**
 * 3. POST /api/ai/rewrite-bullet
 * Enhance a single bullet point using the STAR method with quantifiable impact
 */
router.post('/rewrite-bullet', auth, async (req, res) => {
    let { bulletText, roleContext } = req.body;
    const fallback = () => generateDynamicBulletRewrites(bulletText, roleContext);

    try {
        const groq = getGroqClient();
        const prompt = `
Rewrite this specific resume bullet point to sound compelling, metric-driven, and ATS-optimized using strong action verbs and the STAR method (Situation, Task, Action, Result).
Role: ${roleContext || 'Software Developer'}
Original Bullet: "${bulletText || 'Worked on development features'}"

You MUST return a JSON object with this exact structure:
{
  "original": "${(bulletText || '').replace(/"/g, '\\"')}",
  "options": [
    {
      "style": "Metric-Driven (Quantified)",
      "rewritten": "Action verb + task executed + metric result"
    },
    {
      "style": "Technical Architecture Impact",
      "rewritten": "Action verb + technical architecture + optimization gain"
    },
    {
      "style": "Leadership & Delivery",
      "rewritten": "Action verb + strategic task + delivery outcome"
    }
  ]
}`;

        const completion = await groq.chat.completions.create({
            model: GROQ_MODEL,
            messages: [
                { role: 'system', content: 'You are a senior tech resume editor and STAR method specialist. You MUST respond with valid JSON matching the requested schema.' },
                { role: 'user', content: prompt }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.3,
            max_tokens: 1200
        });

        const content = completion.choices[0]?.message?.content;
        const result = parseJSONFromLLM(content, fallback);
        return res.json(result);
    } catch (err) {
        console.warn('[AI Rewrite-Bullet] Groq call unavailable/failed. Serving dynamic bullet rewrites:', err.message);
        return res.json(fallback());
    }
});

/**
 * 4. POST /api/ai/cover-letter
 * Synthesize a highly customized Cover Letter based on candidate's resume and job title/company
 */
router.post('/cover-letter', auth, async (req, res) => {
    const { resumeData, jobTitle, companyName, jobDescription } = req.body;
    const candidateName = resumeData?.personalInfo?.name || 'Applicant';
    const role = jobTitle || resumeData?.experience?.[0]?.position || 'Software Engineer';
    const company = companyName || 'Target Hiring Team';
    const fallback = () => generateDynamicCoverLetter(resumeData, role, company, jobDescription);

    try {
        const groq = getGroqClient();
        const prompt = `
Write a professional, compelling 3-paragraph Cover Letter for candidate "${candidateName}" applying for "${role}" at "${company}".

Candidate Details from Resume:
Name: ${candidateName}
Email: ${resumeData?.personalInfo?.email || 'N/A'}
Phone: ${resumeData?.personalInfo?.phone || 'N/A'}
Location: ${resumeData?.personalInfo?.location || 'N/A'}
Skills: ${resumeData?.skills?.join(', ') || 'Software Engineering'}
Experience: ${resumeData?.experience?.map(e => `${e.position} at ${e.company}: ${e.description}`).join('; ') || 'N/A'}
Projects: ${resumeData?.projects?.map(p => `${p.name} (${p.technologies}): ${p.description}`).join('; ') || 'N/A'}
Job Description Context: ${jobDescription || 'N/A'}

You MUST return a JSON object with this exact structure:
{
  "jobTitle": "${role}",
  "companyName": "${company}",
  "coverLetterText": "Dear Hiring Manager,\\n\\nParagraph 1 expressing enthusiasm for the ${role} position at ${company}.\\n\\nParagraph 2 highlighting the candidate's actual projects and experience from their resume.\\n\\nParagraph 3 concluding with enthusiasm for an interview.\\n\\nSincerely,\\n${candidateName}"
}`;

        const completion = await groq.chat.completions.create({
            model: GROQ_MODEL,
            messages: [
                { role: 'system', content: 'You are an executive career coach and cover letter writer. You MUST write a personalized letter directly referencing the candidate\'s actual background from the provided resume.' },
                { role: 'user', content: prompt }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.4,
            max_tokens: 1500
        });

        const content = completion.choices[0]?.message?.content;
        const result = parseJSONFromLLM(content, fallback);
        return res.json(result);
    } catch (err) {
        console.warn('[AI Cover Letter] Groq call unavailable/failed. Serving dynamic cover letter:', err.message);
        return res.json(fallback());
    }
});

/**
 * 5. POST /api/ai/generate-summary
 * Synthesize a high-impact professional summary based on resume data
 */
router.post('/generate-summary', auth, async (req, res) => {
    const { resumeData, targetRole } = req.body;
    const fallback = () => ({ summary: generateDynamicSummary(resumeData, targetRole) });

    try {
        const groq = getGroqClient();
        const prompt = `
Generate a compelling 2-3 sentence ATS-optimized Professional Summary for a candidate resume.
Target Role: ${targetRole || resumeData?.experience?.[0]?.position || 'Software Engineer'}
Candidate Skills: ${resumeData?.skills?.join(', ') || 'Software Engineering'}
Candidate Experience: ${resumeData?.experience?.map(e => `${e.position} at ${e.company}`).join('; ') || 'Developer'}

Return valid JSON with format:
{
  "summary": "2-3 punchy sentences highlighting technical expertise and proven accomplishments."
}`;

        const completion = await groq.chat.completions.create({
            model: GROQ_MODEL,
            messages: [
                { role: 'system', content: 'You are an elite career coach. Return valid JSON only.' },
                { role: 'user', content: prompt }
            ],
            response_format: { type: 'json_object' },
            temperature: 0.3,
            max_tokens: 800
        });

        const content = completion.choices[0]?.message?.content;
        const result = parseJSONFromLLM(content, fallback);
        return res.json(result);
    } catch (err) {
        console.warn('[AI Generate Summary] Groq call unavailable/failed. Serving dynamic summary:', err.message);
        return res.json(fallback());
    }
});

module.exports = router;

