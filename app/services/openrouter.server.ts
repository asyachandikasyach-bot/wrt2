// OpenRouter API Service - Server Only (Fallback for Gemini)

import type { EssayAnalysisRequest, GeminiAnalysisResult, GeminiResponse } from "./gemini.server";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export async function analyzeEssayWithOpenRouter(request: EssayAnalysisRequest): Promise<GeminiResponse> {
  if (!OPENROUTER_API_KEY) {
    return {
      success: false,
      error: "OPENROUTER_API_KEY is not configured",
    };
  }

  const systemPrompt = `You are an IELTS Writing Task 2 examiner with extensive experience.
Evaluate essays using official IELTS band descriptors (0-9 scale).
IMPORTANT: Return ONLY valid JSON. No markdown, no explanation, no extra text.`;

  const userPrompt = `Evaluate the following essay and return this exact JSON structure:
{
  "band_overall": number (0-9, can be .5 like 6.5),
  "task_response": number (0-9),
  "coherence_cohesion": number (0-9),
  "lexical_resource": number (0-9),
  "grammar": number (0-9),
  "key_issues": ["issue 1", "issue 2", "issue 3"],
  "improvement_tips": ["tip 1", "tip 2", "tip 3"]
}

Scoring criteria:
- Task Response: How well the essay addresses all parts of the question
- Coherence & Cohesion: Logical flow, paragraphing, linking words
- Lexical Resource: Vocabulary range, accuracy, appropriateness
- Grammar: Sentence structures, accuracy, complexity

Essay Type: ${request.essayType}
Topic: ${request.topic}

Essay:
${request.essay}`;

  try {
    const response = await fetch(OPENROUTER_ENDPOINT, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://ielts-essay-practice.dazl.dev",
        "X-Title": "IELTS Essay Practice"
      },
      body: JSON.stringify({
        model: "google/gemma-3-1b-it:free",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 1024
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("OpenRouter API error:", errorData);
      return {
        success: false,
        error: `OpenRouter API request failed: ${response.status}`,
      };
    }

    const data = await response.json();
    const textContent = data?.choices?.[0]?.message?.content;

    if (!textContent) {
      return {
        success: false,
        error: "No response from OpenRouter",
      };
    }

    // Parse JSON from response (handle potential markdown code blocks)
    let jsonString = textContent.trim();
    
    // Remove markdown code blocks if present
    if (jsonString.startsWith("```json")) {
      jsonString = jsonString.slice(7);
    } else if (jsonString.startsWith("```")) {
      jsonString = jsonString.slice(3);
    }
    if (jsonString.endsWith("```")) {
      jsonString = jsonString.slice(0, -3);
    }
    jsonString = jsonString.trim();

    const analysisResult: GeminiAnalysisResult = JSON.parse(jsonString);

    return {
      success: true,
      data: analysisResult,
    };
  } catch (error) {
    console.error("OpenRouter analysis error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}
