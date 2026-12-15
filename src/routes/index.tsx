import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from '@/features/foundation/dashboard';
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: 'Visão geral | ARAGUAIA OS' },
    { name: 'description', content: 'Centro de controle da implantação do ARAGUAIA OS, gestão e inteligência para a Araguaia Extintores.' },
    { property: 'og:title', content: 'Visão geral | ARAGUAIA OS' },
    { property: 'og:description', content: 'Gestão comercial, operações e resultados com uma fundação segura.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <Dashboard />,
});
