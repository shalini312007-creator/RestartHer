// server/services/matching/skillNormalizer.js
// Makes skill names comparable: lowercase, cleaned, and synonyms merged.
// Pure functions only (no database), so research scripts can reuse this file.

const SYNONYMS = {
    js: 'javascript',
    'java script': 'javascript',
    ecmascript: 'javascript',
    ts: 'typescript',
    reactjs: 'react',
    'react.js': 'react',
    'react js': 'react',
    node: 'node.js',
    nodejs: 'node.js',
    'node js': 'node.js',
    expressjs: 'express',
    'express.js': 'express',
    mongo: 'mongodb',
    'mongo db': 'mongodb',
    html5: 'html',
    css3: 'css',
    'ms excel': 'excel',
    'microsoft excel': 'excel',
    'ms word': 'word',
    'microsoft word': 'word',
    'ms office': 'microsoft office',
    py: 'python',
    postgres: 'postgresql',
    'rest api': 'rest apis',
    'restful api': 'rest apis',
    'restful apis': 'rest apis',
    'machine learning': 'machine learning',
    ml: 'machine learning',
    'ui/ux': 'ui ux design',
    'ux design': 'ui ux design',
    'ui design': 'ui ux design',
    'project mgmt': 'project management',
    'communication skills': 'communication',
  };
  
  const STOPWORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'at', 'by',
    'from', 'is', 'are', 'was', 'were', 'be', 'as', 'it', 'this', 'that', 'will', 'we',
    'you', 'our', 'your', 'their', 'have', 'has', 'can', 'should', 'must', 'etc', 'who',
    'work', 'working', 'role', 'job', 'team', 'looking', 'candidate', 'experience',
  ]);
  
  const normalizeSkill = (skill) => {
    if (typeof skill !== 'string') return '';
    let s = skill.toLowerCase().trim().replace(/\s+/g, ' ');
    // Keep letters, numbers and the characters + # . / used in names like c++, c#, node.js
    s = s.replace(/[^a-z0-9+#./ ]/g, '').trim();
    s = s.replace(/^[./]+|[./]+$/g, '');
    return SYNONYMS[s] || s;
  };
  
  // Normalizes a list, removes empty items and duplicates
  const normalizeSkillList = (skills) => {
    const out = [];
    const seen = new Set();
    (skills || []).forEach((item) => {
      const raw = item && typeof item === 'object' ? item.name : item;
      const n = normalizeSkill(raw);
      if (n && !seen.has(n)) {
        seen.add(n);
        out.push(n);
      }
    });
    return out;
  };
  
  // Splits free text into lowercase words, removing common filler words
  const tokenize = (text) => {
    if (typeof text !== 'string') return [];
    return text
      .toLowerCase()
      .replace(/[^a-z0-9+#./ ]/g, ' ')
      .split(/\s+/)
      .map((t) => t.replace(/^[./]+|[./]+$/g, ''))
      .filter((t) => t.length > 1 && !STOPWORDS.has(t));
  };
  
  const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  // Finds which known skills are mentioned in a piece of text
  const findSkillsInText = (text, knownSkills) => {
    if (typeof text !== 'string' || !text.trim()) return [];
    const haystack = ' ' + text.toLowerCase().replace(/\s+/g, ' ') + ' ';
    const found = [];
    normalizeSkillList(knownSkills).forEach((skill) => {
      const pattern = new RegExp('(^|[^a-z0-9+#])' + escapeRegex(skill) + '($|[^a-z0-9+#])');
      if (pattern.test(haystack)) found.push(skill);
    });
    return found;
  };
  
  module.exports = { normalizeSkill, normalizeSkillList, tokenize, findSkillsInText, SYNONYMS };