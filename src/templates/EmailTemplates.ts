import { EmailTemplate } from '../types';

export class EmailTemplates {
  /**
   * Welcome email template
   */
  static getWelcomeTemplate(): EmailTemplate {
    return {
      subject: 'Welcome to {{companyName}}, {{name}}!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Welcome</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #2c3e50;">Welcome to {{companyName}}!</h1>
            <p>Hello {{name}},</p>
            <p>Thank you for joining {{companyName}}. We're excited to have you on board!</p>
            <p>Here are some things you can do to get started:</p>
            <ul>
              <li>Complete your profile</li>
              <li>Explore our features</li>
              <li>Connect with other users</li>
            </ul>
            <p>If you have any questions, feel free to reach out to our support team.</p>
            <p>Best regards,<br>The {{companyName}} Team</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Welcome to {{companyName}}, {{name}}!
        
        Thank you for joining {{companyName}}. We're excited to have you on board!
        
        Here are some things you can do to get started:
        - Complete your profile
        - Explore our features
        - Connect with other users
        
        If you have any questions, feel free to reach out to our support team.
        
        Best regards,
        The {{companyName}} Team
      `
    };
  }

  /**
   * Password reset template
   */
  static getPasswordResetTemplate(): EmailTemplate {
    return {
      subject: 'Password Reset Request - {{companyName}}',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Password Reset</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #e74c3c;">Password Reset Request</h1>
            <p>Hello {{name}},</p>
            <p>We received a request to reset your password for your {{companyName}} account.</p>
            <p>Click the button below to reset your password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{resetLink}}" style="background-color: #3498db; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
            </div>
            <p>If you didn't request this password reset, please ignore this email.</p>
            <p>This link will expire in {{expiryTime}}.</p>
            <p>Best regards,<br>The {{companyName}} Team</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Password Reset Request - {{companyName}}
        
        Hello {{name}},
        
        We received a request to reset your password for your {{companyName}} account.
        
        Click the link below to reset your password:
        {{resetLink}}
        
        If you didn't request this password reset, please ignore this email.
        
        This link will expire in {{expiryTime}}.
        
        Best regards,
        The {{companyName}} Team
      `
    };
  }

  /**
   * Newsletter template
   */
  static getNewsletterTemplate(): EmailTemplate {
    return {
      subject: '{{newsletterTitle}} - {{companyName}} Newsletter',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Newsletter</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #2c3e50;">{{newsletterTitle}}</h1>
            <p>Hello {{name}},</p>
            <p>{{newsletterIntro}}</p>
            
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h2 style="color: #34495e;">Featured Content</h2>
              <p>{{featuredContent}}</p>
            </div>
            
            <p>{{newsletterBody}}</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{ctaLink}}" style="background-color: #27ae60; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">{{ctaText}}</a>
            </div>
            
            <p>Best regards,<br>The {{companyName}} Team</p>
            
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
            <p style="font-size: 12px; color: #7f8c8d;">
              You're receiving this email because you subscribed to our newsletter. 
              <a href="{{unsubscribeLink}}" style="color: #3498db;">Unsubscribe</a>
            </p>
          </div>
        </body>
        </html>
      `,
      text: `
        {{newsletterTitle}} - {{companyName}} Newsletter
        
        Hello {{name}},
        
        {{newsletterIntro}}
        
        Featured Content:
        {{featuredContent}}
        
        {{newsletterBody}}
        
        {{ctaText}}: {{ctaLink}}
        
        Best regards,
        The {{companyName}} Team
        
        ---
        You're receiving this email because you subscribed to our newsletter. 
        Unsubscribe: {{unsubscribeLink}}
      `
    };
  }

  /**
   * Order confirmation template
   */
  static getOrderConfirmationTemplate(): EmailTemplate {
    return {
      subject: 'Order Confirmation #{{orderNumber}} - {{companyName}}',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Order Confirmation</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #27ae60;">Order Confirmed!</h1>
            <p>Hello {{customerName}},</p>
            <p>Thank you for your order! We're excited to let you know that your order has been confirmed and is being processed.</p>
            
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h2 style="color: #34495e;">Order Details</h2>
              <p><strong>Order Number:</strong> {{orderNumber}}</p>
              <p><strong>Order Date:</strong> {{orderDate}}</p>
              <p><strong>Total Amount:</strong> {{totalAmount}}</p>
              <p><strong>Shipping Address:</strong> {{shippingAddress}}</p>
            </div>
            
            <h3>Items Ordered:</h3>
            <ul>
              {{#each items}}
              <li>{{name}} - {{quantity}} x {{price}}</li>
              {{/each}}
            </ul>
            
            <p>We'll send you a shipping confirmation email once your order ships.</p>
            <p>If you have any questions, please contact our customer support.</p>
            
            <p>Best regards,<br>The {{companyName}} Team</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Order Confirmation #{{orderNumber}} - {{companyName}}
        
        Hello {{customerName}},
        
        Thank you for your order! We're excited to let you know that your order has been confirmed and is being processed.
        
        Order Details:
        - Order Number: {{orderNumber}}
        - Order Date: {{orderDate}}
        - Total Amount: {{totalAmount}}
        - Shipping Address: {{shippingAddress}}
        
        Items Ordered:
        {{#each items}}
        - {{name}} - {{quantity}} x {{price}}
        {{/each}}
        
        We'll send you a shipping confirmation email once your order ships.
        
        If you have any questions, please contact our customer support.
        
        Best regards,
        The {{companyName}} Team
      `
    };
  }

  /**
   * Custom template creator
   */
  static createCustomTemplate(subject: string, html: string, text?: string): EmailTemplate {
    return {
      subject,
      html,
      text
    };
  }
}

