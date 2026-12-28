//ora sono rotte finte, quando colleghiamo il backend chiamiamo le api che fanno il fetch delle rotte
//però ci serve questo per farle andare per adesso
import daniImg from "../../assets/dani.png";
import barbaImg from "../../assets/barba.png";
import fedeImg from "../../assets/fede.png";
import joImg from "../../assets/jo.png";

export type StopBadgeColor =
  | "secondary"
  | "primary"
  | "yellow"
  | "coral"
  | "navy";

export type StopLandmarkType =
  | "square"
  | "arch"
  | "basilica"
  | "cathedral"
  | "castle"
  | "campus";

export interface RouteStop {
  id: number;
  order: number;
  shortName: string;
  name: string;
  color: StopBadgeColor;
  landmarkType: StopLandmarkType;
  lat: number;
  lng: number;
  status?: "locked" | "current" | "completed";
}

export interface RouteDetailData {
  id: number;
  imageUrl: string;
  title: string;
  plays: number;
  durationMinutes: number;
  stopsCount: number;
  distanceMeters: number;
  badge?: string;
  area: string;
  provider: string;
  rating: number;
  routeDistanceKm: number;
  stops: RouteStop[];
}

export const MOCK_ROUTES: RouteDetailData[] = [
  {
    id: 1,
    imageUrl: daniImg,
    title: "Tracce di San Nicola",
    area: "Bari Vecchia",
    provider: "InfoPoint Bari",
    rating: 4.8,
    plays: 326,
    durationMinutes: 90,
    stopsCount: 5,
    distanceMeters: 350,
    routeDistanceKm: 2.1,
    badge: "Consigliato",
    stops: [
      {
        id: 1,
        order: 1,
        shortName: "Mercantile",
        name: "Piazza Mercantile",
        color: "secondary",
        landmarkType: "square",
        lat: 41.1268,
        lng: 16.8726,
      },
      {
        id: 2,
        order: 2,
        shortName: "Arco Basso",
        name: "Arco Basso (Via delle Orecchiette)",
        color: "primary",
        landmarkType: "arch",
        lat: 41.1277,
        lng: 16.8686,
      },
      {
        id: 3,
        order: 3,
        shortName: "San Nicola",
        name: "Basilica di San Nicola",
        color: "yellow",
        landmarkType: "basilica",
        lat: 41.1302,
        lng: 16.8703,
      },
      {
        id: 4,
        order: 4,
        shortName: "Cattedrale",
        name: "Cattedrale di San Sabino",
        color: "coral",
        landmarkType: "cathedral",
        lat: 41.1286,
        lng: 16.8687,
      },
      {
        id: 5,
        order: 5,
        shortName: "Castello",
        name: "Castello Normanno-Svevo",
        color: "navy",
        landmarkType: "castle",
        lat: 41.1282,
        lng: 16.8668,
      },
    ],
  },
  {
    id: 2,
    imageUrl: barbaImg,
    title: "Bari Vecchia Segreta",
    area: "Bari Vecchia",
    provider: "InfoPoint Bari",
    rating: 4.6,
    plays: 148,
    durationMinutes: 60,
    stopsCount: 4,
    distanceMeters: 500,
    routeDistanceKm: 1.5,
    stops: [
      {
        id: 1,
        order: 1,
        shortName: "Ferrarese",
        name: "Piazza del Ferrarese",
        color: "secondary",
        landmarkType: "square",
        lat: 41.1257,
        lng: 16.8728,
      },
      {
        id: 2,
        order: 2,
        shortName: "Muraglia",
        name: "Strada della Muraglia",
        color: "primary",
        landmarkType: "arch",
        lat: 41.1279,
        lng: 16.8732,
      },
      {
        id: 3,
        order: 3,
        shortName: "Corte Catapano",
        name: "Corte del Catapano",
        color: "yellow",
        landmarkType: "basilica",
        lat: 41.1297,
        lng: 16.8704,
      },
      {
        id: 4,
        order: 4,
        shortName: "Santa Chiara",
        name: "Bastione Santa Scolastica",
        color: "coral",
        landmarkType: "castle",
        lat: 41.1312,
        lng: 16.8712,
      },
    ],
  },
  {
    id: 3,
    imageUrl: fedeImg,
    title: "Qualcuno si è laureata",
    area: "Campus & Centro",
    provider: "Museo Storico di Bari",
    rating: 5.0,
    plays: 28,
    durationMinutes: 10,
    stopsCount: 2,
    distanceMeters: 1000,
    routeDistanceKm: 0.6,
    stops: [
      {
        id: 1,
        order: 1,
        shortName: "Ateneo",
        name: "Palazzo Ateneo",
        color: "secondary",
        landmarkType: "campus",
        lat: 41.1208,
        lng: 16.8686,
      },
      {
        id: 2,
        order: 2,
        shortName: "Petruzzelli",
        name: "Teatro Petruzzelli",
        color: "primary",
        landmarkType: "cathedral",
        lat: 41.1235,
        lng: 16.8729,
      },
    ],
  },
  {
    id: 4,
    imageUrl: joImg,
    title: "Stai Hackerando Lan Schooles?",
    area: "Politecnico",
    provider: "PoliHack",
    rating: 3.4,
    plays: 156,
    durationMinutes: 14,
    stopsCount: 7,
    distanceMeters: 1500,
    routeDistanceKm: 1.2,
    stops: [
      {
        id: 1,
        order: 1,
        shortName: "Ingresso",
        name: "Ingresso Campus",
        color: "secondary",
        landmarkType: "arch",
        lat: 41.1089,
        lng: 16.8794,
      },
      {
        id: 2,
        order: 2,
        shortName: "Lab 1",
        name: "Laboratorio Informatica",
        color: "primary",
        landmarkType: "campus",
        lat: 41.1093,
        lng: 16.8788,
      },
      {
        id: 3,
        order: 3,
        shortName: "Aula Magna",
        name: "Aula Magna Attilio Alto",
        color: "yellow",
        landmarkType: "campus",
        lat: 41.1096,
        lng: 16.8781,
      },
      {
        id: 4,
        order: 4,
        shortName: "Biblioteca",
        name: "Biblioteca Centrale",
        color: "coral",
        landmarkType: "campus",
        lat: 41.1085,
        lng: 16.8778,
      },
      {
        id: 5,
        order: 5,
        shortName: "Cortile",
        name: "Cortile dei Dipartimenti",
        color: "navy",
        landmarkType: "square",
        lat: 41.1082,
        lng: 16.8789,
      },
      {
        id: 6,
        order: 6,
        shortName: "DEI",
        name: "Dipartimento DEI",
        color: "secondary",
        landmarkType: "campus",
        lat: 41.1079,
        lng: 16.8797,
      },
      {
        id: 7,
        order: 7,
        shortName: "Uscita",
        name: "Piazzetta Finale",
        color: "primary",
        landmarkType: "square",
        lat: 41.1087,
        lng: 16.8802,
      },
    ],
  },
];

export function getRouteById(id: string | number | undefined): RouteDetailData | undefined {
  if (id === undefined) return undefined;
  const numericId = Number(id);
  if (Number.isNaN(numericId)) return undefined;
  return MOCK_ROUTES.find((route) => route.id === numericId);
}
