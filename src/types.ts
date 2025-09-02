import { Transporter } from 'nodemailer';

export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  service?: string;
}

export interface EmailOptions {
  from: string;
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  text?: string;
  html?: string;
  attachments?: EmailAttachment[];
  replyTo?: string;
  priority?: 'high' | 'normal' | 'low';
}

export interface EmailAttachment {
  filename: string;
  content: string | Buffer;
  contentType?: string;
  cid?: string;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export interface EmailTemplateData {
  [key: string]: string | number | boolean;
}

export interface MolanaMailerConfig {
  transporter: Transporter;
  defaultFrom?: string;
  defaultReplyTo?: string;
}

export interface BulkEmailOptions {
  delayBetweenEmails?: number; // milliseconds
  maxRetries?: number;
  retryDelay?: number; // milliseconds
  batchSize?: number;
}

export interface BulkEmailResult {
  success: boolean;
  result?: any;
  error?: string;
  email: EmailOptions;
  attempts: number;
  batchIndex: number;
}

export interface EmailStats {
  totalSent: number;
  totalFailed: number;
  lastSent: Date | null;
  lastFailed: Date | null;
}
