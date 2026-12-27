import type { Metadata } from 'next';
import { Configurator } from '@/components/configurator';
export const metadata: Metadata = {
  title: 'Design your tag',
  description:
    'Create a personalized botanical garden marker with two lines of text and an original botanical illustration.',
};
export default function DesignPage() {
  return <Configurator />;
}
