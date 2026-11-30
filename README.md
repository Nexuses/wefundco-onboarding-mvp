# WeFundCo Onboarding MVP

Three-screen Surepass onboarding for WeFundCo: **find your business → confirm it → verify you own it**, then existing details arrive prefilled.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without `SUREPASS_TOKEN`, the app runs in **mock mode** with demo businesses.

```bash
cp .env.example .env.local
# optional: SUREPASS_TOKEN=your_token
```

## Demo data

| Search | What happens |
|--------|----------------|
| `Nimbus` or `29AABCU9603R1ZM` | Happy path — confirm, OTP `123456`, details prefilled |
| `GreenLeaf` | Already registered — claim via OTP or contact support |
| CIN `U72900KA2019PTC123456` | Matches Nimbus legal name → MCA order mocked |
| CIN `U74999MH2010PTC999888` | Name mismatch — no paid order |

## Flow

1. **Find** — GSTIN or company name + DPDP consent; “I don’t have a GST number” for angels/startups  
2. **Confirm** — registry card; duplicate check by GSTIN + PAN; claim path if taken  
3. **Verify** — GST OTP (skippable); success → GST-verified badge  
4. **Details** — prefilled & editable; CIN only for companies/LLPs; name-match before MCA docs  

## Surepass APIs

| Step | Endpoint |
|------|----------|
| Name search | `POST /api/v1/corporate/name-to-gstin` |
| GSTIN Advanced | `POST /api/v1/corporate/gstin-advanced` |
| OTP init | `POST /api/v1/corporate-otp/gstin/init` |
| OTP submit | `POST /api/v1/corporate-otp/gstin/submit-otp` |
| CIN details | `POST /api/v1/corporate/company-details` |

App proxies these via `/api/search`, `/api/gstin`, `/api/otp/*`, `/api/cin`. Successful GSTIN lookups are cached for 30 days.
