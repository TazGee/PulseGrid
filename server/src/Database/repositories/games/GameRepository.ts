import { RowDataPacket, ResultSetHeader } from "mysql2";
import { IGameRepository } from "../../../Domain/repositories/games/IGameRepository"
import { Game } from "../../../Domain/models/Game";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";


export class GameRepository implements IGameRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

   private map(row: RowDataPacket): Game {
        return new Game(
            row.id,
            row.name,
            row.logo ?? null,
            row.genre, 
            row.max_players
        );
   } 

   async findAll(): Promise<Game[]> {
       const res = await this.db.getReadConnection();
       if(!res) return [];

       try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM games ORDER BY id ASC`
      );

      return rows.map((row) => this.map(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("GameRepository", "findAll failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
   }

   async findById(id: number): Promise<Game> {
    const res = await this.db.getReadConnection();
    if (!res) return new Game();

     try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM games WHERE id = ?`,
        [id]
      );

      return rows.length > 0 ? this.map(rows[0]) : new Game();
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("GameRepository", "findById failed", errorDetail);
      return new Game();
    } finally {
      res.conn.release();
    }
   }

     async create(game: Game): Promise<Game> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Game();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO games (name, logo, genre, max_players)
         VALUES (?, ?, ?, ?)`,
        [
          game.name,
          game.logo,
          game.genre,
          game.maxPlayers,
        ]
      );

      if (result.insertId === 0) return new Game();

      return new Game(
        result.insertId,
        game.name,
        game.logo,
        game.genre,
        game.maxPlayers
      );
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("GameRepository", "create failed", errorDetail);
      return new Game();
    } finally {
      res.conn.release();
    }
  }

   async update(game: Game): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE games
         SET name = ?, logo = ?, genre = ?, max_players = ?
         WHERE id = ?`,
        [
          game.name,
          game.logo,
          game.genre,
          game.maxPlayers,
          game.id,
        ]
      );

      return result.affectedRows > 0;
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("GameRepository", "update failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

    async delete(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM games WHERE id = ?`,
        [id]
      );

      return result.affectedRows > 0;
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("GameRepository", "delete failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

   async hasActiveTournaments(id: number): Promise<boolean> {
    const count = await this.countActiveTournaments(id);
    return count > 0;
  }

  async countActiveTournaments(id: number): Promise<number> {
    const res = await this.db.getReadConnection();
    if (!res) return 0;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS count
         FROM tournaments
         WHERE game_id = ?
           AND status IN ('registration_open', 'registration_closed', 'in_progress')`,
        [id]
      );

      return Number(rows[0]?.count ?? 0);
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("GameRepository", "countActiveTournaments failed", errorDetail);
      return 0;
    } finally {
      res.conn.release();
    }
  }
}
