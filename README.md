# 🏠 Property Price Game

Guess real property prices across New York, London, and Dubai.  
Powered by **Kimi K2.5** (Moonshot AI) for live listing data, hosted free on **Netlify**.

## Architecture

```
Browser (game UI)
    │
    ├── POST /.netlify/functions/get-properties
    │       │
    │       ├── Moonshot API (Kimi K2.5 with web search)
    │       │   └── Searches StreetEasy, Zoopla, Bayut, etc.
    │       │
    │       └── Returns JSON with real listings + prices
    │
    └── Falls back to static data if API fails
```

**Your Moonshot API key stays server-side in the Netlify function. It is NEVER sent to the browser.**

## Quick Setup

### 1. Install Netlify CLI
```bash
npm install -g netlify-cli
```

### 2. Clone & configure
```bash
cd property-game
cp .env.example .env
```

Edit `.env` and add your Moonshot API key:
```
MOONSHOT_API_KEY=sk-your-actual-key-here
MOONSHOT_BASE_URL=https://api.moonshot.cn/v1
MOONSHOT_MODEL=kimi-k2.5
```

### 3. Install dependencies
```bash
npm install
```

### 4. Test locally
```bash
netlify dev
```
Open http://localhost:8888

### 5. Deploy to Netlify (free)
```bash
netlify login       # One-time: authenticate with Netlify
netlify init        # Link to a new Netlify site
netlify deploy --prod
```

### 6. Set environment variables on Netlify
Go to your Netlify dashboard → Site settings → Environment variables → Add:
- `MOONSHOT_API_KEY` = your key
- `MOONSHOT_BASE_URL` = https://api.moonshot.cn/v1
- `MOONSHOT_MODEL` = kimi-k2.5

**Or via CLI:**
```bash
netlify env:set MOONSHOT_API_KEY "sk-your-key-here"
netlify env:set MOONSHOT_BASE_URL "https://api.moonshot.cn/v1"
netlify env:set MOONSHOT_MODEL "kimi-k2.5"
```

## How It Works

1. Player clicks "Start Game"
2. Frontend calls `/.netlify/functions/get-properties`
3. Netlify function sends prompt to Kimi K2.5 asking it to search the web for current listings
4. Kimi searches real estate sites and returns structured JSON with actual prices
5. Game presents 5 properties, player slides to guess each price
6. If Kimi API fails for any reason, game seamlessly falls back to cached 2025 market data

## Security

- ✅ API key stored as Netlify environment variable (server-side only)
- ✅ `.env` is gitignored
- ✅ Browser never sees or sends the API key
- ✅ Netlify function acts as a secure proxy

## Free Tier Limits

Netlify Free plan gives you:
- 125,000 function invocations/month (each game = 1 invocation)
- 100 GB bandwidth/month
- That's ~4,000 games per day — more than enough

## File Structure

```
property-game/
├── public/
│   └── index.html          # Game frontend (vanilla HTML/JS)
├── netlify/
│   └── functions/
│       └── get-properties.js  # Secure API proxy
├── netlify.toml              # Netlify config
├── package.json
├── .env.example              # Template for API keys
├── .gitignore                # Keeps .env out of git
└── README.md
```

## Customization

- **Add cities**: Edit the prompt in `get-properties.js` to include more markets
- **Change model**: Update `MOONSHOT_MODEL` in your env vars
- **Adjust rounds**: Change `ROUNDS` constant in `index.html`
- **Style**: All CSS is in the `<style>` block in `index.html`
