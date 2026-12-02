import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router";
import { queryClient } from "@/lib/query-client";
import { ProjectCreationProvider } from "@/context/project-creation-context";
import { router } from "./router";

export function AppProviders() {
  return (
    <QueryClientProvider client={queryClient}>
      <ProjectCreationProvider>
        <RouterProvider router={router} />
      </ProjectCreationProvider>
    </QueryClientProvider>
  );
}
