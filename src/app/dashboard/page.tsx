import { DashboardClient } from './DashboardClient';

const SCENARIO_TO_ROOT_ID: Record<string, string> = {
  default: 'me',
  empty: 'me-empty',
  blocked: 'me-blocked',
  error: 'me-error-demo',
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ scenario?: string }>;
}) {
  const { scenario } = await searchParams;
  const rootId = (scenario && SCENARIO_TO_ROOT_ID[scenario]) || SCENARIO_TO_ROOT_ID.default!;
  return <DashboardClient rootId={rootId} />;
}
