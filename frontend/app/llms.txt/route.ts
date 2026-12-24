import { getBuildings } from "@/entities/building/server";
import { SITE } from "@/shared/config/site";

// /llms.txt — a concise, AI-crawler-friendly description of the site (the
// llms.txt proposal). Honest expectation: most AI providers don't fetch it yet,
// so this is cheap future-proofing.
export const revalidate = 3600;

export async function GET() {
  const buildings = await getBuildings();
  const body = `# ${SITE.name} (${SITE.alternateName})

> ${SITE.description}

## About
- EV Estate is a fund that buys coastal rental property in Quy Nhon, Vietnam. Investors buy units of the fund at the posted NAV and follow their value, reports and payouts in an online cabinet.
- Investors hold units in the fund, not a specific apartment.
- Investors: international and European; participations funded by ${SITE.paymentAccepted.join(" or ")}.
- Offices: Quy Nhon (head office) and Ho Chi Minh City (representative office).

## Key pages
- [Home](${SITE.url}/): how a building becomes units, the buildings in the pipeline, how to take part, the target figures.
- [Publications](${SITE.url}/publications): field notes filmed on the ground plus macro and market reports on Vietnam's coastal real estate.
- [Publications feed](${SITE.url}/publications/feed.xml): RSS of the above, newest first.
- [Whitepaper](${SITE.url}/publications/whitepaper): the full institutional thesis (also available as a PDF).
- [Team](${SITE.url}/team): leadership and research.
- [Hiring](${SITE.url}/hiring): open roles across investment, development, and advisory.
- [Contact](${SITE.url}/contact): reach the fund.

## Buildings in the pipeline
Each page has the pictures, floor plans, developer and facts of one building.
${buildings.map(b => `- [${b.name}](${SITE.url}/buildings/${b.slug})`).join("\n")}

## Notes
- This is a marketing site. All figures are targets, not guarantees; investing carries risk.
`;
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
