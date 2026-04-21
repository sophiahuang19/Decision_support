import { getDecision } from '@/db/queries/decisions';

export const dynamic = 'force-dynamic';
import { OutcomeLogger } from '@/components/decision/OutcomeLogger';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export default async function OutcomePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const decision = await getDecision(id);
  if (!decision) notFound();

  if (decision.status === 'outcome_recorded') {
    return (
      <div className="space-y-4">
        <p className="text-sm text-neutral-500">Outcome already recorded for this decision.</p>
        <Link href="/" className="text-sm text-neutral-900 hover:underline">Back to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link href={`/decision/${id}`} className="text-xs text-neutral-400 hover:text-neutral-600">← {decision.title}</Link>
        <h1 className="text-lg font-semibold text-neutral-900">How did it go?</h1>
        <p className="text-sm text-neutral-500">Recording outcomes builds your decision patterns over time.</p>
      </div>
      <OutcomeLogger decisionId={id} />
    </div>
  );
}
