export interface StudySummary {
  studyId: string;
  name: string;
  shortName?: string;
  description?: string;
  allSampleCount: number;
  sequencedSampleCount?: number;
  cnaSampleCount?: number;
  cancerTypeId?: string;
  cancerType?: {
    name: string;
    shortName: string;
    dedicatedColor: string;
  };
  pmid?: string;
  citation?: string;
  referenceGenome?: string;
  publicStudy?: boolean;
}
