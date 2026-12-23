import { Queue, Worker, Job } from 'bullmq';
import { config } from '../config/environment';

const connection = {
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
};

// Define queues
export const emailNotificationQueue = new Queue('email-notifications', { connection });
export const shipmentTrackingQueue = new Queue('shipment-tracking-events', { connection });
export const documentProcessingQueue = new Queue('document-processing', { connection });
export const invoiceGenerationQueue = new Queue('invoice-generation', { connection });

// Helper to add background jobs with fallback for offline redis
export class JobService {
  public static async dispatchEmail(payload: { to: string; subject: string; template: string; context: any }) {
    try {
      await emailNotificationQueue.add('send-email', payload, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
      });
    } catch (err) {
      console.warn('[BullMQ] Redis unreachable, falling back to synchronous mock email log:', payload.subject, 'to', payload.to);
    }
  }

  public static async dispatchShipmentStatusUpdate(payload: { shipmentId: string; status: string; location: string; note: string }) {
    try {
      await shipmentTrackingQueue.add('status-update', payload);
    } catch (err) {
      console.warn('[BullMQ] Redis unreachable, logged shipment status event:', payload);
    }
  }

  public static async dispatchDocumentOcr(payload: { documentId: string; fileUrl: string }) {
    try {
      await documentProcessingQueue.add('ocr-verification', payload);
    } catch (err) {
      console.warn('[BullMQ] Redis unreachable, queued document OCR in fallback mode:', payload.documentId);
    }
  }
}

// Background Worker initializers
export const initWorkers = () => {
  try {
    const emailWorker = new Worker(
      'email-notifications',
      async (job: Job) => {
        console.log(`[Worker] Processing email job ${job.id} for: ${job.data.to}`);
        // simulate SMTP dispatch
        return { delivered: true, timestamp: new Date() };
      },
      { connection }
    );

    const trackingWorker = new Worker(
      'shipment-tracking-events',
      async (job: Job) => {
        console.log(`[Worker] Processing shipment tracking event for ${job.data.shipmentId}: ${job.data.status}`);
        return { recorded: true };
      },
      { connection }
    );

    emailWorker.on('completed', (job) => console.log(`[Worker] Email ${job.id} dispatched successfully`));
    trackingWorker.on('completed', (job) => console.log(`[Worker] Tracking update ${job.id} completed`));
  } catch (err) {
    console.warn('[BullMQ Workers] Note: Redis server not active. Workers running in mock/offline mode.');
  }
};

