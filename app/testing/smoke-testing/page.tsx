import { listApplications } from "@/lib/applications";
import { listAllRepositoriesGrouped } from "@/lib/scenarios";
import { SmokeTestClient } from "./components/SmokeTestClient";

export default async function SmokeTestingPage() {
  const [applications, repositoriesByApp] = await Promise.all([
    listApplications(),
    listAllRepositoriesGrouped(),
  ]);

  return (
    <SmokeTestClient
      applications={applications}
      repositoriesByApp={repositoriesByApp}
    />
  );
}
