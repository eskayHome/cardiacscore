import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { ALL_STRUCTURES } from '../data/daubeney';
import { ExternalRefLink, InfoLink } from './InfoLink';

interface CoefficientReferenceProps {
  onOpenTopic: (topicId: string) => void;
  defaultOpen?: boolean;
}

export function CoefficientReference({
  onOpenTopic,
  defaultOpen = false,
}: CoefficientReferenceProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="space-y-5">
      {/* Method & Mathematical Basis */}
      <section
        id="method-section"
        className="bg-[#EDF5F6] border border-[#C6DEE1] rounded-xl p-4 sm:p-5 text-[13px] text-[#174C58] leading-relaxed no-print"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
          <h2 className="text-[14px] font-bold text-[#14444F]">
            Method &amp; mathematical basis
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <ExternalRefLink href="https://pubmed.ncbi.nlm.nih.gov/10476831/">
              Daubeney et al. 1999 (PubMed)
            </ExternalRefLink>
            <span className="text-[#9AC0C6]" aria-hidden="true">
              ·
            </span>
            <ExternalRefLink href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3487208/">
              Pediatric Z-Score Review (PMC)
            </ExternalRefLink>
          </div>
        </div>

        <p>
          Expected dimensions follow the published{' '}
          <InfoLink
            topicId="log-normal"
            label="log-normal BSA regression model"
            onOpenTopic={onOpenTopic}
            className="font-semibold"
          />
          :{' '}
          <code className="font-mono text-[12px] bg-white border border-[#CCE2E5] rounded px-1.5 py-0.5 text-[#132028]">
            Ln(mean, cm) = intercept + slope · Ln(BSA)
          </code>{' '}
          →{' '}
          <code className="font-mono text-[12px] bg-white border border-[#CCE2E5] rounded px-1.5 py-0.5 text-[#132028]">
            diameter(z) = mean · e^(z · SD)
          </code>
          , converted to millimeters. Because prediction intervals are symmetric in log-space, the
          resulting millimeter bands are asymmetric (upper gaps wider than lower). Reverse lookup
          uses{' '}
          <code className="font-mono text-[12px] bg-white border border-[#CCE2E5] rounded px-1.5 py-0.5 text-[#132028]">
            z = [Ln(measured) − Ln(mean)] / SD
          </code>
          .
        </p>

        <p className="text-xs text-[#3C6973] mt-2.5">
          Source coefficients: Daubeney et al., Table 1D-2 (SD is the{' '}
          <InfoLink
            topicId="coefficients"
            label="log-domain root-mean-square error"
            onOpenTopic={onOpenTopic}
            className="text-xs"
          />
          ).{' '}
          <InfoLink
            topicId="rvpj"
            label="RV–pulmonic junction"
            onOpenTopic={onOpenTopic}
            className="text-xs"
          />{' '}
          is included verbatim from Table 1D-2 even though it does not appear among the ten printed
          nomogram figures. For standard acoustic windows, consult the{' '}
          <ExternalRefLink
            href="https://pubmed.ncbi.nlm.nih.gov/20451803/"
            className="text-xs"
          >
            ASE Pediatric Quantification Guidelines (Lopez et al., 2010)
          </ExternalRefLink>
          .
        </p>
      </section>

      {/* Collapsible Table 1D-2 Reference */}
      <section
        id="coefficients-section"
        className="bg-white border border-[#D5E0E2] rounded-xl overflow-hidden no-print"
      >
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#F7FAFA] transition-colors cursor-pointer min-h-[48px]"
        >
          <div className="flex items-center gap-2">
            <ChevronRight
              className={`w-4 h-4 text-[#1A5C6B] transition-transform duration-150 ${
                open ? 'rotate-90' : ''
              }`}
              aria-hidden="true"
            />
            <span className="text-[14px] font-bold text-[#132028]">
              Daubeney coefficients (Table 1D-2) — reference
            </span>
          </div>
          <span className="text-xs text-[#5A6E78] whitespace-nowrap shrink-0">
            {open ? 'Hide table' : '10 structures'}
          </span>
        </button>

        {open && (
          <div className="px-5 pb-5 border-t border-[#E8EFF0]">
            <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs text-[#5A6E78]">
              <span>
                Dimensions modeled in cm; BSA in m². Click any header or structure for explanation.
              </span>
              <InfoLink
                topicId="coefficients"
                label="Explain all regression parameters"
                onOpenTopic={onOpenTopic}
                showIcon
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs min-w-[540px]">
                <thead>
                  <tr className="border-b border-[#D5E0E2] text-[#485B66]">
                    <th className="text-left py-2 pr-3 font-semibold">Structure</th>
                    {(['n', 'Intercept', 'Slope', 'SD (log)', 'r'] as const).map((col) => (
                      <th key={col} className="text-right py-2 px-2.5 font-semibold">
                        <InfoLink
                          topicId="coefficients"
                          label={col}
                          onOpenTopic={onOpenTopic}
                          className="text-xs font-semibold text-[#485B66] hover:text-[#1A5C6B]"
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F4]">
                  {ALL_STRUCTURES.map((it) => (
                    <tr key={it.id} className="hover:bg-[#F8FAFA]">
                      <td className="py-2 pr-3">
                        <InfoLink
                          topicId={it.id}
                          label={it.name}
                          onOpenTopic={onOpenTopic}
                          className="font-medium text-[#132028] hover:text-[#1A5C6B]"
                        />{' '}
                        <span className="text-[#7D8F98]">{it.note}</span>
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono tabular-nums text-[#354752]">
                        {it.n}
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono tabular-nums text-[#354752]">
                        {it.I.toFixed(4)}
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono tabular-nums text-[#354752]">
                        {it.S.toFixed(4)}
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono tabular-nums text-[#354752]">
                        {it.SD.toFixed(5)}
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono tabular-nums text-[#1A5C6B] font-medium">
                        {it.r.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11.5px] text-[#5A6E78] mt-3">
              These coefficients are used verbatim by the calculator — verify against your
              institutional copy of{' '}
              <ExternalRefLink href="https://doi.org/10.1017/s1047951100005217">
                Daubeney et al. (Cardiol Young 1999;9:402–410)
              </ExternalRefLink>{' '}
              before clinical sign-off.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
