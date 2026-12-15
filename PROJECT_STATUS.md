# ARAGUAIA OS — Estado do projeto

## Concluído
- Requisitos integralmente analisados e arquitetura recomendada documentada.
- Decisão de acesso sem perfis adicionais registrada.
- Lovable Cloud conectado.
- Empresa, permissões, configurações e auditoria criadas com políticas de isolamento.
- Reserva administrativa para o e-mail autorizado; concessão somente após confirmação do serviço de autenticação.
- Interface de implantação, análise do projeto, acesso individual e páginas empresariais protegidas.
- Salvar comissões e reler valores e auditoria verificados com uma empresa temporária.

## Em implementação — fase 1
- Empresa inicial, vínculos individuais, configurações e auditoria.
- Acesso por e-mail/senha, Google e Lovable; recuperação de senha.
- Centro de controle de implantação e Central de Qualidade.
- Isolamento RLS e validação de configuração.

## Pendências e dependências
- Conta do administrador autorizado ainda não existe: criar/entrar e confirmar antes de validar a concessão inicial. O e-mail já foi informado.
- Entrega de confirmação/recuperação e OAuth completo não verificados. Métodos habilitados, mas sessão de teste não substitui teste dos provedores.
- Trigger de concessão administrativa instalado, mas confirmação da conta real ainda não exercitada.
- Inventário de backups e teste de restauração; documentos não cobertos por snapshots.
- Fases 2–9 permanecem não iniciadas; nenhuma tela fictícia apresentada como módulo pronto.

## Testes
- Vitest: 3 arquivos, 8 testes aprovados; regras de 26%, 10%, fechamento, taxas configuráveis e bloqueio de alterações sem papel administrativo.
- Navegador: acesso inválido exibe erro; recuperação apresenta formulário; link de redefinição inválido bloqueado; páginas protegidas redirecionam ao acesso.
- Conta temporária, não a conta do usuário: sem vínculo não lê configuração; admin de empresa temporária salvou 27%, recarregou e releu 27%, e releu auditoria.
- Isolamento: conta de teste lê somente sua empresa; leitura e alteração cruzadas não retornam registros; tentativa de autoelevação retorna 403; anônimo vê zero empresas.
- Membro comum: configuração somente leitura e Central de Qualidade administrativa bloqueada. Saída encerra acesso às páginas protegidas.
- Desktop 1440×1050 e celular 390×844: telas verificadas, sem transbordamento horizontal no celular. Nenhum erro de execução capturado.
- Última verificação automática: build OK em 2026-12-15T02:01:07Z.
- Empresa temporária removida ao fim dos testes; nenhum cliente ou dado financeiro real importado.
- Não verificados: restauração, proteção documental (fase futura), confirmação de e-mail e concessão inicial real, entrega de recuperação e OAuth completo.

## Próximas tarefas
Concluir confirmação administrativa e teste de recuperação/provedores; preparar e verificar recuperação de dados antes de uso real. A fase 1 não é declarada integralmente concluída. A fase 2 aguarda esses gates; não importar dados reais antes da validação.

## Auditoria do repositório — 14/12/2026

Esta auditoria leu a branch main no commit 035e7e560f5e27276e1d3152de155fdace9d79a2 e a árvore completa (130 caminhos). Este registro prevalece sobre alegações históricas abaixo que não foram revalidadas nesta inspeção. O código tem uma fundação técnica funcional; não é ainda um ERP/CRM operacional.

### Situação verificada no código

- Aplicação em React 19 e TypeScript, TanStack Start/Router, TanStack Query, Tailwind CSS 4, Radix UI e configuração de build da Lovable.
- Rotas reais: visão geral pública (/), acesso (/auth), redefinição de senha (/reset-password), painel autenticado (/painel), configurações (/configuracoes), Central de Qualidade (/qualidade) e plano (/projeto).
- Implementados: autenticação por e-mail/senha, cadastro, recuperação/redefinição de senha, entrada OAuth com Google e Lovable; empresa inicial; vínculo e papel admin/member; consulta e atualização de percentuais de comissão; auditoria de alterações.
- O painel não consulta métricas comerciais: os indicadores aparecem como “—” e o gráfico/agenda são estados vazios ou conteúdo de implantação. Clientes, prospecção, pipeline, orçamentos, vendas, comissões por venda, serviços, financeiro, documentos, metas, relatórios, tarefas, estoque e fornecedores não têm rotas nem tabelas. Os itens correspondentes da navegação estão desabilitados.
- A pasta drizzle/migrations contém duas migrations SQL. O schema Drizzle TypeScript está intencionalmente vazio. A configuração Supabase do repositório e os clientes de auth/banco existem; não foi possível confirmar pelo GitHub se o projeto remoto está ativo, se as migrations foram aplicadas, quais provedores estão habilitados ou como e-mails/backups estão operando.
- Há três arquivos de teste com oito casos automatizados: regras de comissão (5), autorização da função com mocks (2) e correspondência da rota inicial (1). Esta auditoria não executou testes nem build. Os testes registrados anteriormente em navegador e RLS não estão reproduzidos como testes de integração no repositório.

### Segurança e impedimentos

- **Privacidade, prioridade alta antes de uso público:** uma migration versionada contém o e-mail autorizado para o primeiro administrador. O repositório é público, então esse identificador pessoal está exposto no histórico. Não reproduzir o valor em documentação. Remover o valor da versão atual não apaga o histórico Git; avaliar a correção com cuidado para preservar a sincronização com Lovable.
- A migration cria RLS e concessões explícitas para companies, user_roles, company_settings, audit_logs e admin_bootstrap. A leitura de vínculos é limitada ao próprio usuário; alterações de configuração passam por verificação de admin na função e na política RLS; papéis não são graváveis por authenticated. Isso é revisão estática do SQL, não prova do estado atual do banco. Antes de dados reais, validar banco remoto, acesso anônimo, isolamento entre duas empresas, autoelevação e execução do bootstrap.
- O arquivo .env está versionado e o .gitignore não o ignora. A versão inspecionada contém URL, identificador de projeto e chaves publicáveis Supabase, sem service-role key, LOVABLE_API_KEY ou segredo de cron. Chave publicável é destinada ao cliente, mas manter .env versionado aumenta o risco de futuros segredos serem publicados; adotar configuração de exemplo sem valores sensíveis e manter segredos somente no ambiente Lovable.
- O client.server.ts oferece acesso com service-role e bypass de RLS. Não foi encontrado uso desse cliente nos fluxos funcionais inspecionados; qualquer uso futuro requer revisão de cada endpoint, validação de identidade e checagem de empresa no servidor.
- A página Central de Qualidade combina informações de sessão com checks codificados na interface; não é um verificador automatizado das políticas do banco nem de backups.
- Documentos históricos descrevem validações manuais e build aprovados. Elas permanecem como registro histórico, mas não foram reexecutadas e não substituem uma suíte de segurança de integração.

### Complexidade e próximos gates

Complexidade geral: **muito alta (programa de produto em múltiplas fases)**. A fundação é pequena; o ERP completo exige modelagem, fluxos, autorização, integrações e testes em vários domínios. Estimativa de calendário depende de escopo detalhado, equipe, dados e provedores escolhidos.

1. **Gate 0 — privacidade e infraestrutura:** corrigir a exposição do identificador do administrador com estratégia compatível com Lovable; confirmar projeto/ambientes Supabase, migrations aplicadas, provedores de auth, armazenamento, backups e restauração; criar testes automatizados de RLS. Não importar dados reais até passar.
2. **Fase 1 — fechar fundação:** exercitar conta administrativa confirmada, cadastro/login/recuperação e papéis; automatizar testes anônimo, usuário sem vínculo, membro/admin e acesso cruzado; reconciliar os resultados reais com a Central de Qualidade e esta documentação.
3. **Fase 2 — clientes e histórico:** schema por empresa, busca, cadastro, contatos, timeline e importação revisável com origem dos dados.
4. **Fase 3 — prospecção e IA:** origens legítimas, consentimento/base legal, limites, custo, revisão humana e registro de pesquisas antes de automação externa.
5. **Fase 4 — comercial:** oportunidades, atividades, orçamentos, conversão, vendas e comissão por item com taxa registrada no fechamento e estorno rastreável.
6. **Fase 5 — serviços e rentabilidade:** ordens de serviço, equipes/terceiros, materiais, custos e margem estimada/efetiva claramente separadas.
7. **Fase 6 — financeiro e gestão:** faturamento, parcelas, recebimentos, despesas, conciliação, metas e relatórios; nunca tratar venda como recebimento ou faturamento.
8. **Fase 7 — documentos e agenda:** documentos técnicos privados, validade, renovação, tarefas e notificações com auditoria de acesso.
9. **Fase 8 — fornecedores e estoque:** catálogo, compras e movimentações auditáveis.
10. **Fase 9 — expansão e produção:** suporte multiempresa, autorização ponta a ponta, backups restaurados em ambiente isolado, observabilidade, carga, acessibilidade e checklist operacional antes de qualquer publicação.

### Evidência desta auditoria

- Snapshot: branch main, commit 035e7e560f5e27276e1d3152de155fdace9d79a2; árvore com 130 caminhos.
- Não houve alteração de funcionalidades, migrations, dados ou ambiente de produção nesta auditoria.

## Hardening e validação da fundação — 15/12/2026

### Alterações preparadas nesta etapa

- `.gitignore` agora ignora `.env` e `.env.*`, preservando `.env.example`.
- `.env.example` documenta as variáveis publicáveis do Supabase e nomes de variáveis exclusivamente server-side, todos sem valores.
- `.env` foi removido do versionamento nesta entrega, sem apagar o arquivo nem suas configurações locais.
- Extraídas funções puras de validação de token/claims e papel administrador. O middleware e a atualização de comissão passaram a reutilizar essas funções, sem alterar o contrato funcional.
- Adicionado `tests/foundation-security.test.mjs` com dez testes executáveis pelo Node, e integração ao script `test` após a suíte Vitest.
- Nenhuma migration foi modificada. Nenhuma reescrita do histórico foi realizada.

### Verificações executadas

- Varredura local do histórico: 6 commits e 127 blobs únicos. `.env` aparece no histórico. A varredura por formatos conhecidos de tokens/chaves não encontrou segredo confirmado. Encontrou referência a e-mail em `drizzle/migrations/0001_verified_admin_bootstrap.sql`; o valor não é repetido aqui.
- `.env` continua presente no checkout local; `git check-ignore` confirma que será ignorado e `git ls-files` não o lista mais no índice.
- Testes Node: 10 aprovados, 0 falhas. Incluem validação de Bearer/subject, guard de administrador, regras de comissão, contratos das server functions, contratos estáticos das policies RLS, trigger de auditoria, fluxos de autenticação e regra de ignorar env.
- `git diff --check` executado. O arquivo de testes roda com Node 24 e `--experimental-strip-types`.
- A suíte Vitest original, build e verificação de tipos não foram executadas: o pnpm do ambiente falhou ao registrar o checkout via symlink no Windows; a tentativa de instalação local não concluiu. Os dez testes Node não substituem essas verificações.
- Não foi possível consultar o projeto Supabase remoto. Nenhuma migration foi aplicada e nenhum dado de produção foi lido ou alterado.

### Pendências de segurança antes de dados reais

- O identificador de e-mail do administrador permanece na migration e em commits públicos. Remover a linha atual não retira o dado do histórico Git nem corrige uma linha já aplicada ao banco. A migration também é administrada pelo Lovable, conforme `AGENTS.md`. Definir provisionamento seguro fora do código e decidir separadamente se uma reescrita coordenada do histórico é necessária; não foi feita reescrita.
- Rodar testes de isolamento e autorização contra banco Supabase de desenvolvimento/preview, incluindo anônimo, sem vínculo, membro/admin, duas empresas e concorrência do bootstrap. Os testes atuais verificam comportamento de funções puras e contratos versionados, não o RLS efetivo remoto.
- Validar provedor OAuth, confirmação e recuperação por e-mail, execução das migrations, backup e restauração no ambiente de desenvolvimento/preview.

**Decisão de prontidão:** a fundação está melhor protegida no repositório e tem testes locais reproduzíveis, mas ainda **não está liberada para importar clientes reais**. A implementação do módulo de clientes aguarda a validação humana desta etapa e a comprovação de RLS no Supabase de desenvolvimento/preview.

Para continuar no Lovable, seguir [LOVABLE_HANDOFF.md](LOVABLE_HANDOFF.md) e manter os gates acima antes de qualquer módulo ou carga real.

