# DualMind

A dual-mode AI chat app built with React + Vite.

## Modes

- **CHAT** — A helpful, witty AI assistant
- **DEBATE CLUB** — Two AIs (Alex vs Jordan) debate any topic for 3 rounds, then an AI judge declares a winner

## Setup

### 1. Get an Anthropic API Key

Go to [console.anthropic.com](https://console.anthropic.com) → API Keys → Create Key

### 2. Configure environment

```bash
cp .env.example .env
```

Open `.env` and paste your key:

```
VITE_ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Notes

- API calls are made directly from the browser using the Anthropic API
- The `anthropic-dangerous-direct-browser-access: true` header is required for browser-side requests
- Never commit your `.env` file — it's already in `.gitignore`
