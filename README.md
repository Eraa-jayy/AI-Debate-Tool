# Debate Me — AI Debate Partner

Practice your argumentation skills against an AI debate opponent that takes the opposite side.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Add your Anthropic API key:
   ```bash
   cp .env.local.example .env.local
   ```
   Then edit `.env.local` and replace `your_key_here` with your actual [Anthropic API key](https://console.anthropic.com/).

3. Run the dev server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Anthropic Claude API (server-side only)
