# Passo 1: Preparação do Projeto

## 1. Clonando e fazendo fork do repositório

- Realizei o fork do repositório original no GitHub.
- Clonei o repositório para minha máquina local usando o comando:

```bash
git clone <URL-do-repositório>
```

## 2. Inicializando o projeto Node.js

- Acesse a pasta do projeto:

```bash
cd projeto-nodejs/backend
```

- Inicializei o npm para criar o `package.json`:

```bash
npm init -y
```

## 3. Instalando os pacotes necessários

- Instalei os pacotes necessários para o backend seguindo o `package.json`.

---

*Esses passos garantem que o ambiente está pronto para começar o desenvolvimento.*

# Passo 2: Correção na Criação do Arquivo de Tarefas

## 1. Identificação do erro

- Ao rodar a aplicação no navegador e tentar adicionar uma tarefa, recebi o seguinte erro no console:
  ```
  script.js:32 POST http://localhost:3000/api/tasks 500 (Internal Server Error)
  ```
- O erro acontecia porque o arquivo `tasks.json` ainda não existia no backend.

## 2. Solução aplicada

- Descomentei a função responsável por criar automaticamente o arquivo `tasks.json` ao iniciar o backend.
- Agora, ao iniciar o backend, o arquivo `tasks.json` é criado com um array vazio (`[]`) caso não exista.
- Adicionei tratamento de erros ao criar o arquivo, exibindo uma mensagem apropriada caso ocorra algum problema.

## 3. Resultado

- Com essa correção, o erro ao adicionar tarefas foi resolvido.
- O backend está preparado para receber novas tarefas sem problemas de arquivo inexistente ou corrompido.

---

*Esse ajuste garante que o backend funcione corretamente desde o início, evitando erros de escrita no arquivo de tarefas.*

# Passo 3: Correção na Comparação de IDs nas Rotas PUT e DELETE

## 1. Problema identificado

- Nas rotas de atualização (PUT) e remoção (DELETE) de tarefas, o parâmetro `id` era recebido como string.
- Isso causava problemas na comparação com o `id` das tarefas, que era do tipo número, podendo impedir a atualização ou remoção correta.

## 2. Solução aplicada

- Converti o parâmetro `id` das rotas para número usando `Number(req.params.id)`.
- Dessa forma, a comparação entre o `id` recebido e o `id` das tarefas funciona corretamente.

## 3. Resultado

- As operações de atualização e remoção de tarefas agora funcionam como esperado, sem falhas de comparação de tipos.

---

*Essa correção garante que as rotas PUT e DELETE tratem os IDs corretamente, evitando erros nas operações de tarefas.*

# Passo 4: Análise e Identificação dos Bugs

## 1. Processo de análise

- Analisei o fluxo de requisições entre o frontend e o backend, observando os erros exibidos no console do navegador.
- Um dos principais erros identificados foi o erro 500 ao tentar adicionar tarefas (resolvido no Passo 2).
- Também identifiquei falhas na comparação de IDs nas rotas PUT e DELETE (resolvido no Passo 3).

## 2. Resultado

- Essas análises foram fundamentais para identificar e corrigir os bugs, garantindo o funcionamento correto da aplicação.

---

# Passo 5: Melhoria no Tratamento de Erros

## 1. Evitando erros 500

- Com as mudanças realizadas, a aplicação evita erros 500 ao adicionar tarefas.
- As operações de atualização e remoção funcionam corretamente, mesmo se o arquivo de tarefas ainda não existir ou estiver corrompido.

---

*Essas melhorias tornam o backend mais confiável, evitando falhas inesperadas.*

# Passo 6: Melhorias no Código do Frontend

## 1. Organização do código

- Movi uma estilização inline do arquivo `script.js` para manter o código mais limpo e organizado.

## 2. Identação do bloco de input checkbox

- O bloco do input checkbox não estava identado corretamente.
- Mesmo que a linguagem JavaScript não exija identação, decidi ajustar para manter o código limpo e fácil de entender.

---

*Essas melhorias facilitam a manutenção do código e tornam o projeto mais profissional.*

# Passo 7: Implementações e Melhorias

## 1. Edição de tarefas

- Adicionei um botão para editar cada tarefa na interface.
- No arquivo `script.js`, criei funções para editar a tarefa, como `startEditTask`, `saveEditTask` e `cancelEdit`.
- No backend (`server.js`), ajustei a rota PUT para permitir a edição do campo `title` da tarefa, além do campo `completed`.
- Agora, é possível atualizar o nome da tarefa diretamente pelo frontend.

## 2. Melhorias na interface de edição

- Troquei o prompt de edição por uma caixa de texto embutida na própria tarefa, tornando a experiência mais agradável para o usuário.
- Implementei um botão para salvar a alteração da tarefa.
- Ajustei a estilização para manter a harmonia com o design predefinido.
- O checkbox de conclusão fica oculto enquanto o campo de edição está ativo.

## 3. Correção de bugs durante a implementação

- Durante o processo, a aplicação quebrou ao tentar acessar o `id` em um contexto onde ele não estava definido.
- Identifiquei o erro, corrigi o acesso ao `id` e fiz as alterações necessárias.
- Como esqueci de dar commit entre as duas correções, acabei registrando ambas em um único commit.

## 4. Melhoria na comunicação com o usuário

- Removi todos os `alert` do frontend.
- Adicionei uma `div` para exibir avisos e mensagens, tornando o feedback mais amigável.
- Agora, o usuário recebe avisos quando uma tarefa é editada, salva ou excluída, além de mensagens de erro quando necessário.

---

*Essas implementações e melhorias tornam a aplicação mais funcional, intuitiva e agradável para o usuário final.*

# Passo 8: Implementação de Ordem de Prioridade nas Tarefas

## 1. Adição de prioridade na criação de tarefas

- Implementei uma funcionalidade para o usuário selecionar a prioridade da tarefa ao criá-la.
- As opções disponíveis são: **Urgente**, **Normal** e **Baixa**, cada uma com uma cor diferente para facilitar a visualização.

## 2. Exibição da prioridade nos cards

- Adicionei a cor de fundo nos cards das tarefas de acordo com a prioridade escolhida.
- As tarefas são exibidas ordenadas por prioridade, destacando as mais urgentes no topo.

## 3. Alterações no backend

- Ajustei o backend para aceitar e salvar o campo de prioridade ao criar e editar tarefas.
- Modifiquei o método PUT para permitir a alteração da prioridade no arquivo `tasks.json`.

## 4. Resolução de bug

- Enfrentei um erro onde a tarefa era sempre salva com prioridade "Normal", mesmo após selecionar outra opção.
- O problema era que eu não estava recarregando a página após a alteração, então a interface não refletia o status correto.

---

*Essas melhorias permitem ao usuário organizar melhor suas tarefas, tornando o gerenciamento mais eficiente e visualmente intuitivo.*

# Passo 9: Melhoria na Exibição de Mensagens e Performance do Frontend

## 1. Problema na renderização e exibição de mensagens

- Percebi que a página estava sendo re-renderizada completamente ao adicionar ou salvar uma tarefa.
- Isso impedia o usuário de visualizar os avisos de erro ou sucesso, pois eles sumiam rapidamente.

## 2. Mudança para toast notifications

- Inicialmente, tentei mostrar as mensagens em uma `div` dentro da área de adicionar tarefas, mas não ficou agradável.
- Decidi implementar toast notifications para exibir mensagens de sucesso e erro de forma mais amigável.

## 3. Investigação do bug

- Notei que as mensagens continuavam sumindo rapidamente.
- Pesquisei e descobri que alguns navegadores recarregam a página se o botão não tiver o atributo `type="button"`.
- Adicionei `type="button"` no HTML, mas o problema persistiu.
- Alterei a ordem das chamadas de função, exibindo o toast antes de atualizar a lista de tarefas, mas ainda não resolveu.

## 4. Solução aplicada

- Após revisar o código várias vezes, percebi que a aplicação estava re-renderizando toda a lista de tarefas a cada ação.
- Corrigi o fluxo para atualizar apenas o item alterado, excluído ou editado no DOM, evitando o reload completo da lista.

## 5. Resultado

- Agora, as mensagens de toast permanecem visíveis pelo tempo necessário e a interface ficou mais responsiva.
- Essa melhoria de performance facilitou a visualização dos avisos e tornou a experiência do usuário mais fluida.

---

*Essas mudanças melhoraram a usabilidade e a performance do frontend, tornando o gerenciamento de tarefas mais eficiente e agradável.*

# Passo 10: Filtro de Tarefas Finalizadas e Organização da Lista

## 1. Opção para ocultar tarefas finalizadas

- Implementei uma opção para ocultar tarefas finalizadas, visando melhorar a visualização quando há muitas tarefas.
- Adicionei um checkbox "Ocultar tarefas finalizadas" na interface.
- Quando marcado, a lista exibe apenas as tarefas que ainda não foram concluídas.
- O filtro é realizado diretamente no JavaScript, sem alterar os dados no backend.

## 2. Organização das tarefas na lista

- Criei a função `renderTask` para posicionar as tarefas concluídas no fim da lista, deixando as pendentes em destaque.
- Utilizei a função `displayTask` junto com `renderTask` para organizar e exibir as tarefas de forma mais clara e intuitiva.

---

*Essas melhorias tornam a interface mais organizada e o backend mais robusto, facilitando o uso e manutenção da aplicação.*

# Passo 11: Validação do Campo de Prioridade nas Rotas de Tarefas

## 1. Validação no backend

- Implementei validação do campo `priority` nas rotas de criação (`POST /api/tasks`) e atualização (`PUT /api/tasks/:id`) de tarefas.
- Os valores permitidos para prioridade são: **urgente**, **normal** e **baixa**.

## 2. Tratamento de valores inválidos

- Se o campo `priority` for informado e não corresponder a um desses valores, a API retorna um erro 400 com a mensagem:  
  `"Prioridade inválida"`.

## 3. Benefícios

- Essa validação impede que tarefas sejam cadastradas ou atualizadas com prioridades fora do padrão definido pela aplicação.
- Garante a integridade dos dados e previsibilidade no funcionamento do sistema.

---

*Com essa validação, o backend assegura que todas as tarefas tenham prioridades válidas, evitando inconsistências e erros futuros.*

## Melhorias na renderização das tarefas

A renderização da lista de tarefas foi otimizada substituindo o uso de `innerHTML` por manipulação direta do DOM com `appendChild`.  
Isso traz os seguintes benefícios:
- Maior performance, pois apenas os elementos necessários são atualizados.
- Preservação dos event listeners nos elementos.
- Mais segurança contra possíveis ataques XSS.

Veja um exemplo da nova abordagem:

```javascript
const li = document.createElement('li');
li.textContent = 'Exemplo de tarefa';
tasksList.appendChild(li);
```

*Todas as funções de renderização agora utilizam essa técnica para garantir uma experiência mais fluida ao usuário.*

# Passo 12: Exibição Condicional do Checkbox "Ocultar tarefas finalizadas"

## 1. Problema identificado

- O checkbox "Ocultar tarefas finalizadas" era exibido mesmo quando não havia tarefas cadastradas, o que não faz sentido para o usuário.

## 2. Solução aplicada

- No frontend, a função `displayTasks` foi ajustada para mostrar o container do checkbox apenas quando há tarefas na lista.
- Quando a lista de tarefas está vazia, o container do checkbox é ocultado usando `hideCompletedContainer.style.display = 'none'`.
- Quando há tarefas, o container é exibido normalmente.

## 3. Resultado

- O checkbox "Ocultar tarefas finalizadas" só aparece quando há tarefas cadastradas, tornando a interface mais intuitiva e limpa.

---

*Essa melhoria garante que a opção de ocultar tarefas finalizadas só seja exibida quando relevante para o usuário.*