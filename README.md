# Sistema de Gestão - Núcleo Jurídico

Sistema completo para gestão de atendimentos jurídicos com agendamento, cadastro de clientes e relatórios.

## 🚀 Tecnologias

- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Supabase** - Banco de dados PostgreSQL
- **Tailwind CSS** - Estilização
- **Shadcn/UI** - Componentes de interface
- **date-fns** - Manipulação de datas

## 📋 Pré-requisitos

- Node.js 18+ instalado
- Conta no [Supabase](https://supabase.com) (gratuita)
- Git (opcional)

## 🔧 Instalação e Configuração

### 1. Clone ou baixe o projeto

```bash
git clone <url-do-repositorio>
cd nucleo-juridico
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o Supabase

#### 3.1 Criar projeto no Supabase
1. Acesse https://supabase.com
2. Faça login ou crie uma conta
3. Clique em "New Project"
4. Preencha:
   - Nome do projeto: `nucleo-juridico`
   - Database Password: (escolha uma senha forte)
   - Region: escolha mais próxima (ex: South America)
5. Aguarde a criação (1-2 minutos)

#### 3.2 Obter credenciais
1. No painel do projeto, vá em **Settings** → **API**
2. Copie:
   - **Project URL** (ex: `https://xxxxx.supabase.co`)
   - **anon public** key (chave grande que começa com `eyJ...`)

#### 3.3 Executar o schema do banco
1. No painel do Supabase, vá em **SQL Editor**
2. Clique em "New query"
3. Copie todo o conteúdo do arquivo `schema-limpo.sql`
4. Cole no editor e clique em **Run**
5. Aguarde a mensagem de sucesso

### 4. Configure as variáveis de ambiente

#### 4.1 Crie o arquivo `.env.local`
```bash
# No PowerShell
Copy-Item .env.example .env.local

# Ou crie manualmente o arquivo .env.local na raiz do projeto
```

#### 4.2 Edite o `.env.local` e adicione suas credenciais:
```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui
```

**⚠️ IMPORTANTE:** Substitua pelos valores reais copiados do Supabase!

### 5. Execute o projeto

```bash
npm run dev
```

O projeto estará rodando em: **http://localhost:3000**

## 📱 Funcionalidades

### Dashboard (/)
- Resumo de atendimentos (Agendados, Realizados, Cancelados)
- Próximos atendimentos do dia
- Estatísticas gerais

### Novo Atendimento (/novo)
- **Etapa 1 - Dados do Cliente:**
  - Nome completo
  - CPF (com validação e formatação automática)
  - Data de nascimento
  - Telefone (formatação automática)
  - Endereço (busca automática por CEP via ViaCEP)
  - Renda familiar (formatação em R$)

- **Etapa 2 - Dados do Caso:**
  - Tipo de demanda (Trabalhista, Família, Cível, etc)
  - Descrição do caso
  - Marcar como caso sensível

- **Etapa 3 - Agendamento:**
  - Data do atendimento
  - Horário
  - Canal (Presencial, WhatsApp, Telefone, Google Meet)
  - Observações

### Agenda (/agenda)
- Visualização semanal de atendimentos
- Navegação entre semanas
- Filtro por dia
- Status dos atendimentos (Agendado, Realizado, Não compareceu)

### Relatórios (/relatorios)
- Filtro por mês e ano
- Resumo geral (Total, Realizados, Faltaram)
- Tipos de demanda mais comuns
- Faixa etária dos atendidos
- Distribuição por bairro

## 🗂️ Estrutura do Projeto

```
nucleo-juridico/
├── src/
│   ├── app/                    # Páginas Next.js (App Router)
│   │   ├── page.tsx           # Dashboard
│   │   ├── novo/              # Novo atendimento
│   │   ├── agenda/            # Agenda
│   │   └── relatorios/        # Relatórios
│   ├── components/            # Componentes React
│   │   ├── Header.tsx
│   │   ├── StatCard.tsx
│   │   └── ui/                # Componentes Shadcn/UI
│   ├── lib/
│   │   ├── supabase.ts        # Cliente Supabase
│   │   ├── types.ts           # Tipos TypeScript
│   │   ├── utils.ts           # Funções utilitárias
│   │   └── actions/           # Server Actions
│   │       ├── atendimentos.ts
│   │       ├── clientes.ts
│   │       ├── agenda.ts
│   │       ├── relatorios.ts
│   │       └── cep.ts
│   └── hooks/                 # Custom Hooks
├── schema-limpo.sql           # Schema do banco de dados
├── .env.local                 # Variáveis de ambiente (criar)
├── .env.example               # Exemplo de variáveis
└── package.json
```

## 🎨 Formatações Automáticas

- **CPF:** 000.000.000-00
- **Telefone:** (00) 00000-0000
- **CEP:** 00000-000 (busca endereço automaticamente)
- **Moeda:** R$ 0,00

## 🔒 Segurança

- ✅ Validação de CPF com dígitos verificadores
- ✅ Variáveis de ambiente para credenciais
- ✅ Server Actions para operações seguras
- ✅ Row Level Security (RLS) pode ser ativado no Supabase

## 🐛 Solução de Problemas

### Erro: "Cannot connect to Supabase"
- Verifique se o `.env.local` existe na raiz do projeto
- Confirme se as credenciais estão corretas
- Reinicie o servidor: `Ctrl+C` e depois `npm run dev`

### Erro: "Table doesn't exist"
- Execute o `schema-limpo.sql` no SQL Editor do Supabase
- Aguarde alguns segundos e tente novamente

### Porta 3000 ocupada
- O Next.js tentará usar a porta 3001 automaticamente
- Ou feche o processo que está usando a porta 3000

### CEP não encontrado
- Verifique se tem 8 dígitos
- A API ViaCEP pode estar temporariamente indisponível
- Tente outro CEP ou preencha manualmente

## 📝 Scripts Disponíveis

```bash
npm run dev      # Inicia em modo de desenvolvimento
npm run build    # Cria build de produção
npm run start    # Inicia servidor de produção
npm run lint     # Executa o linter
```

## 📄 Licença

Este projeto é de uso interno do Núcleo Jurídico.

## 🤝 Suporte

Para dúvidas ou problemas, entre em contato com a equipe de desenvolvimento.
