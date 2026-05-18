import { Router } from "express";

const router = Router();

router.post("/ai", async (req, res) => {
  const { prompt, max_tokens = 1500 } = req.body as { prompt: string; max_tokens?: number };

  if (!prompt) {
    res.status(400).json({ error: "prompt is required" });
    return;
  }

  const baseUrl = process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL;
  const apiKey = process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY;

  if (!baseUrl || !apiKey) {
    res.status(500).json({ error: "AI integration not configured" });
    return;
  }

  try {
    const response = await fetch(`${baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      req.log.error({ status: response.status, error: errorText }, "AI API error");
      res.status(response.status).json({ error: "AI request failed" });
      return;
    }

    const data = await response.json() as { content: Array<{ type: string; text: string }> };
    const text = data.content.map((c) => (c.type === "text" ? c.text : "")).join("\n");
    res.json({ text });
  } catch (err) {
    req.log.error({ err }, "AI proxy error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
