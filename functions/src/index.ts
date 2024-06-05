/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as sgMail from '@sendgrid/mail';
import * as logger from 'firebase-functions/logger';
import 'dotenv/config';

if (!process.env.SENDGRID_APIKEY) {
  throw new Error('No SENDGRID_APIKEY');
}

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

export const sendMessage = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError(
      'failed-precondition',
      'The function must be ' + 'called while authenticated.'
    );
  }

  const {
    to,
    projectName,
    unitName,
    inspectorName,
    assignerName,
    scheduledDateString,
    address,
  } = request.data;

  sgMail.setApiKey(process.env.SENDGRID_APIKEY!);

  const templateId = 'd-a779839ceb064d83a13f74b4755367c1';

  const msg = {
    to,
    from: 'dev@beshi.tech',
    templateId,
    dynamic_template_data: {
      project_and_unit: `${projectName}, unit ${unitName}`,
      inspector_name: inspectorName,
      assigner_name: assignerName,
      date: scheduledDateString,
      for_unit: `for project ${projectName} unit ${unitName}`,
      address: address,
    },
  };

  logger.info('sendMessage content', msg);

  return sgMail
    .send(msg)
    .then(() => {
      return { success: true };
    })
    .catch((error) => {
      logger.error(error);
      if (error.response) {
        logger.error(error.response.body);
      }
      return { success: false };
    });
});
