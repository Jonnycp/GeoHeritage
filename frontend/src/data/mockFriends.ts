import { type FriendRequest, type Friend } from "@geoheritage/types";

export const MOCK_FRIENDS: Friend[] = [
  {
    id: "1",
    nickname: "giulia_bari",
    userImageUrl: "#f06565",
    level: 5,
    isPlaying: true,
    currentRouteName: "Il borgo murattiano",
    points: 1105,
  },
  {
    id: "2",
    nickname: "sofi_tavola",
    userImageUrl: "#26b59f",
    level: 6,
    isPlaying: true,
    currentRouteName: "Bari a tavola",
    points: 1240,
  },
  {
    id: "3",
    nickname: "marco99",
    userImageUrl: "#214459",
    level: 3,
    isPlaying: false,
    lastSeenLabel: "Ieri",
    points: 610,
  },
  {
    id: "4",
    nickname: "dave_exp",
    userImageUrl: "#8b72e8",
    level: 4,
    isPlaying: false,
    lastSeenLabel: "3 giorni fa",
    points: 980,
  },
  {
    id: "5",
    nickname: "elena_geo",
    userImageUrl: "#f38b47",
    level: 4,
    isPlaying: false,
    lastSeenLabel: "1 settimana fa",
    points: 820,
  },
];

export const MOCK_REQUESTS: FriendRequest[] = [
  {
    id: "req-101",
    from: {
      id: "101",
      nickname: "dani_petti",
      userImageUrl: "#26b59f",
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
      userImageUrl: "#f06565",
      level: 2,
      points: 490,
    },
    createdAt: "Ieri",
  },
];
