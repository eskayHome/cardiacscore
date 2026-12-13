import React, { useMemo, useState } from 'react';
import {
  ALL_STRUCTURES,
  BSA_RANGE,
  calcDiameterAtZ,
  calcZScore,
  type CardiacStructure,
} from '../data/daubeney';
import { InfoLink } from './InfoLink';

interface NomogramChartProps {
  structure: CardiacStructure;
  onSelectStructure: (id: string) => void;
  bsa: number;
  measuredMm: number;
  isReverseMatching: boolean;
  onOpenTopic: (topicId: string) => void;
  compact?: boolean;
}

const CHART_WIDTH = 680;
const CHART_HEIGHT = 290;
const PAD = { top: 20, right: 44, bottom: 42, left: 54 };
const PLOT_W = CHART_WIDTH - PAD.left - PAD.right;
const PLOT_H = CHART_HEIGHT - PAD.top - PAD.bottom;

const X_MIN = 0.1;
const X_MAX = 2.0;

export function NomogramChart({
  structure,
  onSelectStructure,
  bsa,
  measuredMm,
  isReverseMatching,
  onOpenTopic,
  compact = false,
}: NomogramChartProps) {
  const [hoverBsa, setHoverBsa] = useState<number | null>(null);

  const { yMax, yTicks, curves, bandPath } = useMemo(() => {
    const sampleCount = 60;
    const bsas: number[] = [];
    for (let i = 0; i <= sampleCount; i++) {
      bsas.push(X_MIN + ((X_MAX - X_MIN) * i) / sampleCount);
    }

    const maxUpper = calcDiameterAtZ(structure, X_MAX, 3);
    const candidateMax = Math.max(
      maxUpper,
      isReverseMatching && measuredMm > 0 ? measuredMm * 1.08 : 0
    );
    const step = candidateMax > 40 ? 10 : candidateMax > 20 ? 5 : 4;
    const computedYMax = Math.ceil(candidateMax / step) * step;

    const toX = (b: number) => PAD.left + ((b - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;
    const toY = (mm: number) => PAD.top + PLOT_H - (mm / computedYMax) * PLOT_H;

    const makePath = (z: number) =>
      bsas
        .map((b, idx) => {
          const mm = calcDiameterAtZ(structure, b, z);
          return `${idx === 0 ? 'M' : 'L'}${toX(b).toFixed(1)},${toY(mm).toFixed(1)}`;
        })
        .join(' ');

    const upper2 = bsas.map((b) => `${toX(b).toFixed(1)},${toY(calcDiameterAtZ(structure, b, 2)).toFixed(1)}`);
    const lower2 = [...bsas]
      .reverse()
      .map((b) => `${toX(b).toFixed(1)},${toY(calcDiameterAtZ(structure, b, -2)).toFixed(1)}`);
    const areaPath = `M${upper2.join(' L')} L${lower2.join(' L')} Z`;

    const ticks: number[] = [];
    for (let v = 0; v <= computedYMax; v += step) {
      ticks.push(v);
    }

    return {
      yMax: computedYMax,
      yTicks: ticks,
      curves: {
        z3: makePath(3),
        z2: makePath(2),
        z1: makePath(1),
        z0: makePath(0),
        zn1: makePath(-1),
        zn2: makePath(-2),
        zn3: makePath(-3),
      },
      bandPath: areaPath,
    };
  }, [structure, measuredMm, isReverseMatching]);

  const toX = (b: number) => PAD.left + ((b - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;
  const toY = (mm: number) => PAD.top + PLOT_H - (mm / yMax) * PLOT_H;

  const clampedBsa =
    bsa > 0 ? Math.min(X_MAX, Math.max(X_MIN, bsa)) : null;
  const bsaInPlotRange = bsa >= BSA_RANGE.min && bsa <= BSA_RANGE.max;

  const probeBsa = hoverBsa ?? (bsaInPlotRange ? bsa : null);
  const probeMean = probeBsa ? calcDiameterAtZ(structure, probeBsa, 0) : NaN;
  const probeLow2 = probeBsa ? calcDiameterAtZ(structure, probeBsa, -2) : NaN;
  const probeHigh2 = probeBsa ? calcDiameterAtZ(structure, probeBsa, 2) : NaN;

  const observedZ =
    isReverseMatching && bsa > 0 && measuredMm > 0
      ? calcZScore(structure, bsa, measuredMm)
      : NaN;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * CHART_WIDTH;
    if (svgX < PAD.left || svgX > PAD.left + PLOT_W) {
      setHoverBsa(null);
      return;
    }
    const nextBsa = X_MIN + ((svgX - PAD.left) / PLOT_W) * (X_MAX - X_MIN);
    setHoverBsa(Math.min(X_MAX, Math.max(X_MIN, nextBsa)));
  };

  const xTicks = [0.2, 0.5, 0.8, 1.1, 1.4, 1.7, 2.0];

  return (
    <section
      id="nomogram-curve"
      className="bg-white border border-[#D5E0E2] rounded-xl p-4 sm:p-5 print-clean"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[15px] font-bold text-[#132028]">
              Log-normal nomogram curve
            </h2>
            <InfoLink
              topicId="nomogram"
              label="How to read"
              onOpenTopic={onOpenTopic}
              className="text-xs font-medium"
            />
          </div>
          <p className="text-xs text-[#5A6E78] mt-0.5">
            {structure.name} ({structure.note}) · {structure.echoView} ·{' '}
            <InfoLink
              topicId={structure.id}
              label="Measurement view & anatomy"
              onOpenTopic={onOpenTopic}
              className="text-xs"
            />
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <label htmlFor="nomogram-structure-select" className="sr-only">
            Select structure for nomogram plot
          </label>
          <select
            id="nomogram-structure-select"
            value={structure.id}
            onChange={(e) => onSelectStructure(e.target.value)}
            className="text-xs font-medium bg-[#F8FAFA] border border-[#CFDCDF] rounded-lg px-2.5 py-2 text-[#132028] focus:outline-2 focus:outline-[#1A5C6B] cursor-pointer min-h-[38px]"
          >
            {ALL_STRUCTURES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} {item.figureCode ? `(${item.figureCode})` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live coordinate readout strip */}
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-xs border-y border-[#E7EFEF] py-2 mb-3 text-[#485B66]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
          <span>
            <span className="text-[#6B7E88] font-sans">BSA: </span>
            <strong className="text-[#132028]">
              {probeBsa ? `${probeBsa.toFixed(2)} m²` : '—'}
            </strong>
          </span>
          <span>
            <span className="text-[#6B7E88] font-sans">−2: </span>
            <strong className="text-[#2F5E83]">
              {!Number.isNaN(probeLow2) ? `${probeLow2.toFixed(1)} mm` : '—'}
            </strong>
          </span>
          <span>
            <span className="text-[#6B7E88] font-sans">Mean (0): </span>
            <strong className="text-[#1A5C6B]">
              {!Number.isNaN(probeMean) ? `${probeMean.toFixed(1)} mm` : '—'}
            </strong>
          </span>
          <span>
            <span className="text-[#6B7E88] font-sans">+2: </span>
            <strong className="text-[#9E5327]">
              {!Number.isNaN(probeHigh2) ? `${probeHigh2.toFixed(1)} mm` : '—'}
            </strong>
          </span>
        </div>
        <div className="text-[11px] text-[#6B7E88]">
          {hoverBsa ? 'Inspecting curve' : 'Showing current patient BSA'}
        </div>
      </div>

      {/* Crisp SVG Plot */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className={`w-full ${compact ? 'min-w-[320px]' : 'min-w-[460px]'} h-auto select-none cursor-crosshair`}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverBsa(null)}
          role="img"
          aria-label={`Daubeney log-normal nomogram curve for ${structure.name}`}
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => {
            const y = toY(tick);
            return (
              <g key={`y-${tick}`}>
                <line
                  x1={PAD.left}
                  y1={y}
                  x2={PAD.left + PLOT_W}
                  y2={y}
                  stroke="#E8EFF0"
                  strokeWidth="1"
                />
                <text
                  x={PAD.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-[#6B7E88] text-[10px] font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines */}
          {xTicks.map((tick) => {
            const x = toX(tick);
            return (
              <g key={`x-${tick}`}>
                <line
                  x1={x}
                  y1={PAD.top}
                  x2={x}
                  y2={PAD.top + PLOT_H}
                  stroke="#EEF3F4"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={PAD.top + PLOT_H + 16}
                  textAnchor="middle"
                  className="fill-[#6B7E88] text-[10px] font-mono"
                >
                  {tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Axes titles */}
          <text
            x={PAD.left + PLOT_W / 2}
            y={CHART_HEIGHT - 6}
            textAnchor="middle"
            className="fill-[#485B66] text-[10.5px] font-medium"
          >
            Body Surface Area — Du Bois (m²)
          </text>
          <text
            x={14}
            y={PAD.top + PLOT_H / 2}
            textAnchor="middle"
            transform={`rotate(-90 14 ${PAD.top + PLOT_H / 2})`}
            className="fill-[#485B66] text-[10.5px] font-medium"
          >
            Diameter (mm)
          </text>

          {/* Shaded Reference Band (-2 to +2) */}
          <path d={bandPath} fill="#1A5C6B" fillOpacity="0.09" />

          {/* Outer ±3 curves */}
          <path d={curves.z3} fill="none" stroke="#B6C6C9" strokeWidth="1" strokeDasharray="3 3" />
          <path d={curves.zn3} fill="none" stroke="#B6C6C9" strokeWidth="1" strokeDasharray="3 3" />

          {/* Reference ±2 curves */}
          <path d={curves.z2} fill="none" stroke="#9E5327" strokeWidth="1.25" strokeOpacity="0.7" />
          <path d={curves.zn2} fill="none" stroke="#2F5E83" strokeWidth="1.25" strokeOpacity="0.7" />

          {/* Inner ±1 curves */}
          <path d={curves.z1} fill="none" stroke="#7AA4AD" strokeWidth="1" strokeOpacity="0.55" />
          <path d={curves.zn1} fill="none" stroke="#7AA4AD" strokeWidth="1" strokeOpacity="0.55" />

          {/* Predicted Mean (z=0) curve */}
          <path d={curves.z0} fill="none" stroke="#1A5C6B" strokeWidth="2.2" />

          {/* End-of-line z-labels */}
          {[
            { z: 3, label: '+3', color: '#7D8E97' },
            { z: 2, label: '+2', color: '#9E5327' },
            { z: 0, label: '0', color: '#1A5C6B' },
            { z: -2, label: '−2', color: '#2F5E83' },
            { z: -3, label: '−3', color: '#7D8E97' },
          ].map((item) => {
            const y = toY(calcDiameterAtZ(structure, X_MAX, item.z));
            return (
              <text
                key={item.label}
                x={PAD.left + PLOT_W + 6}
                y={y + 3.5}
                fill={item.color}
                className="text-[10px] font-mono font-semibold"
              >
                {item.label}
              </text>
            );
          })}

          {/* Hover vertical guide */}
          {hoverBsa !== null && (
            <line
              x1={toX(hoverBsa)}
              y1={PAD.top}
              x2={toX(hoverBsa)}
              y2={PAD.top + PLOT_H}
              stroke="#6B7E88"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
          )}

          {/* Patient BSA marker */}
          {clampedBsa !== null && bsaInPlotRange && (
            <g>
              <line
                x1={toX(bsa)}
                y1={PAD.top}
                x2={toX(bsa)}
                y2={PAD.top + PLOT_H}
                stroke="#1A5C6B"
                strokeWidth="1.25"
                strokeDasharray="4 3"
              />
              <circle
                cx={toX(bsa)}
                cy={toY(calcDiameterAtZ(structure, bsa, 0))}
                r="4"
                fill="#FFFFFF"
                stroke="#1A5C6B"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Plotted Observed Reverse-Lookup Point */}
          {isReverseMatching &&
            bsaInPlotRange &&
            measuredMm > 0 &&
            measuredMm <= yMax && (
              <g>
                <circle
                  cx={toX(bsa)}
                  cy={toY(measuredMm)}
                  r="5.5"
                  fill={
                    observedZ <= -2
                      ? '#2F5E83'
                      : observedZ >= 2
                        ? '#9E5327'
                        : '#1A5C6B'
                  }
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={Math.min(PAD.left + PLOT_W - 65, toX(bsa) + 9)}
                  y={Math.max(PAD.top + 12, toY(measuredMm) - 6)}
                  className="text-[10.5px] font-mono font-semibold fill-[#132028]"
                >
                  {measuredMm.toFixed(1)} mm (z {observedZ >= 0 ? '+' : ''}
                  {observedZ.toFixed(2)})
                </text>
              </g>
            )}

          {/* Axis border lines */}
          <line
            x1={PAD.left}
            y1={PAD.top + PLOT_H}
            x2={PAD.left + PLOT_W}
            y2={PAD.top + PLOT_H}
            stroke="#B6C6C9"
            strokeWidth="1"
          />
          <line
            x1={PAD.left}
            y1={PAD.top}
            x2={PAD.left}
            y2={PAD.top + PLOT_H}
            stroke="#B6C6C9"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Concise Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-2 text-[11.5px] text-[#5A6E78]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#1A5C6B] inline-block" />
          Predicted mean (z = 0)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-2.5 bg-[#1A5C6B]/15 border border-[#1A5C6B]/30 inline-block" />
          95% reference band (−2 to +2)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 border-t border-dashed border-[#8EA1A6] inline-block" />
          Outer ±3 SD bounds
        </span>
        {!bsaInPlotRange && bsa > 0 && (
          <span className="text-[#9E5327] font-medium">
            Patient BSA ({bsa.toFixed(2)} m²) lies outside plotted 0.1–2.0 m² range.
          </span>
        )}
      </div>
    </section>
  );
}
