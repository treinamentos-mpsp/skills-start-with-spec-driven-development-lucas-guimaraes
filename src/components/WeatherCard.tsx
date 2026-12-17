import { formatTemperature } from "../lib/temperature";
import { getWmoDescription, getWmoEmoji } from "../lib/wmo";
import type { WeatherData } from "../types/weather";

interface WeatherCardProps {
  data: WeatherData;
}

export function WeatherCard({ data }: WeatherCardProps) {
  const { location, current, daily } = data;
  const description = getWmoDescription(current.weather_code);

  return (
    <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-lg">
      <section aria-label={`Clima atual para ${location.name}`}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {location.name}
            </h2>
            <p className="text-sm text-gray-500">
              {location.admin1 ? `${location.admin1}, ` : ""}
              {location.country}
            </p>
          </div>
          <span className="text-5xl" role="img" aria-label={description}>
            {getWmoEmoji(current.weather_code)}
          </span>
        </div>

        <div className="mt-4">
          <p className="text-6xl font-light text-gray-800">
            {formatTemperature(current.temperature_2m, "C")}
          </p>
          <p className="mt-1 text-gray-500">
            Sensação: {formatTemperature(current.apparent_temperature, "C")}
          </p>
          <p className="mt-1 text-gray-600">{description}</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-gray-600">
          <p>
            <span className="font-medium">Vento:</span>{" "}
            {Math.round(current.wind_speed_10m)} km/h
          </p>
          <p>
            <span className="font-medium">Umidade:</span>{" "}
            {current.relative_humidity_2m}%
          </p>
        </div>
      </section>

      <section
        className="mt-6 border-t pt-4"
        aria-label={`Previsão de 7 dias para ${location.name}`}
      >
        <h3 className="mb-3 text-lg font-semibold text-gray-800">
          Previsão de 7 dias
        </h3>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {daily.time.map((date, index) => {
            const [, month, day] = date.split("-");
            const condition = getWmoDescription(daily.weather_code[index]);
            return (
              <li
                key={date}
                className="rounded-lg bg-sky-50 p-3 text-center"
                aria-label={`${day}/${month}: máxima ${formatTemperature(daily.temperature_2m_max[index], "C")}, mínima ${formatTemperature(daily.temperature_2m_min[index], "C")}, ${condition}`}
              >
                <time
                  dateTime={date}
                  className="block font-medium text-gray-700"
                >
                  {day}/{month}
                </time>
                <span
                  className="mt-1 block text-2xl"
                  role="img"
                  aria-label={condition}
                >
                  {getWmoEmoji(daily.weather_code[index])}
                </span>
                <p className="mt-1 text-sm text-gray-700">
                  Máx. {formatTemperature(daily.temperature_2m_max[index], "C")}
                </p>
                <p className="text-sm text-gray-600">
                  Mín. {formatTemperature(daily.temperature_2m_min[index], "C")}
                </p>
                <p className="mt-1 text-xs text-gray-500">{condition}</p>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
