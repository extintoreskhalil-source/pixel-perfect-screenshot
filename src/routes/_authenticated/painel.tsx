import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { foundationOptions } from '@/features/foundation/queries';
import { Dashboard } from '@/features/foundation/dashboard';
export const Route = createFileRoute('/_authenticated/painel')({
  head: () => ({ meta: [{ title: 'Painel empresarial | ARAGUAIA OS' }, { name: 'description', content: 'Ambiente individual de gestão empresarial da Araguaia Extintores.' }, { property: 'og:title', content: 'Painel empresarial | ARAGUAIA OS' }, { property: 'og:description', content: 'Visão empresarial com acesso autorizado.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(foundationOptions),
  component: Panel,
});
function Panel() { const { data } = useSuspenseQuery(foundationOptions); return <Dashboard authenticated hasMembership={Boolean(data.company)} {...(data.company ? { companyName: data.company.name } : {})}/>; }
