import { MolanaMailer, EmailTemplates } from '../src/index';

async function bulkEmailExample() {
  console.log('📦 Molana Mailer - Bulk Email Example\n');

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

    // Example 1: Send bulk emails with different content
    console.log('📧 Sending bulk emails with different content...');
    
    const bulkEmails = [
      {
        from: process.env.GMAIL_USER || 'your-email@gmail.com',
        to: 'user1@example.com',
        subject: 'Welcome User 1!',
        text: 'Hello User 1, welcome to our platform!',
        html: '<h1>Hello User 1!</h1><p>Welcome to our platform!</p>'
      },
      {
        from: process.env.GMAIL_USER || 'your-email@gmail.com',
        to: 'user2@example.com',
        subject: 'Welcome User 2!',
        text: 'Hello User 2, welcome to our platform!',
        html: '<h1>Hello User 2!</h1><p>Welcome to our platform!</p>'
      },
      {
        from: process.env.GMAIL_USER || 'your-email@gmail.com',
        to: 'user3@example.com',
        subject: 'Welcome User 3!',
        text: 'Hello User 3, welcome to our platform!',
        html: '<h1>Hello User 3!</h1><p>Welcome to our platform!</p>'
      }
    ];

    const bulkResults = await mailer.sendBulkEmails(bulkEmails);
    
    console.log('📊 Bulk email results:');
    bulkResults.forEach((result, index) => {
      if (result.success) {
        console.log(`✅ Email ${index + 1} sent successfully to ${bulkEmails[index].to}`);
      } else {
        console.log(`❌ Email ${index + 1} failed to send to ${bulkEmails[index].to}: ${result.error}`);
      }
    });
    console.log('');

    // Example 2: Send bulk newsletter using template
    console.log('📰 Sending bulk newsletter using template...');
    
    const newsletterTemplate = EmailTemplates.getNewsletterTemplate();
    
    const subscribers = [
      { email: 'subscriber1@example.com', name: 'Subscriber 1' },
      { email: 'subscriber2@example.com', name: 'Subscriber 2' },
      { email: 'subscriber3@example.com', name: 'Subscriber 3' }
    ];

    const newsletterEmails = subscribers.map(subscriber => ({
      from: process.env.GMAIL_USER || 'your-email@gmail.com',
      to: subscriber.email,
      subject: newsletterTemplate.subject,
      html: newsletterTemplate.html,
      text: newsletterTemplate.text
    }));

    const newsletterResults = await mailer.sendBulkEmails(newsletterEmails);
    
    console.log('📊 Newsletter results:');
    newsletterResults.forEach((result, index) => {
      if (result.success) {
        console.log(`✅ Newsletter sent successfully to ${subscribers[index].email}`);
      } else {
        console.log(`❌ Newsletter failed to send to ${subscribers[index].email}: ${result.error}`);
      }
    });
    console.log('');

    // Example 3: Send bulk password reset emails
    console.log('🔐 Sending bulk password reset emails...');
    
    const passwordResetTemplate = EmailTemplates.getPasswordResetTemplate();
    
    const usersNeedingReset = [
      { email: 'user1@example.com', name: 'User 1', resetLink: 'https://example.com/reset?token=abc123' },
      { email: 'user2@example.com', name: 'User 2', resetLink: 'https://example.com/reset?token=def456' },
      { email: 'user3@example.com', name: 'User 3', resetLink: 'https://example.com/reset?token=ghi789' }
    ];

    const passwordResetEmails = usersNeedingReset.map(user => ({
      from: process.env.GMAIL_USER || 'your-email@gmail.com',
      to: user.email,
      subject: passwordResetTemplate.subject,
      html: passwordResetTemplate.html,
      text: passwordResetTemplate.text
    }));

    const passwordResetResults = await mailer.sendBulkEmails(passwordResetEmails);
    
    console.log('📊 Password reset results:');
    passwordResetResults.forEach((result, index) => {
      if (result.success) {
        console.log(`✅ Password reset email sent successfully to ${usersNeedingReset[index].email}`);
      } else {
        console.log(`❌ Password reset email failed to send to ${usersNeedingReset[index].email}: ${result.error}`);
      }
    });
    console.log('');

    console.log('🎉 All bulk email examples completed successfully!');

  } catch (error) {
    console.error('❌ Error occurred:', error instanceof Error ? error.message : error);
  }
}

// Run the example if this file is executed directly
if (require.main === module) {
  bulkEmailExample().catch(console.error);
}

export { bulkEmailExample };

