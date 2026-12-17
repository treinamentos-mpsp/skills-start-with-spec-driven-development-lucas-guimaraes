# Loop de feedback: previsão de 7 dias

## Comandos e estados

| Comando | Estado |
|---|---|
| `pnpm lint` | vermelho na primeira iteração |
| `pnpm build` | verde |
| `pnpm test` | verde |
| `pnpm test:e2e` | verde |

## Evidências

- Lint: o Biome encontrou divergências de formatação em `src/components/WeatherCard.tsx` para o elemento `h2` e o elemento `time`.
- Build: Vite concluiu a compilação de 37 módulos.
- Vitest: 6 arquivos aprovados e 23 testes aprovados.
- Playwright: 4 testes aprovados.

## Critérios afetados

- Nenhuma falha afeta CA5.1, CA5.2 ou CA5.3. Os comportamentos testados continuaram verdes.

## Decisão de planejamento

- A hipótese é uma divergência exclusiva de formatação.
- A decisão mínima é aplicar a formatação exigida pelo Biome apenas em `src/components/WeatherCard.tsx`, sem mudar spec, arquitetura, tarefas ou comportamento.

## Artefatos alterados

- Este registro.
- `plans/weather-app-plan.md` receberá a seção da iteração por feedback.
- `src/components/WeatherCard.tsx` receberá somente a formatação exigida pelo lint.

## Resultado da revalidação

- `pnpm lint`: verde; 28 arquivos verificados.
- `pnpm build`: verde; 37 módulos compilados.
- `pnpm test`: verde; 6 arquivos e 23 testes aprovados.
- `pnpm test:e2e`: verde; 4 testes aprovados.
- O loop terminou sem alteração de especificação ou contrato. Os testes cobriam
  a quantidade e verificavam nomes acessíveis no primeiro e no último dia; a
  revisão posterior identificou a lacuna de evidência para os demais dias.

## Segunda iteração

| Comando | Estado |
|---|---|
| `pnpm validate:sdd full` | vermelho |
| `pnpm test:e2e` | verde; 4 testes aprovados |

### Evidência

- O validador de rastreabilidade informou: `e2e/search.spec.ts: critério ausente: CA5.1`.
- A jornada prova sete entradas e verifica os nomes acessíveis do primeiro e
  último dia, mas não nomeava os critérios CA5.1, CA5.2 e CA5.3 no arquivo.

### Decisão de planejamento

- Nenhuma mudança de contrato ou comportamento é necessária.
- Corrigir apenas a rastreabilidade textual do cenário E2E, incluindo
  `CA5.1, CA5.2, CA5.3` no título.

### Resultado esperado

- Reexecutar `pnpm test:e2e` e `pnpm validate:sdd full`; o loop só fecha quando
  ambos estiverem verdes.

## Terceira iteração

| Comando | Estado |
|---|---|
| `pnpm validate:sdd full` | vermelho |
| `pnpm test:e2e` | verde; 4 testes aprovados |

### Evidência

- Após incluir os IDs F5, o validador informou:
  `e2e/search.spec.ts: evidência baseline: âncora ausente: baseline:`.
- O título do cenário deixou de conter a forma literal `baseline:` ao trocar
  para `baseline e`.

### Decisão de planejamento

- Preservar o título funcional e restaurar a âncora literal `baseline:`.
- Manter `CA5.1, CA5.2, CA5.3` no mesmo título.

### Resultado final

- `pnpm lint`: verde.
- `pnpm build`: verde.
- `pnpm test`: verde; 23 testes aprovados.
- `pnpm test:e2e`: verde; 4 testes aprovados.
- `pnpm validate:sdd feedback`: verde.
- `pnpm validate:sdd full`: verde; rastreabilidade F5 validada.

## Quarta iteração: achado de review

- **Achado:** os testes de componente e E2E verificavam os nomes acessíveis
  somente do primeiro e último dia. Não comprovavam os valores visíveis nem a
  representação WMO de cada uma das sete entradas.
- **Critérios afetados:** CA5.2 e CA5.3; a contagem de CA5.1 já era verificada.
- **Decisão de planejamento:** manter spec e implementação e ampliar os testes
  existentes para conferir data, máxima, mínima, descrição e imagem em cada
  dia, com valores esperados explícitos e sem seletores CSS.
- **Artefatos derivados:** plano, nova task T12 e testes de componente e E2E.
- **Revalidação esperada:** testes focados, lint, build, suítes completas e
  validadores de review e rastreabilidade.
- **Resultado:** teste de componente focado e E2E verdes; `pnpm lint` e
  `pnpm build` verdes; `pnpm test` com 23 testes aprovados e `pnpm test:e2e`
  com 4 testes aprovados; `pnpm validate:sdd review` e `pnpm validate:sdd full`
  verdes.

## Quinta iteração: inicialização do Step 9

- **Sensor:** execução do Step 9 no PR #2 terminou em `startup_failure`, sem
  jobs ou logs de job; o SDD Guard do mesmo PR passou.
- **Hipótese:** o workflow chamador concede `contents: read`, enquanto o
  workflow reutilizável de conclusão requer `contents: write` e `issues: write`.
- **Decisão de planejamento:** conceder essas duas permissões apenas ao job
  `finish_exercise`, mantendo as permissões globais inalteradas; proteger essa
  configuração no validador de workflows.
- **Revalidação esperada:** validar localmente a cadeia de workflows e executar
  novamente o Step 9 no PR, verificando seus jobs e o resultado de conclusão.
- **Execução:** `pnpm validate:workflows`, `pnpm lint` e
  `pnpm validate:sdd full` passaram. O PR #2 já havia sido mesclado; a tentativa
  de execução manual na branch corrigida recebeu HTTP 403. Uma nova alteração
  de review no PR #3 acionou novamente o Step 9.
- **Resultado:** a execução 50141946494 concluiu com sucesso os checks, publicou
  o review e finalizou o exercício, incluindo o encerramento da issue.
