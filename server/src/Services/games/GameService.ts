import { IGameService } from "../../Domain/services/games/IGameService";
import { IGameRepository } from "../../Domain/repositories/games/IGameRepository";
import { CreateGameDto } from "../../Domain/DTOs/games/CreateGameDto";
import { GameDto } from "../../Domain/DTOs/games/GameDto";
import { Game } from "../../Domain/models/Game";

export class GameService implements IGameService {
  public constructor(private readonly gameRepo: IGameRepository) {}

  private async toDto(game: Game): Promise<GameDto> {
    const activeTournaments = await this.gameRepo.countActiveTournaments(game.id);

    return new GameDto(
      game.id,
      game.name,
      game.logo,
      game.genre,
      game.maxPlayers,
      activeTournaments
    );
  }

  async getAll(): Promise<GameDto[]> {
    const games = await this.gameRepo.findAll();

    return Promise.all(games.map((game) => this.toDto(game)));
  }

  async getById(id: number): Promise<GameDto> {
    const game = await this.gameRepo.findById(id);

    if (game.id === 0) {
      return new GameDto();
    }

    return this.toDto(game);
  }

  async create(dto: CreateGameDto): Promise<GameDto> {
    const game = new Game(
      0,
      dto.name.trim(),
      dto.logo?.trim() ? dto.logo.trim() : null,
      dto.genre.trim(),
      dto.maxPlayers
    );

    const created = await this.gameRepo.create(game);

    if (created.id === 0) {
      return new GameDto();
    }

    return this.toDto(created);
  }

  async update(id: number, dto: CreateGameDto): Promise<boolean> {
    const existing = await this.gameRepo.findById(id);

    if (existing.id === 0) {
      return false;
    }

    const game = new Game(
      id,
      dto.name.trim(),
      dto.logo?.trim() ? dto.logo.trim() : null,
      dto.genre.trim(),
      dto.maxPlayers
    );

    return this.gameRepo.update(game);
  }

  async delete(id: number): Promise<boolean> {
    const existing = await this.gameRepo.findById(id);

    if (existing.id === 0) {
      return false;
    }

    const hasActiveTournaments = await this.gameRepo.hasActiveTournaments(id);

    if (hasActiveTournaments) {
      return false;
    }

    return this.gameRepo.delete(id);
  }
}