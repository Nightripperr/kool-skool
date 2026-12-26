import { handle } from './handler.js';
// Same public browser key used by the band's site. This endpoint is for guest shoppers.
// The handler verifies the apikey header. Prices and sales permissions come from the server.
const browserKey = 'sb_publishable_HMGv_4YOxNzOZ91iZBnszA_w604Qwsz';
Deno.serve((req: Request) => handle(req, (name: string) => Deno.env.get(name), browserKey));
