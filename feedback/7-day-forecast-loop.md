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
- O loop terminou sem alteração de especificação ou contrato. Os critérios CA5.1,
  CA5.2 e CA5.3 permanecem cobertos pelo serviço, componente e E2E.

## Segunda iteração

| Comando | Estado |
|---|---|
| `pnpm validate:sdd full` | vermelho |
| `pnpm test:e2e` | verde; 4 testes aprovados |

### Evidência

- O validador de rastreabilidade informou: `e2e/search.spec.ts: critério ausente: CA5.1`.
- A jornada já prova sete entradas, máximas, mínimas e condições WMO, mas não
  nomeia explicitamente os critérios CA5.1, CA5.2 e CA5.3 no arquivo.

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
