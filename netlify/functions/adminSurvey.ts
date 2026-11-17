/**
 * GET /api/admin/survey – alla röster i färgomröstningen (kräver inloggning).
 * Demokontot får påhittade svar. Statistiken räknas ut i adminpanelen.
 */
import type { Config } from '@netlify/functions';
import * as v from 'valibot';

import { type AdminSurveyResponse, SurveyResponseSchema } from '../../src/shared/apiTypes.ts';
import { rpc } from '../lib/db.ts';
import { demoSurveyResponses } from '../lib/demoData.ts';
import { handle, json, requireMethod } from '../lib/http.ts';
import { requireSession } from '../lib/session.ts';

export default handle(async (req) => {
  const role = requireSession(req);
  requireMethod(req, 'GET');
  const responses =
    role === 'demo'
      ? demoSurveyResponses()
      : v.parse(v.array(SurveyResponseSchema), await rpc('admin_list_survey_responses'));
  const response: AdminSurveyResponse = { role, responses };
  return json(response);
});

export const config: Config = { path: '/api/admin/survey' };
