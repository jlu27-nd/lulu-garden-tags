import type { Metadata } from 'next';
import { Configurator } from '@/components/configurator';
import { getInitialDesign } from '@/lib/design';
export const metadata: Metadata = {
  title: 'Design your tag',
  description:
    'Create a personalized botanical garden marker with two lines of text and an original botanical illustration.',
};
export default async function DesignPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <Configurator initialDesign={getInitialDesign(await searchParams)} />;
}
