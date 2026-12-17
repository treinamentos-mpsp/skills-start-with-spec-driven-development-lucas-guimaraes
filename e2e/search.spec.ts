import { type Page, expect, test } from "@playwright/test";

const location = {
  id: 1,
  name: "São Paulo",
  latitude: -23.55,
  longitude: -46.63,
  country: "Brasil",
  country_code: "BR",
  admin1: "São Paulo",
};

const forecastFixture = {
  current: {
    temperature_2m: 24,
    apparent_temperature: 25,
    weather_code: 1,
    wind_speed_10m: 10,
    relative_humidity_2m: 62,
  },
  daily: {
    time: [
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
    ],
    temperature_2m_max: [28, 27, 26, 25, 29, 30, 24],
    temperature_2m_min: [18, 17, 16, 15, 19, 20, 14],
    weather_code: [0, 1, 2, 3, 61, 95, 80],
  },
};

test.beforeEach(async ({ page }) => {
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ json: { results: [location] } }),
  );
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({
      json: forecastFixture,
    }),
  );
  await page.goto("/");
});

async function searchAndSelectCity(page: Page) {
  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();
  await page
    .getByRole("button", { name: "Selecionar São Paulo, Brasil" })
    .click();
}

test("baseline: busca uma cidade e apresenta o clima atual e previsão — CA5.1, CA5.2, CA5.3", async ({
  page,
}) => {
  await searchAndSelectCity(page);

  const card = page.getByLabel("Clima atual para São Paulo");
  await expect(card).toBeVisible();
  await expect(card).toContainText("24°C");
  await expect(card).toContainText("Principalmente limpo");
  await expect(card).toContainText("Vento: 10 km/h");
  await expect(card).toContainText("Umidade: 62%");

  const forecast = page.getByRole("region", {
    name: "Previsão de 7 dias para São Paulo",
  });
  const entries = forecast.getByRole("listitem");
  await expect(entries).toHaveCount(7);
  const expected = [
    ["18/12", "28°C", "18°C", "Céu limpo", "☀️"],
    ["19/12", "27°C", "17°C", "Principalmente limpo", "🌤️"],
    ["20/12", "26°C", "16°C", "Parcialmente nublado", "⛅"],
    ["21/12", "25°C", "15°C", "Encoberto", "☁️"],
    ["22/12", "29°C", "19°C", "Chuva fraca", "🌧️"],
    ["23/12", "30°C", "20°C", "Tempestade", "⛈️"],
    ["24/12", "24°C", "14°C", "Pancadas leves", "🌦️"],
  ];
  for (const [
    index,
    [date, max, min, condition, emoji],
  ] of expected.entries()) {
    const entry = entries.nth(index);
    await expect(entry.getByText(date, { exact: true })).toBeVisible();
    await expect(entry.getByText(`Máx. ${max}`, { exact: true })).toBeVisible();
    await expect(entry.getByText(`Mín. ${min}`, { exact: true })).toBeVisible();
    await expect(entry.getByText(condition, { exact: true })).toBeVisible();
    const image = entry.getByRole("img", { name: condition });
    await expect(image).toBeVisible();
    await expect(image).toHaveText(emoji);
  }
});

test("CA1.4: apresenta erro quando a busca de cidades falha", async ({
  page,
}) => {
  await page.unroute("**/v1/search?**");
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ status: 500 }),
  );

  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Erro ao buscar localização: 500",
  );
});

test("CA2.5: apresenta loading enquanto consulta o clima", async ({ page }) => {
  await page.unroute("**/v1/forecast?**");
  let releaseForecast: () => void = () => {};
  const forecastRelease = new Promise<void>((resolve) => {
    releaseForecast = resolve;
  });
  await page.route("**/v1/forecast?**", async (route) => {
    await forecastRelease;
    await route.fulfill({
      json: forecastFixture,
    });
  });

  const selection = searchAndSelectCity(page);
  await expect(page.getByText("Carregando clima...")).toBeVisible();
  releaseForecast();
  await selection;
  await expect(page.getByLabel("Clima atual para São Paulo")).toBeVisible();
});

test("CA2.6: apresenta erro quando a consulta do clima falha", async ({
  page,
}) => {
  await page.unroute("**/v1/forecast?**");
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({ status: 503 }),
  );

  await searchAndSelectCity(page);

  await expect(page.getByRole("alert")).toHaveText("Erro ao buscar clima: 503");
});
