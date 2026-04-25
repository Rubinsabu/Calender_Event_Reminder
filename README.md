# Google Event to Call Alert System

A full-stack application that allows users to authenticate with Google, grant access to their Google Calendar, and set up automated phone call reminders for upcoming events using Twilio. The system checks for events starting exactly in the next 5 minutes and places an automated text-to-speech call to the user.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui.
- **Backend:** Node.js, Express, TypeScript, Mongoose.
- **Database:** MongoDB.
- **Automation & APIs:** `node-cron`, Google Calendar API (OAuth2 offline access), Twilio Voice API.

---

## 🚀 Setup Instructions

### 1. Prerequisites
- **Node.js** (v18 or newer recommended).
- **MongoDB** running locally or a MongoDB Atlas connection string.
- A **Google Cloud Platform (GCP)** Account.
- A **Twilio** Account.

### 2. Twilio Configuration
1. Sign up / Log in to [Twilio Console](https://console.twilio.com/).
2. Get your **Account SID** and **Auth Token** from the dashboard.
3. Purchase or obtain a **Twilio Phone Number** with Voice capabilities.
4. *Note: If using a trial account, you must verify the destination phone number in the Twilio console before the system can call it.*

### 3. Google Cloud Platform Configuration
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new Project.
3. Navigate to **APIs & Services > Library** and enable the **Google Calendar API**.
4. Navigate to **APIs & Services > OAuth consent screen**.
   - Choose **External** user type.
   - Fill in the required app info and developer contact.
   - Add the following scopes:
     - `.../auth/userinfo.email`
     - `.../auth/userinfo.profile`
     - `.../auth/calendar.readonly`
   - Add your personal email to **Test users** (since the app is in testing phase).
5. Navigate to **APIs & Services > Credentials**.
   - Click **Create Credentials** > **OAuth client ID**.
   - Application type: **Web application**.
   - Authorized redirect URIs: `http://localhost:5000/auth/google/callback`.
   - Click Create and copy your **Client ID** and **Client Secret**.

### 4. Backend Setup
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file in the `backend` directory based on `.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/event-caller # Or your MongoDB Atlas URL

   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

   FRONTEND_URL=http://localhost:3000

   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=your_twilio_phone_number # e.g., +1234567890
   ```
3. Start the backend server (development mode with hot-reload):
   ```bash
   npm run dev
   ```

### 5. Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   npm install
   ```
2. The frontend `.env.local` is already configured for local development (`NEXT_PUBLIC_BACKEND_URL=http://localhost:5000`). If your backend is running on a different port, update `.env.local`.
3. Start the frontend server:
   ```bash
   npm run dev
   ```

---

## 💡 How to Test
1. Make sure your MongoDB is running and both `frontend` and `backend` servers are started.
2. Go to `http://localhost:3000` in your browser.
3. Click **Sign in with Google** and grant the requested calendar permissions.
4. Once redirected to the Dashboard, enter your real phone number (with country code, e.g., `+1` or `+91`). **Ensure this number is verified on Twilio if using a trial account.**
5. Go to your Google Calendar and create a test event starting exactly **5 to 6 minutes** from the current time.
6. Watch the backend console. Every minute, the cron job runs. When it detects your event, it will log a trigger message and use Twilio to call your phone.
7. Answer the call to hear the automated text-to-speech reminder!
