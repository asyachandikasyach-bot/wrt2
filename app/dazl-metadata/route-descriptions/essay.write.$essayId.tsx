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
        title: "Essay Write 1",
        uri: "/essay/write/essay-1",
      },
      {
        title: "Essay Write 2",
        uri: "/essay/write/essay-2",
      },
    ],
    itemTitle: "Essay Write",
  };
}
