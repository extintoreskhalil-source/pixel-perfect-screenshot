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
