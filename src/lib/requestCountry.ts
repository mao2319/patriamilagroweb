
import { connectionCountry } from "@/lib/countries";

// País del jugador según Vercel (cabecera de la conexión). En local no viene:
// se simula con ?pais=XX y, sin él, es Colombia (igual que la bandera del
// personaje), para que el ranking muestre países al probar.
export function requestCountry(request: Request): string | null {
  return connectionCountry(request);
}
