import { type FriendRequest, type Friend } from "@geoheritage/types";

export const MOCK_FRIENDS: Friend[] = [
  {
    id: "1",
    nickname: "giulia_bari",
    level: 5,
    isPlaying: true,
    currentRouteTitle: "Il borgo murattiano",
    points: 1105,
  },
  {
    id: "2",
    nickname: "sofi_tavola",
    level: 6,
    isPlaying: true,
    currentRouteTitle: "Bari a tavola",
    points: 1240,
  },
  {
    id: "3",
    nickname: "marco99",
    level: 3,
    isPlaying: false,
    lastSeenAt: "Ieri",
    points: 610,
  },
  {
    id: "4",
    nickname: "dave_exp",
    level: 4,
    isPlaying: false,
    lastSeenAt: "3 giorni fa",
    points: 980,
  },
  {
    id: "5",
    nickname: "elena_geo",
    level: 4,
    isPlaying: false,
    lastSeenAt: "1 settimana fa",
    points: 820,
  },
];

export const MOCK_REQUESTS: FriendRequest[] = [
  {
    id: "req-101",
    from: {
      id: "101",
      nickname: "dani_petti",
      level: 4,
      points: 740,
    },
    createdAt: "2 ore fa",
  },
  {
    id: "req-102",
    from: {
      id: "102",
      nickname: "fede_mk",
      level: 2,
      points: 490,
    },
    createdAt: "Ieri",
  },
];
