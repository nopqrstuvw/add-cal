export default async function handler(req, res) {
  // CORS headers so the frontend can call this
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured on server." });
  }

  const { emailText } = req.body;
  if (!emailText || typeof emailText !== "string" || emailText.trim().length === 0) {
    return res.status(400).json({ error: "No email text provided." });
  }

  const prompt = `Extract calendar event details from this email invite. Return ONLY valid JSON with these exact fields (use null for any missing info):
{
  "title": string,
  "date_iso": "YYYY-MM-DD" or null,
  "start_time": "HH:MM" in 24-hour format or null,
  "end_time": "HH:MM" in 24-hour format or null,
  "timezone": string or null,
  "location": string or null,
  "description": string or null,
  "organizer": string (name or email) or null,
  "attendees": [{"name": string or null, "email": string}] or [],
  "rsvp_deadline": string or null
}

Important: If a start time is present but no end time is specified, set end_time to exactly 1 hour after start_time.

Email:
${emailText.slice(0, 8000)}

Return ONLY the JSON object. No markdown. No explanation. No code fences.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({
        error: err.error?.message || `Anthropic API error ${response.status}`,
      });
    }

    const data = await response.json();
    const raw = data.content
      .map((b) => b.text || "")
      .join("")
      .replace(/```json|```/g, "")
      .trim();

    const parsed = JSON.parse(raw);
    return res.status(200).json(parsed);
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to parse email." });
  }
}
