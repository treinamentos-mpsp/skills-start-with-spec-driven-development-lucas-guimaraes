# Review: previsão de 7 dias

## Achados

- **Médio — resolvido:** os testes de componente e E2E verificavam apenas os
  nomes acessíveis do primeiro e último dia, sem provar os valores visíveis e
  a representação WMO de cada entrada. A T12 amplia as duas evidências.
- **Pendente de investigação:** foi relatado HTTP 401 no navegador. O Vite e
  ambas as APIs responderam HTTP 200 nos testes locais, mas não foi identificado
  qual endereço retornou 401 no ambiente da pessoa usuária.
- **Resolvido:** o Step 9 apresentou `startup_failure` sem iniciar jobs. Após a
  correção de permissões, a execução 50141946494 concluiu com sucesso. A
  decisão e as evidências estão registradas no loop de feedback.

## Matriz de rastreabilidade

| Âncora | Planejamento | Implementação e evidência | Status |
|---|---|---|---|
| Intenção: selecionar cidade e ver 7 dias | `intentions/7-day-forecast.md` | `specs/weather-app-spec.md` | Rastreada |
| CA5.1: exatamente 7 dias | `plans/weather-app-plan.md`, T9–T11 | `src/services/weather.test.ts`, `src/components/WeatherCard.test.tsx`, `e2e/search.spec.ts` | Verificada com fixture de sete dias |
| CA5.2: máxima e mínima por dia | `plans/weather-app-plan.md`, T9–T12 | `src/services/weather.ts`, `src/components/WeatherCard.tsx` e testes de serviço, componente e E2E | Verificada para cada entrada da fixture |
| CA5.3: condição WMO por dia | `plans/weather-app-plan.md`, T9–T12 | `src/components/WeatherCard.tsx` e testes de serviço, componente e E2E | Descrição e imagem verificadas para cada entrada da fixture |
| F1–F4 preservadas | Baseline da spec e T1–T8 | Testes baseline unitários, de componente e E2E | Verificadas pelas suítes existentes |
| Loop de validação | Regra de replanejamento | `feedback/7-day-forecast-loop.md` | Rastreado, incluindo a T12 |

## Resumo

A mudança está pronta para revisão em PR: lint, build, 23 testes Vitest, 4
testes Playwright e validadores SDD de review e full passaram. O 401 relatado
permanece sem causa confirmada e requer o endereço da resposta para investigação.
Os testes usam respostas interceptadas e não demonstram disponibilidade ou
formato correto da API em todos os cenários reais.
