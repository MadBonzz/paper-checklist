# Setup Instructions for Firebase Integration

Because Firebase requires configuring your specific backend project in the Google Cloud/Firebase Console, I need you to set up a free Firebase project to get your **Firebase Configuration object**.

### Step 1: Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/) and click **"Add project"**.
2. Name it something like `lossfunk-checklist`. 
3. (Optional) Disable Google Analytics for now unless you want it.

### Step 2: Enable Capabilities
In your new project dashboard, you need to enable three services from the left sidebar under "Build":

1. **Authentication**: 
   - Click "Get started".
   - Go to "Sign-in method" > Add new provider > **Email/Password**.
   - Enable it and save.
2. **Firestore Database**:
   - Click "Create database".
   - Choose **"Start in test mode"** (this allows you to read/write for 30 days while you test).
   - Choose a location (e.g., `us-central1`) and click Enable.
3. **Storage**:
   - Click "Get started".
   - Choose **"Start in test mode"** again.

### Step 3: Get Your Web Configuration
1. Go back to your Firebase "Project Overview" (top left home button).
2. Click the **`</>` (Web)** icon to add a web app.
3. Register the app (name it `lossfunk-web-app`). You do *not* need to check Firebase Hosting for now.
4. Firebase will output a code block that looks like this:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDOCAbC123dEf456GhI789jKl012-MnO",
  authDomain: "lossfunk-checklist.firebaseapp.com",
  projectId: "lossfunk-checklist",
  storageBucket: "lossfunk-checklist.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:1234567890abcdef"
};
```

### Next Steps:
Once you have generated that `firebaseConfig` object, please **paste it here to me**. 

I have already scaffolded the necessary Firebase imports in your `index.html`. Once you give me the config, I will wire up `app.js` to use your real database, storage, and authentication!
