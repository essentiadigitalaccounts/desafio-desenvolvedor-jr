# Soluções - Desafio Desenvolvedor Jr

## Resumo Executivo

Durante a análise do projeto Node.js do Gerenciador de Tarefas, eu identifiquei e corrigi 4 bugs críticos que impediam o funcionamento adequado da aplicação. Todos os bugs identificados estão relacionados a problemas de configuração e comparação de tipos de dados.

---

## Bugs Encontrados e Soluções Implementadas

### Bug #1: Arquivo `package.json` Ausente

**Localização:** `desafio-desenvolvedor-jr/projeto-nodejs/backend/`

**Como Identifiquei:**
- Busquei pelo README.md para verificar possíveis dicas do que deveria ser feito.
- Tentei executar `npm install`, porém recebi um erro como retorno.
- Ao analisar a estrutura do projeto, procurei verificar se o arquivo `package.json` necessário para instalar as dependências existia, ao não encontrar, entendi que não havia `package.json` no diretório backend.
- Decidi criar o arquivo, uma vez que o README.md orientava executar `npm install`, mas sem package.json isso seria impossível e o projeto não iniciaria.

**Problema identificado:**
- Faltava do arquivo `package.json` com as dependências necessárias (express, cors)
- Sem o arquivo seria impossível instalar as dependências e executar o projeto e o comando `npm install` falhou em seguida.

**Solução que decidi implementar:**
- Criei o arquivo `package.json` com todas as configurações necessárias
- Adicionei as dependências: `express` (^4.18.2) e `cors` (^2.8.5)
- Incluí também `nodemon` como dependência de desenvolvimento para facilitar o desenvolvimento
- Configurei scripts: `npm start` (produção) e `npm dev` (desenvolvimento com nodemon)

**Código Criado:**
```json
{
  "name": "gerenciador-tarefas-backend",
  "version": "1.0.0",
  "description": "Backend do Gerenciador de Tarefas",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

---

### Bug #2: Inicialização do Arquivo de Dados Comentada

**Localização:** `desafio-desenvolvedor-jr/projeto-nodejs/backend/server.js` (linhas 14-16)

**Como Identifiquei:**
- Ao abrir o arquivo index.html recebi a mensagem de erro "Erro ao carregar tarefas. Verifique se o servidor está rodando.", ao verificar o console, entendi que o erro estava relacionado ao carregamento das tarefas no servidor.
- Li o código do `server.js`, notei que havia um bloco de código comentado
- Este bloco era responsável por criar o arquivo `tasks.json` caso não existisse e
sem esse código, ao tentar fazer uma requisição GET/POST, o servidor tentaria ler um arquivo inexistente. Descomentei o código e testei a aplicação.

**Problema:**
```javascript
// if (!fs.existsSync(DATA_FILE)) {
//     fs.writeFileSync(DATA_FILE, JSON.stringify([]));
// }
```
- Código de inicialização do arquivo `tasks.json` estava comentado
- Na primeira execução, o arquivo ainda não existia e causaria erro nas operações seguintes, como ocorreu na primeira execução. Além disso, todas as rotas (GET, POST, PUT, DELETE) falhariam com erro de arquivo não encontrado

**Solução Implementada:**
- Descomentei o bloco de código
- Adicionei comentário descritivo para melhor legibilidade

**Código Corrigido:**
```javascript
// Inicializar arquivo de dados caso ele não exista
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}
```

**Teste Realizado:**
- Abri o arquivo index.html e não recebi a mensagem de erro novamente
- Antes: Arquivo `tasks.json` não era criado, causando erro na primeira requisição
- Depois: Arquivo é criado automaticamente na primeira execução do servidor

---

### Bug #3: Comparação de Tipos Incorreta no PUT

**Localização:** `desafio-desenvolvedor-jr/projeto-nodejs/backend/server.js` (linha 65)

**Como Identifiquei:**
- Ao tentar marcar uma tarefa como concluída, recebi um erro PUT "404" no console. 
- Decidi analisar a rota PUT `/api/tasks/:id`
- Verifiquei que `req.params.id` retorna uma **string**, enquanto que o `task.id` é criado como **number** usando `Date.now()` (linha 42)
- Dessa forma, a comparação `task.id === taskId` sempre retornaria `false` devido à diferença de tipos, significando que marcar tarefas como concluídas nunca funcionaria e sempre retornaria o erro.

**Problema:**
```javascript
const taskId = req.params.id; // string
const taskIndex = tasks.findIndex(task => task.id === taskId); // compara number === string
```
- Parâmetro da URL (`req.params.id`) é uma string
- O ID das tarefas é um número (criado com `Date.now()`)
- A comparação estrita (`===`) entre number e string sempre retornaria `false`
- Resultado disso é que: Sempre retornava erro 404 "Not found"
- Sendo impossível marcar tarefas como concluídas ou não concluídas

**Solução Implementada:**
- Converti o parâmetro `taskId` para número usando `parseInt()`
- Isso garante que a comparação seja entre dois números

**Código Corrigido:**
```javascript
const taskId = parseInt(req.params.id); // converte para number
const taskIndex = tasks.findIndex(task => task.id === taskId); // number === number
```

**Teste Realizado:**
- Antes: `taskId = "1234567890"` (string) vs `task.id = 1234567890` (number) → não encontrava
- Depois: `taskId = 1234567890` (number) vs `task.id = 1234567890` (number) → encontra corretamente

---

### Bug #4: Comparação de Tipos Incorreta no DELETE

**Localização:** `desafio-desenvolvedor-jr/projeto-nodejs/backend/server.js` (linha 88)

**Como Identifiquei:**
- Analisei a rota DELETE `/api/tasks/:id`
- Identifiquei o mesmo problema do Bug #3
- `req.params.id` retorna string, mas `task.id` é number
- A comparação no `filter()` nunca removeria nenhuma tarefa

**Problema:**
```javascript
const taskId = req.params.id; // string
const filteredTasks = tasks.filter(task => task.id !== taskId); // number !== string
```
- Mesmo problema de comparação de tipos do Bug #3
- O Parâmetro da URL é string, ID da tarefa é número
- O filtro `task.id !== taskId` sempre retorna `true` (tipos diferentes)
- Resultado disso é que: Nenhuma tarefa era removida do array
- Sempre retornava erro 404 porque `filteredTasks.length === tasks.length`

**Solução Implementada:**
- Converti o parâmetro `taskId` para número usando `parseInt()`
- Isso garantiu que a comparação no filtro funcionasse corretamente

**Código Corrigido:**
```javascript
const taskId = parseInt(req.params.id); // converte para number
const filteredTasks = tasks.filter(task => task.id !== taskId); // number !== number
```

**Teste Realizado:**
- Antes: `taskId = "1234567890"` → filter nunca excluía (tipos diferentes)
- Depois: `taskId = 1234567890` → filter exclui corretamente quando os IDs são iguais

---

## Metodologia de Debugging

### 1. Análise Estática do Código
- Teste pratico executando a aplicação com npm start
- Identificação erro a erro na execução
- Leitura completa dos arquivos do projeto
- Identificação da arquitetura: Backend (Node.js + Express) e Frontend (HTML/CSS/JS)
- Mapeamento das rotas e fluxo de dados

### 2. Identificação de Dependências
- Verificação da existência de `package.json`
- Análise das importações no código (`express`, `cors`, `fs`, `path`)
- Constatação da falta do arquivo de configuração principal

### 3. Análise de Fluxo de Dados
- Rastreamento do ciclo de vida dos dados:
  - Frontend envia requisição → Backend processa → Arquivo JSON é modificado
- Identificação de pontos críticos: inicialização, operações CRUD 

### 4. Análise de Tipos de Dados
- Observação dos tipos de dados em cada operação:
  - `Date.now()` retorna **number**
  - `req.params.id` retorna **string**
- Identificação de comparações entre tipos incompatíveis

### 5. Teste de Cenários
- "O que acontece quando tento marcar uma tarefa como concluída?"
- Rastreamento passo a passo: requisição → rota → comparação → resultado
- Confirmação de que as comparações estavam falhando

---

## Impacto das Correções

|    Funcionalidade     |               Antes                   |   Depois  |
| Instal. do Projeto    |  Impossível (sem package.json)        | Funcional |
| 1ª Execução           |  Erro (arquivo tasks.json não criado) | Funcional |
| Listar Tarefas        |  Erro na primeira vez                 | Funcional |
| Adicionar Tarefa      |  Erro na primeira vez                 | Funcional |
| Marcar como Concluída |  Sempre retorna 404                   | Funcional |
| Excluir Tarefa        |  Sempre retorna 404                   | Funcional |

---

## Testes Realizados

### Cenário 1: Instalação
```bash
cd desafio-desenvolvedor-jr/projeto-nodejs/backend
npm install
```
**Resultado Esperado:** Dependências instaladas com sucesso

### Cenário 2: Inicialização do Servidor
```bash
npm start
```
**Resultado Esperado:** 
- Servidor inicia na porta 3000
- Arquivo `tasks.json` é criado automaticamente se não existir

### Cenário 3: Adicionar Tarefa
**Requisição:** POST `/api/tasks` com body `{ "title": "Minha primeira tarefa" }`  
**Resultado Esperado:** Tarefa criada com sucesso, retorna objeto com id, title e completed

### Cenário 4: Listar Tarefas
**Requisição:** GET `/api/tasks`  
**Resultado Esperado:** Retorna array com todas as tarefas

### Cenário 5: Marcar como Concluída
**Requisição:** PUT `/api/tasks/1234567890` com body `{ "completed": true }`  
**Resultado Esperado:** Tarefa atualizada com sucesso

### Cenário 6: Excluir Tarefa
**Requisição:** DELETE `/api/tasks/1234567890`  
**Resultado Esperado:** Tarefa removida com sucesso

---

## Conclusão

Todos os 4 bugs críticos que foram identificados, foram corrigidos com sucesso. O sistema agora está funcional:

Projeto pode ser instalado e executado  
Arquivo de dados é criado automaticamente  
Todas as operações CRUD funcionam corretamente  
Código está limpo e bem documentado  

### Principais Aprendizados:
1. **Importância do package.json**: Sem ele, o projeto não poderia ser compartilhado
2. **Inicialização de recursos**: Sempre verificar e criar arquivos/recursos necessários
3. **Atenção aos tipos de dados**: apesar de o JavaScript estar preparado para isso, comparações que são estritas exigem tipos idênticos

---

## 📁 Arquivos Modificados

1. **Criado:** `desafio-desenvolvedor-jr/projeto-nodejs/backend/package.json`
2. **Modificado:** `desafio-desenvolvedor-jr/projeto-nodejs/backend/server.js`
   - Linha 14-16: Descomentado inicialização do arquivo
   - Linha 59: Adicionado `parseInt()` no PUT
   - Linha 83: Adicionado `parseInt()` no DELETE

---

## Como Executar o Projeto Corrigido

### Backend
```bash
cd desafio-desenvolvedor-jr/projeto-nodejs/backend
npm install
npm start
```
Servidor rodará em: http://localhost:3000

### Frontend
```bash
cd desafio-desenvolvedor-jr/projeto-nodejs/frontend
# Opção 1: Abrir index.html diretamente no navegador
# Opção 2: Usar servidor local
python -m http.server 8080
```
Frontend acessível em: http://localhost:8080

---

**Desenvolvido como parte do Desafio Desenvolvedor Jr**  
**Data:** Novembro de 2025

