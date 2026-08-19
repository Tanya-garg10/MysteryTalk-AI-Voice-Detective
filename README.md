<div align="center">

# 🕵️ MysteryTalk — AI Voice Detective

**An immersive AI-powered voice mystery game where you interrogate suspects to solve a case!**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?logo=typescript)](https://www.typescriptlang.org)
[![Groq AI](https://img.shields.io/badge/Groq-AI-green?logo=groq)](https://groq.com)
[![ElevenLabs](https://img.shields.io/badge/ElevenLabs-TTS-purple?logo=elevenlabs)](https://elevenlabs.io)
[![Agora](https://img.shields.io/badge/Agora-RTC-red)](https://www.agora.io)

</div>

## 🎮 What is MysteryTalk?

MysteryTalk is an **AI Voice Detective game** where you play as a detective interrogating AI-powered suspects using your real voice. Each suspect has a unique personality, secrets, and alibis. Your job is to ask the right questions, gather clues, and identify the culprit before time runs out!

- 🎙️ **Real-time voice conversations** with AI suspects via Agora RTC
- 🧠 **Groq AI** powers each suspect's personality, memory, and responses
- 🔊 **ElevenLabs TTS** provides high-quality voice synthesis
- 🔍 **Evidence board** tracks clues discovered during interrogations
- 👥 **Multiple suspects** — each with different alibis and secrets
- 🏆 **Scoring system** based on accuracy and deduction skills

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Build Tool | Vite 6 |
| Backend | Express.js + TypeScript (tsx) |
| AI | Groq AI (`groq-sdk`) |
| Voice TTS | ElevenLabs API |
| Voice RTC | Agora RTC SDK |
| Animations | Motion (Framer Motion) |

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ (or [Bun](https://bun.sh))
- A **Groq API Key** — get one free at [Groq Console](https://console.groq.com/keys)
- An **ElevenLabs API Key** — get one free at [ElevenLabs Console](https://elevenlabs.io/app/settings/api-keys)
- An **Agora Account** — get App ID & Certificate at [Agora Console](https://console.agora.io)

### 1. Clone the Repository

```bash
git clone https://github.com/Tanya-garg10/MysteryTalk-AI-Voice-Detective.git
cd MysteryTalk-AI-Voice-Detective
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example env file and fill in your keys:

```bash
cp .env.example .env
```

Open `.env` and set:

```env
GROQ_API_KEY="your_groq_api_key_here"
ELEVENLABS_API_KEY="your_elevenlabs_api_key_here"
ELEVENLABS_VOICE_ID="29vD33N1CtxCmqQRPOHJ"
APP_URL="http://localhost:3000"
VITE_AGORA_APP_ID="your_agora_app_id"
AGORA_APP_CERTIFICATE="your_agora_app_certificate"
```

### 4. Run the App

```bash
npm run dev
```

Open your browser at **http://localhost:3000** 🎉

## 📁 Project Structure

```
mysterytalk/
├── src/
│   ├── components/          # React UI components
│   │   ├── CaseIntroBanner.tsx   # Case introduction screen
│   │   ├── EvidenceLog.tsx       # Clues & evidence tracker
│   │   ├── Header.tsx            # App header
│   │   ├── ScoreModal.tsx        # End-game score modal
│   │   ├── SuspectsBoard.tsx     # Suspects selection panel
│   │   ├── TranscriptChat.tsx    # Conversation transcript
│   │   └── VoiceVisualizer.tsx   # Real-time audio visualizer
│   ├── data/
│   │   └── caseData.ts           # Case details & suspect profiles
│   ├── utils/
│   │   ├── agoraUtils.ts         # Agora RTC helpers
│   │   └── audioUtils.ts         # Audio processing utilities
│   ├── types.ts                  # TypeScript interfaces
│   ├── App.tsx                   # Root component
│   └── main.tsx                  # App entry point
├── server.ts                     # Express backend + Agora token server
├── index.html                    # HTML entry point
├── vite.config.ts                # Vite configuration
├── tsconfig.json                 # TypeScript configuration
└── .env.example                  # Environment variable template
```

## 🎯 How to Play

1. **Read the Case** — Study the case brief and understand what happened
2. **Choose a Suspect** — Select who you want to interrogate first
3. **Start Voice Chat** — Click the mic button and start speaking
4. **Ask Smart Questions** — Probe for inconsistencies in their alibis
5. **Collect Evidence** — Clues auto-log as you discover them
6. **Make Your Accusation** — When ready, name your culprit and get scored!

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

<div align="center">

Made with ❤️ by [Tanya Garg](https://github.com/Tanya-garg10)

</div>
