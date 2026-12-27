import type { LeaderboardEntry } from "@geoheritage/types";

export const MOCK_PLAYERS: LeaderboardEntry[] = [
  {
    rank: 1,
    user: {
      id: "sofia",
      nickname: "Sofia",
      level: 12,
    },
    weeklyPoints: 1240,
    allTimePoints: 4820,
    isFriend: true,
  },
  {
    rank: 2,
    user: {
      id: "giulia",
      nickname: "Giulia",
      level: 10,
    },
    weeklyPoints: 1105,
    allTimePoints: 3910,
    isFriend: true,
  },
  {
    rank: 3,
    user: {
      id: "davide",
      nickname: "Davide",
      level: 11,
    },
    weeklyPoints: 980,
    allTimePoints: 4150,
    isFriend: false,
  },
  {
    rank: 4,
    user: {
      id: "elena",
      nickname: "Elena",
      level: 8,
    },
    weeklyPoints: 820,
    allTimePoints: 2940,
    isFriend: true,
  },
  {
    rank: 5,
    user: {
      id: "luca",
      nickname: "Luca",
      level: 7,
    },
    weeklyPoints: 640,
    allTimePoints: 2480,
    isFriend: true,
  },
  {
    rank: 6,
    user: {
      id: "marco",
      nickname: "Marco",
      level: 8,
    },
    weeklyPoints: 610,
    allTimePoints: 2790,
    isFriend: true,
  },
  {
    rank: 7,
    user: {
      id: "chiara",
      nickname: "Chiara",
      level: 5,
    },
    weeklyPoints: 575,
    allTimePoints: 1860,
    isFriend: false,
  },
  {
    rank: 8,
    user: {
      id: "daniele",
      nickname: "Daniele",
      level: 6,
    },
    weeklyPoints: 490,
    allTimePoints: 2120,
    isFriend: true,
  },
];
