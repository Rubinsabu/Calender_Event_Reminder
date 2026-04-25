import cron from 'node-cron';
import { google } from 'googleapis';
import twilio from 'twilio';
import { User } from '../models/User';
import dotenv from 'dotenv';

dotenv.config();

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Store notified event IDs to prevent duplicate calls for the same event
const notifiedEvents = new Set<string>();

// Run every minute
cron.schedule('* * * * *', async () => {
  console.log('Running event checker cron job...');
  try {
    // Find all users who have a phone number and a refresh token
    const users = await User.find({
      phoneNumber: { $exists: true, $ne: '' },
      refreshToken: { $exists: true, $ne: '' }
    });

    const now = new Date();
    // Look for events starting between 5 and 6 minutes from now
    const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60000);
    const sixMinutesFromNow = new Date(now.getTime() + 6 * 60000);

    for (const user of users) {
      try {
        const oauth2Client = new google.auth.OAuth2(
          process.env.GOOGLE_CLIENT_ID,
          process.env.GOOGLE_CLIENT_SECRET
        );

        oauth2Client.setCredentials({
          refresh_token: user.refreshToken
        });

        const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

        const response = await calendar.events.list({
          calendarId: 'primary',
          timeMin: fiveMinutesFromNow.toISOString(),
          timeMax: sixMinutesFromNow.toISOString(),
          singleEvents: true,
          orderBy: 'startTime',
        });

        const events = response.data.items;

        if (events && events.length > 0) {
          for (const event of events) {
            if (event.id && notifiedEvents.has(event.id)) {
              continue; // Skip if we already called for this event
            }

            const summary = event.summary || 'an upcoming event';
            console.log(`Event found for ${user.email}: ${summary}. Triggering call...`);
            
            // Trigger Twilio Call
            await twilioClient.calls.create({
              twiml: `<Response><Say>Hello! This is a friendly reminder for your upcoming Google Calendar event: ${summary}. It starts in exactly 5 minutes. Have a great day!</Say></Response>`,
              to: user.phoneNumber as string,
              from: process.env.TWILIO_PHONE_NUMBER as string,
            });
            console.log(`Call triggered to ${user.phoneNumber}`);

            // Mark as notified
            if (event.id) {
              notifiedEvents.add(event.id);
            }
          }
        }
      } catch (userError) {
        console.error(`Error processing events for user ${user.email}:`, userError);
      }
    }
  } catch (error) {
    console.error('Cron job error:', error);
  }
});
