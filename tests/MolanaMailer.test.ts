import { MolanaMailer, EmailTemplates } from '../src/index';
import { EmailConfig, EmailOptions } from '../src/types';

// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn(),
    verify: jest.fn()
  }))
}));

describe('MolanaMailer', () => {
  let mailer: MolanaMailer;
  let mockTransporter: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    const nodemailer = require('nodemailer');
    mockTransporter = {
      sendMail: jest.fn(),
      verify: jest.fn()
    };
    nodemailer.createTransport.mockReturnValue(mockTransporter);
    
    const config: EmailConfig = {
      host: 'smtp.test.com',
      port: 587,
      secure: false,
      auth: {
        user: 'test@example.com',
        pass: 'password'
      }
    };
    
    mailer = new MolanaMailer(config);
  });

  describe('constructor', () => {
    it('should create a mailer instance with EmailConfig', () => {
      const config: EmailConfig = {
        host: 'smtp.test.com',
        port: 587,
        secure: false,
        auth: {
          user: 'test@example.com',
          pass: 'password'
        }
      };
      
      const mailerInstance = new MolanaMailer(config);
      expect(mailerInstance).toBeInstanceOf(MolanaMailer);
    });

    it('should create a mailer instance with MolanaMailerConfig', () => {
      const config = {
        transporter: mockTransporter,
        defaultFrom: 'default@example.com',
        defaultReplyTo: 'reply@example.com'
      };
      
      const mailerInstance = new MolanaMailer(config);
      expect(mailerInstance).toBeInstanceOf(MolanaMailer);
    });
  });

  describe('sendEmail', () => {
    it('should send an email successfully', async () => {
      const mockResult = { messageId: 'test-message-id' };
      mockTransporter.sendMail.mockResolvedValue(mockResult);

      const emailOptions: EmailOptions = {
        from: 'sender@example.com',
        to: 'recipient@example.com',
        subject: 'Test Email',
        text: 'This is a test email'
      };

      const result = await mailer.sendEmail(emailOptions);
      
      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: 'sender@example.com',
        to: 'recipient@example.com',
        subject: 'Test Email',
        text: 'This is a test email',
        html: undefined,
        attachments: undefined,
        replyTo: undefined,
        priority: undefined,
        cc: undefined,
        bcc: undefined
      });
      expect(result).toEqual(mockResult);
    });

    it('should handle email sending errors', async () => {
      const error = new Error('SMTP error');
      mockTransporter.sendMail.mockRejectedValue(error);

      const emailOptions: EmailOptions = {
        from: 'sender@example.com',
        to: 'recipient@example.com',
        subject: 'Test Email',
        text: 'This is a test email'
      };

      await expect(mailer.sendEmail(emailOptions)).rejects.toThrow('Failed to send email: SMTP error');
    });
  });

  describe('sendTemplateEmail', () => {
    it('should send an email with template processing', async () => {
      const mockResult = { messageId: 'test-message-id' };
      mockTransporter.sendMail.mockResolvedValue(mockResult);

      const template = EmailTemplates.getWelcomeTemplate();
      const data = {
        name: 'John Doe',
        companyName: 'Test Company'
      };
      const options = {
        from: 'sender@example.com',
        to: 'recipient@example.com'
      };

      const result = await mailer.sendTemplateEmail(template, data, options);
      
      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: 'sender@example.com',
        to: 'recipient@example.com',
        subject: 'Welcome to Test Company, John Doe!',
        html: expect.stringContaining('Welcome to Test Company'),
        text: expect.stringContaining('Welcome to Test Company'),
        cc: undefined,
        bcc: undefined,
        attachments: undefined,
        replyTo: undefined,
        priority: undefined
      });
      expect(result).toEqual(mockResult);
    });
  });

  describe('sendBulkEmails', () => {
    it('should send multiple emails and return results', async () => {
      const mockResult1 = { messageId: 'test-message-id-1' };
      
      mockTransporter.sendMail
        .mockResolvedValueOnce(mockResult1)
        .mockRejectedValueOnce(new Error('SMTP error'));

      const emails: EmailOptions[] = [
        {
          from: 'sender@example.com',
          to: 'user1@example.com',
          subject: 'Email 1',
          text: 'Content 1'
        },
        {
          from: 'sender@example.com',
          to: 'user2@example.com',
          subject: 'Email 2',
          text: 'Content 2'
        }
      ];

      // Test with minimal delays for faster testing
      const results = await mailer.sendBulkEmails(emails, {
        delayBetweenEmails: 10, // 10ms for testing
        maxRetries: 1,
        retryDelay: 10, // 10ms for testing
        batchSize: 2
      });
      
      expect(results).toHaveLength(2);
      expect(results[0].success).toBe(true);
      expect(results[0].result).toEqual(mockResult1);
      expect(results[0].email).toEqual(emails[0]);
      expect(results[0].attempts).toBe(1);
      
      expect(results[1].success).toBe(false);
      expect(results[1].error).toBe('Failed to send email: SMTP error');
      expect(results[1].email).toEqual(emails[1]);
      expect(results[1].attempts).toBe(1);
    }, 10000); // 10 second timeout
  });

  describe('verifyConnection', () => {
    it('should return true when connection is successful', async () => {
      mockTransporter.verify.mockResolvedValue(true);

      const result = await mailer.verifyConnection();
      
      expect(mockTransporter.verify).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false when connection fails', async () => {
      mockTransporter.verify.mockRejectedValue(new Error('Connection failed'));

      const result = await mailer.verifyConnection();
      
      expect(mockTransporter.verify).toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });

  describe('static methods', () => {
    it('should create Gmail transporter', () => {
      const nodemailer = require('nodemailer');
      MolanaMailer.createGmailTransporter('user@gmail.com', 'password');
      
      expect(nodemailer.createTransport).toHaveBeenCalledWith({
        service: 'gmail',
        auth: {
          user: 'user@gmail.com',
          pass: 'password'
        }
      });
    });

    it('should create Outlook transporter', () => {
      const nodemailer = require('nodemailer');
      MolanaMailer.createOutlookTransporter('user@outlook.com', 'password');
      
      expect(nodemailer.createTransport).toHaveBeenCalledWith({
        service: 'outlook',
        auth: {
          user: 'user@outlook.com',
          pass: 'password'
        }
      });
    });

    it('should create SMTP transporter', () => {
      const nodemailer = require('nodemailer');
      const config: EmailConfig = {
        host: 'smtp.test.com',
        port: 587,
        secure: false,
        auth: {
          user: 'test@example.com',
          pass: 'password'
        }
      };
      
      MolanaMailer.createSMTPTransporter(config);
      
      expect(nodemailer.createTransport).toHaveBeenCalledWith(config);
    });
  });
});

describe('EmailTemplates', () => {
  describe('getWelcomeTemplate', () => {
    it('should return welcome template with correct structure', () => {
      const template = EmailTemplates.getWelcomeTemplate();
      
      expect(template).toHaveProperty('subject');
      expect(template).toHaveProperty('html');
      expect(template).toHaveProperty('text');
      expect(template.subject).toContain('{{companyName}}');
      expect(template.subject).toContain('{{name}}');
    });
  });

  describe('getPasswordResetTemplate', () => {
    it('should return password reset template with correct structure', () => {
      const template = EmailTemplates.getPasswordResetTemplate();
      
      expect(template).toHaveProperty('subject');
      expect(template).toHaveProperty('html');
      expect(template).toHaveProperty('text');
      expect(template.subject).toContain('{{companyName}}');
      expect(template.html).toContain('{{resetLink}}');
    });
  });

  describe('getNewsletterTemplate', () => {
    it('should return newsletter template with correct structure', () => {
      const template = EmailTemplates.getNewsletterTemplate();
      
      expect(template).toHaveProperty('subject');
      expect(template).toHaveProperty('html');
      expect(template).toHaveProperty('text');
      expect(template.subject).toContain('{{newsletterTitle}}');
      expect(template.subject).toContain('{{companyName}}');
    });
  });

  describe('getOrderConfirmationTemplate', () => {
    it('should return order confirmation template with correct structure', () => {
      const template = EmailTemplates.getOrderConfirmationTemplate();
      
      expect(template).toHaveProperty('subject');
      expect(template).toHaveProperty('html');
      expect(template).toHaveProperty('text');
      expect(template.subject).toContain('{{orderNumber}}');
      expect(template.subject).toContain('{{companyName}}');
    });
  });

  describe('createCustomTemplate', () => {
    it('should create custom template with provided content', () => {
      const template = EmailTemplates.createCustomTemplate(
        'Hello {{name}}!',
        '<h1>Hello {{name}}!</h1>',
        'Hello {{name}}!'
      );
      
      expect(template.subject).toBe('Hello {{name}}!');
      expect(template.html).toBe('<h1>Hello {{name}}!</h1>');
      expect(template.text).toBe('Hello {{name}}!');
    });

    it('should create custom template without text content', () => {
      const template = EmailTemplates.createCustomTemplate(
        'Hello {{name}}!',
        '<h1>Hello {{name}}!</h1>'
      );
      
      expect(template.subject).toBe('Hello {{name}}!');
      expect(template.html).toBe('<h1>Hello {{name}}!</h1>');
      expect(template.text).toBeUndefined();
    });
  });
});

