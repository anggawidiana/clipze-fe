import { createBrowserRouter } from "react-router";
import { MainLayout } from "./layouts/main-layout";
import { StandaloneLayout } from "./layouts/standalone-layout";
import HomePage from "@/features/home/pages/home-page";
import CampaignsPage from "@/features/campaigns/pages/campaigns-page";
import CampaignFormPage from "@/features/campaigns/pages/campaign-form-page";
import ProjectsPage from "@/features/projects/pages/projects-page";
import ProjectDetailPage from "@/features/projects/pages/project-detail-page";
import ProcessingPage from "@/features/processing/pages/processing-page";
import PreProcessingPage from "@/features/pre-processing/pages/pre-processing-page";

export const router = createBrowserRouter([
  {
    Component: MainLayout,
    children: [
      { path: "/", Component: HomePage },
      { path: "/projects", Component: ProjectsPage },
      { path: "/campaigns", Component: CampaignsPage },
      { path: "/campaigns/new", Component: CampaignFormPage },
      { path: "/campaigns/:id/edit", Component: CampaignFormPage },
    ],
  },
  {
    Component: StandaloneLayout,
    children: [
      { path: "/projects/:id", Component: ProjectDetailPage },
      { path: "/processing", Component: ProcessingPage },
      { path: "/pre-processing", Component: PreProcessingPage },
    ],
  },
]);
