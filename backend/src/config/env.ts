export const env = {
  port: Number(process.env.PORT ?? 3000),
  mongoUri: process.env.MONGODB_URI ?? "mongodb://localhost:27017/geoheritage",
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-change-me",
  publicAppUrl: process.env.PUBLIC_APP_URL ?? "http://localhost:5173",
  smtpUrl: process.env.SMTP_URL ?? "",
  mailFrom: process.env.MAIL_FROM ?? "GeoHeritage <no-reply@geoheritage.local>",
  mediaDir: process.env.MEDIA_DIR ?? "./media",
  isProduction: process.env.NODE_ENV === "production",
};
export const gameRules = {
  geofence: { enterMeters: 20, exitMeters: 25, dwellMs: 8000 },
  maxAccuracyToleranceMeters: 35,
  maxAcceptedAccuracyMeters: 150,
  maxSpeedMetersPerSecond: 8.5,
  minAnswerMs: { quiz: 1500, chronology: 2500, detail: 1000, photo: 500 },
  maxChallengesPerMinute: 12,
  maxClockSkewMs: 2 * 60 * 1000,
  maxEventAgeMs: 7 * 24 * 60 * 60 * 1000,
  flagAfterViolations: 3,
  livesPerRun: 3,
  nearbyRadiusMeters: 3000,
};
