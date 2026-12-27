# Learn Grow Brightpath

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
copy .env.example .env
npm run db:migrate:local
npm run dev
```

Set `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, and `ADMIN_SESSION_SECRET` in `.env` before the first admin login. The first Super Admin is created from those values. Admin password-reset email is not connected yet.
