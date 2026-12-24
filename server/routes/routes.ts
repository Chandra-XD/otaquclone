import { Router } from 'express';
import api from './api.js';

const routes = Router();

routes.use((_, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

routes.get('/', (_, res) => res.status(200).json({ status: 'Ok', message: 'Otakudesu unofficial API, made by rzkfyn with <3' }));
routes.get('/health', (_, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ status: 'Ok', uptime: process.uptime() });
});

routes.use('/v1', (req, res, next) => {
  if (req.method === 'GET') res.setHeader('Cache-Control', 'public, max-age=60');
  next();
}, api);
routes.use((_, res) => res.status(404).json({ status: 'Error', message: 'There\'s nothing here ;_;' }));

export default routes;
