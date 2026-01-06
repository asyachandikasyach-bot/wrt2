import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("topics", "routes/topics.tsx"),
  route("think-plan-write/:topicId", "routes/think-plan-write.$topicId.tsx"),
  route("essay/write/:essayId", "routes/essay.write.$essayId.tsx"),
  route("essay/review/:essayId", "routes/essay.review.$essayId.tsx"),
  route("my-essays", "routes/my-essays.tsx"),
  route("api/analyze-essay", "routes/api.analyze-essay.ts"),
  route("api/auth/callback", "routes/api.auth.callback.ts"),
] satisfies RouteConfig;
