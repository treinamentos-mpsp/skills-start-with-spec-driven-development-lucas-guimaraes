# Feedback T9: fixture de WeatherCard

## Sensor

- `pnpm build`

## Sintoma

- O build ficou vermelho em `src/components/WeatherCard.test.tsx`.
- A fixture `weather` não fornece `daily`, novo campo obrigatório de `WeatherData`.

## Impacto

- Nenhuma mudança de comportamento adicional é necessária.
- A interface não muda nesta fatia.
- A fixture do componente deve acompanhar o contrato diário de `WeatherData`.

## Decisão mínima

- Atualizar `src/components/WeatherCard.test.tsx` com uma fixture `daily` contendo
  sete datas e arrays relacionados.
- Manter `location` e `current` preservados.
