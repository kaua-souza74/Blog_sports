
🏀 Sports Blog - CRUD com React + Supabase
Alunos: Lucas Lima Silva e Kauã De Souza Oliveira
📝 Descrição do ProjetoEste projeto é uma plataforma de Blog de Esportes desenvolvida para que jornalistas e redatores possam gerenciar notícias de diversas modalidades. A aplicação permite a criação, leitura, edição e exclusão de postagens, além de um sistema interativo de comentários para os leitores.🚀 Requisitos TécnicosA aplicação foi construída utilizando a stack obrigatória:Frontend: React com Vite.Backend e Banco de Dados: Supabase (PostgreSQL).Gerenciamento de Rotas: React Router.Integração: Cliente @supabase/supabase-js.✨ Funcionalidades (CRUD)O projeto implementa as seguintes funcionalidades obrigatórias:Create: Cadastro de notícias com formulário validado e feedback de carregamento.Read: Listagem de posts em cards na Home e visualização de detalhes da matéria.Update: Edição de notícias com formulários pré-preenchidos.Delete: Exclusão de postagens com confirmação de segurança.Interação: Sistema de comentários cronológico com contador de mensagens por post.🛠️ Instruções de Instalação e ExecuçãoClonar o repositório:Bashgit clone [URL_DO_SEU_REPOSITORIO]
Instalar dependências:Bashnpm install
Configurar Variáveis de Ambiente:Crie um arquivo .env na raiz e adicione suas credenciais do Supabase:Snippet de códigoVITE_SUPABASE_URL=seu_url_aqui
VITE_SUPABASE_ANON_KEY=sua_chave_aqui
Executar a aplicação:Bashnpm run dev
📄 Script SQL para Configuração do BancoExecute o código abaixo no SQL Editor do seu projeto Supabase para criar a estrutura necessária:SQL-- Ativar extensão para gerar UUID automaticamente
create extension if not exists "uuid-ossp";

--------------------------------------------------
-- 📰 TABELA: POSTS
--------------------------------------------------
create table posts (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  content text not null,
  category text not null,
  author text not null,
  image_url text,
  created_at timestamp default now()
);

--------------------------------------------------
-- 💬 TABELA: COMMENTS
--------------------------------------------------
create table comments (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null,
  author text not null,
  message text not null,
  created_at timestamp default now(),
  
  constraint fk_post
    foreign key (post_id)
    references posts(id)
    on delete cascade
);

--------------------------------------------------
-- 👤 TABELA: USERS
--------------------------------------------------
create table users (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text unique not null,
  password text not null,
  created_at timestamp default now()
);
