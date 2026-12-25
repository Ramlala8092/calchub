export const config = { maxDuration: 60 };

const MODELS = [["gemini-3.5-flash-lite", "minimal"], ["gemini-3.5-flash", "low"]];

export default async function handler(req, res) {
  const { system, user } = req.body || {};
  if (req.method !== "POST" || typeof system !== "string" || typeof user !== "string" || system.length + user.length > 20000)
    return res.status(400).json({ error: "Galat request." });
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: "Server par GEMINI_API_KEY set nahi hai." });

  let status = 500;
  for (const [model, thinkingLevel] of MODELS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        signal: AbortSignal.timeout(28000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { responseMimeType: "application/json", thinkingConfig: { thinkingLevel } },
        }),
      });
      status = r.status;
      if (!r.ok) { console.error(model, r.status, await r.text()); continue; }
      const j = await r.json();
      const text = j.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
      if (text) return res.status(200).json({ text });
    } catch (e) { console.error(model, e.message); }
  }
  const error = status === 429 ? "Aaj ki free limit khatam ho gayi. Baad me try karein." : "AI abhi jawab nahi de paya. Retry karein.";
  return res.status(status === 429 ? 429 : 502).json({ error });
}