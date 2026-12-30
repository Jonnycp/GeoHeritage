import type { LeaderboardEntry } from "@geoheritage/types";

export const MOCK_PLAYERS: LeaderboardEntry[] = [
  {
    rank: 1,
    user: { id: "sofia", nickname: "Sofia", level: 12 },
    points: 1240,
    isMe: false,
  },
  {
    rank: 2,
    user: { id: "giulia", nickname: "Giulia", level: 10 },
    points: 1105,
    isMe: false,
  },
  {
    rank: 3,
    user: { id: "davide", nickname: "Davide", level: 11 },
    points: 980,
    isMe: false,
  },
  {
    rank: 4,
    user: { id: "elena", nickname: "Elena", level: 8 },
    points: 820,
    isMe: false,
  },
  {
    rank: 5,
    user: { id: "luca", nickname: "Luca", level: 7 },
    points: 640,
    isMe: true,
  },
  {
    rank: 6,
    user: { id: "marco", nickname: "Marco", level: 8 },
    points: 610,
    isMe: false,
  },
  {
    rank: 7,
    user: { id: "chiara", nickname: "Chiara", level: 5 },
    points: 575,
    isMe: false,
  },
  {
    rank: 8,
    user: { id: "daniele", nickname: "Daniele", level: 6 },
    points: 490,
    isMe: false,
  },
];
