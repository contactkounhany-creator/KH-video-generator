const authHeaders = (apiKey?: string) => (apiKey ? { Authorization: `Bearer ${apiKey}` } : {});

async function postJson<T>(url: string, body: unknown, apiKey?: string): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(apiKey)
    },
    body: JSON.stringify(body),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`API call failed (${response.status})`);
  }

  return (await response.json()) as T;
}

export const vastClients = {
  generateScript: (prompt: string, language: string) =>
    postJson<{ script: string }>(
      process.env.QWEN_ENDPOINT || "https://my-vast-ai-qwen-endpoint.com/generate-script",
      { prompt, language },
      process.env.QWEN_API_KEY
    ),

  generateAudio: (script: string, language: string) =>
    postJson<{ audioUrl?: string; status?: string; jobId?: string }>(
      process.env.TTS_ENDPOINT || "https://my-vast-ai-tts-endpoint.com/generate-audio",
      { script, language },
      process.env.TTS_API_KEY
    ),

  splitScenes: (script: string) =>
    postJson<{ scenes: string[] }>(
      process.env.SCENE_ENDPOINT || "https://my-vast-ai-scenes-endpoint.com/split-scenes",
      { script },
      process.env.SCENE_API_KEY
    ),

  generateImage: (scene_text: string, style_rules: string) =>
    postJson<{ imageUrl: string }>(
      process.env.IMAGE_ENDPOINT || "https://my-vast-ai-image-endpoint.com/generate-image",
      { scene_text, style_rules },
      process.env.IMAGE_API_KEY
    ),

  imageToVideo: (image_url: string) =>
    postJson<{ videoUrl: string }>(
      process.env.VIDEO_ENDPOINT || "https://my-vast-ai-video-endpoint.com/image-to-video",
      { image_url },
      process.env.VIDEO_API_KEY
    )
};
