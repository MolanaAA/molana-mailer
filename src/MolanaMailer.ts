import nodemailer, { Transporter, SendMailOptions } from 'nodemailer';
import { EmailConfig, EmailOptions, MolanaMailerConfig, EmailTemplate, EmailTemplateData, EmailStats, BulkEmailOptions, BulkEmailResult } from './types';

export class MolanaMailer {
  private transporter: Transporter;
  private defaultFrom?: string;
  private defaultReplyTo?: string;
  private stats: EmailStats = {
    totalSent: 0,
    totalFailed: 0,
    lastSent: null,
    lastFailed: null
  };

  constructor(config: EmailConfig | MolanaMailerConfig) {
    if ('transporter' in config) {
      this.transporter = config.transporter;
      this.defaultFrom = config.defaultFrom;
      this.defaultReplyTo = config.defaultReplyTo;
    } else {
      this.transporter = nodemailer.createTransport(config);
    }
  }

  /**
   * Get email sending statistics
   */
  getStats(): EmailStats {
    return { ...this.stats };
  }

  /**
   * Reset email sending statistics
   */
  resetStats(): void {
    this.stats = {
      totalSent: 0,
      totalFailed: 0,
      lastSent: null,
      lastFailed: null
    };
  }

  /**
   * Get email sending summary
   */
  getStatsSummary(): string {
    const successRate = this.stats.totalSent + this.stats.totalFailed > 0 
      ? ((this.stats.totalSent / (this.stats.totalSent + this.stats.totalFailed)) * 100).toFixed(2)
      : '0.00';
    
    return `Emails sent: ${this.stats.totalSent}, Failed: ${this.stats.totalFailed}, Success rate: ${successRate}%`;
  }

  /**
   * Check if the mailer is healthy (not too many recent failures)
   */
  isHealthy(): boolean {
    // If we have very few total emails, consider it healthy
    if (this.stats.totalSent + this.stats.totalFailed < 10) {
      return true;
    }
    
    // Check if failure rate is acceptable (less than 20%)
    const failureRate = this.stats.totalFailed / (this.stats.totalSent + this.stats.totalFailed);
    return failureRate < 0.2;
  }

  /**
   * Send a simple email
   */
  async sendEmail(options: EmailOptions): Promise<any> {
    const mailOptions: SendMailOptions = {
      from: options.from || this.defaultFrom,
      to: options.to,
      cc: options.cc,
      bcc: options.bcc,
      subject: options.subject,
      text: options.text,
      html: options.html,
      attachments: options.attachments,
      replyTo: options.replyTo || this.defaultReplyTo,
      priority: options.priority
    };

    try {
      const result = await this.transporter.sendMail(mailOptions);
      // Update statistics
      this.stats.totalSent++;
      this.stats.lastSent = new Date();
      return result;
    } catch (error) {
      // Update statistics
      this.stats.totalFailed++;
      this.stats.lastFailed = new Date();
      throw new Error(`Failed to send email: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send email with template
   */
  async sendTemplateEmail(
    template: EmailTemplate,
    data: EmailTemplateData,
    options: Omit<EmailOptions, 'subject' | 'html' | 'text'>
  ): Promise<any> {
    // Validate template data
    const missingVars = this.validateTemplateData(template, data);
    if (missingVars.length > 0) {
      throw new Error(`Missing required template variables: ${missingVars.join(', ')}`);
    }

    const processedSubject = this.processTemplate(template.subject, data);
    const processedHtml = this.processTemplate(template.html, data);
    const processedText = template.text ? this.processTemplate(template.text, data) : undefined;

    return this.sendEmail({
      ...options,
      subject: processedSubject,
      html: processedHtml,
      text: processedText
    });
  }

  /**
   * Send bulk emails with rate limiting and retry logic
   */
  async sendBulkEmails(
    emails: EmailOptions[], 
    options: BulkEmailOptions = {}
  ): Promise<BulkEmailResult[]> {
    const {
      delayBetweenEmails = 1000, // 1 second delay between emails
      maxRetries = 3,
      retryDelay = 5000, // 5 seconds between retries
      batchSize = 10 // Process emails in batches
    } = options;

    const results: BulkEmailResult[] = [];
    
    // Process emails in batches to avoid overwhelming the SMTP server
    for (let i = 0; i < emails.length; i += batchSize) {
      const batch = emails.slice(i, i + batchSize);
      
      // Process batch concurrently with rate limiting
      const batchPromises = batch.map(async (email, batchIndex) => {
        // Add delay between emails in the same batch
        if (batchIndex > 0) {
          await this.delay(delayBetweenEmails);
        }

        let lastError: Error | null = null;
        
        // Retry logic
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
          try {
            const result = await this.sendEmail(email);
            return { 
              success: true, 
              result, 
              email,
              attempts: attempt,
              batchIndex: i + batchIndex
            };
          } catch (error) {
            lastError = error instanceof Error ? error : new Error('Unknown error');
            
            if (attempt < maxRetries) {
              // Wait before retrying
              await this.delay(retryDelay);
            }
          }
        }
        
        // All retries failed
        return { 
          success: false, 
          error: lastError?.message || 'Unknown error', 
          email,
          attempts: maxRetries,
          batchIndex: i + batchIndex
        };
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Add delay between batches
      if (i + batchSize < emails.length) {
        await this.delay(delayBetweenEmails * 2);
      }
    }

    return results;
  }

  /**
   * Utility method to add delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Verify SMTP connection
   */
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Process template with data
   */
  private processTemplate(template: string, data: EmailTemplateData): string {
    let processed = template;

    // Handle loops: {{#each items}}...{{/each}}
    processed = this.processLoops(processed, data);

    // Handle conditionals: {{#if condition}}...{{/if}}
    processed = this.processConditionals(processed, data);

    // Handle simple variable substitution: {{variableName}}
    processed = processed.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return data[key] !== undefined ? String(data[key]) : match;
    });

    return processed;
  }

  /**
   * Process loops in templates
   */
  private processLoops(template: string, data: EmailTemplateData): string {
    return template.replace(/\{\{#each\s+(\w+)\}\}([\s\S]*?)\{\{\/each\}\}/g, (_match, arrayKey, loopContent) => {
      const array = data[arrayKey];
      if (!Array.isArray(array)) {
        return '';
      }

      return array.map(item => {
        let itemContent = loopContent;
        // Replace variables within the loop context
        itemContent = itemContent.replace(/\{\{(\w+)\}\}/g, (varMatch: string, varKey: string) => {
          return item[varKey] !== undefined ? String(item[varKey]) : varMatch;
        });
        return itemContent;
      }).join('');
    });
  }

  /**
   * Process conditionals in templates
   */
  private processConditionals(template: string, data: EmailTemplateData): string {
    return template.replace(/\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_match, conditionKey, conditionalContent) => {
      const condition = data[conditionKey];
      if (condition && condition !== 'false' && condition !== '0') {
        return conditionalContent;
      }
      return '';
    });
  }

  /**
   * Validate template data against required variables
   */
  private validateTemplateData(template: EmailTemplate, data: EmailTemplateData): string[] {
    const requiredVars = new Set<string>();
    const templateText = `${template.subject} ${template.html} ${template.text || ''}`;
    
    // Extract all variables from template
    const matches = templateText.match(/\{\{(\w+)\}\}/g);
    if (matches) {
      matches.forEach(match => {
        const varName = match.slice(2, -2); // Remove {{ }}
        if (!varName.startsWith('#') && !varName.startsWith('/')) {
          requiredVars.add(varName);
        }
      });
    }

    // Check which required variables are missing
    const missingVars: string[] = [];
    requiredVars.forEach(varName => {
      if (data[varName] === undefined) {
        missingVars.push(varName);
      }
    });

    return missingVars;
  }

  /**
   * Create Gmail transporter
   */
  static createGmailTransporter(user: string, pass: string): Transporter {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    });
  }

  /**
   * Create Outlook transporter
   */
  static createOutlookTransporter(user: string, pass: string): Transporter {
    return nodemailer.createTransport({
      service: 'outlook',
      auth: { user, pass }
    });
  }

  /**
   * Create custom SMTP transporter
   */
  static createSMTPTransporter(config: EmailConfig): Transporter {
    return nodemailer.createTransport(config);
  }
}
