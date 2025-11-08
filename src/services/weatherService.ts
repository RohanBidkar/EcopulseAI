export interface WeatherData {
  temperature: number;
  humidity: number;
  condition: string;
  season: 'spring' | 'summer' | 'fall' | 'winter';
}

export async function getWeatherData(lat: number, lon: number): Promise<WeatherData | null> {
  try {
    const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
    if (!apiKey) return null;

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    );
    
    if (!response.ok) return null;
    
    const data = await response.json();
    
    return {
      temperature: Math.round(data.main.temp),
      humidity: data.main.humidity,
      condition: data.weather[0].main,
      season: getCurrentSeason()
    };
  } catch (error) {
    console.error('Weather fetch failed:', error);
    return null;
  }
}

function getCurrentSeason(): 'spring' | 'summer' | 'fall' | 'winter' {
  const month = new Date().getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'fall';
  return 'winter';
}

export function getWeatherImpactFactor(weather: WeatherData): number {
  if (weather.temperature > 30 || weather.temperature < 10) return 1.3;
  if (weather.temperature > 25 || weather.temperature < 15) return 1.15;
  return 1.0;
}
