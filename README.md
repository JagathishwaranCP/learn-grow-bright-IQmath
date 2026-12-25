# Learn Grow Brightpath

Act as a senior UI/UX designer and full-stack developer. Build a professional,
trustworthy, modern EdTech website using the details below.

MY PLAN
- Brand name: [name]
- What we offer: [courses / live classes / test prep / skill training]
- Target students: [school / college / working professionals]
- What makes us different: [your strengths]
- Pricing: [free / one-time / subscription, with amounts]
- Extra features or notes: [paste your full plan here]

DESIGN
- Style: clean, neat, spacious, easy to scan
- Colors: deep navy #0F2A4A, primary blue #2563EB, teal accent #0D9488,
  background #F8FAFC, text #1E293B
- Fonts: Plus Jakarta Sans for headings, Inter for body text
- Rounded cards, soft shadows, consistent icons and spacing

ANIMATION
- Subtle fade and slide-in on scroll
- Hover effects on cards and buttons
- Animated counters and smooth page transitions
- Keep it fast, and respect "reduce motion" settings

TRUST
- Show instructor profiles, clear pricing, refund policy and contact details
- Add spaces for reviews, results and partner logos. Label placeholders
  clearly and do not invent numbers or testimonials.

TECH
- Next.js, TypeScript, Tailwind CSS, Framer Motion
- Supabase for login and database
- Payments: [Razorpay / Stripe / none for now]
- Mobile-first, accessible, SEO-friendly, fast loading

HOW TO WORK
First show the sitemap and folder structure. Then build the design system and
Home page. Wait for my approval before building the other pages one by one.
Use reusable components and give setup and deployment steps.


use this logo and color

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
