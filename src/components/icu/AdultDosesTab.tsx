import React, { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import {
  ADULT_DOSE_GROUPS,
  ADULT_STANDARD_DOSES,
  formatDose,
  formatRate,
} from '../../data/icuDrugs';

export const AdultDosesTab: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [selectedGroup, setSelectedGroup] = useState<string>('');

  const groupedResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return ADULT_DOSE_GROUPS.filter((g) => !selectedGroup || g === selectedGroup)
      .map((group) => {
        const items = ADULT_STANDARD_DOSES.filter((item) => {
          if (item.group !== group) return false;
          if (!trimmed) return true;
          const haystack = `${item.name} ${item.doseText} ${item.schedule} ${item.note ?? ''}`.toLowerCase();
          return haystack.includes(trimmed);
        });
        return { group, items };
      })
      .filter((section) => section.items.length > 0);
  }, [query, selectedGroup]);

  const totalMatches = useMemo(
    () => groupedResults.reduce((sum, section) => sum + section.items.length, 0),
    [groupedResults]
  );

  return (
    <div className="space-y-5">
      <section className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-[#132028] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#1A5C6B]" aria-hidden="true" />
              <span>Adult Standard Doses</span>
            </h2>
            <p className="text-xs text-[#5A6E78] mt-0.5">
              Fixed adult regimens assuming normal renal and hepatic function and average adult size. Draw-up volume uses the listed stock strength.
            </p>
          </div>
          <span className="text-xs font-mono text-[#5A6E78] tabular-nums">
            {totalMatches} of {ADULT_STANDARD_DOSES.length} regimens
          </span>
        </div>

        {/* Search & Group Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#5A6E78] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search drug, e.g. meropenem, amiodarone, protamine"
              aria-label="Search adult standard doses"
              className="w-full min-h-[44px] pl-9 pr-9 py-2 text-sm text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#5A6E78] hover:text-[#132028] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by drug group"
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 text-sm font-medium text-[#132028] bg-[#F8FAFB] border border-[#CBD8DC] rounded-lg focus:outline-none focus:border-[#1A5C6B] focus:bg-white"
          >
            <option value="">All groups ({ADULT_STANDARD_DOSES.length})</option>
            {ADULT_DOSE_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        {/* Results */}
        {groupedResults.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#5A6E78]">
            No adult regimens match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="space-y-6 pt-1">
            {groupedResults.map(({ group, items }) => (
              <div key={group}>
                <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#C6DCE0]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#164C59]">
                    {group}
                  </h3>
                  <span className="text-[11px] font-mono text-[#5A6E78] tabular-nums">
                    {items.length}
                  </span>
                </div>

                <div className="divide-y divide-[#EEF3F4]">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 grid grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.5fr)] gap-1.5 md:gap-4 items-start"
                    >
                      <div className="text-sm font-bold text-[#132028]">{item.name}</div>

                      <div>
                        <div className="text-sm font-semibold text-[#164C59]">{item.doseText}</div>
                        {item.volumeDoseQty != null && item.stockPerMl != null && item.unit && (
                          <div className="text-xs font-mono text-[#5A6E78] mt-0.5 tabular-nums">
                            {formatRate(item.volumeDoseQty / item.stockPerMl)} ml of{' '}
                            {formatDose(item.stockPerMl)} {item.unit}/ml (for{' '}
                            {formatDose(item.volumeDoseQty)} {item.unit})
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="text-[13px] text-[#22343F] leading-snug">
                          {item.schedule}
                        </div>
                        {item.note && (
                          <div className="text-xs text-[#5A6E78] leading-snug">{item.note}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
