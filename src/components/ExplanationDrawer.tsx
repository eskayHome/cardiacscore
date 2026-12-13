import React, { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { EXPLANATION_TOPICS } from '../data/explanations';
import type { BrowserAgentInfo, LayoutProfile } from '../utils/browserAgent';

interface ExplanationDrawerProps {
  topicId: string | null;
  onClose: () => void;
  onSelectTopic: (topicId: string) => void;
  activeLayout: LayoutProfile;
  agentInfo: BrowserAgentInfo;
}

const RELATED_TOPICS: Record<string, string[]> = {
  daubeney: ['log-normal', 'dubois', 'coefficients'],
  dubois: ['manual-bsa', 'daubeney', 'extrapolation'],
  'manual-bsa': ['dubois', 'daubeney'],
  'log-normal': ['zscore', 'coefficients', 'nomogram'],
  zscore: ['log-normal', 'nomogram', 'daubeney'],
  extrapolation: ['daubeney', 'dubois'],
  'browser-agent': ['nomogram', 'daubeney'],
  nomogram: ['log-normal', 'zscore', 'daubeney'],
  coefficients: ['log-normal', 'daubeney'],
};

export function ExplanationDrawer({
  topicId,
  onClose,
  onSelectTopic,
  activeLayout,
  agentInfo,
}: ExplanationDrawerProps) {
  useEffect(() => {
    if (!topicId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [topicId, onClose]);

  if (!topicId) return null;
  const topic = EXPLANATION_TOPICS[topicId];
  if (!topic) return null;

  const isMobileSheet = activeLayout === 'mobile';
  const related = RELATED_TOPICS[topicId] || ['daubeney', 'zscore', 'log-normal'];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="explanation-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close explanation panel"
        onClick={onClose}
        className="fixed inset-0 bg-[#132028]/35 backdrop-blur-[2px] transition-opacity cursor-default"
      />

      {/* Drawer / Bottom Sheet */}
      <div
        className={
          isMobileSheet
            ? 'relative z-10 mt-auto w-full max-h-[84vh] bg-white border-t border-[#D5E0E2] rounded-t-2xl flex flex-col overflow-hidden'
            : 'relative z-10 h-full w-full max-w-[480px] bg-white border-l border-[#D5E0E2] flex flex-col overflow-hidden'
        }
      >
        {isMobileSheet && (
          <div className="pt-2.5 pb-1 flex justify-center shrink-0">
            <div className="w-10 h-1 rounded-full bg-[#CBD7D9]" />
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E5ECEE] shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#1A5C6B]">{topic.category}</p>
            <h2
              id="explanation-title"
              className="text-lg font-bold text-[#132028] leading-snug mt-0.5"
            >
              {topic.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#485B66] hover:text-[#132028] hover:bg-[#EDF3F4] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-sm text-[#2A3B45] leading-relaxed">
          <p className="font-medium text-[#132028]">{topic.summary}</p>

          {topic.formula && (
            <div className="bg-[#F5F8F8] border border-[#D5E0E2] rounded-lg px-4 py-3">
              <div className="text-[11px] font-semibold text-[#5A6E78] mb-1">Equation</div>
              <div className="font-mono text-xs sm:text-[13px] text-[#132028] break-words">
                {topic.formula}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            {topic.details.map((paragraph, index) => (
              <p key={index} className="text-[13.5px] text-[#354752]">
                {paragraph}
              </p>
            ))}
          </div>

          {topic.clinicalNote && (
            <div className="bg-[#EDF5F6] border border-[#C6DEE1] rounded-lg px-4 py-3 text-[13px] text-[#154A56]">
              <span className="font-semibold">Clinical note: </span>
              {topic.clinicalNote}
            </div>
          )}

          {/* Live Browser Agent diagnostics when inspecting browser-agent topic */}
          {topicId === 'browser-agent' && (
            <div className="bg-[#F5F8F8] border border-[#D5E0E2] rounded-lg p-4 space-y-2">
              <div className="text-xs font-semibold text-[#132028]">
                Current browser environment
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <div>
                  <dt className="text-[#5A6E78]">Browser</dt>
                  <dd className="font-mono text-[#132028]">{agentInfo.browserName}</dd>
                </div>
                <div>
                  <dt className="text-[#5A6E78]">Operating system</dt>
                  <dd className="font-mono text-[#132028]">{agentInfo.osName}</dd>
                </div>
                <div>
                  <dt className="text-[#5A6E78]">Input modality</dt>
                  <dd className="font-mono text-[#132028]">
                    {agentInfo.coarsePointer
                      ? 'Touch (coarse)'
                      : agentInfo.isTouch
                        ? 'Hybrid touch + pointer'
                        : 'Mouse / fine pointer'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5A6E78]">Viewport</dt>
                  <dd className="font-mono tabular-nums text-[#132028]">
                    {agentInfo.viewportWidth} × {agentInfo.viewportHeight} px
                  </dd>
                </div>
              </dl>
              <div className="pt-2 border-t border-[#E1E9EB]">
                <div className="text-[11px] text-[#5A6E78] mb-0.5">Raw navigator.userAgent</div>
                <div className="font-mono text-[11px] text-[#485B66] break-all leading-normal">
                  {agentInfo.userAgent || 'Unavailable'}
                </div>
              </div>
            </div>
          )}

          {/* Verified External Reference Links */}
          <div className="pt-2 border-t border-[#E5ECEE]">
            <div className="text-xs font-semibold text-[#132028] mb-2.5">
              Further reading &amp; primary references
            </div>
            <ul className="space-y-2">
              {topic.links.map((link) => (
                <li key={link.url + link.label}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-3 p-3 rounded-lg border border-[#DCE6E8] hover:border-[#1A5C6B] hover:bg-[#F5F9FA] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#1A5C6B] group-hover:text-[#113F4A] leading-snug">
                        {link.label}
                      </div>
                      <div className="text-xs text-[#5A6E78] mt-0.5">{link.source}</div>
                    </div>
                    <ExternalLink
                      className="w-4 h-4 text-[#1A5C6B]/70 group-hover:text-[#1A5C6B] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Related In-App Explanations */}
          <div className="pt-2 border-t border-[#E5ECEE]">
            <div className="text-xs font-semibold text-[#5A6E78] mb-2">Related topics</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
              {related.map((relId) => {
                const rel = EXPLANATION_TOPICS[relId];
                if (!rel) return null;
                return (
                  <button
                    key={relId}
                    type="button"
                    onClick={() => onSelectTopic(relId)}
                    className="text-[#1A5C6B] hover:text-[#113F4A] underline decoration-[#1A5C6B]/40 underline-offset-3 cursor-pointer"
                  >
                    {rel.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
