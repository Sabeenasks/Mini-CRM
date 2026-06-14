# RetailPulse AI Engagement CRM

A complete browser-based shopper engagement CRM with AI-assisted campaign planning and simulated channel delivery.

## What it demonstrates

- Customer and order ingestion with realistic sample shopper data.
- Behavioral segmentation by city, spend, inactivity and preferred channel.
- AI-assisted campaign planning from a natural-language marketer goal.
- Personalized message templates using shopper attributes.
- A stubbed channel service that asynchronously calls back into a simulated CRM receipt API.
- Campaign insights for sent, delivered, failed, opened, read, clicked and order-attributed events.

## Run locally

Open `index.html` in a browser to start at the login page. The app has separate pages for:

- `index.html` - login
- `register.html` - registration
- `dashboard.html` - CRM dashboard

No build step or external service is required.

## Architecture note

The app is intentionally static for quick review. In production, the CRM send API, channel service and receipt API would be separate services backed by durable storage and a queue. Receipt callbacks would be idempotent, retryable and ordered by event timestamps.
