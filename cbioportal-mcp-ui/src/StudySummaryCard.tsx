import type { StudySummary } from "./types";

interface StudySummaryCardProps {
  study: StudySummary;
}

export default function StudySummaryCard({ study }: StudySummaryCardProps) {
  const cancerColor = study.cancerType?.dedicatedColor ?? "#6366f1";

  return (
    <div className="max-w-md w-full rounded-2xl shadow-lg overflow-hidden bg-white border border-gray-200">
      <div
        className="h-2"
        style={{ backgroundColor: cancerColor }}
      />

      <div className="p-6 space-y-4">
        <h2 className="text-xl font-bold text-gray-900 leading-tight">
          {study.name}
        </h2>

        <span className="inline-block bg-gray-100 text-gray-600 text-xs font-mono px-2.5 py-1 rounded-full">
          {study.studyId}
        </span>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="text-center bg-indigo-50 rounded-xl p-4">
            <p className="text-3xl font-extrabold text-indigo-600">
              {study.allSampleCount.toLocaleString()}
            </p>
            <p className="text-sm text-gray-500 mt-1">Samples</p>
          </div>
          <div className="text-center bg-emerald-50 rounded-xl p-4">
            <p className="text-3xl font-extrabold text-emerald-600">
              {study.sequencedSampleCount?.toLocaleString() ?? "—"}
            </p>
            <p className="text-sm text-gray-500 mt-1">Sequenced</p>
          </div>
        </div>

        {study.description && (
          <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
            {study.description}
          </p>
        )}

        <div className="flex flex-wrap gap-2 pt-2 text-xs text-gray-400">
          {study.cancerType && (
            <span
              className="px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: `${cancerColor}20`,
                color: cancerColor,
              }}
            >
              {study.cancerType.name}
            </span>
          )}
          {study.referenceGenome && (
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
              {study.referenceGenome}
            </span>
          )}
          {study.citation && (
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
              {study.citation}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
