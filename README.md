# 🤖 Virtual Assistant - College Event Management Portal

An AI-powered virtual assistant for managing college events, built with React and Node.js, integrated with Google's Gemini AI.

## ✨ Features

- 🎓 Student event browsing and registration
- 👨‍💼 Admin dashboard for event management
- 🤖 AI-powered chatbot using Gemini API
- 📢 Event announcements and notifications
- 📊 Real-time event statistics

## 🛠️ Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **AI:** Google Gemini API
- **Database:** JSON file storage

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Gemini API Key ([Get one here](https://aistudio.google.com/app/apikey))

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Tanya391/Virtual-Assistant.git
cd Virtual-Assistant
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory (or copy from `.env.example`):

```env
GEMINI_API_KEY=your_api_key_here
PORT=3000
```

**⚠️ Important:** Replace `your_api_key_here` with your actual Gemini API key.

### 3. Frontend Setup

```bash
cd ../client
npm install
```

Create a `.env.local` file in the `client` directory (or copy from `.env.example`):

```env
VITE_GEMINI_API_KEY=your_api_key_here
```

**⚠️ Important:** Replace `your_api_key_here` with your actual Gemini API key.

### 4. Run the Application

**Start the Backend Server:**

```bash
cd backend
node server.js
```

The backend will run on `http://localhost:3000`

**Start the Frontend (in a new terminal):**

```bash
cd client
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🔒 Security Notes

- Never commit `.env` or `.env.local` files to GitHub
- Keep your Gemini API key private
- The `.gitignore` file is configured to exclude sensitive files

## 📁 Project Structure

```
Virtual-Assistant/
├── backend/           # Node.js backend server
│   ├── server.js      # Main server file
│   ├── services/      # AI services
│   ├── .env.example   # Environment template
│   └── package.json
├── client/            # React frontend
│   ├── src/           # Source files
│   ├── .env.example   # Environment template
│   └── package.json
└── README.md
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the MIT License.
