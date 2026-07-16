import { listApplications } from "@/lib/applications";
import { listAllRepositoriesGrouped } from "@/lib/scenarios";
import { RegressionTestClient } from "./components/RegressionTestClient";

export default async function RegressionTestingPage() {
  const [applications, repositoriesByApp] = await Promise.all([
    listApplications(),
    listAllRepositoriesGrouped(),
  ]);

  return (
    <RegressionTestClient
      applications={applications}
      repositoriesByApp={repositoriesByApp}
    />
  );
}
