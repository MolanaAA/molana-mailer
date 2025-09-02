import { MolanaMailer, EmailTemplates } from '../src/index';

async function basicUsageExample() {
  console.log('🚀 Molana Mailer - Basic Usage Example\n');

  // Create a mailer instance with Gmail
  const mailer = new MolanaMailer({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER || 'your-email@gmail.com',
      pass: process.env.GMAIL_APP_PASSWORD || 'your-app-password'
    }
  });

  try {
    // Verify connection
    console.log('🔍 Verifying SMTP connection...');
    const isConnected = await mailer.verifyConnection();
    
    if (!isConnected) {
      console.error('❌ Failed to connect to SMTP server');
      console.log('💡 Make sure to set GMAIL_USER and GMAIL_APP_PASSWORD environment variables');
      return;
    }
    
    console.log('✅ SMTP connection verified successfully!\n');

    // Example 1: Send a simple email
    console.log('📧 Sending simple email...');
    const simpleEmailResult = await mailer.sendEmail({
      from: process.env.GMAIL_USER || 'your-email@gmail.com',
      to: 'recipient@example.com',
      subject: 'Hello from Molana Mailer!',
      text: 'This is a test email sent using Molana Mailer.',
      html: '<h1>Hello!</h1><p>This is a test email sent using <strong>Molana Mailer</strong>.</p>'
    });
    console.log('✅ Simple email sent successfully!');
    console.log('Message ID:', simpleEmailResult.messageId, '\n');

    // Example 2: Send email with template
    console.log('📝 Sending email with welcome template...');
    const welcomeTemplate = EmailTemplates.getWelcomeTemplate();
    
    const templateEmailResult = await mailer.sendTemplateEmail(
      welcomeTemplate,
      {
        name: 'John Doe',
        companyName: 'Molana Corp'
      },
      {
        from: process.env.GMAIL_USER || 'your-email@gmail.com',
        to: 'john.doe@example.com'
      }
    );
    console.log('✅ Template email sent successfully!');
    console.log('Message ID:', templateEmailResult.messageId, '\n');

    // Example 3: Send email with attachment
    console.log('📎 Sending email with attachment...');
    const attachmentEmailResult = await mailer.sendEmail({
      from: process.env.GMAIL_USER || 'your-email@gmail.com',
      to: 'recipient@example.com',
      subject: 'Email with Attachment',
      text: 'This email contains an attachment.',
      html: '<h1>Email with Attachment</h1><p>This email contains an attachment.</p>',
      attachments: [
        {
          filename: 'test.txt',
          content: 'This is a test attachment content.',
          contentType: 'text/plain'
        }
      ]
    });
    console.log('✅ Email with attachment sent successfully!');
    console.log('Message ID:', attachmentEmailResult.messageId, '\n');

    console.log('🎉 All examples completed successfully!');

  } catch (error) {
    console.error('❌ Error occurred:', error instanceof Error ? error.message : error);
  }
}

// Run the example if this file is executed directly
if (require.main === module) {
  basicUsageExample().catch(console.error);
}

export { basicUsageExample };

