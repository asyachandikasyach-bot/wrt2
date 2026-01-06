interface SuggestedRoute {
  title: string;
  uri: string;
}

interface RouteDescription {
  suggestedRoutes: SuggestedRoute[];
  itemTitle: string;
}

export function getRouteDescription(): RouteDescription {
  return {
    suggestedRoutes: [
      {
        title: "Essay Review 1",
        uri: "/essay/review/essay-1",
      },
      {
        title: "Essay Review 2",
        uri: "/essay/review/essay-2",
      },
    ],
    itemTitle: "Essay Review",
  };
}
