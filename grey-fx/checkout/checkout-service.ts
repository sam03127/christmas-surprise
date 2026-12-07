import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync } from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { PurchaseModel, type ProjectId, type PurchaseDoc } from '../surprise-service/purchase-model.js';

export class CheckoutError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export const PROJECTS = {
  'christmas-1': { name: 'Christmas 1', amount: 29900 },
  'christmas-2': { name: 'Christmas 2', amount: 29900 },
  'christmas-3': { name: 'Christmas 3', amount: 29900 },
} as const satisfies Record<ProjectId, { name: string; amount: number }>;

const ACCESS_COOKIE_PREFIX = 'greyfx_access_';

export function projectDirectory(root: string, projectId: ProjectId): string {
  if (projectId === 'christmas-1') return path.join(root, 'grey-fx', 'grey-fx-app', 'dist');
  return path.join(root, 'protected-projects', projectId);
}

export function projectIndexExists(root: string, projectId: ProjectId): boolean {
  return existsSync(path.join(projectDirectory(root, projectId), 'index.html'));
}

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new CheckoutError(503, `Checkout is not ready: configure ${name} on the server.`);
  return value;
}

export function accessTokenHash(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function cookieNameForProject(projectId: ProjectId): string {
  return `${ACCESS_COOKIE_PREFIX}${projectId.replace('-', '_')}`;
}

function safeEqualHex(left: string, right: string): boolean {
  if (!/^[a-f0-9]+$/i.test(left) || !/^[a-f0-9]+$/i.test(right)) return false;
  const leftBuffer = Buffer.from(left, 'hex');
  const rightBuffer = Buffer.from(right, 'hex');
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function assertCheckoutConfigured(): {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  accessBaseUrl: string;
} {
  const keyId = requiredEnv('RAZORPAY_KEY_ID');
  const keySecret = requiredEnv('RAZORPAY_KEY_SECRET');
  const webhookSecret = requiredEnv('RAZORPAY_WEBHOOK_SECRET');
  const accessBaseUrl = requiredEnv('ACCESS_BASE_URL').replace(/\/+$/, '');
  requiredEnv('SMTP_USER');
  requiredEnv('SMTP_PASS');
  if (!/^https:\/\//i.test(accessBaseUrl)) {
    throw new CheckoutError(503, 'ACCESS_BASE_URL must use HTTPS.');
  }
  return { keyId, keySecret, webhookSecret, accessBaseUrl };
}

async function razorpayRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const keyId = requiredEnv('RAZORPAY_KEY_ID');
  const keySecret = requiredEnv('RAZORPAY_KEY_SECRET');
  const authorization = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Basic ${authorization}`,
        'Content-Type': 'application/json',
        ...(init.headers || {}),
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new CheckoutError(502, 'The payment provider could not be reached. Please try again.');
  }
  if (!response.ok) throw new CheckoutError(502, 'The payment provider could not process the request.');
  return (await response.json()) as T;
}

function mailTransport() {
  const user = requiredEnv('SMTP_USER');
  const pass = requiredEnv('SMTP_PASS');
  const port = Number(process.env.SMTP_PORT || 465);
  if (port !== 465 && port !== 587) throw new CheckoutError(503, 'SMTP_PORT must be 465 or 587.');
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]!);
}

type RazorpayOrder = {
  id: string;
};

type RazorpayPayment = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
};

type RazorpayWebhook = {
  event?: string;
  payload?: {
    payment?: {
      entity?: RazorpayPayment;
    };
  };
};

async function sendAccessEmail(purchase: PurchaseDoc, token: string): Promise<void> {
  const { accessBaseUrl } = assertCheckoutConfigured();
  const product = PROJECTS[purchase.projectId];
  const accessUrl = `${accessBaseUrl}/checkout/access/${purchase.projectId}/${token}`;
  const from = process.env.MAIL_FROM?.trim() || requiredEnv('SMTP_USER');
  const safeName = escapeHtml(product.name);
  const safeUrl = escapeHtml(accessUrl);
  await mailTransport().sendMail({
    from,
    to: purchase.email,
    subject: `Your GREY FX ${product.name} access link`,
    text: `Your payment is confirmed. Open ${product.name} here: ${accessUrl}\n\nKeep this link private. It grants access to your project.`,
    html: `<p>Your payment is confirmed.</p><p><a href="${safeUrl}">Open your ${safeName} project</a></p><p>Keep this link private. It grants access to your project.</p>`,
  });
}

async function deliverPurchase(razorpayOrderId: string): Promise<'sent' | 'pending'> {
  const now = new Date();
  const token = randomBytes(32).toString('base64url');
  const staleSendingBefore = new Date(now.getTime() - 2 * 60 * 1000);
  const purchase = await PurchaseModel.findOneAndUpdate(
    {
      razorpayOrderId,
      status: 'paid',
      $or: [
        { deliveryStatus: { $in: ['pending', 'failed'] } },
        { deliveryStatus: 'sending', deliveryStartedAt: { $lt: staleSendingBefore } },
      ],
    },
    {
      $set: {
        deliveryStatus: 'sending',
        deliveryStartedAt: now,
        accessTokenHash: accessTokenHash(token),
      },
      $unset: { deliveryError: 1 },
    },
    { new: true }
  ).lean<PurchaseDoc>();

  if (!purchase) {
    const current = await PurchaseModel.findOne({ razorpayOrderId }).lean<PurchaseDoc>();
    return current?.deliveryStatus === 'sent' ? 'sent' : 'pending';
  }

  try {
    await sendAccessEmail(purchase, token);
    await PurchaseModel.updateOne(
      { _id: purchase._id, deliveryStatus: 'sending' },
      { $set: { deliveryStatus: 'sent', deliverySentAt: new Date() }, $unset: { deliveryStartedAt: 1 } }
    );
    return 'sent';
  } catch (error) {
    console.error('Purchase email delivery failed', purchase._id, error);
    await PurchaseModel.updateOne(
      { _id: purchase._id, deliveryStatus: 'sending' },
      {
        $set: { deliveryStatus: 'failed', deliveryError: 'Email delivery failed' },
        $unset: { deliveryStartedAt: 1 },
      }
    );
    return 'pending';
  }
}

async function recordCapturedPayment(payment: RazorpayPayment): Promise<'sent' | 'pending'> {
  const purchase = await PurchaseModel.findOne({ razorpayOrderId: payment.order_id }).lean<PurchaseDoc>();
  if (!purchase) throw new CheckoutError(404, 'Purchase order was not found.');
  if (
    payment.status !== 'captured' ||
    payment.currency !== purchase.currency ||
    payment.amount !== purchase.amount
  ) {
    throw new CheckoutError(400, 'The payment is not captured for the expected amount.');
  }
  await PurchaseModel.updateOne(
    { _id: purchase._id, status: 'pending' },
    { $set: { status: 'paid', razorpayPaymentId: payment.id } }
  );
  return deliverPurchase(payment.order_id);
}

export const checkoutService = {
  async createOrder(projectId: ProjectId, email: string, root: string) {
    const config = assertCheckoutConfigured();
    const product = PROJECTS[projectId];
    if (!product) throw new CheckoutError(400, 'Choose a valid project.');
    if (!projectIndexExists(root, projectId)) {
      throw new CheckoutError(503, 'This project is not ready for secure delivery yet.');
    }

    const order = await razorpayRequest<RazorpayOrder>('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      body: JSON.stringify({
        amount: product.amount,
        currency: 'INR',
        receipt: `gfx_${randomBytes(12).toString('hex')}`,
        notes: { project_id: projectId },
      }),
    });
    await PurchaseModel.create({
      projectId,
      email,
      amount: product.amount,
      currency: 'INR',
      razorpayOrderId: order.id,
      status: 'pending',
      deliveryStatus: 'pending',
    });
    return {
      keyId: config.keyId,
      orderId: order.id,
      amount: product.amount,
      currency: 'INR',
      email,
      projectName: product.name,
    };
  },

  async verifyPayment(input: { orderId: string; paymentId: string; signature: string }) {
    const { keySecret } = assertCheckoutConfigured();
    const expected = createHmac('sha256', keySecret)
      .update(`${input.orderId}|${input.paymentId}`)
      .digest('hex');
    if (!safeEqualHex(input.signature, expected)) {
      throw new CheckoutError(400, 'Payment verification failed.');
    }

    const payment = await razorpayRequest<RazorpayPayment>(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(input.paymentId)}`
    );
    if (payment.order_id !== input.orderId) throw new CheckoutError(400, 'Payment order does not match.');
    const delivery = await recordCapturedPayment(payment);
    return { status: 'paid', delivery };
  },

  async handleWebhook(rawBody: Buffer, signature: string | undefined) {
    const { webhookSecret } = assertCheckoutConfigured();
    if (!signature) throw new CheckoutError(400, 'Missing payment webhook signature.');
    const expected = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
    if (!safeEqualHex(signature, expected)) {
      throw new CheckoutError(400, 'Payment webhook signature is invalid.');
    }
    let event: RazorpayWebhook;
    try {
      event = JSON.parse(rawBody.toString('utf8')) as RazorpayWebhook;
    } catch {
      throw new CheckoutError(400, 'Payment webhook body is invalid.');
    }
    if (event.event !== 'payment.captured') return { ignored: true };
    const payment = event.payload?.payment?.entity;
    if (!payment?.id || !payment.order_id) {
      throw new CheckoutError(400, 'Captured payment details are missing.');
    }
    const purchase = await PurchaseModel.findOne({ razorpayOrderId: payment.order_id }).lean<PurchaseDoc>();
    if (!purchase) return { ignored: true };
    const delivery = await recordCapturedPayment(payment);
    if (delivery !== 'sent') throw new CheckoutError(503, 'The purchase email could not be delivered yet.');
    return { delivered: true };
  },

  async authorizeAccess(projectId: ProjectId, token: string): Promise<boolean> {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return false;
    const purchase = await PurchaseModel.findOne({
      projectId,
      status: 'paid',
      accessTokenHash: accessTokenHash(token),
    }).select('_id').lean();
    return Boolean(purchase);
  },

  async getProductAccess(projectId: ProjectId, token: string) {
    return this.authorizeAccess(projectId, token);
  },
};

export function validProjectId(value: unknown): value is ProjectId {
  return typeof value === 'string' && Object.hasOwn(PROJECTS, value);
}

export function validEmail(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  );
}
