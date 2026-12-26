# EsteticaPro v2.0 🚀

Sistema de gerenciamento de estética automotiva (Micro-SaaS) com foco em produtividade, fluxo de pátio e gestão financeira de equipes.

## 🛠 Tecnologias
- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + Shadcn UI
- **AI**: Genkit (Google Gemini) para notificações inteligentes
- **Estado**: React Context para persistência local rápida
- **Design**: Premium Dark Mode / Glassmorphism

## 🚀 Como subir para o seu GitHub (vitin17k)

1. **Crie um repositório vazio** no seu GitHub chamado `esteticapro`.
2. **Abra o terminal** na pasta deste projeto.
3. **Execute os comandos**:

```bash
git init
git add .
git commit -m "feat: upgrade to EsteticaPro v2.0 - Premium UX & Financial Management"
git branch -M main
git remote add origin https://github.com/vitin17k/esteticapro.git
git push -u origin main
```

## 📋 Funcionalidades
- **Dashboard 2.0**: Métricas de faturamento e ticket médio em tempo real.
- **Kanban Operacional**: Controle de status (Na Fila -> Serviço -> Pronto -> Entregue).
- **Gestão Financeira de Equipe**: Controle de diárias, presenças e histórico de pagamentos.
- **Check-in Inteligente**: Registro de avarias e seleção de serviços com cálculo de valor automático.
- **Notificação WhatsApp**: Resumo da ordem e mensagem de retirada prontos para copiar ou abrir no WhatsApp.

Desenvolvido por [vitin17k](https://github.com/vitin17k).
## Atualização operacional e Supabase

A estrutura, as rotas, o tema escuro, a página comercial, seus preços e as regras de cobrança foram mantidos. A nova ordem começa pela placa, recupera o atendimento anterior, mantém itens e preços contratados, separa pedido/avarias/anotações e registra pagamentos independentes da entrega. Continua disponível o ajuste manual do valor final. O dashboard usa os recebimentos realmente registrados, sem faturamento simulado. O catálogo mantém os valores existentes e pode ser editado pelo proprietário.

- **Banco:** aplique `supabase/migrations/202612260001_esteticapro_workspace.sql` no projeto Supabase. Um registro versionado por conta guarda ordens, equipe, catálogo e configurações; as fotos compactadas ficam nas ordens. RLS restringe todas as leituras e gravações ao usuário autenticado. Não há acesso anônimo. Atualizações usam a revisão do registro para evitar sobrescritas silenciosas entre dispositivos. Não é um banco de dados multiempresa com equipes de contas separadas.
- **Configuração do deploy:** configure `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` no ambiente de build (veja `.env.example`). Nunca use service role no navegador. Configure o Site URL da autenticação para o domínio publicado e permita o redirect `/login`. Cadastre sua própria conta e confirme o e-mail. Use a mesma conta nos demais dispositivos; clique em Atualizar para consultar a revisão recente.
- **Dados antigos:** a versão local anterior continua intacta. No mesmo navegador em que registrou os dados, abra Ajustes > Importar registros antigos deste navegador após entrar na conta. A importação exige confirmação, substitui o estado da conta, e não apaga o local. Exporte um backup antes de substituir. Ordens antigas não ganham preços individuais inventados.
- **Backup:** em Ajustes, exporte o JSON periodicamente. Ele não é criptografado e contém dados de clientes; guarde-o em local seguro. Restaurar substitui os dados da conta após validação e confirmação.
- **Teste local:** somente em desenvolvimento/teste isolado com `NEXT_PUBLIC_ESTETICAPRO_LOCAL_DEMO=true` e sem URL/chave. Em produção sem credenciais de configuração o sistema bloqueia o acesso e mostra a pendência. `npm ci`, `npm run typecheck`, `npm run build`, `node --test tests/orders.test.mjs` (Node 22.18+).

## Versão 3 — operação diária

A versão 3 compacta o painel Hoje, o pátio e a abertura de OS em três etapas, adiciona agenda, caixa por período, despesas canceláveis, comprovante para impressão/PDF e recuperação de senha. A preferência de capacidade do pátio é persistida. Registro de presença novo preserva a diária contratada; registros antigos sem valor histórico continuam identificados como legado. Os pagamentos cancelados permanecem registrados, mas não contam como entrada. O saldo de caixa não é lucro contábil. A foto continua compactada no registro da ordem.

A atualização usa os campos JSON existentes da área de trabalho Supabase, sem recriar tabelas, mudar preços de catálogo ou migrar registros reais. Os novos campos opcionais são compatíveis com backups v2. Não inclui login por colaborador, Storage de fotos dedicado ou pagamentos/WhatsApp automáticos. Teste em ambiente isolado antes de publicar.
