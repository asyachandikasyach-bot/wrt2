import { supabase } from "~/lib/supabase.server";

export interface Topic {
  id: string;
  question: string;
  category: string;
  question_type: string;
  keywords: string[];
  is_custom: boolean;
  created_at?: string;
  updated_at?: string;
}

export async function getAllTopics(): Promise<Topic[]> {
  const { data, error } = await supabase
    .from("topics")
    .select("*")
    .order("id");

  if (error) {
    console.error("Error fetching topics:", error);
    return [];
  }

  return data || [];
}

export async function getTopicsByQuestionType(
  questionType: string
): Promise<Topic[]> {
  const { data, error } = await supabase
    .from("topics")
    .select("*")
    .eq("question_type", questionType)
    .order("id");

  if (error) {
    console.error("Error fetching topics by question type:", error);
    return [];
  }

  return data || [];
}

export async function getTopicById(id: string): Promise<Topic | null> {
  const { data, error } = await supabase
    .from("topics")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching topic by id:", error);
    return null;
  }

  return data;
}

export async function getTopicsByCategory(category: string): Promise<Topic[]> {
  const { data, error } = await supabase
    .from("topics")
    .select("*")
    .eq("category", category)
    .order("id");

  if (error) {
    console.error("Error fetching topics by category:", error);
    return [];
  }

  return data || [];
}

export async function searchTopics(searchTerm: string): Promise<Topic[]> {
  const { data, error } = await supabase
    .from("topics")
    .select("*")
    .or(
      `question.ilike.%${searchTerm}%,category.ilike.%${searchTerm}%`
    )
    .order("id");

  if (error) {
    console.error("Error searching topics:", error);
    return [];
  }

  return data || [];
}

export async function getUniqueCategories(): Promise<string[]> {
  const { data, error } = await supabase
    .from("topics")
    .select("category")
    .order("category");

  if (error) {
    console.error("Error fetching categories:", error);
    return [];
  }

  const categories = [...new Set(data?.map((t) => t.category) || [])];
  return categories;
}

export async function getUniqueQuestionTypes(): Promise<string[]> {
  const { data, error } = await supabase
    .from("topics")
    .select("question_type")
    .order("question_type");

  if (error) {
    console.error("Error fetching question types:", error);
    return [];
  }

  const questionTypes = [...new Set(data?.map((t) => t.question_type) || [])];
  return questionTypes;
}
