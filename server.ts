import express, { type NextFunction, type Request, type Response } from 'express';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkoutService,
  CheckoutError,
  cookieNameForProject,
  projectDirectory,
  projectIndexExists,
  validEmail,
  validProjectId,
} from './grey-fx/checkout/checkout-service.js';
import type { ProjectId } from './grey-fx/surprise-service/purchase-model.js';
import { SurpriseService, HttpError } from './grey-fx/surprise-service/surprise-service.js';

const app = express();
const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'grey-fx', 'grey-fx-app', 'dist');
app.set('trust proxy', 1);

const service = SurpriseService.from();
const token = (req: Request) => req.header('x-edit-token') || undefined;
const paidAccessRequired = () => process.env.REQUIRE_PAID_ACCESS === 'true';
const requireDatabase = (_req: Request, res: Response, next: NextFunction) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      message: 'Surprise storage is unavailable because the database is not connected. Configure MONGO_URL in Render.',
    });
    return;
  }
  next();
};
const readCookie = (req: Request, name: string) => {
  const cookies = req.header('cookie') || '';
  for (const part of cookies.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
};
const requireProjectAccess = (projectId: ProjectId) => async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      res.status(503).send('Project access verification is temporarily unavailable.');
      return;
    }
    const accessToken = readCookie(req, cookieNameForProject(projectId));
    if (!accessToken || !(await checkoutService.authorizeAccess(projectId, accessToken))) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(403).send('Purchase access is required to open this project.');
      return;
    }
    next();
  } catch (error) {
    next(error);
  }
};
const wrap =
  (handler: (req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response) => {
    try {
      const result = await handler(req, res);
      if (!res.headersSent) res.json(result);
    } catch (error) {
      const status = error instanceof HttpError || error instanceof CheckoutError ? error.status : 500;
      if (status === 500) console.error(error);
      res.status(status).json({
        message: error instanceof Error ? error.message : 'Unexpected error',
      });
    }
  };

const storefrontOrigin = () => process.env.STOREFRONT_ORIGIN?.replace(/\/+$/, '');
const checkoutCors = (req: Request, res: Response, next: NextFunction) => {
  const origin = req.header('origin');
  const allowedOrigin = storefrontOrigin();
  if (!allowedOrigin) {
    res.status(503).json({ message: 'Checkout is not ready: configure STOREFRONT_ORIGIN on the server.' });
    return;
  }
  if (origin && allowedOrigin && origin.replace(/\/+$/, '') !== allowedOrigin) {
    res.status(403).json({ message: 'This checkout origin is not allowed.' });
    return;
  }
  if (origin && allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
};

const orderRequests = new Map<string, { count: number; resetAt: number }>();
const limitOrderRequests = (req: Request, res: Response, next: NextFunction) => {
  const now = Date.now();
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const window = orderRequests.get(ip);
  if (!window || window.resetAt <= now) {
    if (orderRequests.size > 10000) {
      for (const [key, value] of orderRequests) {
        if (value.resetAt <= now) orderRequests.delete(key);
      }
    }
    if (!orderRequests.has(ip) && orderRequests.size >= 10000) {
      res.status(429).json({ message: 'Checkout is temporarily busy. Please try again later.' });
      return;
    }
    orderRequests.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    next();
    return;
  }
  if (window.count >= 10) {
    res.status(429).json({ message: 'Too many checkout attempts. Please wait and try again.' });
    return;
  }
  window.count += 1;
  next();
};

app.get('/health', (_req, res) => res.json({ ok: true }));
app.post(
  '/checkout/webhooks/razorpay',
  express.raw({ type: 'application/json', limit: '1mb' }),
  async (req, res) => {
    try {
      if (!Buffer.isBuffer(req.body)) throw new CheckoutError(400, 'Payment webhook body is invalid.');
      const result = await checkoutService.handleWebhook(req.body, req.header('x-razorpay-signature'));
      res.json(result);
    } catch (error) {
      const status = error instanceof CheckoutError ? error.status : 500;
      if (status === 500) console.error('Payment webhook processing failed', error);
      res.status(status).json({ message: error instanceof Error ? error.message : 'Unexpected error' });
    }
  }
);
app.use('/checkout', express.json({ limit: '16kb' }));
app.use(express.json({ limit: '12mb' }));

app.options('/checkout/*path', checkoutCors);
app.post('/checkout/orders', checkoutCors, limitOrderRequests, requireDatabase, wrap(async (req) => {
  const projectId = req.body?.projectId;
  const email = req.body?.email;
  if (!validProjectId(projectId)) throw new CheckoutError(400, 'Choose a valid project.');
  if (!validEmail(email)) throw new CheckoutError(400, 'Enter a valid email address.');
  return checkoutService.createOrder(projectId, email.trim().toLowerCase(), root);
}));
app.post('/checkout/verify', checkoutCors, requireDatabase, wrap(async (req) => {
  const { orderId, paymentId, signature } = req.body || {};
  if (
    typeof orderId !== 'string' ||
    typeof paymentId !== 'string' ||
    typeof signature !== 'string' ||
    !orderId ||
    !paymentId ||
    !signature
  ) {
    throw new CheckoutError(400, 'Payment verification details are incomplete.');
  }
  return checkoutService.verifyPayment({ orderId, paymentId, signature });
}));
app.get('/checkout/access/:projectId/:accessToken', requireDatabase, async (req, res, next) => {
  try {
    const projectId = req.params.projectId;
    const accessToken = req.params.accessToken;
    if (!validProjectId(projectId) || !(await checkoutService.authorizeAccess(projectId, accessToken))) {
      res.status(404).send('This project access link is invalid.');
      return;
    }
    if (!projectIndexExists(root, projectId)) {
      res.status(503).send('This project is temporarily unavailable.');
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.cookie(cookieNameForProject(projectId), accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    res.redirect(302, `/projects/${projectId}/`);
  } catch (error) {
    next(error);
  }
});

app.use('/surprise-service', (req, res, next) => {
  if (!paidAccessRequired()) return next();
  return requireProjectAccess('christmas-1')(req, res, next);
});
app.use('/surprise-service', requireDatabase);
app.post('/surprise-service/surprises', wrap((req) => service.create(req.body?.experience)));
app.get('/surprise-service/surprises/:id', wrap((req) => service.get(String(req.params.id), token(req))));
app.put('/surprise-service/surprises/:id', wrap((req) =>
  service.update(String(req.params.id), token(req), req.body || {})));
app.post('/surprise-service/surprises/:id/publish', wrap((req) =>
  service.publish(String(req.params.id), token(req))));
app.delete('/surprise-service/surprises/:id', wrap((req) =>
  service.remove(String(req.params.id), token(req))));
app.post('/surprise-service/surprises/:id/secret', wrap((req) =>
  service.unlockSecret(String(req.params.id), req.body?.password, token(req))));
app.post('/surprise-service/photos', wrap((req) => service.savePhoto(req.body?.dataUrl)));
app.get('/surprise-service/photos/:id', wrap(async (req, res) => {
  const photo = await service.getPhoto(String(req.params.id));
  res.setHeader('Content-Type', photo.contentType);
  res.setHeader(
    'Cache-Control',
    paidAccessRequired() ? 'private, no-store' : 'public, max-age=31536000, immutable'
  );
  res.end(photo.data);
}));

for (const projectId of ['christmas-1', 'christmas-2', 'christmas-3'] as const) {
  const directory = projectDirectory(root, projectId);
  const preventSharedCaching = (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  };
  app.use(
    `/projects/${projectId}`,
    requireProjectAccess(projectId),
    preventSharedCaching,
    express.static(directory, {
      index: 'index.html',
      setHeaders: (res) => res.setHeader('Cache-Control', 'private, no-store'),
    })
  );
  app.use(`/projects/${projectId}`, requireProjectAccess(projectId), preventSharedCaching, (req, res) => {
    if (path.extname(req.path)) {
      res.status(404).send('Project asset not found.');
      return;
    }
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(directory, 'index.html'));
  });
}

app.use(
  '/assets',
  (req, res, next) => paidAccessRequired()
    ? requireProjectAccess('christmas-1')(req, res, next)
    : next(),
  express.static(path.join(dist, 'assets'), {
    immutable: true,
    maxAge: '1y',
  })
);
app.use('/assets', (_req, res) => res.status(404).send('Asset not found'));
app.use((_req, res) => {
  if (paidAccessRequired()) {
    res.redirect(302, '/projects/christmas-1/');
    return;
  }
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(dist, 'index.html'));
});

if (!process.env.MONGO_URL) {
  console.warn('MONGO_URL is not set - surprise persistence is unavailable.');
} else {
  await mongoose.connect(process.env.MONGO_URL);
}

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => {
  console.log(`GREY FX listening on port ${port}`);
});
