# CivicLens — Political Integrity Index

AI-powered nonpartisan politician integrity scoring. Powered by Claude.

---

## Deploy to Netlify (5 minutes)

### Step 1 — Get your Anthropic API key
1. Go to https://console.anthropic.com
2. Click **API Keys** → **Create Key**
3. Copy the key (starts with `sk-ant-...`)

### Step 2 — Deploy to Netlify

**Option A: Drag & Drop (easiest)**
1. Go to https://app.netlify.com
2. Sign up / log in (free)
3. Drag the entire `civiclens` folder onto the Netlify dashboard
4. Netlify will detect `netlify.toml` and deploy automatically

**Option B: GitHub (recommended for updates)**
1. Push this folder to a GitHub repo
2. Go to https://app.netlify.com → **Add new site** → **Import from Git**
3. Select your repo
4. Build settings are auto-detected from `netlify.toml`
5. Click **Deploy site**

### Step 3 — Add your API key as an environment variable
1. In Netlify dashboard → your site → **Site configuration** → **Environment variables**
2. Click **Add a variable**
3. Key: `ANTHROPIC_API_KEY`
4. Value: paste your `sk-ant-...` key
5. Click **Save**
6. Go to **Deploys** → **Trigger deploy** → **Deploy site** (to pick up the new env var)

### Step 4 — Done!
Your site is live at `https://your-site-name.netlify.app`

---

## Project Structure

```
civiclens/
├── netlify.toml                    # Netlify config
├── public/
│   └── index.html                  # Frontend
└── netlify/
    └── functions/
        └── analyze.js              # Serverless API proxy
```

## How it works

- The browser calls `/.netlify/functions/analyze` (your own serverless function)
- The function securely adds your API key and forwards the request to Anthropic
- The API key is **never exposed** to the browser

## Scoring Dimensions

| Dimension | What it measures |
|---|---|
| Campaign Finance | PAC money, donor profile, dark money, self-funding |
| Policy Consistency | Voting record vs stated positions |
| Conflicts of Interest | Stock trades, nepotism, financial disclosures |
| Ethics Record | Investigations, censures, criminal charges |
| Transparency | Disclosure quality, tax returns, FOIA responsiveness |

Plus geopolitical stances: Israel/Gaza, Ukraine, China, Immigration, Climate.

---

## Customization

- **Add more politicians to quick chips**: edit the `chip` buttons in `public/index.html`
- **Adjust scoring prompt**: edit `SYSTEM_PROMPT` in `netlify/functions/analyze.js`
- **Expand to state politicians**: the AI handles these automatically — just search for them
