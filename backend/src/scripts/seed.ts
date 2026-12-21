/**
 * Dati demo: un ente approvato (InfoPoint Bari Vecchia), 4 percorsi pubblicati e
 * alcuni giocatori fittizi per popolare classifiche e cruscotto ente.
 *   npm run seed -w backend            (aggiunge i dati se mancano)
 *   npm run seed -w backend -- --reset (svuota il database prima)
 */
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { env } from "../config/env.ts";
import { connectDb, disconnectDb } from "../data/db.ts";
import { UserModel } from "../data/models/User.ts";
import { RouteModel } from "../data/models/Route.ts";
import { QrCodeModel } from "../data/models/Qr.ts";
import { RunModel, ScoreEntryModel } from "../data/models/Run.ts";
import { RouteService } from "../services/RouteService.ts";
import { landmarkSvg } from "./illustrations.ts";
import type { EnteRouteDraft, EnteStopDraft } from "@geoheritage/types";

await connectDb(env.mongoUri);
if (process.argv.includes("--reset")) {
  await mongoose.connection.dropDatabase();
  console.log("Database svuotato.");
}
fs.mkdirSync(env.mediaDir, { recursive: true });

const image = (name: string, type: string, seed = 0) => {
  const file = `demo-${name}.svg`;
  fs.writeFileSync(path.join(env.mediaDir, file), landmarkSvg(type, seed));
  return `/media/${file}`;
};

let ente = await UserModel.findOne({ email: "infopoint@demo.geoheritage.it" });
if (!ente) {
  ente = await UserModel.create({
    email: "infopoint@demo.geoheritage.it",
    nickname: "InfoPoint Bari Vecchia",
    nicknameLower: "infopoint bari vecchia",
    role: "ente",
    avatarSeed: "InfoPoint Bari Vecchia",
    ente: { name: "InfoPoint Bari Vecchia", city: "Bari", address: "Piazza del Ferrarese 29", vatNumber: "01234567890", status: "approved" },
  });
}
if (!(await QrCodeModel.findOne({ code: "BARI-VECCHIA-7F3K" }))) {
  await QrCodeModel.create({ enteId: ente._id, code: "BARI-VECCHIA-7F3K", label: "Banco accoglienza", placement: "Ingresso InfoPoint", isPrimary: true });
  await QrCodeModel.create({ enteId: ente._id, code: "BARI-VALLISA-21AC", label: "Locandina vetrina", placement: "Strada Vallisa" });
  await QrCodeModel.create({ enteId: ente._id, code: "BARI-HOTEL-9B2E", label: "Brochure turistiche", placement: "Distribuite in hotel" });
}

type S = Omit<EnteStopDraft, "card" | "arrivalPoints" | "color" | "imageUrl"> & { year: string; color?: EnteStopDraft["color"] };
const colors: EnteStopDraft["color"][] = ["secondary", "primary", "yellow", "coral", "navy"];
const stop = (s: S, i: number, key: string): EnteStopDraft => {
  const img = image(`${key}-${i + 1}`, s.landmarkType, i);
  return { ...s, color: s.color ?? colors[i % colors.length]!, imageUrl: img, card: { title: s.shortName, imageUrl: img, year: s.year }, arrivalPoints: 30 };
};

const routes: (EnteRouteDraft & { key: string; badge?: string; cover: string })[] = [
  {
    key: "san-nicola",
    cover: "basilica",
    badge: "Consigliato",
    title: "Tracce di San Nicola",
    description: "Un viaggio tra mare e leggenda, sulle orme dei marinai che portarono il Santo a Bari.",
    area: "Bari Vecchia",
    difficulty: "facile",
    durationMinutes: 90,
    finale: {
      type: "chest_boss",
      points: 120,
      bossName: "Il Guardiano del Porto",
      bossQuestions: [
        { question: "Quale città, oltre a Bari, custodisce un'importante tomba del Santo?", options: [{ id: "a", label: "Venezia" }, { id: "b", label: "Myra" }, { id: "c", label: "Napoli" }, { id: "d", label: "Palermo" }], correctOptionId: "b" },
        { question: "In che mese si festeggia San Nicola con la processione a mare?", options: [{ id: "a", label: "Maggio" }, { id: "b", label: "Agosto" }, { id: "c", label: "Dicembre" }, { id: "d", label: "Marzo" }], correctOptionId: "a" },
      ],
    },
    stops: [
      { name: "Piazza Mercantile", shortName: "Mercantile", landmarkType: "square", lat: 41.12678, lng: 16.87264, year: "XIII sec.",
        story: { title: "Il cuore dei mercanti", text: "Per secoli Piazza Mercantile è stata il centro degli affari di Bari: qui si contrattavano grano, olio e stoffe arrivati dal porto.\n\nAl centro della piazza c'è la Colonna della Giustizia, dove un tempo venivano esposti i debitori insolventi.", funFact: "Lo sapevi? Ancora oggi c'è chi, per scherzo, si siede sulla colonna per 'scontare' i propri debiti!" },
        challenges: [{ type: "quiz", points: 50, question: "Chi veniva esposto alla Colonna della Giustizia?", options: [{ id: "a", label: "I debitori insolventi" }, { id: "b", label: "I pescatori più bravi" }, { id: "c", label: "I nuovi sposi" }, { id: "d", label: "I mercanti stranieri" }], correctOptionId: "a", timeLimitSeconds: 20, explanation: { title: "Erano i debitori!", text: "Chi non pagava i debiti veniva legato alla colonna, esposto alla vergogna pubblica." }, mascotHint: "Pensa alla parola 'giustizia'…" }] },
      { name: "Arco Basso (Strada delle Orecchiette)", shortName: "Arco Basso", landmarkType: "arch", lat: 41.12773, lng: 16.86862, year: "XII sec.",
        story: { title: "Le mani che fanno le orecchiette", text: "Sotto l'Arco Basso le signore di Bari Vecchia preparano a mano le orecchiette, stese ad asciugare su grandi tavole di legno davanti alle case.\n\nÈ una tradizione tramandata di madre in figlia da generazioni.", funFact: "Per fare un'orecchietta basta un coltello senza punta e un colpo di pollice!" },
        challenges: [{ type: "detail", points: 50, instruction: "Cerca una tavola con le orecchiette ad asciugare e inquadrala!", viewfinderHint: "Centra la tavola nel mirino", referenceImageUrl: image("detail-orecchiette", "arch", 4), similarityThreshold: 0.5, mascotHint: "Occhio aperto!" }] },
      { name: "Basilica di San Nicola", shortName: "Basilica", landmarkType: "basilica", lat: 41.13018, lng: 16.87029, year: "1087",
        story: { title: "Il marinaio che arrivò dal mare", text: "Nel 1087 sessanta marinai baresi portarono a Bari le ossa di San Nicola, prese a Myra. Per custodirle fu costruita questa basilica: un modello del romanico pugliese.", funFact: "Ogni anno a maggio la statua del Santo viene portata in processione sul mare.", audioDurationSeconds: 45 },
        challenges: [
          { type: "quiz", points: 50, question: "In che anno i marinai baresi portarono a Bari le ossa di San Nicola?", options: [{ id: "a", label: "1087" }, { id: "b", label: "1187" }, { id: "c", label: "987" }, { id: "d", label: "1287" }], correctOptionId: "a", timeLimitSeconds: 18, explanation: { title: "Era il 1087!", text: "Sessanta marinai salparono da Bari verso Myra e tornarono con le reliquie del Santo." }, mascotHint: "Ricordi il marinaio? Fidati dell'istinto!" },
          { type: "photo", points: 30, instruction: "Scatta una foto ricordo davanti alla facciata della Basilica!" },
        ] },
      { name: "Cattedrale di San Sabino", shortName: "Cattedrale", landmarkType: "cathedral", lat: 41.12857, lng: 16.86868, year: "1170",
        story: { title: "La cattedrale rinata", text: "Distrutta nel 1156 da Guglielmo il Malo, la cattedrale fu ricostruita a partire dal 1170. Il suo rosone è tra i più belli della Puglia.", funFact: "Nella cripta è custodita l'icona della Madonna Odegitria, patrona di Bari." },
        challenges: [{ type: "chronology", points: 60, instruction: "Metti in ordine questi eventi, dal più antico al più recente.", items: [{ id: "a", label: "Le reliquie di San Nicola arrivano a Bari" }, { id: "b", label: "Guglielmo il Malo distrugge Bari" }, { id: "c", label: "Inizia la ricostruzione della Cattedrale" }, { id: "d", label: "Federico II restaura il Castello" }], mascotHint: "Parti dal Santo…" }] },
      { name: "Castello Normanno-Svevo", shortName: "Castello", landmarkType: "castle", lat: 41.12822, lng: 16.86676, year: "1233",
        story: { title: "La fortezza dell'imperatore", text: "Costruito dai Normanni, il castello fu ricostruito nel 1233 da Federico II di Svevia. Più tardi Isabella d'Aragona e Bona Sforza lo trasformarono in una residenza rinascimentale.", funFact: "Nel castello si possono vedere i calchi di molte sculture romaniche pugliesi." },
        challenges: [{ type: "quiz", points: 50, question: "Quale imperatore ricostruì il castello nel 1233?", options: [{ id: "a", label: "Carlo Magno" }, { id: "b", label: "Federico II" }, { id: "c", label: "Napoleone" }, { id: "d", label: "Augusto" }], correctOptionId: "b", timeLimitSeconds: 20, explanation: { title: "Federico II!", text: "Lo 'stupor mundi' amava la Puglia e la riempì di castelli." } }] },
    ].map((s, i) => stop(s as S, i, "san-nicola")),
  },
  {
    key: "segreta",
    cover: "arch",
    title: "Bari Vecchia segreta",
    description: "Vicoli, bastioni e corti nascoste: la città vecchia che pochi conoscono.",
    area: "Bari Vecchia",
    difficulty: "media",
    durationMinutes: 60,
    finale: { type: "chest", points: 100 },
    stops: [
      { name: "Piazza del Ferrarese", shortName: "Ferrarese", landmarkType: "square", lat: 41.12572, lng: 16.87282, year: "XVII sec.",
        story: { title: "Il mercante venuto dal nord", text: "La piazza prende il nome da Stefano Ferrarese, mercante di Ferrara che qui aprì la sua bottega. Sotto il vetro si vede un tratto dell'antica via Traiana.", funFact: "La strada romana sotto la piazza collegava Benevento a Brindisi!" },
        challenges: [{ type: "quiz", points: 50, question: "Che strada romana si vede sotto la piazza?", options: [{ id: "a", label: "Via Appia" }, { id: "b", label: "Via Traiana" }, { id: "c", label: "Via Emilia" }, { id: "d", label: "Via Aurelia" }], correctOptionId: "b", timeLimitSeconds: 20 }] },
      { name: "Muraglia", shortName: "Muraglia", landmarkType: "arch", lat: 41.12792, lng: 16.87321, year: "XVI sec.",
        story: { title: "Le mura sul mare", text: "La Muraglia è l'antica cinta muraria che proteggeva Bari dal mare. Oggi è una passeggiata panoramica sul lungomare.", funFact: "Dalla Muraglia nelle giornate limpide si vede tutto il porto." },
        challenges: [{ type: "photo", points: 40, instruction: "Scatta una foto del mare dalla Muraglia!" }] },
      { name: "Corte del Catapano", shortName: "Catapano", landmarkType: "basilica", lat: 41.12972, lng: 16.87043, year: "X sec.",
        story: { title: "Il governatore bizantino", text: "Qui sorgeva il palazzo del Catapano, il governatore bizantino dell'Italia meridionale. Bari era allora la capitale del Catepanato d'Italia.", funFact: "Sulle rovine della corte del Catapano fu poi costruita la Basilica di San Nicola." },
        challenges: [{ type: "quiz", points: 50, question: "Chi era il Catapano?", options: [{ id: "a", label: "Un pescatore" }, { id: "b", label: "Un governatore bizantino" }, { id: "c", label: "Un vescovo" }, { id: "d", label: "Un pirata" }], correctOptionId: "b", timeLimitSeconds: 20 }] },
      { name: "Bastione di Santa Scolastica", shortName: "Bastione", landmarkType: "castle", lat: 41.13118, lng: 16.87122, year: "XVI sec.",
        story: { title: "La punta della città", text: "Il bastione di Santa Scolastica difendeva la punta di Bari Vecchia. Oggi ospita il museo archeologico.", funFact: "Dentro il bastione sono stati trovati resti dell'età del bronzo." },
        challenges: [{ type: "quiz", points: 50, question: "Cosa ospita oggi il bastione?", options: [{ id: "a", label: "Un museo archeologico" }, { id: "b", label: "Un mercato del pesce" }, { id: "c", label: "Una scuola" }, { id: "d", label: "Un faro" }], correctOptionId: "a", timeLimitSeconds: 20 }] },
    ].map((s, i) => stop(s as S, i, "segreta")),
  },
  {
    key: "murattiano",
    cover: "cathedral",
    title: "Il borgo murattiano",
    description: "La Bari ottocentesca a scacchiera, tra teatri, università e caffè storici.",
    area: "Murat",
    difficulty: "facile",
    durationMinutes: 50,
    finale: { type: "boss", points: 100, bossName: "Il Custode del Teatro", bossQuestions: [{ question: "Chi fondò il borgo nuovo di Bari nel 1813?", options: [{ id: "a", label: "Gioacchino Murat" }, { id: "b", label: "Garibaldi" }, { id: "c", label: "Federico II" }, { id: "d", label: "Ferdinando IV" }], correctOptionId: "a" }] },
    stops: [
      { name: "Teatro Petruzzelli", shortName: "Petruzzelli", landmarkType: "cathedral", lat: 41.12354, lng: 16.87292, year: "1903",
        story: { title: "Il teatro rinato dalle fiamme", text: "Inaugurato nel 1903, il Petruzzelli è uno dei teatri più grandi d'Italia. Distrutto da un incendio nel 1991, è stato riaperto nel 2009.", funFact: "Il teatro porta il nome dei fratelli Petruzzelli, commercianti di Trieste." },
        challenges: [{ type: "quiz", points: 50, question: "In che anno il Petruzzelli fu distrutto da un incendio?", options: [{ id: "a", label: "1943" }, { id: "b", label: "1991" }, { id: "c", label: "2009" }, { id: "d", label: "1903" }], correctOptionId: "b", timeLimitSeconds: 20 }] },
      { name: "Piazza Umberto I", shortName: "Umberto", landmarkType: "square", lat: 41.12093, lng: 16.86945, year: "1868",
        story: { title: "Il giardino della città", text: "Piazza Umberto è il grande giardino davanti all'Ateneo, punto d'incontro di studenti e famiglie.", funFact: "Al centro della piazza c'è la statua di Umberto I." },
        challenges: [{ type: "photo", points: 30, instruction: "Fai una foto alla statua al centro della piazza!" }] },
      { name: "Palazzo Ateneo", shortName: "Ateneo", landmarkType: "campus", lat: 41.12077, lng: 16.86862, year: "1868",
        story: { title: "La casa del sapere", text: "Il Palazzo Ateneo è la sede storica dell'Università di Bari, intitolata ad Aldo Moro.", funFact: "Dentro il palazzo ci sono anche musei di scienze naturali." },
        challenges: [{ type: "quiz", points: 50, question: "A chi è intitolata l'Università di Bari?", options: [{ id: "a", label: "Aldo Moro" }, { id: "b", label: "Dante Alighieri" }, { id: "c", label: "Giuseppe Verdi" }, { id: "d", label: "Niccolò Piccinni" }], correctOptionId: "a", timeLimitSeconds: 20 }] },
    ].map((s, i) => stop(s as S, i, "murattiano")),
  },
  {
    key: "campus",
    cover: "campus",
    title: "Giro del Campus (prova)",
    description: "Percorso breve per provare il gioco al Politecnico.",
    area: "Politecnico",
    difficulty: "facile",
    durationMinutes: 20,
    finale: { type: "chest", points: 60 },
    stops: [
      { name: "Ingresso Campus", shortName: "Ingresso", landmarkType: "arch", lat: 41.1089, lng: 16.8794, year: "1990",
        story: { title: "Benvenuti al campus", text: "Il campus universitario Ernesto Quagliariello ospita il Politecnico e diversi dipartimenti dell'Università.", funFact: "Il campus è intitolato a Ernesto Quagliariello, biochimico barese." },
        challenges: [{ type: "quiz", points: 40, question: "A chi è intitolato il campus?", options: [{ id: "a", label: "Ernesto Quagliariello" }, { id: "b", label: "Aldo Moro" }, { id: "c", label: "Enrico Fermi" }], correctOptionId: "a", timeLimitSeconds: 20 }] },
      { name: "Biblioteca Centrale", shortName: "Biblioteca", landmarkType: "campus", lat: 41.1085, lng: 16.8778, year: "2000",
        story: { title: "Silenzio, si studia", text: "La biblioteca è il rifugio degli studenti nei giorni di esame.", funFact: "Qui si trovano migliaia di volumi tecnici." },
        challenges: [{ type: "photo", points: 30, instruction: "Scatta una foto ricordo all'ingresso della biblioteca!" }] },
      { name: "Dipartimento DEI", shortName: "DEI", landmarkType: "campus", lat: 41.1079, lng: 16.8797, year: "2010",
        story: { title: "Dove nasce il codice", text: "Il Dipartimento di Ingegneria Elettrica e dell'Informazione è dove è nato GeoHeritage!", funFact: "Questo percorso è stato scritto proprio qui." },
        challenges: [{ type: "quiz", points: 40, question: "Cosa significa la sigla DEI?", options: [{ id: "a", label: "Dipartimento di Ingegneria Elettrica e dell'Informazione" }, { id: "b", label: "Direzione Edifici Interni" }, { id: "c", label: "Dipartimento di Economia Internazionale" }], correctOptionId: "a", timeLimitSeconds: 20 }] },
    ].map((s, i) => stop(s as S, i, "campus")),
  },
];

for (const r of routes) {
  if (await RouteModel.findOne({ enteId: ente._id, title: r.title })) continue;
  const { key, badge, cover, ...draft } = r;
  const data = RouteService.fromDraft({ ...draft, imageUrl: image(`${key}-cover`, cover) });
  await RouteModel.create({ ...(data as Record<string, unknown>), enteId: ente._id, badge, answerSalt: RouteService.newSalt(), status: "published", publishedAt: new Date() });
  console.log(`Percorso creato: ${r.title}`);
}

// Giocatori demo per classifiche e cruscotto.
const demo = [["Sofia", 1240], ["Giulia", 1105], ["Davide", 980], ["Elena", 820], ["Marco", 610], ["Chiara", 575]] as const;
const main = await RouteModel.findOne({ title: "Tracce di San Nicola" });
const qr = await QrCodeModel.findOne({ code: "BARI-VECCHIA-7F3K" });
for (const [i, [name, points]] of demo.entries()) {
  if (await UserModel.findOne({ nicknameLower: name.toLowerCase() })) continue;
  const u = await UserModel.create({ email: `${name.toLowerCase()}@demo.geoheritage.it`, nickname: name, nicknameLower: name.toLowerCase(), avatarSeed: name, xp: points, totalPoints: points, homeEnteId: ente._id, homeQrCodeId: qr?._id });
  if (main) {
    const started = new Date(Date.now() - (i % 6) * 24 * 3600 * 1000 - 3 * 3600 * 1000);
    await RunModel.create({ _id: crypto.randomUUID(), userId: u._id, routeId: main._id, enteId: ente._id, status: i < 4 ? "completed" : "in_progress", startedAt: started, finishedAt: i < 4 ? new Date(started.getTime() + 84 * 60 * 1000) : undefined, completedStopIds: main.stops.slice(0, i < 4 ? 5 : 2).map((s) => s.id), points, rating: i < 4 ? 5 - (i % 2) : undefined, lastEventAt: started });
    await ScoreEntryModel.create({ userId: u._id, points, enteId: ente._id, createdAt: started });
    await RouteModel.updateOne({ _id: main._id }, { $inc: { plays: 1, ...(i < 4 ? { completions: 1, ratingSum: 5 - (i % 2), ratingsCount: 1 } : {}) } });
  }
}
console.log("Seed completato. Ente demo: infopoint@demo.geoheritage.it · QR: BARI-VECCHIA-7F3K");
await disconnectDb();
