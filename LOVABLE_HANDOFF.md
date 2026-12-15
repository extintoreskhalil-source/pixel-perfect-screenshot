# Continuação no Lovable — Araguaia OS

## Estado deixado

- A fundação atual usa React/TypeScript, TanStack Start e Supabase/Lovable Cloud.
- Há autenticação, vínculos de usuário, papéis admin/member e configuração/auditoria de comissões. Os módulos empresariais ainda não foram iniciados.
- O hardening deste changeset ignora arquivos `.env`, remove o `.env` do versionamento sem apagar a cópia local, separa guards testáveis e adiciona testes de segurança locais.
- Os documentos de referência são `PROJECT_STATUS.md`, `ARCHITECTURE.md` e este arquivo.
- Não houve deploy, consulta ou alteração de banco remoto.

## Bloqueios para dados reais

1. Resolver como provisionar o primeiro administrador sem manter endereço pessoal em migration/repositório público. Não apagar nem alterar migrations já aplicadas sem planejar uma migração segura e compatível com Lovable.
2. Validar em projeto Supabase de desenvolvimento/preview quais migrations foram aplicadas e como o Lovable as executa. Nunca apontar esses testes à produção.
3. Executar testes reais de RLS com dados sintéticos e pelo menos duas empresas: anônimo, usuário sem vínculo, membro, admin, acesso/leitura cruzada, tentativa de autoelevação e atualizações de comissão.
4. Testar login, cadastro, OAuth, confirmação de e-mail, recuperação e redefinição de senha no preview; conferir callbacks e entrega de e-mail.
5. Confirmar backup e restaurar em ambiente isolado.
6. Executar a suíte Vitest, os testes Node de segurança, build e typecheck em ambiente com dependências instaladas. Os testes Node de contrato, sozinhos, não provam o comportamento do RLS remoto.

## Critérios para liberar a próxima fase

- Os cinco bloqueios acima têm evidência registrada, sem dados reais de clientes.
- RLS impede acesso cruzado no banco de preview e cada alteração de comissão exige admin da empresa correta.
- A suíte completa de testes/build/typecheck passa.
- O usuário valida este diagnóstico e autoriza começar clientes/histórico.

## Prompt de retomada

> Continue o Araguaia OS a partir de `LOVABLE_HANDOFF.md`, `PROJECT_STATUS.md`, `ARCHITECTURE.md` e `AGENTS.md`. Primeiro conclua somente os bloqueios de segurança e validação da fundação em ambiente de desenvolvimento/preview. Não inicie clientes, não importe dados reais, não edite migrations diretamente e não publique em produção. Use o fluxo de banco do Lovable. Registre cada teste com comando, ambiente e resultado real. Se a validação do Supabase remoto exigir uma conta ou credencial que não esteja conectada, documente exatamente o que falta e continue apenas tarefas locais independentes.

