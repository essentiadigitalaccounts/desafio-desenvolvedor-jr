# SOLUÇÕES E MELHORIAS – DESAFIO DESENVOLVEDOR JR

Durante a configuração e análise inicial do projeto Node.js, foram identificados problemas estruturais que impediam a execução do backend. Abaixo descrevo o processo completo de diagnóstico, correção e validação, bem como as boas práticas aplicadas em cada etapa.

O objetivo foi compreender o comportamento do ambiente, corrigir as falhas de configuração e garantir que o projeto pudesse ser executado corretamente, mantendo a rastreabilidade de cada ajuste realizado.

## BUG 1 — Projeto Node.js sem `package.json` válido

Durante a configuração inicial do backend, ao executar o comando `npm install`, o terminal retornou o erro: 

*npm error enoent Could not read package.json*


indicando que o projeto não possuía o arquivo de configuração essencial do Node.js. O repositório continha apenas um `package-lock.json` vazio, sem dependências registradas. Sem o `package.json`, o ambiente Node não consegue identificar quais bibliotecas devem ser instaladas e nem iniciar o servidor corretamente.

Para resolver, criei um novo arquivo `package.json` utilizando `npm init -y`, instalei as dependências externas necessárias (`express` e `cors`) e adicionei o script de inicialização `"start": "node server.js"`. Após isso, testei com `npm start` e confirmei que o backend iniciou normalmente na porta 3000.

Validei a solução executando novamente a aplicação e verificando no navegador e no console do terminal que não havia mais erros. O ambiente tornou-se totalmente reprodutível em qualquer máquina. Essa correção foi essencial para liberar o restante da análise e possibilitar o funcionamento do servidor.

Como boas práticas, apliquei:
- Diagnóstico baseado em leitura de logs e mensagens de erro do npm;
- Identificação de dependências externas versus nativas (`express`/`cors` vs `fs`/`path`);
- Documentação do processo de correção e testes realizados.

## BUG 2 — `package.json` não versionado devido ao `.gitignore`

Após corrigir o primeiro erro, percebi que o comando `git status` ainda retornava “nothing to commit” mesmo com o novo `package.json` no diretório. Ao inspecionar o arquivo `.gitignore`, identifiquei a regra `*.json`, que ignorava **todos** os arquivos JSON do projeto, inclusive arquivos essenciais como `package.json` e `package-lock.json`.

Esse comportamento impedia o versionamento correto e a reprodução do ambiente em outras máquinas, já que sem o manifesto de dependências o projeto não poderia ser instalado por outro desenvolvedor. Essa regra provavelmente foi deixada de propósito como parte da avaliação, para testar atenção a detalhes e conhecimento de versionamento.

A solução aplicada foi ajustar o `.gitignore`, mantendo a regra `*.json` mas adicionando exceções para os arquivos necessários:

*.json
!package.json
!package-lock.json


## BUG 3 — GET /api/tasks retorna 500 em ambiente limpo

Identificação:
Ao abrir o frontend em http://localhost:8080, a chamada inicial GET http://localhost:3000/api/tasks falha com 500 (print no console do navegador). O back-end está rodando, mas responde erro.

Causa raiz:
O `server.js` tenta ler o arquivo de persistência (`tasks.json`) com fs.readFileSync, porém o arquivo não existe na primeira execução. A lógica de criação automática do arquivo está comentada.

Evidência:
Erro 500 no GET /api/tasks logo ao carregar o front. Ambiente sem `tasks.json`.

Solução proposta:
Garantir criação e leitura seguras do arquivo antes de responder:
- Se `tasks.json` não existir, criar com `[]`.
- Se a leitura falhar ou JSON estiver vazio/corrompido, retornar `[]` ao invés de 500.

Plano de validação:
1) GET /api/tasks → deve retornar 200 com `[]`.
2) POST /api/tasks (válido) → deve criar a primeira tarefa e o `tasks.json`.
3) Novo GET /api/tasks → deve retornar 200 com a lista contendo a tarefa criada.

## 🐛 BUG 4 — Erro “Cannot set headers after they are sent to the client” no backend

### Identificação
Durante os testes após a correção do BUG 3, o terminal do backend passou a exibir o erro:

**Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client**

Esse erro surgia ao realizar chamadas consecutivas de `POST /api/tasks` seguidas por `GET /api/tasks`.

### Causa Raiz
O Express tentava enviar duas respostas para a mesma requisição.  
Isso acontecia porque o bloco `try` enviava `res.json()` e, caso uma exceção ocorresse logo depois (como leitura incorreta do arquivo), o `catch` também tentava responder, gerando conflito de headers.  
Além disso, faltavam `return` após os `res.status()` e `res.json()` — o que permitia o fluxo seguir e causar duplicidade de resposta.

### Solução Aplicada
- Adicionadas funções auxiliares `ensureDataFile()` e `readTasksSafe()` para inicializar e ler o arquivo `tasks.json` com segurança;  
- Inseridos `return` em todos os `res.*` dos métodos para encerrar corretamente o fluxo;  
- Implementado fallback para recriar o arquivo se corrompido, garantindo estabilidade nas próximas execuções.

### Validação
- Teste `GET /api/tasks` → retornou `200 OK` com lista de tarefas;  
- Teste `POST /api/tasks` → retornou `201 Created` com a nova tarefa;  
- Backend deixou de exibir o erro `ERR_HTTP_HEADERS_SENT` mesmo após múltiplas requisições seguidas;  
- Frontend deixou de apresentar alerta de falha e passou a carregar normalmente as tarefas.

### Resultados
Ambiente estável e consistente. A API agora lida corretamente com a inicialização de dados e não apresenta duplicidade de resposta no servidor.


## 🐛 BUG 5 — DELETE /api/tasks/:id retorna 404 e ausência de logs no backend

### Identificação
Durante os testes no Postman e no frontend, ao clicar no botão **Excluir**, a API retornava **404 Not Found** mesmo com o ID existente.  
Durante a investigação, percebeu-se também que o backend **não exibia logs de requisições ou erros no terminal**, dificultando o rastreamento do problema.

### Causa Raiz
1. O `id` salvo nas tarefas é do tipo **number** (gerado com `Date.now()`), enquanto `req.params.id` chega como **string**.  
   A comparação `task.id !== taskId` nunca era verdadeira, o que fazia o filtro não remover nenhuma tarefa e a API retornar 404.  
2. A ausência de logs impossibilitava saber qual endpoint estava sendo chamado e qual ID estava sendo processado.

### Solução Aplicada
- Conversão explícita do parâmetro de rota:  
  `const taskId = Number(req.params.id);`
- Validação do tipo (`Number.isNaN(taskId)` → 400 se inválido);  
- Comparação corrigida para igualdade numérica (`task.id !== taskId`);  
- Escrita segura do arquivo `tasks.json` após exclusão bem-sucedida;  
- Implementado **middleware de log básico** para registrar cada requisição:  
  ```js
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

Adicionados logs de erro nos blocos catch:

 ***console.error('Erro ao remover tarefa:', error);***


## 🐛 BUG 6 — PUT /api/tasks/:id não atualiza tarefa (404/400/500)
## 🐛 BUG 6 — PUT /api/tasks/:id não atualiza tarefa (404/400/500)

### Identificação
No Postman, ao chamar `PUT /api/tasks/:id`:
- Sem body → retorno inadequado (400/500);
- Com `{"completed": true}` → retornava 404 (tarefa “não encontrada”) ou falhava em atualizar.

### Causa Raiz
1) O `id` salvo é **number** (`Date.now()`), mas `req.params.id` chega como **string**, causando falha na comparação e resultando em 404.
2) O campo `completed` não era **validado/normalizado**, permitindo valores inesperados (ex.: string) e gerando respostas inconsistentes.

### Solução Aplicada
- Conversão do parâmetro de rota para número (`Number(req.params.id)`) e validação de ID;
- Normalização de `completed` para boolean, aceitando `true/false`, `"true"/"false"` e `1/0`; resposta 400 quando o body é inválido;
- Persistência segura do `tasks.json` e retorno da tarefa atualizada.

### Validação
- `PUT /api/tasks/:id` sem body → **400** com mensagem clara;
- `PUT /api/tasks/:id` com `{"completed": true}` → **200** e tarefa atualizada corretamente;
- `GET /api/tasks` confirma o novo estado;
- Logs no backend registram a requisição e qualquer exceção.

### Resultado
A rota de atualização passou a funcionar de forma previsível e robusta, com validação de entrada e compatibilidade com diferentes formatos de `completed`, além de correção do 404 causado por diferença de tipos no `id`.


## ✨ MELHORIA (Frontend) — Substituição de `alert()` por **toasts** + **banner** com retry

### 🔎 Identificação
Ao acionar o frontend com o backend offline ou em erros de CRUD, a aplicação utilizava `alert()` bloqueante, interrompendo o fluxo e prejudicando a UX.

### 🧠 Causa Raiz
Ausência de tratamento visual não-bloqueante e de um wrapper centralizado para erros de rede/HTTP no frontend.

### 🛠️ Solução Aplicada
- Implementado **sistema de toasts** (sucesso/erro) com HTML + CSS + JS;
- Criado **banner de erro** com botão **“Tentar novamente”** para falha de conexão com o backend;
- Adicionado **wrapper de API** (`apiFetch`) que:
  - unifica headers,
  - valida `res.ok`,
  - extrai mensagens (`{ error }`) do backend,
  - lança erros com contexto (`HTTP 500 (Erro ao criar tarefa)` etc.);
- Substituídos **todos os `alert()`** por `toast()`/`showErrorBanner()`;
- Reposicionadas as notificações para o **canto superior direito** (`#toastRoot { top: 20px; right: 20px; }`).

### ✅ Validação
1. **Backend OFF** → exibe **banner** com instrução e **Retry** (sem `alert`);
2. **Backend ON** → `GET /api/tasks` carrega lista sem bloqueio;
3. `POST /api/tasks` → toast **“Tarefa criada”**;
4. `PUT /api/tasks/:id` (toggle) → toast **“Tarefa atualizada”**; em erro, desfaz o toggle e mostra **toast erro**;
5. `DELETE /api/tasks/:id` → toast **“Tarefa removida”**;
6. Todos os fluxos exibem feedback visual **não-intrusivo** e **automático**.

### 🧾 Resultado
UX mais fluida e profissional: removemos `alert()` intrusivo, padronizamos o tratamento de erros e tornamos o app resiliente quando o backend está indisponível — mantendo consistência com as melhorias já feitas no backend (logs e mensagens claras).



## ✨ MELHORIAS (Frontend) — Busca, Ocultar Concluídas, Contador de Pendentes e Confirmação de Exclusão

### 🔎 Busca por título (client-side)
**Identificação**  
Faltava uma forma rápida de localizar tarefas já cadastradas.

**Solução aplicada**  
- Campo de **busca** no topo (filtro local por `title`, case-insensitive);  
- Aplicação com **debounce** para evitar re-render excessivo;  
- Funciona sem bater no backend.

**Validação**  
1) Criar 3+ tarefas → digitar trechos diferentes → lista filtra em tempo real.  
2) Limpar busca → lista volta ao estado original.

**Resultado**  
Navegação rápida e foco no que importa, sem custo de rede.

---

### 🧹 Ocultar concluídas (toggle visual)
**Identificação**  
Tarefas finalizadas “poluíam” a visualização do que ainda falta fazer.

**Solução aplicada**  
- Checkbox **“Ocultar concluídas”** (filtro local somente na renderização);  
- Sem alterações de dados no backend; apenas UI.

**Validação**  
1) Marcar/desmarcar tarefas → alternar a opção → lista reflete imediatamente.  
2) Combinado com a **busca** → filtros funcionam em conjunto.

**Resultado**  
Lista mais limpa para execução diária, sem perder histórico.

---

### ✅ Contador de pendentes / total
**Identificação**  
Não havia indicador do progresso atual.

**Solução aplicada**  
- Exibição de **“X pendentes de Y”** ao lado dos filtros;  
- Atualiza automaticamente a cada CRUD e a cada filtro aplicado.

**Validação**  
1) Marcar tarefa como concluída → “pendentes” decrementa.  
2) Criar/excluir → total e pendentes atualizam corretamente.

**Resultado**  
Feedback imediato de progresso e melhor percepção de carga.

---

### 🗑️ Confirmação de exclusão (modal custom, sem `alert()`)
**Identificação**  
Antes havia confirmação via `alert/confirm` nativo, intrusivo e fora do padrão visual. Em versões recentes, a confirmação havia sido removida.

**Solução aplicada**  
- Implementado **modal de confirmação** (overlay + caixa central com “Cancelar/Excluir”);  
- Ação só executa no **OK**; **ESC** e clique fora do modal **cancelam**;  
- Mantém o **tema branco** e a consistência visual do app.

**Validação**  
1) Clicar “Excluir” → modal pergunta **“Excluir &lt;título&gt;?”**;  
2) Cancelar → nada acontece; Confirmar → exclusão com toast de sucesso;  
3) Em erro de rede → toast de erro.

**Resultado**  
UX mais profissional e previsível, sem usar diálogos bloqueantes do navegador.

---

### 📌 Observações
- Todas as melhorias são **client-side** e **compatíveis** com o backend atual (nenhuma mudança de API necessária).  
- Mantida a identidade visual **clara (card branco, botões coloridos)** e os **toasts** no canto **superior direito**, além do **banner de erro** com “Tentar novamente”.





 







