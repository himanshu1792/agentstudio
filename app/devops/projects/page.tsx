import { listDevOpsProjects } from "@/lib/devops/projects";
import { ProjectsClient } from "./components/ProjectsClient";

export default async function DevOpsProjectsPage() {
  const projects = await listDevOpsProjects();
  return <ProjectsClient projects={projects} />;
}
