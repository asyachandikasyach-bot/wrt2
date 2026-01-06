import type { Route } from "./+types/api.analyze-essay";
import { analyzeEssayWithGemini } from "~/services/gemini.server";
import { analyzeEssayWithOpenRouter } from "~/services/openrouter.server";

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const body = await request.json();
    const { essay, essayType, topic } = body;

    if (!essay || !essayType || !topic) {
      return Response.json(
        { error: "Missing required fields: essay, essayType, topic" },
        { status: 400 }
      );
    }

    const analysisRequest = { essay, essayType, topic };

    // Try Gemini first (primary, free tier)
    let result = await analyzeEssayWithGemini(analysisRequest);

    // If Gemini fails with rate limit (429), fallback to OpenRouter
    if (!result.success && result.error?.includes("429")) {
      console.log("Gemini rate limited, falling back to OpenRouter...");
      result = await analyzeEssayWithOpenRouter(analysisRequest);
      
      if (result.success) {
        return Response.json({
          success: true,
          analysis: result.data,
          provider: "openrouter",
        });
      }
    }

    if (!result.success) {
      return Response.json(
        { error: result.error || "Analysis failed" },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      analysis: result.data,
      provider: "gemini",
    });
  } catch (error: any) {
    // Check if error is a 429 rate limit from Gemini
    if (error?.status === 429 || String(error).includes("429")) {
      console.log("Gemini rate limited (caught), falling back to OpenRouter...");
      
      try {
        const body = await request.clone().json();
        const { essay, essayType, topic } = body;
        
        const result = await analyzeEssayWithOpenRouter({ essay, essayType, topic });
        
        if (result.success) {
          return Response.json({
            success: true,
            analysis: result.data,
            provider: "openrouter",
          });
        }
        
        return Response.json(
          { error: result.error || "Analysis failed" },
          { status: 500 }
        );
      } catch (fallbackError) {
        console.error("OpenRouter fallback error:", fallbackError);
        return Response.json(
          { error: "AI service temporarily unavailable. Please try again later." },
          { status: 503 }
        );
      }
    }

    console.error("API analyze-essay error:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
