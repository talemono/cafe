export type RecipeTextKey =
  | 'title'
  | 'ingredients'
  | 'grams'
  | 'proportions'
  | 'preparation'
  | 'proTip';

export type ViewMode = 'grid' | 'list';
export type TemperatureFilter = 'all' | 'hot' | 'cold';
export type AlcoholFilter = 'all' | 'with' | 'without';
export type ThemeMode = 'light' | 'dark';

export interface RecipeMeta {
  id: string;
  emoji: string;
  isHot: boolean;
  hasAlcohol?: boolean;
}

export type BrewMethod =
  | 'espresso'
  | 'filter'
  | 'french-press'
  | 'moka'
  | 'cold-brew'
  | 'no-coffee';

export type EquipmentFilter =
  | 'all'
  | 'no-espresso'
  | 'espresso'
  | 'filter'
  | 'french-press'
  | 'moka';

export type VesselType =
  | 'demitasse'
  | 'mug'
  | 'tall-glass'
  | 'footed-glass'
  | 'rocks-glass';

export type LayerKind =
  | 'espresso'
  | 'coffee'
  | 'cold-brew'
  | 'water'
  | 'tonic'
  | 'milk'
  | 'microfoam'
  | 'foam'
  | 'cream-milk'
  | 'whipped-cream'
  | 'condensed-milk'
  | 'chocolate'
  | 'syrup'
  | 'chai'
  | 'ice-cream'
  | 'spirit'
  | 'vermouth'
  | 'nitro-foam';

export type GarnishKind =
  | 'crema'
  | 'cocoa'
  | 'cinnamon'
  | 'caramel'
  | 'lemon'
  | 'orange'
  | 'chocolate-bar'
  | 'coffee-beans';

export type TimerStageLabelKey = 'extract' | 'bloom' | 'pour' | 'steep' | 'heat';

export interface CupLayerSpec {
  kind: LayerKind;
  ratio: number;
  amountMl?: number;
  amountGrams?: number;
  amountRangeMl?: readonly [number, number];
}

export interface BrewTimerStage {
  labelKey: TimerStageLabelKey;
  seconds: number;
}

export interface RecipeSpec {
  method: BrewMethod;
  vessel: VesselType;
  layers: readonly CupLayerSpec[]; // bottom -> top
  hasIce?: boolean;
  garnish?: GarnishKind;
  doseGrams?: number | readonly [number, number];
  timerStages?: readonly BrewTimerStage[];
  timerExpandedByDefault?: boolean;
  steepNote?: string;
}

export type ServingMultiplier = 1 | 2 | 3;
