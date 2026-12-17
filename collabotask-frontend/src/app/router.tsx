import { createBrowserRouter } from "react-router";

export const router = createBrowserRouter([
  {
    // Any route with lazy needs one at first paint: its module isn't loaded yet.
    HydrateFallback: () => null,
    children: [
      { path: "/login", lazy: () => import("@/pages/auth/login") },
      { path: "/register", lazy: () => import("@/pages/auth/register") },
      {
        lazy: () => import("@/app/guard"),
        children: [
          { index: true, lazy: () => import("@/app/index-redirect") },
          {
            path: "workspaces",
            lazy: () => import("@/pages/workspace/workspace-list"),
          },
          {
            path: "workspaces/:wsId",
            lazy: () => import("@/app/shell"),
            children: [
              {
                index: true,
                lazy: () => import("@/pages/workspace/workspace-boards"),
              },
              {
                path: "boards/:boardId",
                lazy: () => import("@/pages/board/board"),
                children: [
                  {
                    path: "cards/:cardId",
                    lazy: () => import("@/pages/card/card-detail"),
                  },
                ],
              },
            ],
          },
        ],
      },
      ...(import.meta.env.DEV || import.meta.env.VITE_GALLERY === "true"
        ? [
            {
              path: "dev/components",
              lazy: () => import("@/pages/dev/component-gallery"),
            },
          ]
        : []),
      // Outside the guard, so a signed-out visitor to a bad URL sees the 404 (ADR-057 §13).
      { path: "*", lazy: () => import("@/pages/errors/not-found") },
    ],
  },
]);
