/**
 * Configurazione del server letta dalle variabili d'ambiente.
 * Le regole di gioco (soglie geofence, anticheat) sono qui per avere
 * un'unica fonte di verità: il frontend le riceve da GET /api/config.
 */
const num = (v: string | undefined, d: number) => (v ? Number(v) : d);

export const env = {
  port: num(process.env.PORT, 3000),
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
  /** Tolleranza massima concessa all'accuratezza GPS nelle verifiche server. */
  maxAccuracyToleranceMeters: 35,
  /** Oltre questa accuratezza dichiarata il campione non è affidabile. */
  maxAcceptedAccuracyMeters: 150,
  /** Velocità massima plausibile tra due eventi (pedone + margine bus/bici). */
  maxSpeedMetersPerSecond: 8.5,
  /** Tempo minimo umano per rispondere a una sfida. */
  minAnswerMs: { quiz: 1500, chronology: 2500, detail: 1000, photo: 500 },
  /** Massimo di sfide inviate al minuto per utente. */
  maxChallengesPerMinute: 12,
  maxClockSkewMs: 2 * 60 * 1000,
  maxEventAgeMs: 7 * 24 * 60 * 60 * 1000,
  /** Violazioni dopo le quali l'utente viene segnalato all'ente. */
  flagAfterViolations: 3,
  livesPerRun: 3,
  nearbyRadiusMeters: 3000,
};
