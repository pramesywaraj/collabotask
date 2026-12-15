import { useEffect } from "react";
import { Outlet, useParams } from "react-router";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar.tsx";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser.ts";
import { writeLastWorkspace } from "@/lib/lastWorkspace.ts";
import { focusRing } from "@/lib/styles.ts";
import { useUiStore } from "@/lib/uiStore.ts";
import Logo from "@/shared/components/Logo.tsx";

function Shell() {
  const { isMobile, open } = useSidebar();
  return (
    <>
      {/* The first thing on the page that can take focus (ADR-034 §9). */}
      {!isMobile && (
        <a
          href="#content"
          className={`bg-background text-foreground sr-only rounded-md px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 ${focusRing}`}
        >
          Skip to content
        </a>
      )}
      <Sidebar>
        <SidebarHeader>
          <SidebarTrigger />
          <Logo size={28} />
        </SidebarHeader>
        <SidebarContent>
          <p>Workspaces and boards — 2.4</p>
        </SidebarContent>
      </Sidebar>
      <SidebarInset id="content" tabIndex={-1}>
        <div>{(isMobile || !open) && <SidebarTrigger />}</div>
        <Outlet />
      </SidebarInset>
    </>
  );
}

export function Component() {
  const { wsId } = useParams() as { wsId: string };
  const { data: user } = useCurrentUser();
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);

  // wsId is a dependency: the layout stays mounted when you move between workspaces.
  useEffect(() => {
    if (user) writeLastWorkspace(user.id, wsId);
  }, [user, wsId]);

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <Shell />
    </SidebarProvider>
  );
}

// The real 403/404 handling comes with 2.4.
export function ErrorBoundary() {
  return (
    <main>
      <h1>This workspace can’t be opened.</h1>
    </main>
  );
}
