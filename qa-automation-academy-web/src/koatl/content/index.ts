// Puerta de entrada al contenido pedagógico. No importa Phaser ni React.
//
// Quien necesita una afirmación (la página, para pintar su texto; el cartucho,
// para saber su veredicto) la pide por id. Agregar el contenido de otro
// cartucho es agregar su lista a ALL_CLAIMS.
import type { Claim } from "./claims";
import { PRINCIPLE_CLAIMS } from "./fundamentos/principles";

const ALL_CLAIMS: readonly Claim[] = [...PRINCIPLE_CLAIMS];

const CLAIMS_BY_ID: ReadonlyMap<string, Claim> = new Map(
  ALL_CLAIMS.map((claim) => [claim.id, claim]),
);

/** La afirmación con ese id, o undefined si no existe. */
export function findClaim(id: string): Claim | undefined {
  return CLAIMS_BY_ID.get(id);
}
