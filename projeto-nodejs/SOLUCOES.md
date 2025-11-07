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







