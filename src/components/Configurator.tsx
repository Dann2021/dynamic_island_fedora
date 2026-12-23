import {
  Download,
  Layers,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Type,
  Upload,
} from 'lucide-react';
import type { ChangeEvent } from 'react';
import { useRef, useState } from 'react';
import type {
  ClockFormat,
  DefaultTabId,
  ExtensionPresetId,
  FontFamilyId,
  FontWeightId,
  IdleContentMode,
  IslandConfig,
  IslandModules,
  LetterSpacingId,
  MediaIndicatorMode,
} from '../types/island';
import {
  ACCENT_COLORS,
  ANIMATION_CURVES,
  FONT_FAMILIES,
  FONT_WEIGHT_OPTIONS,
  GNOME_VERSIONS,
  LETTER_SPACING_OPTIONS,
  PRESET_CONFIGS,
  SURFACE_COLORS,
  TIMER_PRESET_MINUTES,
  sanitizeConfig,
} from '../utils/configValidation';

interface ConfiguratorProps {
  config: IslandConfig;
  onChange: (patch: Partial<IslandConfig>) => void;
  onToggleModule: (key: keyof IslandModules) => void;
  onApplyPreset: (presetId: ExtensionPresetId) => void;
  onReset: () => void;
}

type SettingsTab = 'appearance' | 'typography' | 'behavior' | 'animation' | 'modules';

const SETTINGS_TABS: Array<{ id: SettingsTab; label: string; icon: typeof Palette }> = [
  { id: 'appearance', label: 'Apparence', icon: Palette },
  { id: 'typography', label: 'Typographie', icon: Type },
  { id: 'behavior', label: 'Comportement', icon: SlidersHorizontal },
  { id: 'animation', label: 'Animation', icon: Sparkles },
  { id: 'modules', label: 'Modules', icon: Layers },
];

const MODULE_LABELS: Array<{ key: keyof IslandModules; title: string; detail: string; gnomeIncluded: boolean }> = [
  {
    key: 'media',
    title: 'Lecteur média MPRIS',
    detail: 'Pochette, barre de progression et contrôles Spotify, Firefox, VLC, Rhythmbox',
    gnomeIncluded: true,
  },
  {
    key: 'timer',
    title: 'Minuteur rapide',
    detail: 'Anneau circulaire ambre, préréglages 1 à 45 min et alerte GNOME',
    gnomeIncluded: true,
  },
  {
    key: 'notifications',
    title: 'Notifications en direct',
    detail: 'Signale les notifications GNOME entrantes dans l’îlot avec aperçu et pastille non lue',
    gnomeIncluded: true,
  },
  {
    key: 'osd',
    title: 'Audio et luminosité (OSD)',
    detail: 'Remplace les pop-ups GNOME volume/luminosité par une jauge fluide (molette incluse)',
    gnomeIncluded: true,
  },
  {
    key: 'shelf',
    title: 'Étagère de fichiers',
    detail: 'Zone de dépôt façon AirDrop (glisser-déposer Nautilus ou coller depuis le presse-papiers)',
    gnomeIncluded: true,
  },
];

function SwitchRow({
  id,
  title,
  detail,
  checked,
  accentColor = '#0A84FF',
  onToggle,
}: {
  id: string;
  title: string;
  detail: string;
  checked: boolean;
  accentColor?: string;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-[13.5px] font-medium text-[#F5F5F7]">{title}</p>
        <p className="text-xs text-[#98989D] mt-0.5 leading-snug">{detail}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onToggle}
        className="relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
        style={{ backgroundColor: checked ? accentColor : 'rgba(255,255,255,0.14)' }}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-[22px]' : 'translate-x-[2px]'
          }`}
        />
      </button>
    </div>
  );
}

function SliderField({
  label,
  value,
  displayValue,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  displayValue: string;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#E5E5EA]">{label}</span>
        <span className="text-[#98989D] tabular-nums">{displayValue}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="apple-slider w-full"
      />
    </label>
  );
}

export function Configurator({
  config,
  onChange,
  onToggleModule,
  onApplyPreset,
  onReset,
}: ConfiguratorProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fontMeta = FONT_FAMILIES[config.fontFamily];
  const weightMeta = FONT_WEIGHT_OPTIONS[config.fontWeight];
  const spacingMeta = LETTER_SPACING_OPTIONS[config.letterSpacing];

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ilot-configuration.json';
    a.click();
    URL.revokeObjectURL(url);
    setImportNotice('Configuration exportée en JSON.');
    window.setTimeout(() => setImportNotice(null), 3000);
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<IslandConfig>;
      onChange(sanitizeConfig(parsed));
      setImportNotice('Configuration importée avec succès.');
    } catch {
      setImportNotice('Fichier JSON invalide.');
    }
    window.setTimeout(() => setImportNotice(null), 3500);
  };

  return (
    <section
      id="personnaliser"
      className="border-t border-white/[0.07] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Section header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-10 border-b border-white/[0.07]">
          <div>
            <p className="text-xs font-medium text-[#98989D] mb-2">
              Réglages Système · Synchronisés en direct avec l’extension v12
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F5F7]">
              Personnalisez chaque détail
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportJson}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#D1D1D6] ring-1 ring-white/[0.1] hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Importer</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#D1D1D6] ring-1 ring-white/[0.1] hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exporter</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#D1D1D6] ring-1 ring-white/[0.1] hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          </div>
        </div>

        {importNotice && (
          <p role="status" className="mt-4 text-xs font-medium text-[#30D158]">
            {importNotice}
          </p>
        )}

        {/* Presets row */}
        <div className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-3 border-b border-white/[0.07]">
          {(Object.keys(PRESET_CONFIGS) as ExtensionPresetId[]).map((presetId) => {
            const preset = PRESET_CONFIGS[presetId];
            const isMatch =
              config.mode === preset.patch.mode &&
              config.compactWidth === preset.patch.compactWidth &&
              config.animationPreset === preset.patch.animationPreset &&
              config.expandedWidth === preset.patch.expandedWidth;

            return (
              <button
                key={presetId}
                type="button"
                onClick={() => onApplyPreset(presetId)}
                className={`text-left rounded-2xl p-4 sm:p-5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] ${
                  isMatch
                    ? 'bg-[#15161B] ring-1 ring-[#0A84FF]/70'
                    : 'bg-[#0E0E11] ring-1 ring-white/[0.07] hover:bg-[#131317]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[15px] font-semibold text-[#F5F5F7]">
                    {preset.label}
                  </span>
                  {isMatch && (
                    <span className="text-[11px] font-medium text-[#0A84FF]">Actif</span>
                  )}
                </div>
                <p className="mt-1 text-xs sm:text-[13px] text-[#98989D] leading-relaxed">
                  {preset.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* macOS System Settings style two-pane layout */}
        <div className="mt-8 overflow-hidden rounded-2xl bg-[#0D0D10] ring-1 ring-white/[0.08] grid grid-cols-1 lg:grid-cols-12">
          {/* Sidebar */}
          <nav
            role="tablist"
            aria-label="Catégories de configuration"
            className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-white/[0.07] bg-[#0A0A0D] p-2.5 flex lg:flex-col gap-1 overflow-x-auto"
          >
            {SETTINGS_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] ${
                    active
                      ? 'bg-[#0A84FF] text-white'
                      : 'text-[#A1A1A6] hover:bg-white/[0.06] hover:text-[#F5F5F7]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Content pane */}
          <div className="lg:col-span-9 p-6 sm:p-8 space-y-8">
            {activeTab === 'appearance' && (
              <div className="space-y-8">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                    Forme et géométrie
                  </h3>
                  <p className="text-xs text-[#98989D] mt-1">
                    Ajustez les dimensions exactes rendues sur votre barre GNOME.
                  </p>
                </div>

                {/* Anchor mode */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-white/[0.06]">
                  <div>
                    <p className="text-[13.5px] font-medium text-[#F5F5F7]">Ancrage dans la barre</p>
                    <p className="text-xs text-[#98989D]">
                      Encoche fusionnée au bord supérieur ou pilule flottante
                    </p>
                  </div>
                  <div className="inline-flex rounded-lg bg-white/[0.06] p-1 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => onChange({ mode: 'notch', topOffset: 0, earSize: Math.max(8, config.earSize || 12) })}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        config.mode === 'notch'
                          ? 'bg-[#F5F5F7] text-[#070708]'
                          : 'text-[#A1A1A6] hover:text-white'
                      }`}
                    >
                      Encoche collée
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ mode: 'pill', topOffset: Math.max(6, config.topOffset) })}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        config.mode === 'pill'
                          ? 'bg-[#F5F5F7] text-[#070708]'
                          : 'text-[#A1A1A6] hover:text-white'
                      }`}
                    >
                      Pilule flottante
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                  <SliderField
                    label="Largeur compacte"
                    value={config.compactWidth}
                    displayValue={`${config.compactWidth} px`}
                    min={50}
                    max={280}
                    step={2}
                    onChange={(compactWidth) => onChange({ compactWidth })}
                  />
                  <SliderField
                    label="Hauteur compacte"
                    value={config.compactHeight}
                    displayValue={`${config.compactHeight} px`}
                    min={26}
                    max={44}
                    onChange={(compactHeight) => onChange({ compactHeight })}
                  />
                  <SliderField
                    label="Largeur déployée"
                    value={config.expandedWidth}
                    displayValue={`${config.expandedWidth} px`}
                    min={360}
                    max={480}
                    step={4}
                    onChange={(expandedWidth) => onChange({ expandedWidth })}
                  />
                  <SliderField
                    label="Rayon des angles"
                    value={config.cornerRadius}
                    displayValue={`${config.cornerRadius} px`}
                    min={10}
                    max={28}
                    onChange={(cornerRadius) => onChange({ cornerRadius })}
                  />
                  {config.mode === 'notch' ? (
                    <SliderField
                      label="Courbure des oreilles"
                      value={config.earSize}
                      displayValue={`${config.earSize} px`}
                      min={6}
                      max={18}
                      onChange={(earSize) => onChange({ earSize })}
                    />
                  ) : (
                    <SliderField
                      label="Marge supérieure"
                      value={config.topOffset}
                      displayValue={`${config.topOffset} px`}
                      min={2}
                      max={16}
                      onChange={(topOffset) => onChange({ topOffset })}
                    />
                  )}
                  <SliderField
                    label="Décalage horizontal"
                    value={config.horizontalOffset}
                    displayValue={
                      config.horizontalOffset === 0
                        ? 'Centré'
                        : `${config.horizontalOffset > 0 ? '+' : ''}${config.horizontalOffset} px`
                    }
                    min={-300}
                    max={300}
                    step={5}
                    onChange={(horizontalOffset) => onChange({ horizontalOffset })}
                  />
                </div>

                <div className="h-px bg-white/[0.06]" aria-hidden="true" />

                {/* Surfaces & Colors */}
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div className="space-y-3">
                    <p className="text-[13.5px] font-medium text-[#F5F5F7]">Finition de surface</p>
                    <div className="flex flex-wrap gap-2">
                      {SURFACE_COLORS.map((s) => {
                        const selected = config.surfaceColor.toUpperCase() === s.value.toUpperCase();
                        return (
                          <button
                            key={s.value}
                            type="button"
                            onClick={() => onChange({ surfaceColor: s.value })}
                            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                              selected
                                ? 'bg-white/[0.14] text-white ring-1 ring-white/40'
                                : 'bg-white/[0.05] text-[#A1A1A6] hover:bg-white/[0.09] hover:text-white'
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full ring-1 ring-white/25"
                              style={{ backgroundColor: s.value }}
                              aria-hidden="true"
                            />
                            <span>{s.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[13.5px] font-medium text-[#F5F5F7]">Couleur d’accentuation</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {ACCENT_COLORS.map((color) => {
                        const selected = config.accentColor.toUpperCase() === color.value.toUpperCase();
                        return (
                          <button
                            key={color.value}
                            type="button"
                            onClick={() => onChange({ accentColor: color.value })}
                            aria-label={color.label}
                            title={color.label}
                            className={`h-7 w-7 rounded-full transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                              selected
                                ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#0D0D10]'
                                : 'hover:scale-105'
                            }`}
                            style={{ backgroundColor: color.value }}
                          />
                        );
                      })}
                      <label
                        title="Couleur personnalisée"
                        className="relative flex h-7 w-7 items-center justify-center rounded-full ring-1 ring-white/25 bg-white/[0.08] text-[10px] font-medium text-[#F5F5F7] cursor-pointer overflow-hidden"
                      >
                        +
                        <input
                          type="color"
                          aria-label="Choisir une couleur personnalisée"
                          value={config.accentColor}
                          onChange={(e) => onChange({ accentColor: e.target.value.toUpperCase() })}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {config.mode === 'pill' && (
                  <div className="space-y-4 pt-2">
                    <SliderField
                      label="Opacité du verre (pilule)"
                      value={config.surfaceOpacity}
                      displayValue={`${config.surfaceOpacity}%`}
                      min={70}
                      max={100}
                      onChange={(surfaceOpacity) => onChange({ surfaceOpacity })}
                    />
                    <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                      <SwitchRow
                        id="toggle-border"
                        title="Bordure spéculaire fine"
                        detail="Reflet discret de 1px autour de la pilule flottante"
                        checked={config.specularBorder}
                        onToggle={() => onChange({ specularBorder: !config.specularBorder })}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'typography' && (
              <div className="space-y-8">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                    Typographie style Apple
                  </h3>
                  <p className="text-xs text-[#98989D] mt-1">
                    Rendu optique façon San Francisco avec chiffres à chasse fixe. Sur Fedora, installez <code className="text-[#D1D1D6]">rsms-inter-fonts</code> pour un rendu identique.
                  </p>
                </div>

                {/* Live typography sample card */}
                <div
                  className="rounded-2xl bg-[#000000] px-6 py-5 ring-1 ring-white/[0.08] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  style={{
                    fontFamily: fontMeta.cssStack,
                    letterSpacing: spacingMeta.em,
                  }}
                >
                  <div>
                    <p
                      className="text-[#FFFFFF] leading-tight"
                      style={{
                        fontSize: `${(16 * (config.fontScale / 100)).toFixed(1)}px`,
                        fontWeight: weightMeta.heading,
                      }}
                    >
                      Lumière d’hiver
                    </p>
                    <p
                      className="text-[#8E8E93] mt-0.5"
                      style={{
                        fontSize: `${(12.5 * (config.fontScale / 100)).toFixed(1)}px`,
                        fontWeight: weightMeta.body,
                      }}
                    >
                      Hélène Marchand · {fontMeta.label}
                    </p>
                  </div>
                  <p
                    className={`text-[#F5F5F7] ${config.tabularNums ? 'tabular-nums' : ''}`}
                    style={{
                      fontSize: `${(26 * (config.fontScale / 100)).toFixed(1)}px`,
                      fontWeight: weightMeta.clock,
                    }}
                  >
                    09:41
                  </p>
                </div>

                {/* Font selector cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(Object.keys(FONT_FAMILIES) as FontFamilyId[]).map((id) => {
                    const font = FONT_FAMILIES[id];
                    const selected = config.fontFamily === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onChange({ fontFamily: id })}
                        className={`rounded-xl px-4 py-3.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] ${
                          selected
                            ? 'bg-[#17181F] ring-1 ring-[#0A84FF]/80'
                            : 'bg-white/[0.03] ring-1 ring-white/[0.07] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className="text-[15px] font-semibold text-[#F5F5F7]"
                            style={{ fontFamily: font.cssStack }}
                          >
                            {font.label}
                          </span>
                          <span className="text-[10.5px] font-medium text-[#98989D]">
                            {font.badge}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#8E8E93] leading-snug">
                          {font.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-6">
                  <SliderField
                    label="Échelle du texte"
                    value={config.fontScale}
                    displayValue={`${config.fontScale}%`}
                    min={85}
                    max={120}
                    step={1}
                    onChange={(fontScale) => onChange({ fontScale })}
                  />

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-[#E5E5EA]">Graisse générale</p>
                      <div className="flex rounded-lg bg-white/[0.06] p-1">
                        {(Object.keys(FONT_WEIGHT_OPTIONS) as FontWeightId[]).map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => onChange({ fontWeight: w })}
                            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              config.fontWeight === w
                                ? 'bg-[#F5F5F7] text-[#070708]'
                                : 'text-[#A1A1A6] hover:text-white'
                            }`}
                          >
                            {FONT_WEIGHT_OPTIONS[w].label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-medium text-[#E5E5EA]">Espacement optique</p>
                      <div className="flex rounded-lg bg-white/[0.06] p-1">
                        {(Object.keys(LETTER_SPACING_OPTIONS) as LetterSpacingId[]).map((sp) => (
                          <button
                            key={sp}
                            type="button"
                            onClick={() => onChange({ letterSpacing: sp })}
                            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              config.letterSpacing === sp
                                ? 'bg-[#F5F5F7] text-[#070708]'
                                : 'text-[#A1A1A6] hover:text-white'
                            }`}
                          >
                            {LETTER_SPACING_OPTIONS[sp].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                  <SwitchRow
                    id="toggle-tabular"
                    title="Chiffres à chasse fixe (tabular-nums)"
                    detail="Évite que l’horloge et le minuteur ne bougent d’un pixel chaque seconde"
                    checked={config.tabularNums}
                    onToggle={() => onChange({ tabularNums: !config.tabularNums })}
                  />
                </div>
              </div>
            )}

            {activeTab === 'behavior' && (
              <div className="space-y-8">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                    Comportement et affichage
                  </h3>
                  <p className="text-xs text-[#98989D] mt-1">
                    Définissez ce que l’îlot affiche au repos et comment il réagit à la souris.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <p className="text-xs font-medium text-[#E5E5EA]">Contenu au repos</p>
                    <div className="flex flex-wrap sm:flex-nowrap rounded-lg bg-white/[0.06] p-1 gap-1 sm:gap-0">
                      {([
                        { id: 'ambient', label: 'Présence' },
                        { id: 'wave', label: 'Onde' },
                        { id: 'dot', label: 'Orbe' },
                        { id: 'clock', label: 'Heure' },
                        { id: 'minimal', label: 'Vide' },
                      ] as Array<{ id: IdleContentMode; label: string }>).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChange({ idleContent: opt.id })}
                          className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            config.idleContent === opt.id
                              ? 'bg-[#F5F5F7] text-[#070708]'
                              : 'text-[#A1A1A6] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#E5E5EA]">Format de l’horloge</p>
                    <div className="flex rounded-lg bg-white/[0.06] p-1">
                      {([
                        { id: '24h', label: '24 heures' },
                        { id: '12h', label: '12 heures (AM/PM)' },
                      ] as Array<{ id: ClockFormat; label: string }>).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChange({ clockFormat: opt.id })}
                          className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            config.clockFormat === opt.id
                              ? 'bg-[#F5F5F7] text-[#070708]'
                              : 'text-[#A1A1A6] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#E5E5EA]">Onglet par défaut à l’ouverture</p>
                    <div className="flex rounded-lg bg-white/[0.06] p-1">
                      {([
                        { id: 'media', label: 'Média' },
                        { id: 'timer', label: 'Minuteur' },
                      ] as Array<{ id: DefaultTabId; label: string }>).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChange({ defaultTab: opt.id })}
                          className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            config.defaultTab === opt.id
                              ? 'bg-[#F5F5F7] text-[#070708]'
                              : 'text-[#A1A1A6] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#E5E5EA]">Indicateur média compact</p>
                    <div className="flex rounded-lg bg-white/[0.06] p-1">
                      {([
                        { id: 'equalizer', label: 'Égaliseur' },
                        { id: 'art-only', label: 'Pochette' },
                        { id: 'minimal', label: 'Titre seul' },
                      ] as Array<{ id: MediaIndicatorMode; label: string }>).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChange({ mediaIndicator: opt.id })}
                          className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            config.mediaIndicator === opt.id
                              ? 'bg-[#F5F5F7] text-[#070708]'
                              : 'text-[#A1A1A6] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <SliderField
                    label="Délai d’ouverture au survol"
                    value={config.hoverDelayMs}
                    displayValue={`${config.hoverDelayMs} ms`}
                    min={0}
                    max={500}
                    step={20}
                    onChange={(hoverDelayMs) => onChange({ hoverDelayMs })}
                  />

                  <SliderField
                    label="Fermeture automatique"
                    value={config.autoCollapseSec}
                    displayValue={config.autoCollapseSec === 0 ? 'Désactivée' : `${config.autoCollapseSec} s`}
                    min={0}
                    max={15}
                    step={1}
                    onChange={(autoCollapseSec) => onChange({ autoCollapseSec })}
                  />
                </div>

                <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                  <SwitchRow
                    id="toggle-hover"
                    title="Ouvrir au survol"
                    detail="Déplie l’îlot dès que le curseur s’y arrête"
                    checked={config.expandOnHover}
                    onToggle={() => onChange({ expandOnHover: !config.expandOnHover })}
                  />
                  <SwitchRow
                    id="toggle-seconds"
                    title="Afficher les secondes dans l’horloge"
                    detail="Ajoute les secondes à côté des heures et minutes"
                    checked={config.showSeconds}
                    onToggle={() => onChange({ showSeconds: !config.showSeconds })}
                  />
                  <SwitchRow
                    id="toggle-compact-title"
                    title="Afficher le titre en mode compact"
                    detail="Montre le nom du morceau dans la barre repliée"
                    checked={config.compactShowTitle}
                    onToggle={() => onChange({ compactShowTitle: !config.compactShowTitle })}
                  />
                  <SwitchRow
                    id="toggle-clock"
                    title="Masquer l’horloge native GNOME"
                    detail="Recommandé quand l’îlot est centré : évite que la date et l’heure dépassent derrière"
                    checked={config.hideClockOnBar}
                    onToggle={() => onChange({ hideClockOnBar: !config.hideClockOnBar })}
                  />
                  <SwitchRow
                    id="toggle-fullscreen"
                    title="Masquer en plein écran"
                    detail="Disparaît automatiquement lors de la lecture de vidéos ou jeux"
                    checked={config.hideOnFullscreen}
                    onToggle={() => onChange({ hideOnFullscreen: !config.hideOnFullscreen })}
                  />
                </div>
              </div>
            )}

            {activeTab === 'animation' && (
              <div className="space-y-8">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                    Animation et minuteur
                  </h3>
                  <p className="text-xs text-[#98989D] mt-1">
                    Calibrez la physique Clutter et la durée de votre minuteur par défaut.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(Object.keys(ANIMATION_CURVES) as Array<keyof typeof ANIMATION_CURVES>).map(
                    (key) => {
                      const curve = ANIMATION_CURVES[key];
                      const selected = config.animationPreset === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onChange({ animationPreset: key })}
                          className={`rounded-xl px-4 py-3.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] ${
                            selected
                              ? 'bg-[#17181F] ring-1 ring-[#0A84FF]/80'
                              : 'bg-white/[0.03] ring-1 ring-white/[0.07] hover:bg-white/[0.06]'
                          }`}
                        >
                          <p className="text-[13.5px] font-medium text-[#F5F5F7]">{curve.label}</p>
                          <p className="mt-1 text-xs text-[#98989D] leading-snug">
                            {curve.description}
                          </p>
                        </button>
                      );
                    }
                  )}
                </div>

                <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                  <SliderField
                    label="Durée de transition"
                    value={config.animationDurationMs}
                    displayValue={`${config.animationDurationMs} ms`}
                    min={180}
                    max={700}
                    step={20}
                    onChange={(animationDurationMs) => onChange({ animationDurationMs })}
                  />

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#E5E5EA]">Minuteur par défaut</p>
                    <div className="flex flex-wrap gap-1.5">
                      {TIMER_PRESET_MINUTES.map((min) => (
                        <button
                          key={min}
                          type="button"
                          onClick={() => onChange({ defaultTimerMin: min })}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors tabular-nums ${
                            config.defaultTimerMin === min
                              ? 'bg-[#FF9F0A] text-[#070708]'
                              : 'bg-white/[0.06] text-[#D1D1D6] hover:bg-white/[0.12]'
                          }`}
                        >
                          {min} min
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="gnome-version-select" className="block text-xs font-medium text-[#E5E5EA]">
                      Version GNOME / Fedora cible
                    </label>
                    <select
                      id="gnome-version-select"
                      value={config.gnomeVersion}
                      onChange={(e) =>
                        onChange({ gnomeVersion: e.target.value as IslandConfig['gnomeVersion'] })
                      }
                      className="w-full rounded-lg bg-[#141418] px-3.5 py-2 text-[13px] text-[#F5F5F7] ring-1 ring-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] cursor-pointer"
                    >
                      {GNOME_VERSIONS.map((v) => (
                        <option key={v.value} value={v.value} className="bg-[#111114] text-[#F5F5F7]">
                          GNOME {v.value} · {v.fedoraLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                  <SwitchRow
                    id="toggle-eq"
                    title="Animer l’égaliseur audio"
                    detail="Fait onduler les 4 barres pendant la lecture MPRIS"
                    checked={config.animateEqualizer}
                    onToggle={() => onChange({ animateEqualizer: !config.animateEqualizer })}
                  />
                </div>
              </div>
            )}

            {activeTab === 'modules' && (
              <div className="space-y-6">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#F5F5F7]">
                      Modules inclus
                    </h3>
                    <p className="text-xs text-[#98989D] mt-1">
                      Les 5 modules et fonctions avancées ci-dessous sont compilés nativement dans l’extension GNOME v12.
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#98989D] tabular-nums shrink-0">
                    {Object.values(config.modules).filter(Boolean).length} / 5 actifs
                  </span>
                </div>

                <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
                  {MODULE_LABELS.map((mod) => {
                    const enabled = config.modules[mod.key];
                    return (
                      <SwitchRow
                        key={mod.key}
                        id={`mod-${mod.key}`}
                        title={mod.title}
                        detail={mod.detail}
                        checked={enabled}
                        accentColor="#30D158"
                        onToggle={() => onToggleModule(mod.key)}
                      />
                    );
                  })}
                </div>

                <div className="pt-4 space-y-2 border-t border-white/[0.06]">
                  <p className="text-xs font-semibold text-[#E5E5EA]">Fonctions avancées Apple</p>
                  <div className="divide-y divide-white/[0.06]">
                    <SwitchRow
                      id="toggle-adaptive-color"
                      title="Couleur adaptative de la pochette"
                      detail="Teinte dynamiquement l’onde audio et la lentille selon l’album en cours"
                      checked={config.adaptiveAlbumColor}
                      onToggle={() => onChange({ adaptiveAlbumColor: !config.adaptiveAlbumColor })}
                    />
                    <SwitchRow
                      id="toggle-privacy-bt"
                      title="Micro / caméra & Bluetooth (AirPods)"
                      detail="Points de confidentialité orange/vert, muet rapide et alerte batterie casque"
                      checked={config.privacyIndicators}
                      onToggle={() => onChange({ privacyIndicators: !config.privacyIndicators })}
                    />
                    <SwitchRow
                      id="toggle-live-activities"
                      title="Activités en direct (Batterie, Capture, Pomodoro)"
                      detail="Alerte charge/batterie faible, indicateur enregistrement d’écran et cycles Focus"
                      checked={config.liveActivities}
                      onToggle={() => onChange({ liveActivities: !config.liveActivities })}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
