const request = require('supertest');
const app = require('../server');

const jwt = require('jsonwebtoken');

describe('AI Endpoints Execution Tests', () => {
  let token;

  beforeAll(() => {
    const secret = process.env.JWT_SECRET || 'fallback_secret_for_dev_mode';
    token = jwt.sign({ userId: 'test_user_id' }, secret);
  });

  it('should return 401 Unauthorized for /api/ai/suggest when no JWT token is provided', async () => {
    const res = await request(app)
      .post('/api/ai/suggest')
      .send({ resumeData: {} });

    expect(res.statusCode).toEqual(401);
    expect(res.body.message).toContain('No token');
  });

  it('should return 401 Unauthorized for /api/ai/match-jd when no JWT token is provided', async () => {
    const res = await request(app)
      .post('/api/ai/match-jd')
      .send({ jobDescription: 'React Developer role' });

    expect(res.statusCode).toEqual(401);
  });

  it('should return 401 Unauthorized for /api/ai/rewrite-bullet when no JWT token is provided', async () => {
    const res = await request(app)
      .post('/api/ai/rewrite-bullet')
      .send({ bulletText: 'Worked on front end' });

    expect(res.statusCode).toEqual(401);
  });

  it('should return 401 Unauthorized for /api/ai/cover-letter when no JWT token is provided', async () => {
    const res = await request(app)
      .post('/api/ai/cover-letter')
      .send({ jobTitle: 'Developer' });

    expect(res.statusCode).toEqual(401);
  });

  it('should execute /api/ai/suggest successfully when authenticated', async () => {
    const res = await request(app)
      .post('/api/ai/suggest')
      .set('Authorization', `Bearer ${token}`)
      .send({ resumeData: { personalInfo: { name: 'Test User' }, skills: ['React'] } });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('score');
    expect(res.body).toHaveProperty('suggestions');
  }, 15000);

  it('should execute /api/ai/match-jd successfully when authenticated', async () => {
    const res = await request(app)
      .post('/api/ai/match-jd')
      .set('Authorization', `Bearer ${token}`)
      .send({
        resumeData: { skills: ['React', 'Node.js'] },
        jobDescription: 'Looking for a React and Node developer',
        targetRole: 'Full Stack Engineer'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('matchPercentage');
    expect(res.body).toHaveProperty('matchingSkills');
  }, 15000);

  it('should execute /api/ai/rewrite-bullet successfully when authenticated', async () => {
    const res = await request(app)
      .post('/api/ai/rewrite-bullet')
      .set('Authorization', `Bearer ${token}`)
      .send({
        bulletText: 'Built REST APIs for user auth',
        roleContext: 'Software Engineer'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('options');
    expect(Array.isArray(res.body.options)).toBe(true);
  }, 15000);

  it('should execute /api/ai/cover-letter successfully when authenticated', async () => {
    const res = await request(app)
      .post('/api/ai/cover-letter')
      .set('Authorization', `Bearer ${token}`)
      .send({
        jobTitle: 'Frontend Engineer',
        companyName: 'Tech Corp',
        resumeData: { personalInfo: { name: 'Alex' }, skills: ['React'] }
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('coverLetterText');
  }, 15000);
});
