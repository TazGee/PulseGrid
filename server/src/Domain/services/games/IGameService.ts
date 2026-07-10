import { CreateGameDto } from "../../DTOs/games/CreateGameDto";
import { GameDto } from "../../DTOs/games/GameDto";

export interface IGameService {
  getAll(): Promise<GameDto[]>;
  getById(id: number): Promise<GameDto>;
  create(dto: CreateGameDto): Promise<GameDto>;
  update(id: number, dto: CreateGameDto): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}