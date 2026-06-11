# OpenWebUI BYOK Clone for Termux

This is a personal, fully-functional OpenWebUI / ChatGPT clone built with React, Vite, and Express. It uses Bring-Your-Own-Key (BYOK) so your API key stays locally on your device.

## Features
- **BYOK (Bring Your Own Key)**: Safely enters your Gemini API key; it's saved locally.
- **Model Selection**: Dedicated models for Chat and TTS.
- **Thinking Mode**: A toggle designed for reasoning models.
- **Memory Across Chats**: Persistent context rules added to every chat.
- **LaTeX Rendering**: Renders mathematical equations using KaTeX.
- **File Uploads**: Supports inline file handling and image attachments for Vision prompts.
- **WebDAV Sync**: Built-in backend endpoints to push/pull your chats to a secure WebDAV server (like Nextcloud).

---

## Prerequisites (Termux Android)

1. Install [Termux](https://f-droid.org/en/packages/com.termux/) from F-Droid (avoid the Google Play version as it's outdated).
2. Open Termux and run the following setup commands:

```bash
# Update and upgrade packages
pkg update && pkg upgrade -y

# Install Node.js and Git
pkg install nodejs git -y
```

## Installation & Running

1. **Clone the Repository**
   ```bash
   git clone <your-github-repo-url>
   cd <your-repo-folder>
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Build the Application**
   ```bash
   npm run build
   ```

4. **Start the Server**
   ```bash
   npm run start
   ```

5. **Access the App**
   Open your Android browser (Chrome, Firefox, Brave) and navigate to:
   `http://localhost:3000`

## Setting up WebDAV Sync
Open the **Settings** menu inside the app. Navigate to the **WebDAV** tab and enter your WebDAV server details (e.g., `https://your-nextcloud.com/remote.php/webdav/`). Click **Push** to backup, or **Pull** to restore your chat history.
