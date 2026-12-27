import { useId, useMemo, useState } from 'react';
import { recipeSpecs } from '../data/recipeSpecs';
import type { RecipeId } from '../data/recipes';
import type { TFunction } from '../i18n/i18n';
import type {
  CupLayerSpec,
  GarnishKind,
  LayerKind,
  ServingMultiplier,
  VesselType,
} from '../types/recipe';
import { formatLayerAmount } from '../utils/recipeFilters';

export interface CoffeeCupDiagramProps {
  recipeId: RecipeId;
  recipeTitle: string;
  isHot: boolean;
  multiplier: ServingMultiplier;
  t: TFunction;
}

interface VesselGeometry {
  outerPath: string;
  clipPath: string;
  liquidTopY: number;
  liquidBottomY: number;
  rimY: number;
  leftTop: number;
  rightTop: number;
  handlePath?: string;
  saucerPath?: string;
  stemPath?: string;
  glassBaseRect?: { x: number; y: number; width: number; height: number; rx: number };
  shadowCx: number;
  shadowCy: number;
  shadowRx: number;
  shadowRy: number;
  specularPath: string;
  rimRy: number;
  isGlass: boolean;
}

const VESSEL_GEOMETRY: Record<VesselType, VesselGeometry> = {
  demitasse: {
    outerPath: 'M 42 74 L 50 132 Q 52 146 90 146 Q 128 146 130 132 L 138 74 Z',
    clipPath: 'M 47 78 L 54 130 Q 56 141 90 141 Q 124 141 126 130 L 133 78 Z',
    liquidTopY: 82,
    liquidBottomY: 141,
    rimY: 74,
    leftTop: 47,
    rightTop: 133,
    handlePath: 'M 135 84 C 158 84 158 122 131 124',
    saucerPath: 'M 26 149 Q 90 160 154 149',
    shadowCx: 90,
    shadowCy: 158,
    shadowRx: 58,
    shadowRy: 6,
    specularPath: 'M 54 84 L 59 128 Q 60 134 65 136',
    rimRy: 6.5,
    isGlass: false,
  },
  mug: {
    outerPath: 'M 36 52 L 44 134 Q 47 150 90 150 Q 133 150 136 134 L 144 52 Z',
    clipPath: 'M 41 56 L 48 132 Q 51 145 90 145 Q 129 145 132 132 L 139 56 Z',
    liquidTopY: 62,
    liquidBottomY: 145,
    rimY: 52,
    leftTop: 41,
    rightTop: 139,
    handlePath: 'M 141 66 C 168 66 168 118 136 122',
    saucerPath: 'M 24 153 Q 90 164 156 153',
    shadowCx: 90,
    shadowCy: 162,
    shadowRx: 62,
    shadowRy: 6.5,
    specularPath: 'M 48 64 L 54 130 Q 56 137 62 140',
    rimRy: 7,
    isGlass: false,
  },
  'tall-glass': {
    outerPath: 'M 48 36 L 58 148 Q 59 156 90 156 Q 121 156 122 148 L 132 36 Z',
    clipPath: 'M 52 40 L 61 143 Q 62 146 90 146 Q 118 146 119 143 L 128 40 Z',
    liquidTopY: 48,
    liquidBottomY: 146,
    rimY: 36,
    leftTop: 52,
    rightTop: 128,
    glassBaseRect: { x: 58, y: 146, width: 64, height: 9, rx: 3 },
    shadowCx: 90,
    shadowCy: 161,
    shadowRx: 40,
    shadowRy: 5,
    specularPath: 'M 59 46 L 66 138',
    rimRy: 6,
    isGlass: true,
  },
  'footed-glass': {
    outerPath: 'M 44 46 L 54 114 Q 58 128 90 128 Q 122 128 126 114 L 136 46 Z',
    clipPath: 'M 48 50 L 57 112 Q 61 123 90 123 Q 119 123 123 112 L 132 50 Z',
    liquidTopY: 56,
    liquidBottomY: 123,
    rimY: 46,
    leftTop: 48,
    rightTop: 132,
    stemPath: 'M 82 128 L 80 148 Q 62 151 54 156 L 126 156 Q 118 151 100 148 L 98 128 Z',
    handlePath: 'M 133 58 C 156 58 156 98 128 102',
    shadowCx: 90,
    shadowCy: 161,
    shadowRx: 42,
    shadowRy: 5,
    specularPath: 'M 55 56 L 62 110 Q 64 116 69 119',
    rimRy: 6.5,
    isGlass: true,
  },
  'rocks-glass': {
    outerPath: 'M 42 64 L 49 144 Q 51 154 90 154 Q 129 154 131 144 L 138 64 Z',
    clipPath: 'M 47 68 L 53 137 Q 55 140 90 140 Q 125 140 127 137 L 133 68 Z',
    liquidTopY: 74,
    liquidBottomY: 140,
    rimY: 64,
    leftTop: 47,
    rightTop: 133,
    glassBaseRect: { x: 49, y: 140, width: 82, height: 13, rx: 4 },
    shadowCx: 90,
    shadowCy: 159,
    shadowRx: 48,
    shadowRy: 5.5,
    specularPath: 'M 54 74 L 59 131',
    rimRy: 6.5,
    isGlass: true,
  },
};

const LAYER_STOPS: Record<LayerKind, readonly [string, string, string]> = {
  espresso: ['#26130b', '#4d2717', '#200f08'],
  coffee: ['#351b10', '#60331e', '#2d160c'],
  'cold-brew': ['#22120b', '#4a2819', '#1d0f08'],
  water: ['#b8dff2', '#e5f5fd', '#aed6ec'],
  tonic: ['#c9ebfc', '#eff9ff', '#b8e3f9'],
  milk: ['#e6d9c6', '#fffaf2', '#dfd0ba'],
  microfoam: ['#ece2d4', '#fffdfb', '#e5d8c6'],
  foam: ['#efe5d8', '#ffffff', '#e8dccb'],
  'cream-milk': ['#e8d4b4', '#fff3dc', '#e0c9a6'],
  'whipped-cream': ['#eee6dc', '#ffffff', '#e5dacd'],
  'condensed-milk': ['#dec186', '#f6e3b5', '#d4b374'],
  chocolate: ['#2e170e', '#592e1b', '#25120a'],
  syrup: ['#9c5c20', '#d89347', '#8b501a'],
  chai: ['#9e673b', '#c98e59', '#8d5930'],
  'ice-cream': ['#e8d7b5', '#fff5df', '#dfc9a0'],
  spirit: ['#94531c', '#d48836', '#824716'],
  vermouth: ['#540d19', '#982236', '#470a14'],
  'nitro-foam': ['#cfb393', '#f1e2cc', '#c4a583'],
};

const TONIC_BUBBLES = [
  { cx: 70, cyOffset: 0.78, r: 1.5 },
  { cx: 82, cyOffset: 0.56, r: 1.2 },
  { cx: 96, cyOffset: 0.72, r: 1.7 },
  { cx: 108, cyOffset: 0.44, r: 1.1 },
  { cx: 77, cyOffset: 0.28, r: 1.4 },
  { cx: 91, cyOffset: 0.2, r: 1.0 },
  { cx: 103, cyOffset: 0.84, r: 1.3 },
] as const;

const COCOA_SPECKLES = [
  { cx: 64, dy: 2.2, r: 1.1 },
  { cx: 72, dy: 4.1, r: 0.9 },
  { cx: 79, dy: 1.9, r: 1.2 },
  { cx: 86, dy: 3.8, r: 1.0 },
  { cx: 93, dy: 2.4, r: 1.2 },
  { cx: 101, dy: 4.2, r: 0.9 },
  { cx: 108, dy: 2.3, r: 1.1 },
  { cx: 115, dy: 3.7, r: 0.8 },
  { cx: 83, dy: 5.4, r: 0.85 },
  { cx: 98, dy: 5.3, r: 0.95 },
] as const;

interface ComputedLayer {
  index: number;
  spec: CupLayerSpec;
  topY: number;
  bottomY: number;
  height: number;
}

function getWidthAtY(geometry: VesselGeometry, y: number): { left: number; right: number } {
  const ratio = (y - geometry.rimY) / Math.max(1, geometry.liquidBottomY - geometry.rimY);
  const clamped = Math.max(0, Math.min(1, ratio));
  const taper = geometry.isGlass ? 9 : 7;
  return {
    left: geometry.leftTop + taper * clamped,
    right: geometry.rightTop - taper * clamped,
  };
}

function buildLayerPath(topY: number, bottomY: number, curveDelta: number): string {
  const safeTop = topY - 0.6;
  const safeBottom = bottomY + 1.2;
  return `M 30 ${safeTop} Q 90 ${safeTop + curveDelta} 150 ${safeTop} L 150 ${safeBottom} L 30 ${safeBottom} Z`;
}

function renderWhippedDome(geometry: VesselGeometry, gradId: string) {
  const span = geometry.rightTop - geometry.leftTop;
  const left = geometry.leftTop + span * 0.08;
  const right = geometry.rightTop - span * 0.08;
  const baseY = geometry.rimY + 4;
  return (
    <g>
      <path
        d={`M ${left} ${baseY}
            C ${left - 1} ${baseY - 12}, ${left + 12} ${baseY - 22}, 70 ${baseY - 22}
            C 72 ${baseY - 31}, 84 ${baseY - 36}, 91 ${baseY - 35}
            C 98 ${baseY - 39}, 103 ${baseY - 33}, 102 ${baseY - 27}
            C 116 ${baseY - 26}, ${right + 2} ${baseY - 13}, ${right} ${baseY}
            Q 90 ${baseY + 5} ${left} ${baseY} Z`}
        fill={`url(#${gradId})`}
        stroke="#c9b6a2"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d={`M ${left + 10} ${baseY - 8} Q 86 ${baseY - 17} ${right - 14} ${baseY - 12}`}
        fill="none"
        stroke="#d8c7b5"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d={`M 74 ${baseY - 20} Q 88 ${baseY - 28} 102 ${baseY - 22}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.75"
      />
    </g>
  );
}

function renderOverhangGarnish(
  garnish: GarnishKind | undefined,
  geometry: VesselGeometry,
  topSurfaceY: number,
  hasWhippedDome: boolean,
  uid: string,
) {
  if (!garnish || garnish === 'crema') return null;

  const surfaceBaseY = hasWhippedDome ? geometry.rimY - 16 : topSurfaceY + 1;

  switch (garnish) {
    case 'cocoa':
      return (
        <g fill="#5b331d" opacity="0.78">
          {COCOA_SPECKLES.map((s, i) => (
            <circle key={i} cx={s.cx} cy={surfaceBaseY + s.dy} r={s.r} />
          ))}
        </g>
      );

    case 'cinnamon':
      return (
        <g>
          <g fill="#9e5a2d" opacity="0.75">
            {COCOA_SPECKLES.slice(0, 8).map((s, i) => (
              <circle key={i} cx={s.cx} cy={surfaceBaseY + s.dy} r={s.r * 0.95} />
            ))}
          </g>
          <g transform={`translate(${geometry.rightTop - 16}, ${geometry.rimY - 22}) rotate(22)`}>
            <rect
              x="-3"
              y="0"
              width="7.5"
              height="38"
              rx="2.5"
              fill={`url(#${uid}-cinnamon)`}
              stroke="#5c3318"
              strokeWidth="0.9"
            />
            <line x1="0.8" y1="3" x2="0.8" y2="34" stroke="#d29563" strokeWidth="0.9" opacity="0.65" />
          </g>
        </g>
      );

    case 'caramel':
      return (
        <g
          fill="none"
          stroke={`url(#${uid}-caramel)`}
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.92"
        >
          <path d={`M 65 ${surfaceBaseY + 1} Q 77 ${surfaceBaseY - 3} 90 ${surfaceBaseY + 1} T 114 ${surfaceBaseY + 1}`} />
          <path d={`M 68 ${surfaceBaseY + 5} Q 82 ${surfaceBaseY + 1} 96 ${surfaceBaseY + 5} T 112 ${surfaceBaseY + 4}`} />
          <path d={`M 74 ${surfaceBaseY - 1} L 84 ${surfaceBaseY + 6} M 88 ${surfaceBaseY - 2} L 98 ${surfaceBaseY + 6} M 101 ${surfaceBaseY - 1} L 109 ${surfaceBaseY + 5}`} strokeWidth="1.4" opacity="0.8" />
        </g>
      );

    case 'lemon':
    case 'orange': {
      const isOrange = garnish === 'orange';
      const rind = isOrange ? '#d96b1f' : '#e6c229';
      const pulp = isOrange ? '#f59c3d' : '#f8e16c';
      const cx = geometry.leftTop + 6;
      const cy = geometry.rimY - 1;
      return (
        <g transform={`translate(${cx}, ${cy}) rotate(-24)`}>
          <circle cx="0" cy="0" r="14" fill={rind} stroke="#7c4f19" strokeWidth="0.9" />
          <circle cx="0" cy="0" r="11.2" fill="#fff7e2" />
          <circle cx="0" cy="0" r="9.8" fill={pulp} />
          <g stroke="#fff7e2" strokeWidth="1.1">
            <line x1="0" y1="-9.5" x2="0" y2="9.5" />
            <line x1="-9.5" y1="0" x2="9.5" y2="0" />
            <line x1="-6.8" y1="-6.8" x2="6.8" y2="6.8" />
            <line x1="-6.8" y1="6.8" x2="6.8" y2="-6.8" />
          </g>
          <circle cx="0" cy="0" r="1.4" fill="#fff7e2" />
        </g>
      );
    }

    case 'chocolate-bar':
      return (
        <g transform={`translate(${geometry.rightTop - 22}, ${geometry.rimY - 30}) rotate(24)`}>
          <rect
            x="-9"
            y="0"
            width="18"
            height="46"
            rx="2"
            fill={`url(#${uid}-chocbar)`}
            stroke="#241008"
            strokeWidth="1.1"
          />
          <rect x="-6.5" y="4" width="5.5" height="8" rx="0.8" fill="#5d311d" opacity="0.7" />
          <rect x="1" y="4" width="5.5" height="8" rx="0.8" fill="#462213" opacity="0.65" />
          <rect x="-6.5" y="14.5" width="5.5" height="8" rx="0.8" fill="#5d311d" opacity="0.7" />
          <rect x="1" y="14.5" width="5.5" height="8" rx="0.8" fill="#462213" opacity="0.65" />
          <line x1="-7" y1="2.5" x2="-7" y2="25" stroke="#855138" strokeWidth="0.9" opacity="0.55" />
        </g>
      );

    case 'coffee-beans':
      return (
        <g>
          {[
            { cx: 79, cy: surfaceBaseY + 2, rot: -20 },
            { cx: 90, cy: surfaceBaseY - 0.5, rot: 14 },
            { cx: 101, cy: surfaceBaseY + 2.5, rot: 32 },
          ].map((b, i) => (
            <g key={i} transform={`translate(${b.cx}, ${b.cy}) rotate(${b.rot})`}>
              <ellipse cx="0" cy="0" rx="5.2" ry="3.6" fill="#3a1c10" stroke="#220f08" strokeWidth="0.8" />
              <path
                d="M -3.5 0 Q 0 1.4 3.5 0"
                fill="none"
                stroke="#1c0c06"
                strokeWidth="1"
                strokeLinecap="round"
              />
              <ellipse cx="-1.5" cy="-1.2" rx="1.6" ry="0.6" fill="#70432d" opacity="0.55" />
            </g>
          ))}
        </g>
      );

    default:
      return null;
  }
}

export function CoffeeCupDiagram({
  recipeId,
  recipeTitle,
  isHot,
  multiplier,
  t,
}: CoffeeCupDiagramProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);

  const spec = recipeSpecs[recipeId];
  const geometry = VESSEL_GEOMETRY[spec.vessel];

  const computedLayers = useMemo<ComputedLayer[]>(() => {
    const totalRatio = spec.layers.reduce((sum, layer) => sum + layer.ratio, 0) || 1;
    const totalHeight = geometry.liquidBottomY - geometry.liquidTopY;

    return spec.layers.reduce<{ cursorY: number; items: ComputedLayer[] }>(
      (acc, layer, index) => {
        const share = layer.ratio / totalRatio;
        const height = totalHeight * share;
        const bottomY = acc.cursorY;
        const topY = index === spec.layers.length - 1 ? geometry.liquidTopY : acc.cursorY - height;
        return {
          cursorY: topY,
          items: [...acc.items, { index, spec: layer, topY, bottomY, height }],
        };
      },
      { cursorY: geometry.liquidBottomY, items: [] },
    ).items;
  }, [geometry.liquidBottomY, geometry.liquidTopY, spec.layers]);

  const legendLayers = useMemo(
    () => [...computedLayers].reverse(),
    [computedLayers],
  );

  const topLayer = computedLayers[computedLayers.length - 1];
  const hasWhippedDome = topLayer?.spec.kind === 'whipped-cream';
  const hasCrema = spec.garnish === 'crema';
  const hasIce = Boolean(spec.hasIce);
  const clipId = `${uid}-clip`;
  const titleGradientId = (kind: LayerKind) => `${uid}-grad-${kind}`;

  const steamBaseY = hasWhippedDome ? geometry.rimY - 38 : geometry.rimY - 12;
  const iceCenterY = geometry.liquidTopY + (geometry.liquidBottomY - geometry.liquidTopY) * 0.52;

  const isHighlighted = (idx: number) => highlightedIndex === idx;
  const getLayerOpacity = (idx: number) => {
    if (highlightedIndex === null) return 1;
    return isHighlighted(idx) ? 1 : 0.42;
  };

  const toggleHighlight = (idx: number) => {
    setHighlightedIndex((prev) => (prev === idx ? null : idx));
  };

  const srDescription = computedLayers
    .map((layer) => {
      const label = t(`layers.${layer.spec.kind}`);
      const amount = formatLayerAmount(layer.spec, multiplier);
      return amount ? `${label} (${amount})` : label;
    })
    .join(', ');

  return (
    <figure className="rounded-2xl bg-[#f4ece2]/70 dark:bg-[#221814] border border-[#e6d9c9] dark:border-[#3d2e26] p-3 sm:p-3.5">
      <div className="flex items-center gap-3 sm:gap-4">
        <svg
          viewBox="0 0 180 180"
          role="img"
          aria-label={t('layers.diagramAlt', { recipe: recipeTitle })}
          className="w-[118px] h-[118px] sm:w-[132px] sm:h-[132px] shrink-0 overflow-visible text-[#8a6d59] dark:text-[#c7ab95]"
        >
          <defs>
            <clipPath id={clipId}>
              <path d={geometry.clipPath} />
            </clipPath>

            {(Object.keys(LAYER_STOPS) as LayerKind[]).map((kind) => {
              const [c0, c1, c2] = LAYER_STOPS[kind];
              return (
                <linearGradient key={kind} id={titleGradientId(kind)} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={c0} />
                  <stop offset="48%" stopColor={c1} />
                  <stop offset="100%" stopColor={c2} />
                </linearGradient>
              );
            })}

            <linearGradient id={`${uid}-crema`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9a5b28" />
              <stop offset="50%" stopColor="#d08a49" />
              <stop offset="100%" stopColor="#8a4f21" />
            </linearGradient>

            <linearGradient id={`${uid}-caramel`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a75b14" />
              <stop offset="50%" stopColor="#e6a145" />
              <stop offset="100%" stopColor="#9a5110" />
            </linearGradient>

            <linearGradient id={`${uid}-cinnamon`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#703e1c" />
              <stop offset="50%" stopColor="#b06a38" />
              <stop offset="100%" stopColor="#653617" />
            </linearGradient>

            <linearGradient id={`${uid}-chocbar`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2e150b" />
              <stop offset="55%" stopColor="#4f2716" />
              <stop offset="100%" stopColor="#271209" />
            </linearGradient>

            <linearGradient id={`${uid}-glass-base`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d8e3e8" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#c9d6dc" stopOpacity="0.4" />
            </linearGradient>

            <linearGradient id={`${uid}-ice`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#d4ecf8" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Warm ambient shadow below vessel */}
          <ellipse
            cx={geometry.shadowCx}
            cy={geometry.shadowCy}
            rx={geometry.shadowRx}
            ry={geometry.shadowRy}
            fill="#5a3e36"
            className="opacity-[0.12] dark:opacity-[0.36]"
          />

          {/* Subtle saucer for ceramic cups */}
          {geometry.saucerPath && (
            <path
              d={geometry.saucerPath}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.72"
            />
          )}

          {/* Stem & foot for footed glass */}
          {geometry.stemPath && (
            <path
              d={geometry.stemPath}
              fill="#efe6da"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          )}

          {/* Cup handle (behind body edge) */}
          {geometry.handlePath && (
            <path
              d={geometry.handlePath}
              fill="none"
              stroke="currentColor"
              strokeWidth={geometry.isGlass ? '4.5' : '6.5'}
              strokeLinecap="round"
            />
          )}

          {/* Subtle inner cavity background */}
          <path
            d={geometry.outerPath}
            className="fill-[#efe6da]/35 dark:fill-[#352720]/45"
          />

          {/* Thick bottom slab for glass vessels */}
          {geometry.glassBaseRect && (
            <rect
              x={geometry.glassBaseRect.x}
              y={geometry.glassBaseRect.y}
              width={geometry.glassBaseRect.width}
              height={geometry.glassBaseRect.height}
              rx={geometry.glassBaseRect.rx}
              fill={`url(#${uid}-glass-base)`}
            />
          )}

          {/* Clipped liquid layers */}
          <g clipPath={`url(#${clipId})`}>
            {computedLayers.map((layer) => {
              const isIceCream = layer.spec.kind === 'ice-cream';
              const curveDelta = layer.index % 2 === 0 ? 2.2 : -1.8;
              const opacity = getLayerOpacity(layer.index);
              const bounds = getWidthAtY(geometry, (layer.topY + layer.bottomY) / 2);

              return (
                <g
                  key={`${layer.spec.kind}-${layer.index}`}
                  style={{ opacity }}
                  className="transition-opacity duration-150 motion-reduce:transition-none"
                >
                  {isIceCream ? (
                    <g>
                      <path
                        d={buildLayerPath(layer.topY + 12, layer.bottomY, 1.5)}
                        fill={`url(#${titleGradientId(layer.spec.kind)})`}
                      />
                      <ellipse
                        cx="90"
                        cy={layer.topY + 18}
                        rx="27"
                        ry="21"
                        fill={`url(#${titleGradientId(layer.spec.kind)})`}
                        stroke="#d8c196"
                        strokeWidth="1"
                      />
                      <path
                        d={`M 72 ${layer.topY + 11} Q 84 ${layer.topY + 2} 98 ${layer.topY + 7}`}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        opacity="0.6"
                      />
                    </g>
                  ) : (
                    <path
                      d={buildLayerPath(layer.topY, layer.bottomY, curveDelta)}
                      fill={`url(#${titleGradientId(layer.spec.kind)})`}
                    />
                  )}

                  {/* Delicate rising microbubbles inside tonic */}
                  {layer.spec.kind === 'tonic' && (
                    <g fill="#ffffff" opacity="0.72">
                      {TONIC_BUBBLES.map((bubble, bIdx) => (
                        <circle
                          key={bIdx}
                          cx={Math.max(bounds.left + 6, Math.min(bounds.right - 6, bubble.cx))}
                          cy={layer.topY + layer.height * bubble.cyOffset}
                          r={bubble.r}
                        />
                      ))}
                    </g>
                  )}
                </g>
              );
            })}

            {/* Warm golden-amber crema band capping the top liquid */}
            {hasCrema && topLayer && (
              <path
                d={`M 30 ${topLayer.topY - 0.8} Q 90 ${topLayer.topY + 2.4} 150 ${topLayer.topY - 0.8} L 150 ${topLayer.topY + 5.8} Q 90 ${topLayer.topY + 8.6} 30 ${topLayer.topY + 5.8} Z`}
                fill={`url(#${uid}-crema)`}
                style={{ opacity: getLayerOpacity(topLayer.index) }}
                className="transition-opacity duration-150 motion-reduce:transition-none"
              />
            )}

            {/* Suspended translucent ice cubes */}
            {hasIce && (
              <g pointerEvents="none">
                {[
                  { x: 66, y: iceCenterY - 12, size: 19, rot: -14 },
                  { x: 96, y: iceCenterY - 2, size: 20, rot: 18 },
                  { x: 76, y: iceCenterY + 14, size: 18, rot: 8 },
                ].map((cube, idx) => (
                  <g key={idx} transform={`translate(${cube.x}, ${cube.y}) rotate(${cube.rot})`}>
                    <rect
                      x={-cube.size / 2}
                      y={-cube.size / 2}
                      width={cube.size}
                      height={cube.size}
                      rx="3.5"
                      fill={`url(#${uid}-ice)`}
                      stroke="#ffffff"
                      strokeOpacity="0.72"
                      strokeWidth="1.1"
                    />
                    <path
                      d={`M ${-cube.size / 2 + 3} ${-cube.size / 2 + 5} L ${cube.size / 2 - 5} ${-cube.size / 2 + 3}`}
                      stroke="#ffffff"
                      strokeOpacity="0.82"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </g>
                ))}
              </g>
            )}

            {/* Left inner-wall specular reflection */}
            <path
              d={geometry.specularPath}
              fill="none"
              stroke="#ffffff"
              strokeWidth={geometry.isGlass ? '3.4' : '2.8'}
              strokeLinecap="round"
              opacity={geometry.isGlass ? '0.46' : '0.28'}
              pointerEvents="none"
            />
          </g>

          {/* Subtle back rim depth ellipse */}
          <ellipse
            cx="90"
            cy={geometry.rimY}
            rx={(geometry.rightTop - geometry.leftTop) / 2 + 3}
            ry={geometry.rimRy}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            opacity="0.38"
          />

          {/* Vessel outer silhouette */}
          <path
            d={geometry.outerPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={geometry.isGlass ? '2.4' : '3'}
            strokeLinejoin="round"
          />

          {/* Crisp front rim accent */}
          <path
            d={`M ${geometry.leftTop - 3} ${geometry.rimY} Q 90 ${geometry.rimY + geometry.rimRy * 1.15} ${geometry.rightTop + 3} ${geometry.rimY}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* Sculpted whipped cream dome rendered outside clipPath */}
          {hasWhippedDome && topLayer && (
            <g
              style={{ opacity: getLayerOpacity(topLayer.index) }}
              className="transition-opacity duration-150 motion-reduce:transition-none"
            >
              {renderWhippedDome(geometry, titleGradientId('whipped-cream'))}
            </g>
          )}

          {/* Overhanging garnishes */}
          {renderOverhangGarnish(spec.garnish, geometry, geometry.liquidTopY, hasWhippedDome, uid)}

          {/* Gentle animated steam wisps for hot drinks */}
          {isHot && (
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              pointerEvents="none"
            >
              <path
                d={`M 74 ${steamBaseY} C 70 ${steamBaseY - 9}, 78 ${steamBaseY - 17}, 74 ${steamBaseY - 25}`}
                className="animate-steam"
                style={{ animationDelay: '0s' }}
              />
              <path
                d={`M 90 ${steamBaseY - 3} C 86 ${steamBaseY - 12}, 94 ${steamBaseY - 20}, 90 ${steamBaseY - 28}`}
                className="animate-steam"
                style={{ animationDelay: '0.9s' }}
              />
              <path
                d={`M 106 ${steamBaseY} C 102 ${steamBaseY - 9}, 110 ${steamBaseY - 17}, 106 ${steamBaseY - 25}`}
                className="animate-steam"
                style={{ animationDelay: '1.8s' }}
              />
            </g>
          )}
        </svg>

        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8c6d5a] dark:text-[#b89f8d] mb-1.5">
            {t('layers.diagramTitle')}
          </div>

          <ul className="space-y-1">
            {legendLayers.map((layer) => {
              const label = t(`layers.${layer.spec.kind}`);
              const amount = formatLayerAmount(layer.spec, multiplier);
              const active = isHighlighted(layer.index);
              const dimmed = highlightedIndex !== null && !active;
              const swatchColor = LAYER_STOPS[layer.spec.kind][1];

              return (
                <li key={`${layer.spec.kind}-${layer.index}`}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onMouseEnter={() => setHighlightedIndex(layer.index)}
                    onMouseLeave={() => setHighlightedIndex(null)}
                    onFocus={() => setHighlightedIndex(layer.index)}
                    onBlur={() => setHighlightedIndex(null)}
                    onClick={() => toggleHighlight(layer.index)}
                    className={`w-full min-h-[40px] flex items-center justify-between gap-2 rounded-xl px-2 py-1 text-left touch-manipulation transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b4e3d] dark:focus-visible:ring-[#d49a6a] ${
                      active
                        ? 'bg-[#e7dac8] dark:bg-[#362822]'
                        : 'hover:bg-[#ebe0d2]/75 dark:hover:bg-[#2f221c]'
                    } ${dimmed ? 'opacity-65' : 'opacity-100'}`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full shrink-0 border border-[#5a3e36]/20 dark:border-[#f4ece4]/25"
                        style={{ backgroundColor: swatchColor }}
                      />
                      <span className="text-xs font-medium text-[#5a3e36] dark:text-[#f4ece4] truncate">
                        {label}
                      </span>
                    </span>
                    {amount && (
                      <span className="text-[11px] font-semibold tabular-nums text-[#7b4e3d] dark:text-[#d49a6a] shrink-0">
                        {amount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {hasIce && (
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#e5f1f8] dark:bg-[#23323b] px-2.5 py-0.5 text-[11px] font-medium text-[#2f5d77] dark:text-[#b5d8ec]">
              <span aria-hidden="true">🧊</span>
              <span>{t('layers.iceNote')}</span>
            </div>
          )}
        </div>
      </div>

      <figcaption className="sr-only">
        {t('layers.diagramAlt', { recipe: recipeTitle })}: {srDescription}
      </figcaption>
    </figure>
  );
}
