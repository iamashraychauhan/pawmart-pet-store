import serverless from 'serverless-http';
import app from '../../server/src/app.js';

const PREFIX = '/.netlify/functions/api';
export const handler = serverless(app, {
  request(req) {
    if (req.url.startsWith(PREFIX)) req.url = '/api' + req.url.slice(PREFIX.length);
  },
});