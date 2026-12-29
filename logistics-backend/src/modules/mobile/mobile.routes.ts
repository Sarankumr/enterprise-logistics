import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../../config/environment';
import { ResponseUtil } from '../../common/response';
import { MobileService } from './mobile.service';
import { AppType, PlatformType, mobileStore } from './mobile.store';
import { HsnPolicyService } from './hsn.service';

const router = Router();

// Helper: extract user from JWT (optional fallback to demo user id if header omitted in dev)
function getActor(req: Request): { id: string; name: string; role: string } {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(auth.split(' ')[1], config.jwt.accessSecret) as any;
      return {
        id: decoded.id || 'usr-cust-1',
        name: `${decoded.firstName || 'User'} ${decoded.lastName || ''}`.trim(),
        role: decoded.roles?.[0] || 'CUSTOMER',
      };
    } catch {
      // fall through
    }
  }
  const appHeader = (req.headers['x-app-type'] as string) || 'customer';
  return appHeader === 'vendor'
    ? { id: 'usr-vnd-1', name: 'Vikram Rao', role: 'VENDOR' }
    : { id: 'usr-cust-1', name: 'Aarav Mehta', role: 'CUSTOMER' };
}

// 1. App Config & Force Update
router.get('/config', (req, res) => {
  const app = ((req.query.app as string) === 'vendor' ? 'vendor' : 'customer') as AppType;
  const platform = ((req.query.platform as string) === 'ios' ? 'ios' : 'android') as PlatformType;
  const version = (req.query.version as string) || '1.0.0';
  return ResponseUtil.success(res, MobileService.getAppConfig(app, platform, version), 'App configuration retrieved');
});

// 2. Auth & Profile
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password, expectedRole } = req.body;
    const result = await MobileService.login(email, password, expectedRole);
    return ResponseUtil.success(res, result, 'Signed in successfully');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Login failed', 'UNAUTHORIZED', 401);
  }
});

router.post('/auth/register', async (req, res) => {
  try {
    const result = await MobileService.register(req.body);
    return ResponseUtil.created(res, result, 'Account created successfully');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Registration failed', 'BAD_REQUEST', 400);
  }
});

router.post('/auth/social', async (req, res) => {
  try {
    const { provider, email, name, role } = req.body;
    const valid = ['google', 'apple', 'microsoft'].includes(provider) ? provider : 'google';
    const result = await MobileService.socialLogin(valid, email, name, role === 'VENDOR' ? 'VENDOR' : 'CUSTOMER');
    return ResponseUtil.success(res, result, `Signed in with ${valid}`);
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Social sign-in failed', 'BAD_REQUEST', 400);
  }
});

router.post('/auth/forgot-password', (req, res) => {
  try {
    const result = MobileService.forgotPassword(req.body.email);
    return ResponseUtil.success(res, result, result.message);
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Failed to send OTP', 'BAD_REQUEST', 400);
  }
});

router.post('/auth/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const result = await MobileService.resetPassword(email, otp, newPassword);
    return ResponseUtil.success(res, result, result.message);
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Password reset failed', 'BAD_REQUEST', 400);
  }
});

router.post('/orders/:id/reorder', (req, res) => {
  try {
    const actor = getActor(req);
    const created = MobileService.reorderOrder(req.params.id, actor);
    return ResponseUtil.created(res, created, `Reordered as ${created.orderNumber}`);
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Reorder failed', 'BAD_REQUEST', 400);
  }
});

router.get('/profile', (req, res) => {
  try {
    const actor = getActor(req);
    return ResponseUtil.success(res, MobileService.getProfile(actor.id), 'Profile retrieved');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message, 'NOT_FOUND', 404);
  }
});

router.put('/profile', (req, res) => {
  try {
    const actor = getActor(req);
    return ResponseUtil.success(res, MobileService.updateProfile(actor.id, req.body), 'Profile updated');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message, 'BAD_REQUEST', 400);
  }
});

// 3. Regional Policies, Packaging & GST/Price Engine
router.get('/regional-policies', (req, res) => {
  const country = req.query.country as string | undefined;
  const state = req.query.state as string | undefined;
  return ResponseUtil.success(res, MobileService.getRegionalPolicies(country, state), 'Regional policies retrieved');
});

router.get('/packaging', (_req, res) => {
  return ResponseUtil.success(res, mobileStore.get().packagingOptions, 'Packaging catalog retrieved');
});

router.post('/pricing/quote', (req, res) => {
  try {
    const quote = MobileService.calculateQuote(req.body);
    return ResponseUtil.success(res, quote, 'Regional price & tax quote calculated');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Quote failed', 'BAD_REQUEST', 400);
  }
});

// 4. Orders & Status Handling
router.get('/orders', (req, res) => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 20;
  const status = req.query.status as string | undefined;
  const search = req.query.search as string | undefined;
  const result = MobileService.listOrders({ page, limit, status, search });
  return ResponseUtil.success(res, result.items, 'Orders retrieved', 200, result.meta);
});

router.get('/orders/:id', (req, res) => {
  const order = mobileStore
    .get()
    .orders.find((o) => o.id === req.params.id || o.orderNumber === req.params.id);
  if (!order) return ResponseUtil.error(res, 'Order not found', 'NOT_FOUND', 404);
  return ResponseUtil.success(res, order, 'Order retrieved');
});

router.post('/orders', (req, res) => {
  try {
    const actor = getActor(req);
    const order = MobileService.createOrder(actor, req.body);
    return ResponseUtil.created(res, order, 'Order created successfully');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Order creation failed', 'BAD_REQUEST', 400);
  }
});

router.patch('/orders/:id/status', (req, res) => {
  try {
    const actor = getActor(req);
    const { status, location, note } = req.body;
    const updated = MobileService.updateOrderStatus(req.params.id, status, actor.name, location, note);
    return ResponseUtil.success(res, updated, `Order status updated to ${status}`);
  } catch (err: any) {
    return ResponseUtil.error(res, err.message, 'BAD_REQUEST', 400);
  }
});

// 5. Payment Gateway End-to-End Flow
router.get('/payments', (req, res) => {
  const orderId = req.query.orderId as string | undefined;
  const list = mobileStore.get().payments.filter((p) => !orderId || p.orderId === orderId);
  return ResponseUtil.success(res, list, 'Payments retrieved');
});

router.post('/payments/create-intent', (req, res) => {
  try {
    const actor = getActor(req);
    const { orderId, method } = req.body;
    const payment = MobileService.createPaymentIntent(orderId, actor.id, method || 'CARD');
    return ResponseUtil.created(res, payment, 'Payment intent created');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message, 'BAD_REQUEST', 400);
  }
});

router.post('/payments/confirm', (req, res) => {
  try {
    const { paymentId, outcome } = req.body;
    const result = MobileService.confirmPayment(paymentId, outcome === 'FAILED' ? 'FAILED' : 'SUCCESS');
    return ResponseUtil.success(res, result, `Payment ${outcome === 'FAILED' ? 'failed' : 'completed'}`);
  } catch (err: any) {
    return ResponseUtil.error(res, err.message, 'BAD_REQUEST', 400);
  }
});

// 6. KYC Verification
router.get('/kyc', (req, res) => {
  const app = req.query.app as string | undefined;
  const list = mobileStore.get().kycRecords.filter((k) => !app || k.app === app);
  return ResponseUtil.success(res, list, 'KYC records retrieved');
});

router.post('/kyc', (req, res) => {
  try {
    const actor = getActor(req);
    const rec = MobileService.submitKyc(actor.id, actor.name, req.body);
    return ResponseUtil.created(res, rec, 'KYC document submitted for review');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message, 'BAD_REQUEST', 400);
  }
});

// 7. Notifications (Paginated) & Push / FCM Device Registration
router.get('/notifications', (req, res) => {
  const app = ((req.query.app as string) === 'vendor' ? 'vendor' : 'customer') as AppType;
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const data = MobileService.listNotifications(app, page, limit);
  return ResponseUtil.success(res, data, 'Notifications retrieved', 200, data.meta);
});

router.patch('/notifications/:id/read', (req, res) => {
  const ntf = mobileStore.get().notifications.find((n) => n.id === req.params.id);
  if (!ntf) return ResponseUtil.error(res, 'Notification not found', 'NOT_FOUND', 404);
  ntf.read = true;
  mobileStore.save();
  return ResponseUtil.success(res, ntf, 'Marked as read');
});

router.post('/notifications/read-all', (req, res) => {
  const app = req.body.app as string | undefined;
  for (const n of mobileStore.get().notifications) {
    if (!app || n.app === 'all' || n.app === app) n.read = true;
  }
  mobileStore.save();
  return ResponseUtil.success(res, { ok: true }, 'All notifications marked as read');
});

router.post('/devices/register', (req, res) => {
  const actor = getActor(req);
  const { app, platform, fcmToken, expoPushToken } = req.body;
  const store = mobileStore.get();
  const existing = store.deviceTokens.find((d) => d.userId === actor.id && d.app === app);
  const entry = {
    id: existing?.id || `dev-${Date.now()}`,
    userId: actor.id,
    app: (app === 'vendor' ? 'vendor' : 'customer') as AppType,
    platform: (platform === 'ios' ? 'ios' : 'android') as PlatformType,
    fcmToken: fcmToken || '',
    expoPushToken: expoPushToken || '',
    updatedAt: new Date().toISOString(),
  };
  if (existing) Object.assign(existing, entry);
  else store.deviceTokens.push(entry);
  mobileStore.save();
  return ResponseUtil.success(res, entry, 'FCM device token registered');
});

// 8. AI Logistics Bot
router.post('/ai/chat', (req, res) => {
  const { message, app, countryCode, stateCode } = req.body;
  const result = MobileService.handleAiChat(message, {
    app: app === 'vendor' ? 'vendor' : 'customer',
    countryCode,
    stateCode,
  });
  return ResponseUtil.success(res, result, 'AI response generated');
});

// 9. FAQs, Legal (Terms & Privacy per Country/State), Support, Ratings & History
const RICH_EXTRA_FAQS = [
  {
    id: 'faq-6',
    app: 'vendor',
    category: 'Payouts & TDS',
    question: 'When are vendor earnings settled to my bank account?',
    answer: 'Delivered orders become eligible for withdrawal immediately after Proof of Delivery (POD) verification. Bank settlements submitted from Monetary Analytics process on a T+1 business day cycle via NEFT/IMPS/ACH. Platform commission (8%) and statutory TDS (1%) are itemized on every settlement advice with a unique UTR reference.',
    helpfulCount: 68,
    order: 6,
  },
  {
    id: 'faq-7',
    app: 'vendor',
    category: 'Payouts & TDS',
    question: 'Where can I download TDS certificates and monthly GST statements?',
    answer: 'Open Analytics → Settlement Ledger to review every gross amount, commission deduction, TDS withholding, and UTR reference. Quarterly Form 16A / TDS statements and GST credit notes are dispatched to your registered business email and available via Contact Support.',
    helpfulCount: 44,
    order: 7,
  },
  {
    id: 'faq-8',
    app: 'vendor',
    category: 'KYC & Onboarding',
    question: 'What documents are required to unlock higher dispatch limits?',
    answer: 'Vendors must verify: (1) Certificate of Incorporation / Business Registration, (2) Active GST / VAT / EIN Tax Certificate, (3) Commercial Motor Carrier or Operating License, and (4) Cancelled Cheque or Bank Statement Proof matching the legal entity name.',
    helpfulCount: 73,
    order: 8,
  },
  {
    id: 'faq-9',
    app: 'all',
    category: 'Packaging & Parcels',
    question: 'Which items are prohibited or require special hazmat clearance?',
    answer: 'Explosives, flammable liquids, pressurized aerosols, unlicensed narcotics, currency, and perishable biologicals without cold-chain thermal packaging are prohibited. Lithium-ion batteries require UN3480/UN3481 labeling and prior Air Cargo approval.',
    helpfulCount: 51,
    order: 9,
  },
  {
    id: 'faq-10',
    app: 'vendor',
    category: 'Orders & Status',
    question: 'What happens if a consignment misses the promised SLA window?',
    answer: 'If transit delays occur due to port congestion, weather, or customs holds, log the checkpoint note inside Order Detail immediately. Our AI Operations Bot and Support Desk notify the consignee proactively to protect your On-Time SLA score.',
    helpfulCount: 36,
    order: 10,
  },
  {
    id: 'faq-11',
    app: 'all',
    category: 'Disputes & Claims',
    question: 'How do I file a damaged or lost cargo insurance claim?',
    answer: 'Report damage within 48 hours of delivery with unboxing photos, package label scan, and the signed delivery receipt via Contact Support (category: ORDER). Insured shipments are adjudicated within 5–10 business days based on your country/state policy.',
    helpfulCount: 49,
    order: 11,
  },
  {
    id: 'faq-12',
    app: 'vendor',
    category: 'Pricing & GST',
    question: 'How do intra-state vs inter-state GST splits affect my invoices?',
    answer: 'For India shipments where origin and destination share the same state (e.g., TN → TN), the tax engine splits GST into CGST (9%) + SGST (9%). Cross-state shipments (e.g., TN → MH) apply integrated IGST (18%). US orders apply state Sales Tax; UAE, UK, and Germany apply VAT.',
    helpfulCount: 82,
    order: 12,
  },
  {
    id: 'faq-13',
    app: 'all',
    category: 'App & Permissions',
    question: 'Why does the app ask for Notification, GPS, and Camera permissions?',
    answer: 'Push Notifications (FCM) deliver urgent dispatch assignments and payout updates. Location/GPS tracks live transit milestones and yard arrivals. Camera lets you capture Proof of Delivery photos and scan KYC documents. You can toggle these anytime in Account → Permissions Manager.',
    helpfulCount: 57,
    order: 13,
  },
  {
    id: 'faq-14',
    app: 'all',
    category: 'Security & Account',
    question: 'How is my bank, KYC, and invoice data protected?',
    answer: 'All API calls use TLS 1.3 encryption with short-lived signed JWT tokens. Sensitive banking details are masked in the UI, and local preferences use encrypted MMKV storage on native builds. Report any suspicious activity immediately via Contact Support.',
    helpfulCount: 61,
    order: 14,
  },
];

router.get('/faqs', (req, res) => {
  const app = (req.query.app as string) || 'all';
  const category = (req.query.category as string) || '';
  const search = ((req.query.search as string) || '').toLowerCase();
  const existing = mobileStore.get().faqs;
  const merged = [...existing];
  for (const extra of RICH_EXTRA_FAQS) {
    if (!merged.some((f) => f.id === extra.id)) merged.push(extra as any);
  }
  const list = merged
    .filter(
      (f) =>
        (f.app === 'all' || app === 'all' || f.app === app) &&
        (!category || category === 'All' || f.category === category) &&
        (!search ||
          f.question.toLowerCase().includes(search) ||
          f.answer.toLowerCase().includes(search) ||
          f.category.toLowerCase().includes(search))
    )
    .sort((a, b) => a.order - b.order);
  return ResponseUtil.success(res, list, 'FAQs retrieved');
});

router.post('/faqs/:id/helpful', (req, res) => {
  const faq = mobileStore.get().faqs.find((f) => f.id === req.params.id);
  if (!faq) {
    return ResponseUtil.success(res, { id: req.params.id, helpfulCount: 1 }, 'Feedback recorded');
  }
  faq.helpfulCount += 1;
  mobileStore.save();
  return ResponseUtil.success(res, faq, 'Feedback recorded');
});

router.get('/vendor/offers', (_req, res) => {
  return ResponseUtil.success(
    res,
    [
      {
        id: 'off-1',
        badge: 'LIMITED PROMO',
        title: '0% Commission on First 10 Air Cargo Loads',
        subtitle: 'Keep 100% of net freight earnings this month on verified MAA/BOM/DEL air corridors.',
        code: 'AIRZERO',
        cta: 'View Dispatches',
        target: 'OrdersTab',
        bg: '#0F172A',
        accent: '#10B981',
        validUntil: '31 Dec 2026',
      },
      {
        id: 'off-2',
        badge: 'PAYOUT BOOST',
        title: 'Instant T+0 Settlement Bonus +2% Cashback',
        subtitle: 'Complete 15+ on-time deliveries in 30 days to unlock priority same-day bank payouts.',
        code: 'FASTPAY2',
        cta: 'Open Analytics',
        target: 'AnalyticsTab',
        bg: '#064E3B',
        accent: '#F59E0B',
        validUntil: '15 Jan 2027',
      },
      {
        id: 'off-3',
        badge: 'PACKAGING DEAL',
        title: '20% Off Cold-Chain Thermal Boxes',
        subtitle: 'Save on certified EPS insulated boxes (-20°C to +8°C) for pharma & perishable freight.',
        code: 'COOLPACK20',
        cta: 'Check Rates',
        target: 'Book',
        bg: '#1E3A8A',
        accent: '#38BDF8',
        validUntil: '31 Jan 2027',
      },
    ],
    'Vendor offers retrieved'
  );
});

router.get('/legal/:type', (req, res) => {
  const type = req.params.type === 'privacy' ? 'privacy' : 'terms';
  const country = (req.query.country as string) || 'IN';
  const state = (req.query.state as string) || 'TN';
  const policy = MobileService.resolvePolicy(country, state);

  const extendedTerms = [
    policy.termsContent,
    `5. Carrier & Vendor Obligations (${policy.stateName}, ${policy.countryName}):\nCarriers must maintain valid commercial operating permits, roadworthy vehicles, and cargo-in-transit insurance. Load acceptance constitutes agreement to uphold the published ${policy.slaHours}-hour service-level target and scan barcode milestones accurately at pickup, transit hubs, and final delivery.`,
    `6. Platform Commission, ${policy.taxRegime} & Settlement Terms:\nA standard platform facilitation fee (8%) and applicable statutory withholding (TDS/backup withholding where required) apply on net freight value excluding ${policy.taxRegime} (${policy.taxRatePct}%). Verified settlements disburse T+1 business day following Proof of Delivery confirmation.`,
    `7. Prohibited & Restricted Goods:\nUsers shall not tender hazardous explosives, illegal substances, currency, live animals, or uncertified lithium batteries without written regulatory clearance. The platform reserves the right to inspect, quarantine, or reject non-compliant parcels.`,
    `8. Insurance, Loss & Damage Claims:\nCargo claims must be raised within 48 hours of delivery with photographic unboxing evidence and the signed POD. Standard carrier liability limits apply unless supplemental declared-value insurance was purchased at booking.`,
    `9. Cancellation, Disputes & Governing Law:\nOrders cancelled after acceptance incur a ${policy.cancellationFeePct}% administrative fee. Approved refunds process within ${policy.refundWindowDays} business days. Disputes unresolved through Support within 30 days are subject to binding arbitration under ${policy.stateName}, ${policy.countryName} jurisdiction.`,
    `10. Contact & Grievance Officer:\nEmail: compliance@enterpriselogistics.io · Support: +1 (800) 555-0199 · Resolution SLA: 48 business hours.`,
  ].join('\n\n');

  const extendedPrivacy = [
    policy.privacyContent,
    `1. Information We Collect:\n• Account & Identity: Name, email, phone number, company name, role, avatar initials.\n• Compliance & KYC: Government IDs, GST/VAT/EIN certificates, operating licenses, masked bank settlement details.\n• Operational & Telemetry: Order routes, packaging dimensions, GPS checkpoints (with permission), POD photos, and app diagnostics.\n• Device & Notifications: Push notification / Firebase Cloud Messaging (FCM) tokens, OS platform, language, and theme preferences.`,
    `2. How We Use Your Data:\nWe use collected data strictly to calculate accurate regional pricing and ${policy.taxRegime} (${policy.taxRatePct}%), process payments and payouts, verify carrier KYC compliance, deliver real-time push alerts, improve AI assistance, prevent fraud, and fulfill tax/statutory reporting.`,
    `3. Device Permissions & Controls:\nYou control Notifications, Location/GPS, Camera, and Document access at any time via Account → Permissions Manager or your device OS settings. Denying optional permissions may limit barcode scanning or automated GPS checkpoints.`,
    `4. Data Sharing & Security:\nData is shared only with assigned fulfillment partners, payment gateways, tax/regulatory authorities when legally required, and cloud infrastructure providers bound by strict NDAs. All traffic uses TLS 1.3 encryption; native builds store local state in encrypted MMKV storage.`,
    `5. Retention & Your Rights (${policy.countryName}):\nTax invoices, GST filings, and settlement ledgers are retained for statutory audit periods (typically 7–8 years). You may request access, correction, data portability, or deletion of non-statutory personal data anytime via Contact Support or privacy@enterpriselogistics.io.`,
    `6. Data Protection Officer & Grievances:\nEmail: dpo@enterpriselogistics.io · Response window: 5 business days (or shorter where mandated by DPDP / GDPR / CCPA).`,
  ].join('\n\n');

  return ResponseUtil.success(
    res,
    {
      type,
      countryCode: policy.countryCode,
      countryName: policy.countryName,
      stateCode: policy.stateCode,
      stateName: policy.stateName,
      taxRegime: policy.taxRegime,
      taxRatePct: policy.taxRatePct,
      version: type === 'privacy' ? policy.privacyVersion : policy.termsVersion,
      content: type === 'privacy' ? extendedPrivacy : extendedTerms,
      updatedAt: policy.updatedAt,
    },
    'Legal policy retrieved'
  );
});

router.get('/support/tickets', (req, res) => {
  const app = req.query.app as string | undefined;
  const list = mobileStore.get().supportTickets.filter((t) => !app || t.app === app);
  return ResponseUtil.success(res, list, 'Support tickets retrieved');
});

router.post('/support/tickets', (req, res) => {
  const actor = getActor(req);
  const now = new Date().toISOString();
  const ticket = {
    id: `tkt-${Date.now()}`,
    ticketNumber: `SUP-2026-${Math.floor(500 + Math.random() * 499)}`,
    userId: actor.id,
    userName: actor.name,
    app: (req.body.app === 'vendor' ? 'vendor' : 'customer') as AppType,
    category: req.body.category || 'ORDER',
    priority: req.body.priority || 'MEDIUM',
    subject: req.body.subject || 'Support Request',
    message: req.body.message || '',
    status: 'OPEN' as const,
    replies: [
      {
        sender: 'Auto-Triage Bot',
        text: 'Thank you for reaching out. Our team has received your ticket and will respond shortly.',
        createdAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
  mobileStore.get().supportTickets.unshift(ticket);
  MobileService.pushNotification({
    userId: actor.id,
    app: ticket.app,
    title: `Support Ticket ${ticket.ticketNumber} Created`,
    body: ticket.subject,
    category: 'SUPPORT',
    deepLink: 'support',
  });
  mobileStore.save();
  return ResponseUtil.created(res, ticket, 'Support ticket submitted');
});

router.get('/ratings', (_req, res) => {
  return ResponseUtil.success(res, mobileStore.get().ratings, 'Ratings retrieved');
});

router.post('/ratings', (req, res) => {
  const actor = getActor(req);
  const stars = Math.max(1, Math.min(5, Number(req.body.stars) || 5));
  const rating = {
    id: `rat-${Date.now()}`,
    userId: actor.id,
    app: (req.body.app === 'vendor' ? 'vendor' : 'customer') as AppType,
    stars,
    feedback: req.body.feedback || '',
    createdAt: new Date().toISOString(),
  };
  mobileStore.get().ratings.unshift(rating);
  mobileStore.save();
  return ResponseUtil.created(res, rating, 'Thank you for rating the app!');
});

router.get('/history', (req, res) => {
  const app = req.query.app as string | undefined;
  const list = mobileStore.get().history.filter((h) => !app || h.app === 'all' || h.app === app);
  return ResponseUtil.success(res, list, 'History retrieved');
});

// 10. Analytics
router.post('/analytics/events', (req, res) => {
  const actor = getActor(req);
  const events = Array.isArray(req.body.events) ? req.body.events : [req.body];
  const store = mobileStore.get();
  for (const ev of events) {
    if (!ev?.event) continue;
    store.analyticsEvents.push({
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      userId: actor.id,
      app: (ev.app === 'vendor' ? 'vendor' : 'customer') as AppType,
      event: ev.event,
      props: ev.props || {},
      countryCode: ev.countryCode,
      stateCode: ev.stateCode,
      timestamp: new Date().toISOString(),
    });
  }
  if (store.analyticsEvents.length > 1000) {
    store.analyticsEvents = store.analyticsEvents.slice(-1000);
  }
  mobileStore.save();
  return ResponseUtil.success(res, { recorded: events.length }, 'Analytics events recorded');
});

router.get('/analytics/summary', (req, res) => {
  const app = req.query.app as AppType | undefined;
  return ResponseUtil.success(res, MobileService.getAnalyticsSummary(app), 'Analytics summary retrieved');
});

// 10b. Vendor Monetary Analytics & Payouts
router.get('/vendor/financials', (req, res) => {
  const period = ((req.query.period as string) || '30D').toUpperCase();
  return ResponseUtil.success(res, MobileService.getVendorFinancials(period), 'Vendor financial analytics retrieved');
});

router.post('/vendor/payouts/request', (req, res) => {
  try {
    const actor = getActor(req);
    const { amount, bankAccount } = req.body;
    const result = MobileService.requestVendorPayout(actor.id, Number(amount), bankAccount);
    return ResponseUtil.created(res, result, 'Payout request submitted');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Payout request failed', 'BAD_REQUEST', 400);
  }
});

// 10c. Dynamic Multi-Country Product & HSN Code Tax / Policy / Field-Rules Engine
router.get('/hsn/catalog', (req, res) => {
  const country = req.query.country as string | undefined;
  const search = req.query.search as string | undefined;
  return ResponseUtil.success(
    res,
    HsnPolicyService.getCatalog(country, search),
    'HSN product catalog & country policies retrieved'
  );
});

router.post('/hsn/evaluate', (req, res) => {
  try {
    const result = HsnPolicyService.evaluate(req.body);
    return ResponseUtil.success(res, result, 'Dynamic HSN tax & field rules evaluated');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'HSN evaluation failed', 'BAD_REQUEST', 400);
  }
});

router.post('/hsn/declare', (req, res) => {
  try {
    const actor = getActor(req);
    const evaluation = HsnPolicyService.evaluate(req.body);
    const missingRequired = evaluation.fieldRules
      .filter((f) => f.enabled && f.required)
      .filter((f) => {
        const val = req.body.fields?.[f.key];
        return f.key !== 'cessPct' && (!val || String(val).trim() === '');
      })
      .map((f) => f.label);

    if (missingRequired.length > 0) {
      return ResponseUtil.error(
        res,
        `Missing required fields for ${evaluation.countryName}: ${missingRequired.join(', ')}`,
        'VALIDATION_ERROR',
        400
      );
    }

    const ref = `HSN-DEC-${Date.now().toString().slice(-6)}`;
    MobileService.recordHistory(
      actor.id,
      'vendor',
      'POLICY',
      `Declared ${evaluation.product.hsnCode} (${evaluation.countryCode})`,
      `${evaluation.product.name} · ${evaluation.taxLabel} ${evaluation.currencySymbol}${evaluation.tax.totalTax} · Total ${evaluation.currencySymbol}${evaluation.tax.grandTotal}`,
      ref
    );
    MobileService.pushNotification({
      userId: actor.id,
      app: 'vendor',
      title: `HSN Declaration ${ref} Saved`,
      body: `${evaluation.product.name} (${evaluation.product.hsnCode}) validated for ${evaluation.countryName}.`,
      category: 'POLICY',
      deepLink: 'hsn',
    });
    mobileStore.save();

    return ResponseUtil.created(
      res,
      { reference: ref, evaluation, declaredFields: req.body.fields || {} },
      `HSN tax declaration submitted for ${evaluation.countryName}`
    );
  } catch (err: any) {
    return ResponseUtil.error(res, err.message || 'Declaration failed', 'BAD_REQUEST', 400);
  }
});

// 11. Admin Control Endpoints (Regional Policies/GST, Versions/Force Update, KYC Review, FAQs)
router.get('/admin/app-config', (_req, res) => {
  return ResponseUtil.success(res, mobileStore.get().versionConfigs, 'All app version configs retrieved');
});

router.put('/admin/app-config', (req, res) => {
  try {
    const updated = MobileService.updateAppConfig(req.body);
    return ResponseUtil.success(res, updated, 'App version config updated');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message, 'BAD_REQUEST', 400);
  }
});

router.put('/admin/regional-policies', (req, res) => {
  try {
    const updated = MobileService.upsertRegionalPolicy(req.body);
    return ResponseUtil.success(res, updated, 'Regional policy, pricing & GST updated');
  } catch (err: any) {
    return ResponseUtil.error(res, err.message, 'BAD_REQUEST', 400);
  }
});

router.patch('/admin/kyc/:id/review', (req, res) => {
  try {
    const actor = getActor(req);
    const { status, reviewNotes } = req.body;
    const rec = MobileService.reviewKyc(
      req.params.id,
      status === 'REJECTED' ? 'REJECTED' : 'APPROVED',
      reviewNotes || '',
      actor.name
    );
    return ResponseUtil.success(res, rec, `KYC marked as ${status}`);
  } catch (err: any) {
    return ResponseUtil.error(res, err.message, 'BAD_REQUEST', 400);
  }
});

router.post('/admin/faqs', (req, res) => {
  const store = mobileStore.get();
  const faq = {
    id: `faq-${Date.now()}`,
    app: req.body.app || 'all',
    category: req.body.category || 'General',
    question: req.body.question || '',
    answer: req.body.answer || '',
    helpfulCount: 0,
    order: store.faqs.length + 1,
  };
  store.faqs.push(faq);
  mobileStore.save();
  return ResponseUtil.created(res, faq, 'FAQ added');
});

router.post('/admin/notifications/broadcast', (req, res) => {
  const ntf = MobileService.pushNotification({
    userId: 'ALL',
    app: req.body.app || 'all',
    title: req.body.title || 'Announcement',
    body: req.body.body || '',
    category: req.body.category || 'SYSTEM',
    deepLink: req.body.deepLink || 'notifications',
  });
  mobileStore.save();
  return ResponseUtil.created(res, ntf, 'Broadcast notification sent');
});

export default router;
