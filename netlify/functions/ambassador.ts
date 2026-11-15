/** POST /api/ambassador – tar emot en ansökan från sidan "Bli ambassadör". */
import type { Config } from '@netlify/functions';

import { validateAmbassadorInput } from '../../src/shared/ambassadorInput.ts';
import { DbError, rpc } from '../lib/db.ts';
import { sendEmail, shopEmail } from '../lib/email.ts';
import { ambassadorReceiptEmail, ambassadorShopEmail } from '../lib/emailTemplates.ts';
import {
  HttpError,
  handle,
  json,
  readJson,
  requireMethod,
  requireSameOrigin,
} from '../lib/http.ts';
import { enforceRateLimit } from '../lib/rateLimit.ts';

export default handle(async (req, context) => {
  requireMethod(req, 'POST');
  requireSameOrigin(req);

  // 1. Validera och sanera all indata på servern.
  const result = validateAmbassadorInput(await readJson(req));
  if (!result.ok) {
    throw new HttpError(400, 'Kontrollera de markerade fälten.', result.errors);
  }
  // 2. Honeypot ifyllt = robot.
  if (result.data.website !== '') {
    throw new HttpError(400, 'Ansökan kunde inte skickas.');
  }
  // 3. Max antal ansökningar per IP-adress och tidsperiod.
  await enforceRateLimit('ambassador', context.ip);

  // 4. Spara ansökan.
  const { website: _honeypot, acceptTerms: _accepted, ...fields } = result.data;
  try {
    await rpc('create_ambassador_application', { p: fields });
  } catch (error) {
    if (error instanceof DbError && error.code === 'ALREADY_APPLIED') {
      throw new HttpError(409, 'Vi har redan fått din ansökan. Vi hör av oss så snart vi kan!');
    }
    throw error;
  }

  // 5. Kvitto till den som sökt och notis till Tryve, i bakgrunden.
  const shop = shopEmail();
  context.waitUntil(
    Promise.all([
      sendEmail(ambassadorReceiptEmail(result.data)),
      shop === undefined ? Promise.resolve() : sendEmail(ambassadorShopEmail(result.data, shop)),
    ]),
  );

  return json({ ok: true }, { status: 201 });
});

export const config: Config = { path: '/api/ambassador' };
