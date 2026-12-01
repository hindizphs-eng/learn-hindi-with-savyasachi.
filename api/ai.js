module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is missing in Vercel Environment Variables.' });
  }

  const { action, topic, className, count } = req.body || {};
  if (!topic) {
    return res.status(400).json({ error: 'Topic is required.' });
  }

  const targetClass = className && className !== 'ALL' ? className : 'Classes 6 to 8';
  let prompt = '';

  if (action === 'generate_quiz') {
    const qCount = Math.min(Math.max(parseInt(count, 10) || 10, 1), 25);
    prompt = `You are an expert Indian school Hindi teacher for ${targetClass} (Telangana/CBSE curriculum).
Create ${qCount} multiple-choice questions in clear Devanagari Hindi on the topic: "${topic}".

STRICT OUTPUT RULES:
- Output ONLY the questions, one per line, with NO numbering, NO headings, NO markdown, and NO extra commentary.
- Every single line MUST follow this exact pipe-separated format:
Question | Option A | Option B | Option C | Option D | Correct Letter (A, B, C, or D)
- Example line:
'कमल' का पर्यायवाची शब्द क्या है? | पंकज | दिनकर | पर्वत | सागर | A`;
  } else if (action === 'generate_lesson') {
    prompt = `You are an expert Indian school Hindi teacher creating a reading & pronunciation lesson for ${targetClass} students whose mother tongue is Telugu/English.
Topic: "${topic}".

Return ONLY valid JSON (no markdown fences) with these exact three keys:
{
  "title": "Short Hindi lesson title with topic name",
  "hindi_text": "A simple, natural 4 to 6 sentence Hindi paragraph in Devanagari script suitable for school students to read aloud and practice pronunciation.",
  "meaning_helper": "Clear English and Telugu meaning/translation of the paragraph so students understand every sentence."
}`;
  } else {
    return res.status(400).json({ error: 'Invalid AI action.' });
  }

  const models = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
  let lastError = 'Gemini API request failed.';

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.5 }
          })
        }
      );

      const data = await response.json();
      if (!response.ok) {
        lastError = data?.error?.message || `HTTP ${response.status}`;
        continue;
      }

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!text.trim()) {
        lastError = 'Empty response from Gemini.';
        continue;
      }

      return res.status(200).json({ result: text.trim(), model });
    } catch (err) {
      lastError = err.message;
    }
  }

  return res.status(502).json({ error: lastError });
};
