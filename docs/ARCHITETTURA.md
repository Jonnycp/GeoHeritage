# Architettura

## Backend

L'API segue una struttura a livelli:

1. `backend/src/api/`: rotte Express, autenticazione e validazione degli input con Zod.
2. `backend/src/services/`: regole applicative, autenticazione, authoring e pubblicazione dei percorsi.
3. `backend/src/data/repositories/`: accesso ai dati tramite repository Mongoose.
4. `backend/src/data/models/`: modelli persistiti in MongoDB.

I tipi condivisi tra client e server sono in `types/src/`. Le rotte dell'area ente sono montate sotto `/api/ente`; il middleware verifica sessione, ruolo e approvazione dell'ente. Un percorso può essere salvato come bozza incompleta, mentre `EnteService` verifica tappe, storie e sfide prima della pubblicazione.

I file multimediali caricati passano da `POST /api/ente/media` e vengono salvati nella cartella configurata da `MEDIA_DIR`.

## Frontend ente

`frontend/src/data/api/RestApiClient.ts` centralizza le richieste HTTP; `data/repositories/EnteRepository.ts` espone i casi d'uso dell'area ente. Le pagine non accedono direttamente a `fetch`.

L'editor (`pages/ente/EnteRouteBuilder.tsx`) gestisce i dettagli del percorso, tappe, contenuti narrativi, sfide e finale. MapLibre mostra le tappe e consente di aggiungerle o riposizionarle sulla mappa.

## Mappe e offline

La mappa usa MapLibre GL e lo stile OpenFreeMap senza token Mapbox. In produzione, la PWA memorizza lo stile e le tile già richieste; le mappe già visualizzate possono quindi riaprirsi offline. La cache non equivale ancora al download preventivo di tutte le tile di un percorso: per il primo caricamento o per un'area mai visitata serve la rete.

Il grafico della dashboard è SVG, senza dipendenze aggiuntive.
