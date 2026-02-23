import StudySummaryCard from "./StudySummaryCard";
import type { StudySummary } from "./types";

const fallbackStudy: StudySummary = {
  studyId: "brca_tcga_pub2015",
  name: "Breast Invasive Carcinoma (TCGA, Cell 2015)",
  shortName: "BRCA (TCGA 2015)",
  description:
    "Whole-exome sequencing of 817 Breast Invasive Carcinoma tumor/normal pairs. The Cancer Genome Atlas (TCGA) Breast Invasive Carcinoma Project.",
  allSampleCount: 818,
  sequencedSampleCount: 817,
  cnaSampleCount: 816,
  cancerTypeId: "brca",
  cancerType: {
    name: "Invasive Breast Carcinoma",
    shortName: "BRCA",
    dedicatedColor: "HotPink",
  },
  pmid: "26451490",
  citation: "TCGA, Cell 2015",
  referenceGenome: "hg19",
  publicStudy: true,
};

function getStudyData(): StudySummary {
  const global = (window as unknown as Record<string, unknown>).__STUDY_DATA__;
  if (global && typeof global === "object") {
    return global as StudySummary;
  }

  try {
    const encoded = new URLSearchParams(window.location.search).get("data");
    if (encoded) {
      return JSON.parse(atob(encoded)) as StudySummary;
    }
  } catch (e) {
    console.error("Failed to parse study data from URL:", e);
  }

  return fallbackStudy;
}

function App() {
  const study = getStudyData();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <StudySummaryCard study={study} />
    </div>
  );
}

export default App;
