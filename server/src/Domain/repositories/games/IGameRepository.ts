import { Game } from "../../models/Game";

export interface IGameRepository {
  findAll(): Promise<Game[]>;
  findById(id: number): Promise<Game>;
  create(game: Game): Promise<Game>;
  update(game: Game): Promise<boolean>;
  delete(id: number): Promise<boolean>;
  hasActiveTournaments(id: number): Promise<boolean>;
  countActiveTournaments(id: number): Promise<number>;
}