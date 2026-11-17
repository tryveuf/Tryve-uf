/** POST /api/survey – tar emot ett svar på marknadsanalysen (/marknadsanalys/). */
import type { Config } from '@netlify/functions';

import { validateSurveyInput } from '../../src/shared/survey.ts';
import { DbError, rpc } from '../lib/db.ts';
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

  // 1. Validera och sanera all indata på servern (samma regler som på sidan).
  const result = validateSurveyInput(await readJson(req));
  if (!result.ok) {
    throw new HttpError(400, 'Kontrollera de markerade frågorna.', result.errors);
  }
  // 2. Honeypot ifyllt = robot.
  if (result.data.website !== '') {
    throw new HttpError(400, 'Svaren kunde inte skickas.');
  }
  // 3. Max antal svar per IP-adress och tidsperiod.
  await enforceRateLimit('survey', context.ip);

  // 4. Spara svaret. Samma e-post kan bara svara en gång.
  try {
    await rpc('create_survey_response', {
      p_email: result.data.email,
      p_answers: result.data.answers,
    });
  } catch (error) {
    if (error instanceof DbError && error.code === 'ALREADY_ANSWERED') {
      throw new HttpError(409, 'Du har redan svarat på marknadsanalysen. Tack för din hjälp!');
    }
    throw error;
  }
  return json({ ok: true }, { status: 201 });
});

export const config: Config = { path: '/api/survey' };
