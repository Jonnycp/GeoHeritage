import { RestApiClient } from "./data/api/RestApiClient";
import { EnteRepository } from "./data/repositories/EnteRepository";

export const api = new RestApiClient();
export const enteRepository = new EnteRepository(api);
