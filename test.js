/**
 * CASI DI TEST — MeteoApp AI-SWE-01
 * 
 * Questi test coprono tre categorie:
 *   1. Test Unitari      → verificano singole funzioni in isolamento
 *   2. Test di Integrazione → verificano il flusso completo geocoding → meteo
 *   3. Casi Limite       → input mancanti, città inesistenti, errori API
 *
 * Come eseguire:
 *   1. Apri il terminale nella cartella del progetto
 *   2. Esegui: node test.js
 */

// ─── Utility ────────────────────────────────────────────────────────────────

/**
 * Mini framework di test senza librerie esterne.
 * Stampa PASS o FAIL per ogni test.
 */
let passed = 0;
let failed = 0;

function test(description, fn) {
  try {
    fn();
    console.log(`  ✅ PASS: ${description}`);
    passed++;
  } catch (err) {
    console.log(`  ❌ FAIL: ${description}`);
    console.log(`         → ${err.message}`);
    failed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Asserzione fallita');
}

function assertEqual(actual, expected, message) {
  if (actual !== expected)
    throw new Error(message || `Atteso: ${expected}, ottenuto: ${actual}`);
}

function assertThrowsAsync(fn, expectedMsg) {
  return fn().then(
    () => { throw new Error(`Atteso un errore ma la funzione ha avuto successo`); },
    (err) => {
      if (expectedMsg && !err.message.includes(expectedMsg))
        throw new Error(`Messaggio di errore errato. Atteso: "${expectedMsg}", ottenuto: "${err.message}"`);
    }
  );
}

// ─── Codice dell'app (copiato da index.html per poterlo testare) ─────────────

const WMO = {
  0:'Cielo sereno', 1:'Prevalentemente sereno', 2:'Parzialmente nuvoloso',
  3:'Nuvoloso', 45:'Nebbia', 48:'Nebbia con brina',
  51:'Pioggerella leggera', 61:'Pioggia leggera', 63:'Pioggia moderata',
  71:'Neve leggera', 80:'Rovesci leggeri', 95:'Temporale'
};

function wmoIcon(code) {
  if (code === 0 || code === 1) return '☀';
  if (code === 2 || code === 3) return '⛅';
  if (code === 45 || code === 48) return '🌫';
  if (code >= 51 && code <= 67) return '🌧';
  if (code >= 71 && code <= 77) return '❄';
  if (code >= 80 && code <= 82) return '🌦';
  if (code >= 95 && code <= 99) return '⛈';
  return '🌡'; // codice sconosciuto
}

// Simulazione fetch (mock) — non esegue chiamate reali di rete
function createMockFetch(mockData, shouldFail = false) {
  return async (url) => {
    if (shouldFail) throw new Error('Failed to fetch');
    return {
      ok: true,
      json: async () => mockData
    };
  };
}

async function geocodeCityWithFetch(cityName, fetchFn) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=it&format=json`;
  const res = await fetchFn(url);
  if (!res.ok) throw new Error(`Errore geocoding: ${res.status}`);
  const data = await res.json();
  if (!data.results || data.results.length === 0)
    throw new Error(`Città "${cityName}" non trovata. Controlla il nome e riprova.`);
  const p = data.results[0];
  return { name: p.name, country: p.country || '', lat: p.latitude, lon: p.longitude };
}

async function fetchWeatherWithFetch(lat, lon, fetchFn) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  const res = await fetchFn(url);
  if (!res.ok) throw new Error(`Errore meteo: ${res.status}`);
  const data = await res.json();
  if (!data.current_weather) throw new Error('Dati meteo non disponibili.');
  return data.current_weather;
}

// ─── TEST UNITARI ────────────────────────────────────────────────────────────

console.log('\n🔵 TEST UNITARI\n');

// Test 1 — wmoIcon: codice 0 → sole
test('wmoIcon(0) restituisce ☀ (cielo sereno)', () => {
  assertEqual(wmoIcon(0), '☀', 'Codice 0 deve restituire ☀');
});

// Test 2 — wmoIcon: codice 95 → temporale
test('wmoIcon(95) restituisce ⛈ (temporale)', () => {
  assertEqual(wmoIcon(95), '⛈', 'Codice 95 deve restituire ⛈');
});

// Test 3 — wmoIcon: codice sconosciuto → termometro
test('wmoIcon(999) restituisce 🌡 (codice sconosciuto)', () => {
  assertEqual(wmoIcon(999), '🌡', 'Codice sconosciuto deve restituire 🌡');
});

// Test 4 — WMO: descrizione corretta per codice 3
test('WMO[3] restituisce "Nuvoloso"', () => {
  assertEqual(WMO[3], 'Nuvoloso');
});

// Test 5 — WMO: codice mancante è undefined
test('WMO[999] è undefined (codice non definito)', () => {
  assertEqual(WMO[999], undefined);
});

// Test 6 — Math.round funziona correttamente per la temperatura
test('Math.round(22.7) === 23 (arrotondamento temperatura)', () => {
  assertEqual(Math.round(22.7), 23);
});

// ─── TEST DI INTEGRAZIONE ───────────────────────────────────────────────────

console.log('\n🟢 TEST DI INTEGRAZIONE\n');

const mockGeocodeOk = {
  results: [{ name: 'Roma', country: 'Italy', latitude: 41.9028, longitude: 12.4964 }]
};

const mockWeatherOk = {
  current_weather: { temperature: 22.4, windspeed: 14, weathercode: 1, is_day: 1 }
};

// Test 7 — Geocoding restituisce coordinate corrette per Roma
test('geocodeCity("Roma") → restituisce lat 41.9028 e lon 12.4964', async () => {
  const mockFetch = createMockFetch(mockGeocodeOk);
  const result = await geocodeCityWithFetch('Roma', mockFetch);
  assert(result.lat === 41.9028, `Latitudine errata: ${result.lat}`);
  assert(result.lon === 12.4964, `Longitudine errata: ${result.lon}`);
  assertEqual(result.name, 'Roma');
});

// Test 8 — fetchWeather restituisce temperatura corretta
test('fetchWeather → restituisce temperatura 22.4°C', async () => {
  const mockFetch = createMockFetch(mockWeatherOk);
  const result = await fetchWeatherWithFetch(41.9028, 12.4964, mockFetch);
  assertEqual(result.temperature, 22.4);
  assertEqual(result.weathercode, 1);
});

// Test 9 — Flusso completo: geocoding + meteo
test('Flusso completo geocoding + meteo per "Napoli"', async () => {
  const mockNapoli = {
    results: [{ name: 'Napoli', country: 'Italy', latitude: 40.8522, longitude: 14.2681 }]
  };
  let callCount = 0;
  const mockFetch = async (url) => {
    callCount++;
    // Prima chiamata = geocoding, seconda = meteo
    if (url.includes('geocoding')) return { ok: true, json: async () => mockNapoli };
    return { ok: true, json: async () => mockWeatherOk };
  };
  const location = await geocodeCityWithFetch('Napoli', mockFetch);
  const weather  = await fetchWeatherWithFetch(location.lat, location.lon, mockFetch);
  assert(location.name === 'Napoli', 'Nome città errato');
  assert(weather.temperature === 22.4, 'Temperatura errata');
  assertEqual(callCount, 2, 'Devono essere effettuate esattamente 2 chiamate API');
});

// ─── CASI LIMITE ─────────────────────────────────────────────────────────────

console.log('\n🔴 CASI LIMITE\n');

// Test 10 — Città inesistente (risultati vuoti)
test('Città inesistente → lancia errore "non trovata"', async () => {
  const mockEmpty = { results: [] };
  const mockFetch = createMockFetch(mockEmpty);
  await assertThrowsAsync(
    () => geocodeCityWithFetch('XYZCittàFalsa123', mockFetch),
    'non trovata'
  );
});

// Test 11 — Input stringa vuota
test('Input vuoto "" → lancia errore "non trovata"', async () => {
  const mockEmpty = { results: [] };
  const mockFetch = createMockFetch(mockEmpty);
  await assertThrowsAsync(
    () => geocodeCityWithFetch('', mockFetch),
    'non trovata'
  );
});

// Test 12 — Errore di rete (fetch fallisce)
test('Errore di rete → lancia errore "Failed to fetch"', async () => {
  const mockFetch = createMockFetch(null, true); // simula errore di rete
  await assertThrowsAsync(
    () => geocodeCityWithFetch('Roma', mockFetch),
    'Failed to fetch'
  );
});

// Test 13 — Risposta API meteo senza campo current_weather
test('Risposta API senza current_weather → lancia errore', async () => {
  const mockBadWeather = {}; // risposta malformata
  const mockFetch = createMockFetch(mockBadWeather);
  await assertThrowsAsync(
    () => fetchWeatherWithFetch(41.9, 12.5, mockFetch),
    'non disponibili'
  );
});

// Test 14 — Caratteri speciali nel nome città
test('Città con caratteri speciali "São Paulo" → geocoding non crasha', async () => {
  const mockSP = {
    results: [{ name: 'São Paulo', country: 'Brazil', latitude: -23.5505, longitude: -46.6333 }]
  };
  const mockFetch = createMockFetch(mockSP);
  const result = await geocodeCityWithFetch('São Paulo', mockFetch);
  assertEqual(result.name, 'São Paulo');
});

// ─── Riepilogo ────────────────────────────────────────────────────────────────

// Lasciamo un tick per i test asincroni
setTimeout(() => {
  console.log(`\n${'─'.repeat(45)}`);
  console.log(`  Risultati: ${passed} passati, ${failed} falliti su ${passed + failed} test`);
  console.log(`${'─'.repeat(45)}\n`);
}, 500);
