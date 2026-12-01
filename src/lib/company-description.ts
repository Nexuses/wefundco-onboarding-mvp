import type { OnboardingData, OnboardingRole } from "./onboarding.config";

/**
 * Company Description templates, ported from wefundco-frontend-main
 * (composables/useCompanyDescription.ts).
 *  - grey tokens   -> auto-filled from the profile (incl. the GST lookup)
 *  - orange tokens -> typed in by the user, inline
 */

export type DescPart =
  | { kind: "text"; text: string }
  | { kind: "grey"; label: string; value: string }
  | { kind: "orange"; field: string; placeholder: string; value: string };

const TEMPLATES: Record<OnboardingRole, string> = {
  startup: `[Startup Name], founded in [Year] and based in [Country], operates in the [Industry Sector] space and is currently at the [Startup Stage] stage.
Led by [Founder Name(s)] experienced professionals with backgrounds in [Enter brief founder(s) background], the startup is addressing the challenge of [Enter Problem Statement] with an innovative solution that [Enter brief description of solution].

With a live product [or Enter MVP/prototype] available at [Website/App URL], the company has achieved key traction including [Monthly Active Users], [Revenue figures], and [notable metrics or milestones]. It has received recognition from [Enter Accelerator/Incubator/Awards, if any], and holds [Enter IP/patent status, if any].

The startup is currently raising [Funding Amount] in exchange for [Enter equity %], aiming to deploy the funds towards [Enter use of Funds Breakdown, e.g., tech development, go-to-market, hiring]. Supporting documents such as the pitch deck, cap table, and incorporation certificates are available for verified investors. The company is open to strategic mentorship, partnership, and investor advisory.`,

  investor: `[Company Name] is an [Investor Type] based in [Country], operating through [Investment Entity, if applicable]. With a focus on early-stage investments, They typically invest between [Ticket Size Range] in startups across [Preferred Sectors], with a geographic interest in [Regions of Focus].

Having backed ventures such as [Notable Portfolio Companies], [Company Name] brings expertise in [mention domain or strategic value—mentorship, GTM, operations, etc.]. They prefer a [Passive/Active] engagement style and are willing to offer [Advisory Support, e.g., mentoring, board involvement].

[Company Name] is verified on the platform and has provided accreditation documents. Their average decision-making cycle is [Timeframe], and they are actively seeking high-potential opportunities aligned with their investment philosophy.`,

  vendor: `[Entity Name], established in [Enter year], is a [Type of Provider] based in [Location], offering specialised services tailored to startups and early-stage businesses. With expertise in [Service Categories], the team brings [Enter years of experience] years of experience in helping founders build, scale, and comply efficiently.

The firm has supported over [Enter number of startups] startups and has delivered projects for clients across sectors like [Sectors]. Known for [Enter USPs, e.g., fast turnaround, fixed pricing], they offer a flexible engagement model that includes [Enter pricing model, e.g., fixed fee/hourly/subscription] and transparent milestones.

Clients can view a detailed portfolio of past work, case studies, and client testimonials on their profile. Documents such as service catalogs, company incorporation certificates, and GSTIN/PAN are available for verification. [Entity Name] is committed to helping startups navigate critical early decisions with speed, quality, and cost-efficiency.`,
};

/** token label -> profile field (the editable "orange" tokens) */
const ORANGE: Record<OnboardingRole, Record<string, string>> = {
  startup: {
    "Enter brief founder(s) background": "founderBackground",
    "Enter Problem Statement": "problemStatement",
    "Enter brief description of solution": "solution",
    "or Enter MVP/prototype": "mvpOrPrototype",
    "Enter Accelerator/Incubator/Awards, if any": "awards",
    "Enter IP/patent status, if any": "ipStatus",
    "Enter equity %": "equityPercent",
    "Enter use of Funds Breakdown, e.g., tech development, go-to-market, hiring":
      "useOfFundsBreakdown",
  },
  investor: {
    "Investment Entity, if applicable": "investmentEntity",
    "mention domain or strategic value—mentorship, GTM, operations, etc.":
      "strategicValue",
    "Passive/Active": "engagementStyle",
    "Advisory Support, e.g., mentoring, board involvement": "advisorySupport",
    Timeframe: "decisionCycle",
  },
  vendor: {
    "Enter year": "vendorYear",
    "Enter years of experience": "vendorExperience",
    "Enter number of startups": "vendorStartupCount",
    "Enter USPs, e.g., fast turnaround, fixed pricing": "usps",
    "Enter pricing model, e.g., fixed fee/hourly/subscription": "pricingModel",
  },
};

export const DESCRIPTION_FIELDS: Record<OnboardingRole, string[]> = {
  startup: Object.values(ORANGE.startup),
  investor: Object.values(ORANGE.investor),
  vendor: Object.values(ORANGE.vendor),
};

function clean(v: unknown): string {
  return v === undefined || v === null ? "" : String(v).trim();
}

/** Current value of an editable field (vendor year falls back to the GST-derived year). */
export function descriptionFieldValue(
  data: OnboardingData,
  field: string,
): string {
  const own = clean((data as Record<string, unknown>)[field]);
  if (own) return own;
  if (field === "vendorYear") return clean(data.foundingYear);
  return "";
}

function formatUsd(raw: string): string {
  const n = Number(String(raw).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return clean(raw);
  const compact = (v: number, s: string) => `$${parseFloat(v.toFixed(2))}${s}`;
  if (n < 1_000) return `$${n}`;
  if (n < 1_000_000) return compact(n / 1_000, "K");
  if (n < 1_000_000_000) return compact(n / 1_000_000, "M");
  return compact(n / 1_000_000_000, "B");
}

function joinList(list?: string[]): string {
  return (list ?? []).filter(Boolean).join(", ");
}

function greyValue(label: string, d: OnboardingData): string {
  const name = clean(d.companyName) || clean(d.entityName);
  const location = [clean(d.city), clean(d.country)].filter(Boolean).join(", ");

  switch (label) {
    case "Startup Name":
    case "Company Name":
      return name;
    case "Entity Name":
      return clean(d.entityName) || clean(d.companyName);
    case "Year":
      return clean(d.foundingYear);
    case "Country":
      return clean(d.country);
    case "Industry Sector":
      return clean(d.startupSector);
    case "Startup Stage":
      return clean(d.businessStage);
    case "Founder Name(s)":
      return (d.founders ?? [])
        .map((f) => clean(f.name))
        .filter(Boolean)
        .join(", ");
    case "Website/App URL":
      return clean(d.website);
    case "Monthly Active Users":
      return clean(d.monthlyActiveUsers);
    case "Revenue figures":
      return clean(d.revenueFigures);
    case "notable metrics or milestones":
      return clean(d.notableMetrics);
    case "Funding Amount":
      return formatUsd(clean(d.fundraisingGoal));
    case "Investor Type":
      return clean(d.typeOfInvestor);
    case "Ticket Size Range":
      return d.budgetMin !== undefined && d.budgetMax !== undefined
        ? `${formatUsd(String(d.budgetMin))} - ${formatUsd(String(d.budgetMax))}`
        : "";
    case "Preferred Sectors":
      return joinList(d.industryPreferences);
    case "Regions of Focus":
      return joinList(d.investmentGeography);
    case "Notable Portfolio Companies":
      return clean(d.notableInvestments);
    case "Type of Provider":
      return clean(d.vendorType);
    case "Location":
      return location;
    case "Service Categories":
      return joinList(d.services);
    case "Sectors":
      return joinList(d.industries);
    default:
      return "";
  }
}

export type BuiltDescription = {
  paragraphs: DescPart[][];
  completed: number;
  total: number;
  text: string;
};

/**
 * Build the description for a role.
 * `draft` holds in-progress (not yet committed) values for the editable tokens,
 * so the "x/y completed" count can update while typing.
 */
export function buildDescription(
  role: OnboardingRole,
  data: OnboardingData,
  draft: Record<string, string> = {},
): BuiltDescription {
  const fields = DESCRIPTION_FIELDS[role];
  const valueOf = (field: string) =>
    field in draft ? clean(draft[field]) : descriptionFieldValue(data, field);

  const completed = fields.filter((f) => valueOf(f).length > 0).length;

  const paragraphs = TEMPLATES[role].split(/\n\s*\n/).map((para) => {
    const parts: DescPart[] = [];
    let last = 0;
    for (const m of para.matchAll(/\[([^\]]+)\]/g)) {
      const idx = m.index ?? 0;
      if (idx > last) parts.push({ kind: "text", text: para.slice(last, idx) });
      const label = m[1];
      const field = ORANGE[role][label];
      parts.push(
        field
          ? { kind: "orange", field, placeholder: label, value: valueOf(field) }
          : { kind: "grey", label, value: greyValue(label, data) },
      );
      last = idx + m[0].length;
    }
    if (last < para.length) parts.push({ kind: "text", text: para.slice(last) });
    return parts;
  });

  const text = paragraphs
    .map((parts) =>
      parts
        .map((p) =>
          p.kind === "text"
            ? p.text
            : p.kind === "grey"
              ? p.value || `[${p.label}]`
              : p.value || `[${p.placeholder}]`,
        )
        .join(""),
    )
    .join("\n\n");

  return { paragraphs, completed, total: fields.length, text };
}
