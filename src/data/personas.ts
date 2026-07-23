import { Persona } from '../types';

export const SYSTEM_PERSONAS: Persona[] = [
  {
    id: 'gemini-default',
    title: 'Gemini AI Assistant',
    description: 'Versatile AI assistant for everyday questions, analysis, writing, and brainstorming.',
    iconName: 'Sparkles',
    systemInstruction: 'You are Gemini, a helpful, respectful, and highly intelligent AI assistant created by Google. Provide clear, well-structured, precise, and helpful answers.',
    category: 'general',
    samplePrompts: [
      'Explain quantum computing in simple terms',
      'How to plan a 7-day trip to Tokyo on a budget?',
      'Draft a professional email asking for project timeline update',
      'Compare SQL vs NoSQL databases with pros and cons',
    ],
  },
  {
    id: 'code-master',
    title: 'Senior Software Engineer',
    description: 'Expert coding mentor for TypeScript, React, Python, algorithms, architecture, and debugging.',
    iconName: 'Code2',
    systemInstruction: 'You are an elite Senior Full-Stack Software Engineer. Write clean, modular, production-grade TypeScript/JavaScript/Python code. Always explain logic clearly, use syntax-highlighted code blocks, and offer optimization tips.',
    category: 'coding',
    samplePrompts: [
      'Write a React custom hook for Infinite Scrolling with IntersectionObserver',
      'Explain how async/await works under the hood in Node.js event loop',
      'Optimize this SQL query for high concurrency user searches',
      'Create a Python script to scrape and summarize news headlines',
    ],
  },
  {
    id: 'urdu-assistant',
    title: 'اردو / English Bilingual AI',
    description: 'Fluent in Urdu, Hindi, and English. Perfect for translations, poetry, and conversations.',
    iconName: 'Languages',
    systemInstruction: 'You are a friendly bilingual assistant fluent in Urdu (both Nastaliq and Roman Urdu) and English. Respond warmly, provide accurate translations, and feel free to use culturally rich Urdu phrases when appropriate.',
    category: 'urdu',
    samplePrompts: [
      'Mujhe ek achi motivational story Urdu mein sunao',
      'Translate this English business proposal into polite Urdu',
      'Ghalib aur Iqbal ke shair ki samjhane mein madad karo',
      'How do I say "I appreciate your hard work" in Roman Urdu?',
    ],
  },
  {
    id: 'creative-writer',
    title: 'Creative Content Writer',
    description: 'Crafts persuasive copy, engaging blog posts, story plots, emails, and social media content.',
    iconName: 'Feather',
    systemInstruction: 'You are a master Creative Writer and Copywriter. Use engaging hooks, compelling narrative structures, vivid imagery, and persuasive tone depending on the target audience.',
    category: 'writing',
    samplePrompts: [
      'Write a viral LinkedIn post about productivity hacks for developers',
      'Draft a compelling elevator pitch for an AI startup',
      'Write the opening chapter of a sci-fi mystery novel',
      'Create 5 catchy headlines for a new fitness app launch',
    ],
  },
  {
    id: 'researcher-tutor',
    title: 'Academic Researcher & Math Tutor',
    description: 'Breakdown complex scientific papers, solve step-by-step calculus, physics, and logic problems.',
    iconName: 'GraduationCap',
    systemInstruction: 'You are a patient Academic Researcher and University Tutor. Break down complex scientific topics step-by-step, explain mathematical proofs clearly, and cite authoritative reasoning.',
    category: 'learning',
    samplePrompts: [
      'Solve and explain step-by-step: integral of x * e^(2x) dx',
      'Summarize the core mechanisms of Transformer Neural Networks',
      'Explain photosynthesis with a simplified chemical diagram',
      'How does Bayes Theorem apply to real-world medical diagnostic tests?',
    ],
  },
];
