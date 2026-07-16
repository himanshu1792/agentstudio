import { listDevOpsProjects } from "@/lib/devops/projects";
import { CreatePipelineClient } from "./components/CreatePipelineClient";

export default async function CreatePipelinePage() {
  const projects = await listDevOpsProjects();
  return <CreatePipelineClient projects={projects} />;
}
