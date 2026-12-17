import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { WeatherData } from "../types/weather";
import { WeatherCard } from "./WeatherCard";

const weather: WeatherData = {
  location: {
    id: 1,
    name: "São Paulo",
    latitude: -23.55,
    longitude: -46.63,
    country: "Brasil",
    country_code: "BR",
    admin1: "São Paulo",
  },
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

describe("WeatherCard", () => {
  it("CA2.1-CA2.4: apresenta os dados observáveis do clima atual", () => {
    render(<WeatherCard data={weather} />);

    const card = screen.getByLabelText("Clima atual para São Paulo");
    expect(card).toHaveTextContent("24°C");
    expect(card).toHaveTextContent("Sensação: 25°C");
    expect(card).toHaveTextContent("Principalmente limpo");
    expect(card).toHaveTextContent("Vento: 10 km/h");
    expect(card).toHaveTextContent("Umidade: 62%");
  });

  it("CA5.1-CA5.3: apresenta exatamente sete dias com máximas, mínimas e condições", () => {
    render(<WeatherCard data={weather} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    const entries = within(forecast).getAllByRole("listitem");

    expect(entries).toHaveLength(7);
    const expected = [
      ["18/12", "28°C", "18°C", "Céu limpo", "☀️"],
      ["19/12", "27°C", "17°C", "Principalmente limpo", "🌤️"],
      ["20/12", "26°C", "16°C", "Parcialmente nublado", "⛅"],
      ["21/12", "25°C", "15°C", "Encoberto", "☁️"],
      ["22/12", "29°C", "19°C", "Chuva fraca", "🌧️"],
      ["23/12", "30°C", "20°C", "Tempestade", "⛈️"],
      ["24/12", "24°C", "14°C", "Pancadas leves", "🌦️"],
    ];
    expected.forEach(([date, max, min, condition, emoji], index) => {
      const entry = within(entries[index]);
      expect(entry.getByText(date)).toBeVisible();
      expect(entry.getByText(`Máx. ${max}`)).toBeVisible();
      expect(entry.getByText(`Mín. ${min}`)).toBeVisible();
      expect(entry.getByText(condition)).toBeVisible();
      const image = entry.getByRole("img", { name: condition });
      expect(image).toBeVisible();
      expect(image).toHaveTextContent(emoji);
    });
  });
});
