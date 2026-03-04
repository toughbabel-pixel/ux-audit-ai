# UX Audit AI

UX Audit AI is a micro SaaS web app that audits UI screenshots with OpenAI Vision and returns structured, actionable feedback.

## Features

- Upload a website or product screenshot
- AI-powered analysis via OpenAI Vision API
- Feedback grouped by:
  - Usability issues
  - Accessibility issues
  - Layout problems
  - Improvement suggestions
- Export a polished PDF report
- Clean dashboard UX built with React + Tailwind CSS

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express
- **AI:** OpenAI API (Vision-capable model)
- **Report export:** PDFKit

## Project Structure

- `client/` React + Tailwind dashboard app
- `server/` Express API with OpenAI integration and PDF generation

## Prerequisites

- Node.js 18+
- npm 9+
- OpenAI API key

## Environment Variables

Create `server/.env`:

```bash
OPENAI_API_KEY=your_openai_api_key
PORT=3001
```

## Install

```bash
npm install
```

## Run in Development

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

## Production Build

```bash
npm run build
npm run start
```

## API Endpoints

- `POST /api/analyze` - multipart upload (`screenshot`) and returns JSON audit
- `POST /api/export-pdf` - accepts analysis JSON and returns downloadable PDF
- `GET /api/health` - health check

## Production Readiness Notes

- Strict payload validation with Zod
- Upload size limits to protect backend memory
- JSON-only structured model response contract
- Graceful error handling for API and export workflows
- Sanitized filename handling for report downloads
