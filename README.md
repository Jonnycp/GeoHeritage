# GeoHeritage

Applicazione location-based per raccontare il patrimonio culturale attraverso percorsi e sfide. Il repository è organizzato in tre workspace npm:

| Workspace | Responsabilità |
|---|---|
| `types/` | Tipi di dominio condivisi tra client e server |
| `backend/` | API REST Express, MongoDB/Mongoose, autenticazione OTP e servizi |
| `frontend/` | App React/Vite e area desktop per gli enti |

Per i dettagli sui livelli del backend e sulla cache MapLibre, consulta [docs/ARCHITETTURA.md](docs/ARCHITETTURA.md).

## Test locale nel browser

Per avviare l'app in sviluppo servono Node.js 22, npm e Docker. I comandi seguenti
vanno eseguiti dalla cartella principale del repository.

### 1. Installa le dipendenze e configura l'API

```bash
npm ci
cp backend/.env.example backend/.env
```

Se `backend/.env` esiste già, non sovrascriverlo. Aprilo e sostituisci
`JWT_SECRET` con una stringa lunga e casuale.
Il file `.env` è locale e non va condiviso o committato.

### 2. Avvia MongoDB

Con Docker:

```bash
docker run -d --name geoheritage-mongo \
  -p 27017:27017 \
  -v geoheritage-mongo-data:/data/db \
  mongo:8
```

Se il container esiste già, avvialo invece di crearne un altro:

```bash
docker start geoheritage-mongo
```

### 3. Avvia backend e frontend

Apri due terminali nella cartella del repository. Nel primo avvia l'API:

```bash
npm run dev:api
```

Nel secondo avvia il frontend:

```bash
npm run dev:frontend
```

Apri `http://localhost:5173`. Vite inoltra le richieste `/api` e `/media`
all'API su `http://localhost:3000`; lascia quindi entrambi i terminali aperti.

### 4. Carica i dati demo e prova l'area enti

Con MongoDB e API attivi, esegui una volta:

```bash
npm run seed
```

Il seed aggiunge i dati demo senza svuotare il database. Per accedere, apri
`http://localhost:5173/ente/login` e usa `infopoint@demo.geoheritage.it`.
Senza un server SMTP configurato, il codice OTP a 6 cifre viene stampato nel
terminale dell'API.

Dopo l'accesso puoi provare la dashboard, i QR e la creazione di un percorso:
compila i dati, aggiungi tappe e sfide, salva la bozza e verifica che sia ancora
presente dopo aver ricaricato la pagina. La mappa usa MapLibre; il primo
caricamento delle mappe richiede una connessione Internet.

> **Attenzione:** `npm run seed -- --reset` elimina tutti i dati del database
> configurato prima di ricreare quelli demo. Usalo solo su un database locale
> sacrificabile; per il normale test usa `npm run seed` senza `--reset`.

### Problemi comuni

- **La porta 5173 è già occupata / Vite segnala un altro processo:** non avviare
  una seconda istanza con `--bypass-lock`. Interrompi con `Ctrl+C` il vecchio
  frontend nel terminale in cui gira, poi rilancia `npm run dev:frontend`.
  Se non trovi quel terminale, controlla il processo con
  `lsof -nP -iTCP:5173 -sTCP:LISTEN` e `ps -p <PID> -o command=`; termina solo
  il PID che corrisponde al Vite di questo repository, poi riprova.
- **Le chiamate API restituiscono 502:** verifica che l'API sia ancora attiva
  nel primo terminale e risponda su `http://localhost:3000/api/config`, poi
  riavvia Vite dopo aver liberato la porta 5173.
- **MongoDB non parte perché la porta 27017 è occupata:** controlla se esiste
  già un container MongoDB (`docker ps -a`) e avvialo, oppure configura
  `MONGODB_URI` in `backend/.env` per usare un'altra istanza.

Per interrompere i servizi, usa `Ctrl+C` nei rispettivi terminali; il container
MongoDB può restare attivo e conserva i dati nel volume Docker.

## Registrazione enti

Dalla pagina `http://localhost:5173/ente/login` un nuovo ente può registrarsi
con email e OTP; l'account resta in attesa di approvazione. Dopo l'approvazione,
l'ente può creare bozze, caricare media e pubblicare percorsi.

Comandi amministrativi:

```bash
npm run ente -- list pending
npm run ente -- approve info@comune.it
npm run ente -- reject info@comune.it "Dati non verificabili"
```

Per dati di prova, con MongoDB attivo, esegui `npm run seed`.

## Controlli e Docker

```bash
npm run typecheck
npm test
npm run lint -w frontend
```

Per la build/container:

```bash
JWT_SECRET="$(openssl rand -hex 32)" docker compose up --build -d
```

L'app risponde su `http://localhost:8080`. In produzione configura `PUBLIC_APP_URL`, `JWT_SECRET` e SMTP; per usare GPS, fotocamera e Service Worker dai telefoni serve HTTPS.
