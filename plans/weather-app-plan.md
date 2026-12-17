# Plano Técnico: Weather App

## Baseline

Este plano implementa a versão 1.1 da spec. Mudanças futuras devem atualizar
este documento por análise de impacto antes de alterar tasks ou código.

## Arquitetura

```mermaid
flowchart LR
    App --> SearchBar
    App --> useWeather
    useWeather --> WeatherService
    WeatherService --> GeocodingAPI[Open-Meteo Geocoding]
    WeatherService --> ForecastAPI[Open-Meteo Forecast]
    App --> WeatherCard
    WeatherCard --> TemperatureLib
    WeatherCard --> WmoLib
```

## Modelo de dados

- `Location`: identidade, nome, coordenadas, país e região opcional.
- `WeatherData.location`: localização selecionada.
- `WeatherData.current`: temperatura, sensação, código WMO, vento e umidade.
- `AsyncState<T>`: estados `idle`, `loading`, `success` e `error`.

O modelo da baseline não contém dados diários.

## Integrações

| Operação | Endpoint | Parâmetros relevantes |
|---|---|---|
| Buscar cidades | `geocoding-api.open-meteo.com/v1/search` | `name`, `count=5`, `language=pt`, `format=json` |
| Consultar clima | `api.open-meteo.com/v1/forecast` | `latitude`, `longitude`, `current`, `timezone=auto` |

## Decisões

| Decisão | Escolha | Motivo |
|---|---|---|
| Estado assíncrono | Hook local com union type | O fluxo é pequeno e não exige store global |
| Acesso externo | Serviço isolado | Mantém fetch e parâmetros fora da UI |
| Condições | Funções puras WMO | Facilita teste e fallback |
| E2E | Rotas interceptadas | Elimina dependência da rede real |

## Estratégia de testes

| Critérios | Nível | Evidência |
|---|---|---|
| CA1.1–CA1.4 | Serviço, hook, componente e E2E | `src/services/weather.test.ts`, `src/hooks/useWeather.test.ts`, `src/components/SearchBar.test.tsx`, `e2e/search.spec.ts` |
| CA2.1–CA2.6 | Serviço, hook, componente e E2E | `src/services/weather.test.ts`, `src/hooks/useWeather.test.ts`, `src/components/WeatherCard.test.tsx`, `e2e/search.spec.ts` |
| CA3.1–CA3.4 | Unitário | `src/lib/temperature.test.ts` |
| CA4.1–CA4.3 | Unitário e componente | `src/lib/wmo.test.ts`, `src/components/WeatherCard.test.tsx` |

## Regra de replanejamento

Validação vermelha produz feedback para o planning agent. O agente atualiza
primeiro este plano e coordena os deltas derivados antes de nova implementação.

## Delta F5: previsão diária de 7 dias

### Análise de impacto

| Superfície | Impacto mínimo |
|---|---|
| `WeatherData` | Acrescentar `daily` com arrays de data, máxima, mínima e código WMO |
| Open-Meteo Forecast | Solicitar `daily=temperature_2m_max,temperature_2m_min,weather_code`, `timezone=auto` e `forecast_days=7` |
| `WeatherCard` | Preservar a região de clima atual e acrescentar uma região acessível com sete entradas diárias |
| Testes | Usar fixtures com valores distintos e provar serviço, componente e jornada E2E. Extensões de `WeatherData` devem atualizar todas as fixtures tipadas. |

Os arrays de `daily` são relacionados pelo mesmo índice: `time[i]`,
`temperature_2m_max[i]`, `temperature_2m_min[i]` e `weather_code[i]`
representam o mesmo dia.

### Decisões do delta

| Decisão | Escolha | Alternativa descartada | Motivo |
|---|---|---|---|
| Modelo Diário | Estender `WeatherData` com os arrays retornados pela API | Criar uma segunda árvore de estado | Mantém clima atual e previsão na mesma resposta |
| Período | `forecast_days=7` | Cortar um retorno maior na UI | O contrato é aplicado na fronteira externa |
| Campos | Solicitar apenas máxima, mínima e `weather_code` | Solicitar todos os campos diários | Evita dados sem requisito |
| Apresentação | Estender `WeatherCard` | Criar outro fluxo de seleção | Preserva a jornada existente |

### Estratégia de testes do delta

| Critério | Serviço | Componente | E2E |
|---|---|---|---|
| CA5.1 | Prova `forecast_days=7` e sete datas retornadas | Prova exatamente sete entradas | Prova sete entradas após busca e seleção |
| CA5.2 | Prova os arrays `temperature_2m_max` e `temperature_2m_min` | Prova máxima e mínima associadas a cada dia | Prova máxima e mínima na jornada |
| CA5.3 | Prova o array `weather_code` | Prova descrição e representação WMO por dia | Prova a condição na jornada |

A cobertura de F2 permanece nos testes existentes de serviço, componente e
E2E para detectar regressão do clima atual.

## Iteração por feedback

### Primeira iteração

- **Comando e sintoma:** `pnpm lint` encontrou diferenças de formatação em `src/components/WeatherCard.tsx` nos elementos `h2` e `time`.
- **Hipótese:** o build, os testes unitários e o E2E estão verdes; o sintoma é apenas divergência de formatação da implementação de T10.
- **Decisão mínima:** aplicar a formatação exigida pelo Biome em `src/components/WeatherCard.tsx`, sem alterar spec, modelo, integração, apresentação ou tasks.
- **Artefatos derivados:** `feedback/7-day-forecast-loop.md` registra a evidência; este plano registra a decisão; o componente recebe apenas formatação.
- **Revalidação esperada:** repetir `pnpm lint`, `pnpm build`, `pnpm test` e `pnpm test:e2e`, seguidos dos validadores SDD de feedback e full.

### Segunda iteração

- **Comando e sintoma:** `pnpm validate:sdd full` informou que `e2e/search.spec.ts` não referencia `CA5.1`.
- **Hipótese:** o cenário já contém as asserções de quantidade e valores, mas falta a âncora textual exigida pela rastreabilidade.
- **Decisão mínima:** nomear `CA5.1, CA5.2, CA5.3` no título do cenário E2E existente, sem alterar fixtures, seletores ou asserções.
- **Artefatos derivados:** o feedback registra o sintoma e o plano registra a decisão; somente `e2e/search.spec.ts` recebe a mudança derivada.
- **Revalidação esperada:** repetir o E2E e `pnpm validate:sdd full`.

### Terceira iteração

- **Comando e sintoma:** a validação full passou a exigir a âncora literal `baseline:` no cenário E2E.
- **Hipótese:** o título contém os IDs F5, mas perdeu `baseline:`.
- **Decisão mínima:** manter `baseline:` antes da descrição e adicionar `CA5.1, CA5.2, CA5.3` no título, sem alterar código ou comportamento.
- **Artefatos derivados:** feedback e plano registram a decisão; somente o título do teste E2E muda.
- **Revalidação esperada:** repetir `pnpm validate:sdd full`.

### Quarta iteração: evidência por dia

- **Achado:** os testes de componente e E2E só conferem o nome acessível do
  primeiro e último dia, sem provar texto e representação visual por entrada.
- **Impacto:** CA5.2 e CA5.3 carecem de evidência completa para os sete dias;
  não há mudança de contrato ou decisão arquitetural.
- **Decisão mínima:** ampliar os testes existentes para verificar, em cada item,
  data, máxima, mínima, descrição e imagem WMO com expectativas explícitas.
  Preservar os dados e interceptações determinísticas, sem seletores CSS.
- **Artefatos derivados:** registrar T12 em tasks e atualizar os testes de
  componente e E2E; a implementação e a spec permanecem inalteradas.
- **Revalidação esperada:** testes focados, lint, build, suítes e validadores SDD.

### Quinta iteração: inicialização do Step 9

- **Sintoma:** o workflow do Step 9 terminou em `startup_failure` sem iniciar
  jobs; os checks de produto e o SDD Guard passaram.
- **Hipótese:** o workflow reutilizável de conclusão solicita escrita em
  `contents`, mas a permissão global do chamador é somente de leitura.
- **Decisão mínima:** manter a permissão global de leitura e conceder
  `contents: write` e `issues: write` exclusivamente ao job reutilizável
  `finish_exercise`. Proteger o escopo no validador da cadeia de workflows.
- **Artefatos derivados:** feedback, T13, workflow final e validador de
  workflows. Não há mudança da spec ou do comportamento do produto.
- **Revalidação esperada:** `pnpm validate:workflows` e nova execução do Step 9
  no PR, incluindo a conclusão do exercício.