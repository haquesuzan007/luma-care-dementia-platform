import React, { useState } from 'react';
import { Download } from 'lucide-react';
import {
  ACADEMIC_SECTIONS,
  generateAcademicMarkdownExport,
} from '../data/academicReportData';

export const AcademicReportView: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(ACADEMIC_SECTIONS[0].id);

  const handleDownloadBrief = () => {
    const md = generateAcademicMarkdownExport();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'luma_care_academic_dossier.md');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeSection =
    ACADEMIC_SECTIONS.find((s) => s.id === activeId) ?? ACADEMIC_SECTIONS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-6">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-teal-800">
            Academic Project Dossier · A Beautiful Mind 2.0
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-stone-900">
            Research Documentation &amp; Defense Guide
          </h1>
          <p className="text-sm text-stone-600 max-w-3xl">
            Structured thesis documentation distinguishing verified prototype capabilities from literature foundations and proposed future evaluation studies.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadBrief}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-lg cursor-pointer min-h-[42px] whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Download Brief (.md)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Chapter Index */}
        <aside className="lg:col-span-4 bg-white border border-stone-200 rounded-xl p-4 space-y-1">
          {ACADEMIC_SECTIONS.map((sec) => {
            const isActive = sec.id === activeSection.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveId(sec.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-teal-700 text-white font-semibold'
                    : 'text-stone-700 hover:bg-[#FAF7F2]'
                }`}
              >
                <span className="tabular-nums font-mono mr-2 opacity-80">{sec.number}.</span>
                <span>{sec.title}</span>
              </button>
            );
          })}
        </aside>

        {/* Active Chapter Body */}
        <article className="lg:col-span-8 bg-white border border-stone-200 rounded-xl p-6 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-stone-200/70 pb-5">
            <div className="text-xs font-medium text-stone-500 flex items-center gap-2">
              <span className="tabular-nums font-mono">Section {activeSection.number}</span>
              <span aria-hidden="true">·</span>
              <span className="text-teal-800 font-semibold">{activeSection.evidenceTag}</span>
            </div>
            <h2 className="text-2xl font-display font-bold text-stone-900">
              {activeSection.title}
            </h2>
            <p className="text-base text-stone-600 font-medium">
              {activeSection.summary}
            </p>
          </div>

          <div className="space-y-4 text-base text-stone-700 leading-relaxed">
            {activeSection.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {activeSection.bulletPoints && (
            <div className="border-t border-stone-200/70 pt-5 space-y-3">
              <h3 className="text-sm font-semibold text-stone-900">Key Points</h3>
              <ul className="space-y-2 text-sm sm:text-base text-stone-700 list-disc pl-5">
                {activeSection.bulletPoints.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          )}
        </article>
      </div>
    </div>
  );
};
