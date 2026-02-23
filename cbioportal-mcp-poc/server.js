import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { Resvg } from "@resvg/resvg-js";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapText(text, maxChars, maxLines = 3) {
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (test.length > maxChars && cur) {
      lines.push(cur);
      if (lines.length >= maxLines) {
        lines[lines.length - 1] += "…";
        return lines;
      }
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function buildSvgCard(study) {
  const accent = study.cancerType?.dedicatedColor || "#6366f1";
  const samples = (study.allSampleCount ?? 0).toLocaleString();
  const sequenced = study.sequencedSampleCount?.toLocaleString() ?? "—";
  const name = study.name || "Unknown Study";
  const studyId = study.studyId || "";
  const desc = study.description || "";
  const cancerName = study.cancerType?.name || "";
  const genome = study.referenceGenome || "";
  const citation = study.citation || "";

  const W = 480;
  const cardW = 460;
  const pad = 28;
  const leftX = (W - cardW) / 2 + pad;

  let y = 20;

  const accentY = y;
  y += 8;

  y += 20;
  const nameLines = wrapText(name, 46, 2);
  const nameY = y;
  y += nameLines.length * 24;

  y += 6;
  const badgeY = y;
  const badgeW = studyId.length * 7.4 + 24;
  y += 28;

  y += 4;
  const statsY = y;
  const boxW = (cardW - pad * 2 - 16) / 2;
  const boxH = 78;
  y += boxH;

  const descLines = desc ? wrapText(desc, 60, 3) : [];
  let descY = y;
  if (descLines.length) {
    y += 12;
    descY = y + 14;
    y += descLines.length * 18 + 4;
  }

  y += 10;
  const tagsY = y;
  const tags = [];
  if (cancerName) tags.push({ label: cancerName, bg: accent + "22", fg: accent });
  if (genome) tags.push({ label: genome, bg: "#f3f4f6", fg: "#6b7280" });
  if (citation) tags.push({ label: citation, bg: "#f3f4f6", fg: "#6b7280" });
  if (tags.length) y += 28;

  y += 16;
  const cardH = y - accentY;
  const H = y + 10;

  const cardX = (W - cardW) / 2;
  const cardY = accentY;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <filter id="ds"><feDropShadow dx="0" dy="3" stdDeviation="7" flood-opacity="0.10"/></filter>
  <clipPath id="cr"><rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="16"/></clipPath>
</defs>
<rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="16" fill="#fff" stroke="#e2e5e9" filter="url(#ds)"/>
<rect x="${cardX}" y="${cardY}" width="${cardW}" height="7" fill="${esc(accent)}" clip-path="url(#cr)"/>
<g font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif">`;

  svg += `\n<text x="${leftX}" y="${nameY}" font-size="18" font-weight="700" fill="#111827">`;
  nameLines.forEach((line, i) => {
    svg += `<tspan x="${leftX}"${i > 0 ? ' dy="24"' : ""}>${esc(line)}</tspan>`;
  });
  svg += `</text>`;

  svg += `\n<rect x="${leftX}" y="${badgeY}" width="${badgeW}" height="22" rx="11" fill="#f3f4f6"/>`;
  svg += `<text x="${leftX + 12}" y="${badgeY + 15.5}" font-family="'SF Mono',SFMono-Regular,ui-monospace,monospace" font-size="11.5" fill="#52525b">${esc(studyId)}</text>`;

  const box1X = leftX;
  const box2X = leftX + boxW + 16;

  svg += `\n<rect x="${box1X}" y="${statsY}" width="${boxW}" height="${boxH}" rx="14" fill="#eef2ff"/>`;
  svg += `<text x="${box1X + boxW / 2}" y="${statsY + 38}" text-anchor="middle" font-size="30" font-weight="800" fill="#4f46e5">${esc(samples)}</text>`;
  svg += `<text x="${box1X + boxW / 2}" y="${statsY + 60}" text-anchor="middle" font-size="13" fill="#6b7280">Samples</text>`;

  svg += `\n<rect x="${box2X}" y="${statsY}" width="${boxW}" height="${boxH}" rx="14" fill="#ecfdf5"/>`;
  svg += `<text x="${box2X + boxW / 2}" y="${statsY + 38}" text-anchor="middle" font-size="30" font-weight="800" fill="#059669">${esc(sequenced)}</text>`;
  svg += `<text x="${box2X + boxW / 2}" y="${statsY + 60}" text-anchor="middle" font-size="13" fill="#6b7280">Sequenced</text>`;

  if (descLines.length) {
    svg += `\n<text x="${leftX}" y="${descY}" font-size="12.5" fill="#52525b">`;
    descLines.forEach((line, i) => {
      svg += `<tspan x="${leftX}"${i > 0 ? ' dy="18"' : ""}>${esc(line)}</tspan>`;
    });
    svg += `</text>`;
  }

  if (tags.length) {
    let tx = leftX;
    tags.forEach(({ label, bg, fg }) => {
      const tw = label.length * 7 + 20;
      svg += `\n<rect x="${tx}" y="${tagsY}" width="${tw}" height="24" rx="12" fill="${esc(bg)}"/>`;
      svg += `<text x="${tx + 10}" y="${tagsY + 16.5}" font-size="12" font-weight="500" fill="${esc(fg)}">${esc(label)}</text>`;
      tx += tw + 8;
    });
  }

  svg += `\n</g>\n</svg>`;
  return svg;
}

function svgToPngBase64(svg) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: 960 },
  });
  const pngBuffer = resvg.render().asPng();
  return Buffer.from(pngBuffer).toString("base64");
}

const server = new McpServer({
  name: "cbioportal-study-server",
  version: "1.0.0",
});

const STUDIES_API =
  "https://www.cbioportal.org/api/column-store/studies?projection=DETAILED";
const PATIENTS_API = (studyId) =>
  `https://www.cbioportal.org/api/studies/${studyId}/patients?projection=META`;

server.tool(
  "get_study_summary",
  "Fetches summary statistics for a cBioPortal cancer study by its study ID (e.g., brca_tcga_pub2015). Returns a visual card image and text summary.",
  { studyId: z.string().describe("The cBioPortal study ID, e.g. brca_tcga_pub2015") },
  async ({ studyId }) => {
    try {
      const response = await fetch(STUDIES_API);
      if (!response.ok) {
        return {
          content: [{ type: "text", text: `Error: cBioPortal API returned HTTP ${response.status}` }],
        };
      }

      const studies = await response.json();
      const study = studies.find(
        (s) => s.studyId === studyId || s.cancerStudyIdentifier === studyId
      );

      if (!study) {
        return {
          content: [{ type: "text", text: `Study "${studyId}" not found. Please check the study ID.` }],
        };
      }

      let patientCount = "unknown";
      try {
        const patientsRes = await fetch(PATIENTS_API(study.studyId));
        if (patientsRes.ok) {
          const tc = patientsRes.headers.get("total-count");
          if (tc) patientCount = tc;
        }
      } catch {}

      const name = study.name || study.shortName || studyId;
      const samples = study.allSampleCount ?? "unknown";

      const studyPayload = {
        studyId: study.studyId,
        name,
        description: study.description,
        allSampleCount: study.allSampleCount,
        sequencedSampleCount: study.sequencedSampleCount,
        cnaSampleCount: study.cnaSampleCount,
        cancerTypeId: study.cancerTypeId,
        cancerType: study.cancerType,
        pmid: study.pmid,
        citation: study.citation,
        referenceGenome: study.referenceGenome,
        publicStudy: study.publicStudy,
      };

      const svgStr = buildSvgCard(studyPayload);
      const pngBase64 = svgToPngBase64(svgStr);

      const textSummary = [
        `Study: ${name}`,
        `Study ID: ${study.studyId}`,
        `Samples: ${samples} | Patients: ${patientCount}`,
        study.description ? `Description: ${study.description}` : null,
        study.referenceGenome ? `Genome: ${study.referenceGenome}` : null,
        study.citation ? `Citation: ${study.citation}` : null,
      ].filter(Boolean).join("\n");

      return {
        content: [
          { type: "image", data: pngBase64, mimeType: "image/png" },
          { type: "text", text: textSummary },
        ],
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error fetching study data: ${error.message}` }],
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[mcp] cBioPortal MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
