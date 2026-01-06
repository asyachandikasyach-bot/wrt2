// Gemini API Service - Server Only

export interface EssayAnalysisRequest {
  essay: string;
  essayType: string;
  topic: string;
}

export interface GeminiAnalysisResult {
  band_overall: number;
  task_response: number;
  coherence_cohesion: number;
  lexical_resource: number;
  grammar: number;
  key_issues: string[];
  improvement_tips: string[];
}

export interface GeminiResponse {
  success: boolean;
  data?: GeminiAnalysisResult;
  error?: string;
}

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

export async function analyzeEssayWithGemini(request: EssayAnalysisRequest): Promise<GeminiResponse> {
  if (!GEMINI_API_KEY) {
    return {
      success: false,
      error: "GEMINI_API_KEY is not configured",
    };
  }

  const prompt = `You are an IELTS Writing Task 2 examiner with extensive experience.

Evaluate the following essay using official IELTS band descriptors (0-9 scale).

IMPORTANT: Return ONLY valid JSON. No markdown, no explanation, no extra text.

Return this exact JSON structure:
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
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          topP: 0.8,
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Gemini API error:", errorData);
      
      // Throw error with status code for fallback handling
      const error = new Error(`API request failed: ${response.status}`);
      (error as any).status = response.status;
      throw error;
    }

    const data = await response.json();

    // Extract text from Gemini response
    const textContent = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textContent) {
      return {
        success: false,
        error: "No response from Gemini",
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
    console.error("Gemini analysis error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}
