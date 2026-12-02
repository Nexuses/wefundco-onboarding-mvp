# WeFundCo Onboarding MVP (exact UI clone)

Next.js demo that mirrors **`wefundco-frontend-main`** onboarding UI (tokens, shell, hub, steps) plus mock Surepass GST verify → OTP → dashboard.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → redirects to `/onboarding/start`.

## Demo path

1. **Start** - country + role (Startup / Investor / Vendor)  
2. **Complete profile hub** - same card slider; only Company Details is active  
3. **Company** - GSTIN Verify (mock Surepass) → OTP modal (any code) → autofill  
4. Role steps - looking-for / fundraising | funding | services  
5. **Done** → **Dashboard** (sidebar + matches + profile summary)

### Demo GSTIN

`29AABCU9603R1ZM` (Nimbus demo) · real GSTINs: OTP SMS to GST mobile · demo GSTIN: any 6-digit code

## Design

Colors, spacing, Inter font, `bg-gradient-main`, steppers, and form chrome match `wefundco-frontend-main` Tailwind tokens (`#1895B2` primary, etc.).
