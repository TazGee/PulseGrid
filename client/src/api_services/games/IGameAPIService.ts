import type { CreateGameDto } from "../../models/game/GameTypes/CreateGameDto";
import type { GameDto } from "../../models/game/GameTypes/GameDto";
import type { ApiResponse } from "../users/IUsersAPIService";

export interface IGameAPIService {
  getAll(): Promise<ApiResponse<GameDto[]>>;
  getById(id: number): Promise<ApiResponse<GameDto | null>>;
  create(dto: CreateGameDto): Promise<ApiResponse<GameDto | null>>;
  update(id: number, dto: CreateGameDto): Promise<ApiResponse<void>>;
  delete(id: number): Promise<ApiResponse<void>>;
}