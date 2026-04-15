# 🌤 MeteoApp — AI-SWE-01

App meteo semplice costruita con JavaScript e l'API gratuita di Open-Meteo.  
Progetto realizzato per il corso **AI-SWE-01**.

---

## Cosa fa l'app

L'utente inserisce il nome di una città e può scegliere tra:

- **☀ Meteo ora** — mostra le condizioni meteorologiche attuali
- **📅 Previsioni 7 giorni** — mostra il meteo corrente + una striscia con i 7 giorni successivi
- **✕ Cancella e riscrivi** — resetta il campo e l'interfaccia

I dati mostrati includono: temperatura in °C, descrizione (es. "Cielo sereno"), velocità del vento, indicazione giorno/notte e risposta JSON completa.

---

## Come funziona (flusso tecnico)

L'app esegue **due chiamate API in sequenza**:

1. **Geocoding API** — converte il nome della città in latitudine e longitudine  
   `https://geocoding-api.open-meteo.com/v1/search?name=Roma`

2. **Forecast API** — usa le coordinate per recuperare i dati meteo  
   `https://api.open-meteo.com/v1/forecast?latitude=41.9&longitude=12.5&current_weather=true`

---

## Struttura del progetto

```
weather-app/
├── index.html   # App completa (HTML + CSS + JavaScript)
├── test.js      # 14 casi di test (unitari, integrazione, casi limite)
└── README.md    # Questo file
```

---

## Come avviare l'app

> ⚠️ L'app deve essere aperta tramite un server locale, non direttamente come file.  
> Aprire `index.html` con doppio click causa errori di rete (CORS).

### Con VS Code + Live Server (consigliato)

1. Installa l'estensione **Live Server** in VS Code
2. Click destro su `index.html` → **"Open with Live Server"**
3. Il browser si apre su `http://127.0.0.1:5500`

### Con Node.js

```bash
npx serve .
```

Poi apri `http://localhost:3000`.

---

## Come eseguire i test

Assicurati di avere **Node.js** installato, poi dal terminale nella cartella del progetto:

```bash
node test.js
```

Output atteso:

```
🔵 TEST UNITARI
  ✅ PASS: wmoIcon(0) restituisce ☀ (cielo sereno)
  ✅ PASS: wmoIcon(95) restituisce ⛈ (temporale)
  ...

🟢 TEST DI INTEGRAZIONE
  ✅ PASS: geocodeCity("Roma") → restituisce lat 41.9028 e lon 12.4964
  ...

🔴 CASI LIMITE
  ✅ PASS: Città inesistente → lancia errore "non trovata"
  ...

─────────────────────────────────────────────
  Risultati: 14 passati, 0 falliti su 14 test
─────────────────────────────────────────────
```

---

## API utilizzate

| API | Descrizione | Licenza |
|-----|-------------|---------|
| [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | Converte città in coordinate | Gratuita, open source |
| [Open-Meteo Forecast](https://open-meteo.com/en/docs) | Dati meteo dalle coordinate | Gratuita, open source |

Nessuna API key richiesta. Nessun dato utente viene salvato o inviato a terze parti.

---

## Sicurezza ed etica

- **Nessuna API key** nel codice — Open-Meteo è completamente gratuita e non richiede autenticazione
- **Nessun dato sensibile** — l'app non raccoglie né memorizza dati dell'utente
- **Codice generato con AI** — tutto il codice prodotto con l'assistenza di Claude (Anthropic) è stato letto, compreso e verificato prima dell'uso
- **Licenza API** — Open-Meteo è rilasciata sotto licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

---

## Tecnologie usate

- HTML5, CSS3, JavaScript (ES6+)
- Fetch API per le chiamate HTTP
- [Open-Meteo](https://open-meteo.com/) per i dati meteorologici
- [Google Fonts](https://fonts.google.com/) — Unbounded, Space Grotesk

---

*AI-SWE-01*
