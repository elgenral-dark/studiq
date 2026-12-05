# studiQ

![](https://img.shields.io/badge/Node.js-22.13%2B-brightgreen?style=flat-square) [![tests](https://img.shields.io/badge/tests-25%20passing-blue.svg?style=flat-square)](./server/test)

studiQ is a study-planning app for students that lives in your browser, understands your schedule, and helps you study smarter by building a daily plan, clearing your backlog before exams, and giving every lesson its own focus timer -- all in Arabic, Egyptian Arabic, or English. Use it on your phone, on your laptop, or install it as an app.

**Learn more in the [deployment guide](./server/DEPLOY.md)**.

## Screenshots

| Today | Schedule | Chat |
| :---: | :---: | :---: |
| ![Today screen](./docs/today.jpg) | ![Schedule screen](./docs/schedule.png) | ![Chat screen](./docs/chat.jpg) |
| Daily study tasks, timers & 24h free trial status | Weekly strip & hourly study timeline | Built-in study assistant & quick prompts |

| Subscription | Settings | Admin Panel |
| :---: | :---: | :---: |
| ![Subscription screen](./docs/subscription.jpg) | ![Settings screen](./docs/settings.png) | ![Admin panel](./docs/admin.png) |
| Plans, trial progress & Vodafone Cash checkout | Profile, language/theme toggles & account controls | Payment review, trial status & user management |

## Get started
> \[!NOTE\] studiQ needs Node.js 22.13 or newer and has no npm dependencies, so there is nothing to `npm install`.

For more deployment options, backups, and troubleshooting, see the [deployment guide](./server/DEPLOY.md).

1. Run studiQ:

   **Local (Recommended for trying it out):**

   ```bash
   cd server
   cp .env.example .env
   set -a; . ./.env; set +a
   npm start
   ```

   **Docker Compose (Production, automatic HTTPS):**

   ```bash
   cd server
   docker run --rm -v "$PWD":/w -w /w node:22-slim node scripts/gen-env.js --domain your-domain.com --email admin@your-domain.com
   mkdir -p data backups && chown -R 1000:1000 data backups
   docker compose up -d --build
   ```

   **systemd (Linux server, no Docker):**

   ```bash
   cd server
   node scripts/gen-env.js --domain your-domain.com --email admin@your-domain.com
   sudo cp deploy/studiq.service /etc/systemd/system/ && sudo systemctl enable --now studiq
   ```

   **Tests:**

   ```bash
   cd server && npm test
   ```
2. Open `http://localhost:4000` in your browser.

## Admin page

The admin page at `/admin` is where payments are reviewed and subscriptions are activated. It is protected by its own email and password (`ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`). See the [server README](./server/README.md) for the API and configuration reference.

## Reporting Bugs

We welcome your feedback. Use Settings → Support inside the app to report issues, or file a GitHub issue in this repository.

## Connect on WhatsApp

Reach support on WhatsApp at [+20 106 852 4301](https://wa.me/201068524301) to get help, share feedback, or ask about your subscription.

## Data collection, usage, and retention

When you use studiQ, we collect the information needed to run the service, which includes account details (name, email, and a hashed password), study details (grade, subjects, schedule, exams, and your generated plan and progress), payment details (plan, amount, sender wallet number, and the proof-of-transfer photo), and messages you send to support.

### How we use your data

See our [Privacy Policy](./server/public/privacy.html), served at `/privacy` in the app.

### Privacy safeguards

We have implemented several safeguards to protect your data, including hashed passwords, restricted access to payment proofs and session data, immediate deletion of your data when you delete your account, limited retention of backups, and clear policies against selling data or using third-party trackers.

For full details, please review our [Terms of Use](./server/public/terms.html) and [Privacy Policy](./server/public/privacy.html).
