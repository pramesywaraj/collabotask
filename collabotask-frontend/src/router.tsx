import { createBrowserRouter } from "react-router";

export const router = createBrowserRouter([
  {
    // Any route with lazy needs one at first paint: its module isn't loaded yet.
    HydrateFallback: () => null,
    children: [
      { path: "/login", lazy: () => import("./routes/login.tsx") },
      { path: "/register", lazy: () => import("./routes/register.tsx") },
      {
        lazy: () => import("./routes/_authenticated.tsx"),
        children: [
          { index: true, lazy: () => import("./routes/_index.tsx") },
          {
            path: "workspaces",
            lazy: () => import("./routes/workspaces._index.tsx"),
          },
          {
            path: "workspaces/:wsId",
            lazy: () => import("./routes/workspaces.$wsId.tsx"),
            children: [
              {
                index: true,
                lazy: () => import("./routes/workspaces.$wsId._index.tsx"),
              },
              {
                path: "boards/:boardId",
                lazy: () =>
                  import("./routes/workspaces.$wsId.boards.$boardId.tsx"),
                children: [
                  {
                    path: "cards/:cardId",
                    lazy: () =>
                      import("./routes/workspaces.$wsId.boards.$boardId.cards.$cardId.tsx"),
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
              lazy: () => import("./routes/dev.components.tsx"),
            },
          ]
        : []),
      // Outside the guard, so a signed-out visitor to a bad URL sees the 404 (ADR-057 §13).
      { path: "*", lazy: () => import("./routes/not-found.tsx") },
    ],
  },
]);
