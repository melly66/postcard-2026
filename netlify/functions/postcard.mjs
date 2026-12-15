// Netlify AI Gateway is the core feature: this function calls a model through
// the gateway. No provider keys in the repo — `new OpenAI()` reads the
// OPENAI_API_KEY / OPENAI_BASE_URL that Netlify injects at runtime.
// Do NOT set your own OPENAI_API_KEY env var: that bypasses the gateway.
import OpenAI from "openai";

const clean = (v, n) => String(v ?? "").slice(0, n).trim();

export default async (req) => {
  if (req.method !== "POST") return Response.json({ error: "POST only" }, { status: 405 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Bad JSON" }, { status: 400 }); }

  const name = clean(body.name, 40) || "friend";
  const moments = (Array.isArray(body.moments) ? body.moments : []).map((m) => clean(m, 240)).filter(Boolean);
  if (moments.length < 1) return Response.json({ error: "Give me at least one moment from your year." }, { status: 400 });
  const hard = clean(body.hard, 120), proud = clean(body.proud, 120);
  const energy = Math.min(10, Math.max(1, Number(body.energy) || 5));
  const tone = clean(body.tone, 60) || "Warm & witty";

  const prompt = `Write a holiday postcard from the year 2026 itself, addressed to ${name}, in this voice: ${tone}.
Their moments: ${moments.map((m, i) => `${i + 1}. ${m}`).join(" ")}
Hardest part: ${hard || "not said"}. Proudest of: ${proud || "not said"}. Energy of the year: ${energy}/10.
Be specific to their words, never generic. No clichés like "rollercoaster" or "journey".
Reply with ONLY valid JSON, no markdown fences, exactly this shape:
{"title":"a short evocative title, max 7 words","word":"one word for their year","letter":"90-120 words, second person, signed as the year","chapters":[{"heading":"Chapter name for moment 1","line":"one vivid sentence"},{"heading":"...","line":"..."},{"heading":"...","line":"..."}],"wish":"one sentence wish for their 2027"}`;

  const client = new OpenAI(); // credentials injected by Netlify AI Gateway
  const models = ["gpt-4o-mini", "gemini-flash-lite-latest"];
  let lastErr;
  for (const model of models) {
    try {
      const res = await client.chat.completions.create({
        model, max_tokens: 700, temperature: 0.85,
        messages: [{ role: "user", content: prompt }],
      });
      const text = res.choices?.[0]?.message?.content ?? "";
      const parsed = JSON.parse(text.replace(/^```(json)?|```$/g, "").trim());
      if (!parsed.title || !parsed.letter || !Array.isArray(parsed.chapters)) throw new Error("shape");
      return Response.json({ ...parsed, model });
    } catch (e) { lastErr = e; }
  }
  return Response.json(
    { error: "The AI Gateway could not write just now (" + (lastErr?.message || "unknown") + ")" },
    { status: 502 }
  );
};
