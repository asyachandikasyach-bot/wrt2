import { PRESET_TOPICS } from "../../data/topics";

interface SuggestedRoute {
  title: string;
  uri: string;
}

interface RouteDescription {
  suggestedRoutes: SuggestedRoute[];
  itemTitle: string;
}

export function getRouteDescription(): RouteDescription {
  const suggestedRoutes = PRESET_TOPICS.slice(0, 5).map((topic) => ({
    title: topic.question.slice(0, 50) + (topic.question.length > 50 ? "..." : ""),
    uri: `/think-plan-write/${topic.id}`,
  }));

  return {
    suggestedRoutes,
    itemTitle: "Topic",
  };
}
