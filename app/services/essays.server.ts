import { supabase } from "~/lib/supabase.server";

export interface UserEssay {
  id: string;
  user_id: string;
  topic_id: string | null;
  essay_content: string;
  word_count: number;
  analysis_result: Record<string, unknown> | null;
  overall_band: number | null;
  status: "draft" | "submitted" | "analyzed";
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
  analyzed_at: string | null;
}

export interface CreateEssayInput {
  user_id: string;
  topic_id?: string;
  essay_content: string;
  word_count: number;
  status?: "draft" | "submitted" | "analyzed";
}

export interface UpdateEssayInput {
  essay_content?: string;
  word_count?: number;
  analysis_result?: Record<string, unknown>;
  overall_band?: number;
  status?: "draft" | "submitted" | "analyzed";
  submitted_at?: string;
  analyzed_at?: string;
}

export async function createEssay(input: CreateEssayInput): Promise<UserEssay> {
  const { data, error } = await supabase
    .from("user_essays")
    .insert({
      user_id: input.user_id,
      topic_id: input.topic_id || null,
      essay_content: input.essay_content,
      word_count: input.word_count,
      status: input.status || "draft",
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating essay:", error);
    throw new Error("Failed to create essay");
  }

  return data;
}

export async function updateEssay(
  essayId: string,
  userId: string,
  input: UpdateEssayInput
): Promise<UserEssay> {
  const { data, error } = await supabase
    .from("user_essays")
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq("id", essayId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    console.error("Error updating essay:", error);
    throw new Error("Failed to update essay");
  }

  return data;
}

export async function getEssayById(
  essayId: string,
  userId: string
): Promise<UserEssay | null> {
  const { data, error } = await supabase
    .from("user_essays")
    .select("*")
    .eq("id", essayId)
    .eq("user_id", userId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null;
    }
    console.error("Error fetching essay:", error);
    throw new Error("Failed to fetch essay");
  }

  return data;
}

export async function getUserEssays(userId: string): Promise<UserEssay[]> {
  const { data, error } = await supabase
    .from("user_essays")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user essays:", error);
    throw new Error("Failed to fetch essays");
  }

  return data || [];
}

export async function getUserEssaysWithTopics(userId: string) {
  const { data, error } = await supabase
    .from("user_essays")
    .select(`
      *,
      topics (
        id,
        question,
        category,
        question_type
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user essays with topics:", error);
    throw new Error("Failed to fetch essays");
  }

  return data || [];
}

export async function deleteEssay(essayId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from("user_essays")
    .delete()
    .eq("id", essayId)
    .eq("user_id", userId);

  if (error) {
    console.error("Error deleting essay:", error);
    throw new Error("Failed to delete essay");
  }
}
