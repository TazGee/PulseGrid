import "dotenv/config";
import express from "express";
import cors from "cors";

import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { DbManager } from "./Database/connection/DbConnectionPool";

import { UserRepository } from "./Database/repositories/users/UserRepository";
import { GameRepository } from "./Database/repositories/games/GameRepository";
import { TeamRepository } from "./Database/repositories/teams/TeamRepository";
import { TournamentRepository } from "./Database/repositories/tournaments/TournamentRepository";
import { MatchRepository } from "./Database/repositories/matches/MatchRepository";
import { AuditRepository } from "./Database/repositories/audit/AuditRepository";
import { UserWatchlistRepository } from "./Database/repositories/userwatchlists/UserWatchlistRepository";

import { AuthService } from "./Services/auth/AuthService";
import { UserService } from "./Services/users/UserService";
import { GameService } from "./Services/games/GameService";
import { TeamService } from "./Services/teams/TeamService";
import { TournamentService } from "./Services/tournaments/TournamentService";
import { MatchService } from "./Services/matches/MatchService";
import { AuditService } from "./Services/audit/AuditService";
import { HealthService } from "./Services/health/HealthService";
import { UserWatchlistService } from "./Services/userwatchlists/UserWatchlistService";

import { AuthController } from "./WebAPI/controllers/AuthController";
import { UserController } from "./WebAPI/controllers/UserController";
import { GameController } from "./WebAPI/controllers/GameControler";
import { TeamController } from "./WebAPI/controllers/TeamController";
import { TournamentController } from "./WebAPI/controllers/TournamentController";
import { MatchController } from "./WebAPI/controllers/MatchControler";
import { AuditController } from "./WebAPI/controllers/AuditController";
import { HealthController } from "./WebAPI/controllers/HealthController";
import { UserWatchlistController } from "./WebAPI/controllers/UserWatchlistController";

export const logger = new ConsoleLoggerService();
export const db = new DbManager(logger);

// Repositories
const userRepo = new UserRepository(db, logger);
const gameRepo = new GameRepository(db, logger);
const teamRepo = new TeamRepository(db, logger);
const tournamentRepo = new TournamentRepository(db, logger);
const matchRepo = new MatchRepository(db, logger);
const auditRepo = new AuditRepository(db, logger);
const userWatchlistRepo = new UserWatchlistRepository(db, logger);

// Services
const authService = new AuthService(userRepo);
const userService = new UserService(userRepo);
const gameService = new GameService(gameRepo);
const teamService = new TeamService(teamRepo, teamRepo, teamRepo, teamRepo, userRepo);
const tournamentService = new TournamentService(tournamentRepo, gameRepo, teamRepo, teamRepo);
const matchService = new MatchService(matchRepo, tournamentRepo, teamRepo, teamRepo);
const auditService = new AuditService(auditRepo);
const healthService = new HealthService(db);
const userWatchlistService = new UserWatchlistService(userWatchlistRepo, tournamentRepo, gameRepo);

// Express
const app = express();

app.use(cors({
  origin: true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

app.use("/api/v1", new AuthController(authService, auditService).getRouter());
app.use("/api/v1", new UserController(userService, auditService).getRouter());
app.use("/api/v1", new AuditController(auditService).getRouter());
app.use("/api/v1", new HealthController(healthService).getRouter());
app.use("/api/v1", new GameController(gameService, auditService).getRouter());
app.use("/api/v1", new TeamController(teamService).getRouter());
app.use("/api/v1", new TournamentController(tournamentService, auditService).getRouter());
app.use("/api/v1", new MatchController(matchService, auditService).getRouter());
app.use("/api/v1", new UserWatchlistController(userWatchlistService, auditService).getRouter());

export default app;