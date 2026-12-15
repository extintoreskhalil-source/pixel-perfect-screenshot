# ARAGUAIA OS — Arquitetura e análise

## Análise integral
O projeto é consistente como visão de longo prazo; a primeira entrega é a fundação, não todos os módulos. Não existe conflito de prioridade: estoque vem depois de comercial e rentabilidade.

### Lacunas e decisões humanas
- E-mail do administrador inicial informado e reservado de forma privada; a conta ainda precisa ser criada e confirmada. Nunca promover o primeiro cadastro automaticamente.
- Segundo usuário: confirmar identidade e autoridade para convite posteriormente.
- Perfis: usuário decidiu somente acesso; não criar `profiles`.
- Fontes e arquivos históricos, impostos, regime tributário, preços e custos: necessários nas fases correspondentes, não bloqueiam fundação.
- Definições de ativo/perdido/recuperado, data-base de renovação, cancelamento/estorno de comissão e comissão em vendas mistas: confirmar antes dos respectivos indicadores. Proposta: comissão por item no fechamento, reversão explícita no cancelamento, taxas preservadas na venda.
- Lucro efetivo exige custos completos e impostos; sem esses dados, somente estimativa identificada. Valor vendido, faturado e recebido são eventos distintos.
- PWA não implica funcionamento offline de dados sensíveis. Instalação e cache público serão tratados após estabilidade.

## Arquitetura recomendada
React 19, TypeScript, TanStack Start e Router, Tailwind v4 e controles reutilizáveis. Lovable Cloud fornece PostgreSQL, autenticação e armazenamento. Operações internas protegidas usam funções autenticadas, validação Zod e cliente sujeito a RLS. Segredos nunca entram no navegador. Sem funções Edge separadas.

## Modelo de dados
### Fundação implementada
- `companies`: empresa.
- `user_roles`: usuário autenticado → empresa → papel admin/member, vínculo único; separado de perfis.
- `company_settings`: 1:1 com empresa, taxas de comissão entre 0 e 100.
- `audit_logs`: N:1 com empresa, ator e alterações de configuração; inserção apenas por trigger.

### Modelo futuro, não implementado nesta fase
Todas as entidades empresariais incluem company_id. Relacionamentos empresariais usarão chaves compostas (company_id,id) para impedir referências cruzadas.
- companies 1:N clients, prospects, catalog_items, suppliers, contractors, activities.
- clients 1:N timeline_events, opportunities, quotes, sales, service_orders, documents.
- opportunities 1:N interactions; prospects podem converter em clients sem exigir CNPJ ou contato.
- quotes 1:N quote_items; sales 1:N sale_items e commissions. Itens guardam categoria, preço e taxa aplicada no fechamento.
- service_orders 1:N service_costs; contractor_id opcional, custos discriminados, resultado estimado separado do efetivo.
- sales 1:N invoices; invoices 1:N payments; não inferir recebido a partir de venda.
- documents: metadados, storage privado, validade, renovação; activities: responsáveis definidos pelos usuários.
- inventory_movements → catalog_items e fornecedores, na fase 8.

## Segurança
RLS e privilégios explícitos em todas as tabelas. Anônimos não leem dados empresariais. Cada usuário lê apenas seus vínculos; empresa e configurações somente por vínculo. Administradores alteram taxas; usuários não criam ou alteram os próprios papéis. Auditoria é somente leitura para admin. Cadastro autenticado sem vínculo permanece sem acesso empresarial. Vinculação inicial exige e-mail confirmado e operação privilegiada fora do frontend.
Autenticação individual com confirmação de e-mail; sem credenciais compartilhadas e sem confirmação automática. Sessão revalidada; token transportado pelo middleware gerado. Documentos futuros em buckets privados com políticas por empresa e URLs temporárias. Proteção contra requisições cruzadas preservada.
Antes de importar dados reais: testar usuário A/B, empresa A/B, anônimo, autoelevação, referências cruzadas e leitura documental. LGPD: minimização, fontes legítimas, retenção definida, registro de finalidade e processo de exclusão/exportação a confirmar.

## Backup e recuperação
Cloud oferece snapshots diários de banco, retenção aproximada de 14 dias, sem recuperação em instante arbitrário. Não inclui arquivos de armazenamento. Estratégia: exportação periódica de banco pelo painel Cloud, cópia separada de documentos e teste de restauração isolado antes de uso real. Inventário e restauração ainda não verificados. Restaurar em produção perde alterações posteriores e reverte esquema.

## Dependências e custos
Cloud: consumo de banco, computação e armazenamento conforme plano e volume; não presumir gratuidade ilimitada. IA comercial: consumo por modelo, autorização e orçamento na fase 3. Pesquisa de empresas: fontes legítimas e eventualmente APIs pagas; nenhuma fonte contratada agora. WhatsApp por links públicos, sem API paga inicialmente. Domínio próprio opcional. E-mails sujeitos a limites de envio; valores exatos dependem do plano vigente, não estimados sem consulta.

## Execução autônoma
Concluir por ordem: 1 fundação; 2 clientes e histórico; 3 pesquisa/IA; 4 vendas/comissões; 5 serviços/custos; 6 financeiro/indicadores; 7 documentos/agenda; 8 estoque/fornecedores; 9 validação geral. Cada fase tem documentação, testes de regras, teste de fluxo real e correção antes da próxima. Bloqueios externos são registrados; executar trabalho independente sem inventar dados ou resultados. O fluxo empresarial e o isolamento foram exercitados com uma conta e empresa temporárias, não com a conta do administrador real. A confirmação administrativa, os provedores/e-mails e a recuperação de dados continuam pendentes antes da conclusão da fase 1.

## Arquitetura observada no repositório (14/12/2026)

### Componentes implementados

- Interface React 19/TypeScript, rotas por arquivo em TanStack Start/Router e estado/consultas com TanStack Query. Tailwind 4 e componentes Radix/shadcn-like sustentam a interface.
- SSR via TanStack Start/Nitro com configuração Lovable; o projeto contém wrappers de erro e middleware CSRF para server functions.
- Autenticação Supabase no navegador, incluindo armazenamento compatível com preview Lovable. O middleware de server function exige token Bearer e valida claims do Supabase. Operações funcionais usam server functions autenticadas.
- Domínio implementado concentrado em src/features/foundation: consulta da empresa/configuração/auditoria e atualização de percentuais de comissão. A função consulta papel admin e a política RLS também restringe o update.
- Rotas protegidas usam guarda no cliente com SSR desabilitado; segurança de dados depende corretamente das server functions e do RLS, não dessa guarda de navegação.

### Banco observado

As migrations SQL definem cinco tabelas: companies, user_roles, company_settings, audit_logs e admin_bootstrap. As políticas RLS estão habilitadas nas cinco. Há isolamento inicial por company_id, vínculo usuário/empresa e papel admin/member. Um trigger cria o vínculo admin somente para o e-mail configurado quando email_confirmed_at está preenchido e a reserva ainda não foi reivindicada. Um trigger de configurações registra auditoria.

Não há tabelas de clientes, atividades, oportunidades, propostas, vendas, itens, comissões de vendas, ordens de serviço, custos, notas, pagamentos, documentos, metas, tarefas, fornecedores ou estoque. A coluna company_id não é ainda um padrão validado em um conjunto de entidades de negócio. A aplicação seleciona o primeiro vínculo ordenado do usuário; não existe seletor/gestão de múltiplas empresas na interface.

O repositório tem supabase/config.toml e URL/identificador/chaves publicáveis no .env. Isso prova configuração versionada, não conectividade atual nem aplicação das migrations no serviço remoto. Não foi encontrada configuração de Storage/bucket, função Edge, integração de IA ou API externa de prospecção. drizzle/schema.ts está vazio e drizzle.config.ts aponta para a URL privada de migração Lovable; migrations estão em SQL, e AGENTS.md atribui mudanças de banco ao Lovable. Preservar esse fluxo e não editar migrations diretamente.

### Segurança: leitura estática e lacunas

- As políticas SQL aparentam restringir companies e company_settings à empresa vinculada; user_roles só é lida pelo titular. Atualização de taxas exige papel admin em policy RLS e em lógica de servidor.
- Tabelas não oferecem concessão authenticated para inserir/editar papéis ou bootstrap. O trigger de bootstrap usa SECURITY DEFINER com search_path definido e execução revogada de papéis públicos.
- A migration pública contém um identificador de e-mail de administrador em texto. Considerar exposição de dado pessoal no histórico público. Não colocar o valor em relatórios adicionais; a correção deve respeitar o histórico/sincronização Lovable.
- .env está versionado e .gitignore não exclui esse arquivo. O snapshot tem apenas dados publicáveis de Supabase, sem service-role nem chaves privadas visíveis. Migrar para .env.example sem valores específicos e segredos em Secrets/env; verificar todo o histórico antes de afirmar ausência histórica de segredo.
- O cliente server-only usa SUPABASE_SERVICE_ROLE_KEY e explicitamente ignora RLS. Não foi achado uso dele nas operações atuais. Manter fora do bundle do navegador e limitar qualquer operação administrativa futura.
- A proteção do aplicativo é baseada em teste local de regra e revisão de SQL. Os oito testes presentes não conectam ao Supabase, não exercitam RLS e não cobrem concorrência, sessão expirada, revogação ou referência cruzada de entidades.
- Não foi possível ler o estado real do projeto Supabase, configuração de provedores, secrets do ambiente, aplicação das migrations, políticas efetivas, Storage, backups ou logs a partir do acesso ao GitHub. A Central de Qualidade não comprova esses controles: vários estados exibidos são constantes ou descrições de implantação.

## Hardening e testes da fundação — 15/12/2026

### Arquivos de ambiente e histórico

`.env` foi removido do índice Git sem remover o arquivo do checkout local. `.gitignore` ignora `.env`/`.env.*` e permite o template vazio `.env.example`. O template lista SUPABASE_URL, SUPABASE_PROJECT_ID e SUPABASE_PUBLISHABLE_KEY para cliente/SSR e nomes server-only opcionais para service role, migração, gateway Lovable e cron. Valores reais devem permanecer em Lovable Secrets ou variáveis protegidas do ambiente.

O histórico inspecionado contém 6 commits/127 blobs únicos. `.env` existiu no histórico; a inspeção do arquivo encontrou apenas configuração publicável Supabase, sem valor service-role, chave privada ou segredo de cron. Uma busca por formatos conhecidos de segredos não encontrou correspondência confirmada. Esta busca é uma análise por padrões e não garantia matemática de ausência de credenciais. O histórico foi preservado.

A migration inicial de bootstrap contém um e-mail pessoal em texto. A linha é necessária ao fluxo de bootstrap atual, então não foi retirada sem mecanismo substituto: isso poderia impedir a primeira concessão administrativa e editar migration Lovable-managed não atualizaria bancos já migrados. A correção exige provisionar a conta por configuração protegida/ação administrativa fora do repositório e coordenar eventual limpeza de histórico separadamente. Não foi feita alteração de banco ou reescrita de Git.

### Testes reproduzíveis adicionados

`tests/foundation-security.test.mjs` usa o runner nativo do Node e exercita validação de Bearer token/subject, guard de papel admin e cálculo de comissão; também verifica os contratos estáticos das rotas de auth, middleware, server functions, policies versionadas, trigger de auditoria e ignore de env. `package.json` executa estes testes depois do Vitest. Para a suíte de segurança isolada: `node --experimental-strip-types --test tests/foundation-security.test.mjs`.

Resultado nesta revisão: 10 aprovados, 0 falhas. O teste de RLS lê o SQL versionado; não instancia PostgreSQL. Portanto não demonstra que as migrations foram aplicadas nem que policies efetivas do Supabase remoto impedem acesso cruzado. A suíte Vitest, build e typecheck não foram executados nesta máquina porque a instalação via pnpm não concluiu: o pnpm tentou criar symlink do projeto no Windows e recebeu EPERM. Não houve consulta ao Supabase remoto.

### Guardas e fluxo de autenticação

O middleware continua verificando claims do token antes de criar contexto autenticado; o parsing do header e a validação do subject agora são funções puras testáveis. A atualização de comissão usa guard fail-closed para papel admin e mantém validação Zod, consulta por user_id/company_id, filtro de update por company_id, policy RLS e trigger de auditoria. Isso não altera a superfície de dados nem dá escrita de papéis ao cliente.

Antes de cliente real: confirmar estado remoto do esquema, exercitar duas empresas e papéis distintos em preview, testar sessão revogada/expirada, confirmar e-mail/OAuth/recuperação e restaurar backup em ambiente isolado. O módulo de clientes pode ser planejado, mas não deve receber dados reais até esses gates passarem e esta etapa ser validada.

### Qualidade e escala

A separação inicial entre shell, feature, regras puras e server functions é uma base razoável. TypeScript está em modo strict; há validação Zod e cache por query. A estrutura por feature pode escalar se os domínios futuros mantiverem regras, consultas, funções servidor e testes juntos.

Ainda faltam padrões de persistência/validação para entidades empresariais, chaves estrangeiras compostas ou testes para impedir relações entre tenants, trilha de auditoria geral, paginação/busca, autorização por capacidade e tratamento para conflitos. A função atual escolhe somente um vínculo; para multiempresa será necessário contexto selecionável e revalidado no servidor.

A interface mistura conteúdo operacional com texto de implantação; métricas estão deliberadamente vazias e navegação futura desabilitada. Isso é adequado como protótipo/fundação, mas não deve ser apresentado como ERP pronto. README ainda se chama “Pixel-Perfect Screenshot”, então a documentação de entrada não descreve o produto.

### Serviços e integrações externos

- Supabase/Lovable Cloud: PostgreSQL, Auth e configuração de cliente. Estado remoto não verificado.
- Google OAuth e OAuth Lovable: fluxos de entrada existem; habilitação e callbacks dependem das configurações dos provedores.
- E-mail de confirmação/recuperação: endpoints existem, entrega e domínio não verificados.
- Lovable auth SDK, preview storage broker e telemetria de erro Lovable.
- Google Fonts é carregado remotamente.
- Build usa ferramentas do ecossistema Lovable e Nitro com Cloudflare como target padrão da configuração.
- Não há integração implementada com WhatsApp Business, IA de pesquisa, fonte de dados empresarial, pagamentos, emissão fiscal, contabilidade ou Storage de documentos.

### Arquitetura alvo por etapas

Manter TanStack/React e Supabase/Lovable enquanto atenderem aos requisitos; não há necessidade identificada de substituir a stack. Evoluir primeiro a fundação multi-tenant e seus testes; então adicionar clientes/histórico; prospecção com fontes autorizadas; pipeline/orçamentos/vendas e comissão imutável por item; serviços/custos; contas a receber/pagar e indicadores; documentos/agenda; estoque/compras. Cada módulo deve carregar company_id validado no servidor, política RLS, constraints de tenant, auditoria, testes positivos/negativos e documentação. Separar ambientes de desenvolvimento/homologação/produção e validar backup/restauração antes de importar dados reais.

