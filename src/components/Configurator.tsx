import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Link2,
  Plus,
  Redo2,
  RotateCcw,
  Search,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import type {
  ConfigSectionId,
  CustomProfile,
  ExtensionPresetId,
  FontFamilyId,
  FontWeightId,
  IslandConfig,
  IslandState,
  KaomojiId,
  LetterSpacingId,
} from '../types/island';
import {
  ACCENT_COLORS,
  ANIMATION_CURVES,
  FONT_FAMILIES,
  FONT_WEIGHT_OPTIONS,
  IDLE_MODE_OPTIONS,
  KAOMOJI_OPTIONS,
  LETTER_SPACING_OPTIONS,
  PROFILE_DEFINITIONS,
  SURFACE_COLORS,
  getSectionResetPatch,
} from '../utils/configValidation';
import { BAR_COLOR_CHOICES, WAVE_COLOR_CHOICES } from '../utils/extraOptions';

interface ConfiguratorProps {
  config: IslandConfig;
  onChange: (patch: Partial<IslandConfig>, label?: string) => void;
  onResetSection: (section: ConfigSectionId) => void;
  onResetAll: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  customProfiles: CustomProfile[];
  onSaveCustomProfile: (name: string) => void;
  onApplyCustomProfile: (profile: CustomProfile) => void;
  onDeleteCustomProfile: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (text: string) => void;
  onCopyShareLink: () => void;
  onPreviewState: (state: IslandState, expanded?: boolean) => void;
  companionMoodOverride: 'auto' | 'day' | 'night' | 'hover';
  onCompanionMoodOverride: (mood: 'auto' | 'day' | 'night' | 'hover') => void;
  focusSessionsCompleted: number;
  onIncrementFocusSession: () => void;
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 py-1.5">
      <div className="min-w-0">
        <div className="text-[13px] font-medium text-white/90">{label}</div>
        {hint && <div className="text-[11.5px] leading-snug text-white/45">{hint}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-[#0A84FF]' : 'bg-white/16'
        }`}
      >
        <span
          className={`absolute left-0 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </label>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5 py-1">
      <div className="flex items-center justify-between text-[12.5px]">
        <span className="text-white/75">{label}</span>
        <span className="font-mono text-[11.5px] tabular-nums text-white/90">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        className="ilot-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function Section({
  title,
  sectionId,
  keywords,
  search,
  onReset,
  children,
}: {
  title: string;
  sectionId: ConfigSectionId;
  keywords: string;
  search: string;
  onReset: (id: ConfigSectionId) => void;
  children: React.ReactNode;
}) {
  const q = search.trim().toLowerCase();
  if (q && !`${title} ${keywords}`.toLowerCase().includes(q)) return null;
  return (
    <div className="space-y-2.5 border-t border-white/[0.07] pt-4 first:border-t-0 first:pt-0">
      <div className="flex items-center justify-between">
        <h3 className="font-[var(--font-display)] text-[13px] font-semibold tracking-tight text-white">
          {title}
        </h3>
        <button
          type="button"
          onClick={() => onReset(sectionId)}
          title={`Réinitialiser ${title}`}
          className="inline-flex items-center gap-1 text-[11px] text-white/40 hover:text-white/80"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Défaut</span>
        </button>
      </div>
      {children}
    </div>
  );
}

export function Configurator({
  config,
  onChange,
  onResetSection,
  onResetAll,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  customProfiles,
  onSaveCustomProfile,
  onApplyCustomProfile,
  onDeleteCustomProfile,
  onExportJson,
  onImportJson,
  onCopyShareLink,
  onPreviewState,
  companionMoodOverride,
  onCompanionMoodOverride,
  focusSessionsCompleted,
  onIncrementFocusSession,
}: ConfiguratorProps) {
  const [mode, setMode] = useState<'simple' | 'advanced'>('simple');
  const [search, setSearch] = useState('');
  const [newProfileName, setNewProfileName] = useState('');
  const [idleGroup, setIdleGroup] = useState<'Compagnons' | 'Vivants' | 'Infos' | 'Sobre'>('Compagnons');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const visibleIdleModes = useMemo(
    () => IDLE_MODE_OPTIONS.filter((opt) => (search.trim() ? true : opt.group === idleGroup)),
    [idleGroup, search]
  );

  const applyProfile = (id: Exclude<ExtensionPresetId, 'custom'>) => {
    onChange(PROFILE_DEFINITIONS[id].patch);
  };

  return (
    <aside
      aria-label="Panneau de réglages en direct"
      className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#0E1015]"
    >
      {/* En-tête : Simple / Avancé + Annuler / Rétablir / Partager */}
      <div className="space-y-3 border-b border-white/[0.08] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex rounded-lg bg-white/[0.06] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode('simple')}
              className={`rounded-md px-3 py-1 font-medium transition ${
                mode === 'simple' ? 'bg-white text-[#08090C]' : 'text-white/60 hover:text-white'
              }`}
            >
              Simple
            </button>
            <button
              type="button"
              onClick={() => setMode('advanced')}
              className={`rounded-md px-3 py-1 font-medium transition ${
                mode === 'advanced' ? 'bg-white text-[#08090C]' : 'text-white/60 hover:text-white'
              }`}
            >
              Avancé
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Annuler"
              aria-label="Annuler"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.05] text-white/75 hover:bg-white/[0.1] disabled:opacity-30"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Rétablir"
              aria-label="Rétablir"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.05] text-white/75 hover:bg-white/[0.1] disabled:opacity-30"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onCopyShareLink}
              title="Copier le lien de partage"
              aria-label="Copier le lien de partage"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.05] text-white/75 hover:bg-white/[0.1]"
            >
              <Link2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onExportJson}
              title="Exporter JSON"
              aria-label="Exporter JSON"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.05] text-white/75 hover:bg-white/[0.1]"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Importer JSON"
              aria-label="Importer JSON"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.05] text-white/75 hover:bg-white/[0.1]"
            >
              <Upload className="h-3.5 w-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              hidden
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                onImportJson(await file.text());
                e.target.value = '';
              }}
            />
          </div>
        </div>

        {/* Recherche instantanée dans les réglages */}
        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-white/35" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un réglage (chat, onde, silence, écran…)"
            className="w-full rounded-lg border border-white/[0.08] bg-black/40 py-1.5 pl-8 pr-3 text-[12.5px] text-white placeholder:text-white/35 focus:border-[#0A84FF] focus:outline-none"
          />
        </label>

        {/* Profils rapides */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {(['apple', 'minimal', 'developer', 'focus'] as const).map((id) => {
              const active = config.activeProfile === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyProfile(id)}
                  className={`rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#0A84FF] text-white'
                      : 'bg-white/[0.06] text-white/70 hover:bg-white/[0.11] hover:text-white'
                  }`}
                >
                  {PROFILE_DEFINITIONS[id].label}
                </button>
              );
            })}
          </div>

          {customProfiles.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {customProfiles.map((p) => (
                <div key={p.id} className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2 py-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onApplyCustomProfile(p)}
                    className="text-white/85 hover:text-white"
                  >
                    {p.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCustomProfile(p.id)}
                    className="text-white/35 hover:text-red-400"
                    aria-label={`Supprimer le profil ${p.name}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Corps des réglages défilable */}
      <div className="ilot-scroll max-h-[68vh] space-y-5 overflow-y-auto p-4">
        {/* 1. MODE REPOS & COMPAGNONS MIGNONS */}
        <Section
          title="Mode repos & compagnons"
          sectionId="idle"
          keywords="repos chat yeux mochi tux pingouin nuage sablier plante focus kawaii kaomoji orbite heure binaire journée progression date batterie météo cpu ram sites texte rebours minimal ambient pulse aurora stereo wave"
          search={search}
          onReset={onResetSection}
        >
          <div className="flex gap-1 text-[11.5px]">
            {(['Compagnons', 'Vivants', 'Infos', 'Sobre'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setIdleGroup(g)}
                className={`rounded-md px-2.5 py-1 transition ${
                  idleGroup === g ? 'bg-white/14 font-medium text-white' : 'text-white/45 hover:text-white/80'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {visibleIdleModes.map((opt) => {
              const selected = config.idleContent === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onChange({ idleContent: opt.id });
                    onPreviewState('idle', false);
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-left transition last:odd:col-span-2 ${
                    selected
                      ? 'border-[#0A84FF]/70 bg-[#0A84FF]/15 text-white'
                      : 'border-white/[0.07] bg-white/[0.025] text-white/75 hover:border-white/20'
                  }`}
                >
                  <div className="text-[12.5px] font-medium">{opt.label}</div>
                  <div className="truncate text-[10.5px] text-white/45">{opt.description}</div>
                </button>
              );
            })}
          </div>

          {config.idleContent === 'kaomoji' && (
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {(Object.keys(KAOMOJI_OPTIONS) as KaomojiId[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    onChange({ kaomojiChoice: k });
                    onPreviewState('idle', false);
                  }}
                  className={`rounded-lg py-1.5 text-xs transition ${
                    config.kaomojiChoice === k ? 'bg-white text-[#08090C]' : 'bg-white/[0.06] text-white/80'
                  }`}
                >
                  {KAOMOJI_OPTIONS[k].face}
                </button>
              ))}
            </div>
          )}

          {config.idleContent === 'custom-text' && (
            <input
              type="text"
              maxLength={28}
              value={config.customIdleText}
              onChange={(e) => {
                onChange({ customIdleText: e.target.value });
                onPreviewState('idle', false);
              }}
              placeholder="Votre texte court…"
              className="w-full rounded-lg border border-white/[0.1] bg-black/40 px-3 py-1.5 text-xs text-white focus:border-[#0A84FF] focus:outline-none"
            />
          )}

          {config.idleContent === 'countdown' && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                maxLength={18}
                value={config.countdownLabel}
                onChange={(e) => onChange({ countdownLabel: e.target.value })}
                placeholder="Titre (ex: Vacances)"
                className="rounded-lg border border-white/[0.1] bg-black/40 px-2.5 py-1.5 text-xs text-white focus:border-[#0A84FF] focus:outline-none"
              />
              <input
                type="datetime-local"
                value={config.countdownTargetIso}
                onChange={(e) => onChange({ countdownTargetIso: e.target.value })}
                className="rounded-lg border border-white/[0.1] bg-black/40 px-2 py-1.5 text-xs text-white focus:border-[#0A84FF] focus:outline-none"
              />
            </div>
          )}

          {config.idleContent === 'weather' && (
            <div className="space-y-2">
              <Toggle
                label="Activer la météo réseau (opt-in)"
                checked={config.enableWeather}
                onChange={(v) => onChange({ enableWeather: v })}
              />
              <input
                type="text"
                value={config.weatherCity}
                onChange={(e) => onChange({ weatherCity: e.target.value })}
                placeholder="Ville (ex: Paris)"
                className="w-full rounded-lg border border-white/[0.1] bg-black/40 px-2.5 py-1.5 text-xs text-white focus:border-[#0A84FF] focus:outline-none"
              />
            </div>
          )}

          {(config.idleContent === 'cpu' || config.idleContent === 'memory') && (
            <Toggle
              label="Autoriser la lecture /proc (CPU & RAM)"
              hint="Désactivé par défaut pour préserver la batterie."
              checked={config.enableSystemIdle}
              onChange={(v) => onChange({ enableSystemIdle: v })}
            />
          )}

          {(config.idleContent === 'clock' || config.idleContent === 'date') && (
            <div className="flex items-center justify-between pt-1">
              <div className="flex gap-1.5 text-xs">
                {(['24h', '12h'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onChange({ clockFormat: fmt })}
                    className={`rounded-md px-2.5 py-1 ${
                      config.clockFormat === fmt ? 'bg-white text-[#08090C] font-medium' : 'bg-white/[0.06] text-white/70'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              <Toggle
                label="Secondes"
                checked={config.showSeconds}
                onChange={(v) => onChange({ showSeconds: v })}
              />
            </div>
          )}

          <div className="space-y-2 border-t border-white/[0.06] pt-2.5">
            <div className="space-y-1">
              <div className="text-[11.5px] text-white/55">Disposition au repos</div>
              <div className="grid grid-cols-2 gap-1 text-[11.5px]">
                {(
                  [
                    ['edges', 'Extrémités'],
                    ['center', 'Centré'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onChange({ idleLayout: id });
                      onPreviewState('idle', false);
                    }}
                    className={`rounded-lg py-1.5 font-medium transition ${
                      config.idleLayout === id
                        ? 'bg-white text-[#08090C]'
                        : 'bg-white/[0.06] text-white/70 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <Toggle
              label="Compagnons réactifs"
              hint="Nuit (zZ), soleil (lunettes), survol (clin d’œil) et casque si musique."
              checked={config.reactiveCompanions}
              onChange={(v) => {
                onChange({ reactiveCompanions: v });
                onPreviewState('idle', false);
              }}
            />

            {config.reactiveCompanions && ['cat', 'mochi', 'eyes', 'tux', 'cloud'].includes(config.idleContent) && (
              <div className="flex gap-1 pt-0.5 text-[11px]">
                {(
                  [
                    ['auto', 'Auto'],
                    ['day', 'Jour'],
                    ['night', 'Nuit'],
                    ['hover', 'Survol'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onCompanionMoodOverride(id);
                      onPreviewState('idle', false);
                    }}
                    className={`flex-1 rounded-md py-1 transition ${
                      companionMoodOverride === id
                        ? 'bg-white font-medium text-[#08090C]'
                        : 'bg-white/[0.06] text-white/65 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {config.idleContent === 'plant' && (
              <div className="flex items-center justify-between rounded-lg bg-white/[0.04] px-2.5 py-2 text-[11.5px]">
                <span className="text-white/70">
                  Stade {(focusSessionsCompleted % 5) + 1}/5 · {focusSessionsCompleted} session{focusSessionsCompleted > 1 ? 's' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onIncrementFocusSession();
                    onPreviewState('idle', false);
                  }}
                  className="rounded-md bg-emerald-500/20 px-2 py-1 font-medium text-emerald-300 hover:bg-emerald-500/30"
                >
                  +1 pousse Focus
                </button>
              </div>
            )}

            <Toggle
              label="Barre progression journée (2 px)"
              hint="Ligne fine discrète en bas de l’îlot au repos (00:00 → 24:00)."
              checked={config.dayProgressBar}
              onChange={(v) => {
                onChange({ dayProgressBar: v });
                onPreviewState('idle', false);
              }}
            />
          </div>
        </Section>

        {/* 2. TAILLE & GÉOMÉTRIE */}
        <Section
          title="Taille & position"
          sectionId="geometry"
          keywords="largeur hauteur arrondi marge position encoche pilule écran moniteur intégré"
          search={search}
          onReset={onResetSection}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {(['notch', 'pill'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ mode: m, nativeMode: m === 'notch' })}
                className={`rounded-lg py-1.5 text-xs font-medium transition ${
                  config.mode === m ? 'bg-white text-[#08090C]' : 'bg-white/[0.06] text-white/70'
                }`}
              >
                {m === 'notch' ? 'Encoche intégrée' : 'Pilule flottante'}
              </button>
            ))}
          </div>

          <Slider label="Largeur compacte" value={config.compactWidth} min={50} max={280} step={2} unit=" px" onChange={(v) => onChange({ compactWidth: v })} />
          <Slider label="Hauteur compacte" value={config.compactHeight} min={24} max={44} unit=" px" onChange={(v) => onChange({ compactHeight: v })} />
          <Slider label="Hauteur intérieure" value={config.compactInnerHeight} min={16} max={40} unit=" px" onChange={(v) => onChange({ compactInnerHeight: v })} />
          <Slider label="Largeur ouverte" value={config.expandedWidth} min={360} max={480} step={4} unit=" px" onChange={(v) => onChange({ expandedWidth: v })} />

          {mode === 'advanced' && (
            <>
              <Slider label="Arrondi carte ouverte" value={config.cardRadius} min={16} max={44} unit=" px" onChange={(v) => onChange({ cardRadius: v })} />
              <Slider label="Courbure oreilles" value={config.earSize} min={0} max={18} unit=" px" onChange={(v) => onChange({ earSize: v })} />
              <Slider label="Distance du haut (-1 = auto)" value={config.topDistance} min={-1} max={40} unit=" px" onChange={(v) => onChange({ topDistance: v })} />
              <Slider label="Décalage horizontal" value={config.horizontalOffset} min={-300} max={300} step={5} unit=" px" onChange={(v) => onChange({ horizontalOffset: v })} />
              <Slider label="Écran cible (-1 = principal)" value={config.monitorIndex} min={-1} max={7} onChange={(v) => onChange({ monitorIndex: v })} />
            </>
          )}
        </Section>

        {/* 3. APPARENCE & COULEURS */}
        <Section
          title="Apparence & couleurs"
          sectionId="appearance"
          keywords="couleur opacité bordure accent barre noire oled graphite icônes pochette"
          search={search}
          onReset={onResetSection}
        >
          <div className="space-y-2">
            <div className="text-[11.5px] text-white/50">Surface de l’îlot</div>
            <div className="flex gap-2">
              {SURFACE_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => onChange({ surfaceColor: c.value })}
                  className={`flex-1 rounded-lg border py-1.5 text-[11.5px] transition ${
                    config.surfaceColor === c.value ? 'border-white text-white' : 'border-white/10 text-white/60'
                  }`}
                  style={{ backgroundColor: c.value }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11.5px] text-white/50">Couleur d’accent</div>
            <div className="flex flex-wrap gap-2">
              {ACCENT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  aria-label={c.label}
                  onClick={() => onChange({ accentColor: c.value })}
                  className={`h-6 w-6 rounded-full transition ${
                    config.accentColor === c.value ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#0E1015]' : ''
                  }`}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
          </div>

          <Toggle label="Mode intégré (barre noire)" checked={config.nativeMode} onChange={(v) => onChange({ nativeMode: v })} />
          {config.nativeMode && (
            <div className="flex gap-1.5">
              {BAR_COLOR_CHOICES.map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onChange({ barColor: val })}
                  className={`flex-1 rounded-md py-1 text-[11px] ${
                    config.barColor === val ? 'bg-white text-[#08090C] font-medium' : 'bg-white/[0.06] text-white/65'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}

          {mode === 'advanced' && (
            <>
              <Slider label="Opacité" value={config.surfaceOpacity} min={70} max={100} unit="%" onChange={(v) => onChange({ surfaceOpacity: v })} />
              <Toggle label="Bordure spéculaire" checked={config.specularBorder} onChange={(v) => onChange({ specularBorder: v })} />
              {config.specularBorder && (
                <Slider label="Intensité bordure" value={config.borderOpacity} min={0} max={40} unit="%" onChange={(v) => onChange({ borderOpacity: v })} />
              )}
              <Toggle label="Couleur adaptative de la pochette" checked={config.adaptiveAlbumColor} onChange={(v) => onChange({ adaptiveAlbumColor: v })} />
            </>
          )}
        </Section>

        {/* 4. ONDES MUSICALES */}
        <Section
          title="Ondes musicales"
          sectionId="waves"
          keywords="onde equalizer barre musique couleur nombre épaisseur hauteur espacement vitesse"
          search={search}
          onReset={onResetSection}
        >
          <p className="text-[11.5px] leading-snug text-white/45">
            La musique reste pure : pochette et ondes uniquement en compact, aucun bouton ajouté en mode ouvert.
          </p>
          <Toggle
            label="Animer les ondes"
            checked={config.animateEqualizer}
            onChange={(v) => {
              onChange({ animateEqualizer: v });
              onPreviewState('media', false);
            }}
          />
          <div className="flex flex-wrap gap-1.5">
            {WAVE_COLOR_CHOICES.map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  onChange({ waveColor: val });
                  onPreviewState('media', false);
                }}
                className={`rounded-md px-2 py-1 text-[11px] transition ${
                  config.waveColor === val ? 'bg-white text-[#08090C] font-medium' : 'bg-white/[0.06] text-white/70'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {mode === 'advanced' && (
            <>
              <Slider label="Nombre de barres" value={config.waveCount} min={3} max={9} onChange={(v) => onChange({ waveCount: v })} />
              <Slider label="Épaisseur" value={config.waveThickness} min={2} max={5} unit=" px" onChange={(v) => onChange({ waveThickness: v })} />
              <Slider label="Hauteur max" value={config.waveHeight} min={8} max={28} unit=" px" onChange={(v) => onChange({ waveHeight: v })} />
              <Slider label="Espacement" value={config.waveSpacing} min={2} max={6} unit=" px" onChange={(v) => onChange({ waveSpacing: v })} />
              <div className="flex gap-1.5">
                {(['calm', 'normal', 'lively'] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => onChange({ waveSpeed: sp })}
                    className={`flex-1 rounded-md py-1 text-xs ${
                      config.waveSpeed === sp ? 'bg-white text-[#08090C] font-medium' : 'bg-white/[0.06] text-white/65'
                    }`}
                  >
                    {sp === 'calm' ? 'Douce' : sp === 'lively' ? 'Vive' : 'Normale'}
                  </button>
                ))}
              </div>
            </>
          )}
        </Section>

        {/* 5. ANIMATIONS & TYPOGRAPHIE (Avancé ou recherche) */}
        {(mode === 'advanced' || search.trim() !== '') && (
          <>
            <Section
              title="Animations"
              sectionId="animations"
              keywords="animation rebond ressort soie précis durée réduire"
              search={search}
              onReset={onResetSection}
            >
              <div className="grid grid-cols-3 gap-1.5">
                {(['macbook', 'silk', 'crisp'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onChange({ animationPreset: p })}
                    className={`rounded-lg py-1.5 text-xs font-medium ${
                      config.animationPreset === p ? 'bg-white text-[#08090C]' : 'bg-white/[0.06] text-white/70'
                    }`}
                  >
                    {ANIMATION_CURVES[p].label.split(' ')[0]}
                  </button>
                ))}
              </div>
              <Slider label="Durée" value={config.animationDurationMs} min={180} max={700} step={20} unit=" ms" onChange={(v) => onChange({ animationDurationMs: v })} />
              <Slider label="Rebond" value={config.bounceStrength} min={0} max={100} unit="%" onChange={(v) => onChange({ bounceStrength: v })} />
              <Toggle label="Réduire les animations" checked={config.reduceMotion} onChange={(v) => onChange({ reduceMotion: v })} />
            </Section>

            <Section
              title="Typographie"
              sectionId="typography"
              keywords="police font sf pro inter adwaita taille graisse espacement tabulaire"
              search={search}
              onReset={onResetSection}
            >
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(FONT_FAMILIES) as FontFamilyId[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onChange({ fontFamily: f })}
                    className={`rounded-lg py-1.5 text-xs ${
                      config.fontFamily === f ? 'bg-white text-[#08090C] font-medium' : 'bg-white/[0.06] text-white/70'
                    }`}
                  >
                    {FONT_FAMILIES[f].label}
                  </button>
                ))}
              </div>
              <Slider label="Échelle du texte" value={config.fontScale} min={85} max={120} unit="%" onChange={(v) => onChange({ fontScale: v })} />
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(FONT_WEIGHT_OPTIONS) as FontWeightId[]).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => onChange({ fontWeight: w })}
                    className={`rounded-md py-1 text-xs ${
                      config.fontWeight === w ? 'bg-white text-[#08090C] font-medium' : 'bg-white/[0.06] text-white/70'
                    }`}
                  >
                    {FONT_WEIGHT_OPTIONS[w].label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(LETTER_SPACING_OPTIONS) as LetterSpacingId[]).map((ls) => (
                  <button
                    key={ls}
                    type="button"
                    onClick={() => onChange({ letterSpacing: ls })}
                    className={`rounded-md py-1 text-xs ${
                      config.letterSpacing === ls ? 'bg-white text-[#08090C] font-medium' : 'bg-white/[0.06] text-white/70'
                    }`}
                  >
                    {LETTER_SPACING_OPTIONS[ls].label}
                  </button>
                ))}
              </div>
              <Toggle label="Chiffres tabulaires" checked={config.tabularNums} onChange={(v) => onChange({ tabularNums: v })} />
            </Section>
          </>
        )}

        {/* 6. COMPORTEMENT & GESTES */}
        <Section
          title="Comportement & écrans"
          sectionId="behavior"
          keywords="survol clic geste balayage molette horloge plein écran partage verrouillé"
          search={search}
          onReset={onResetSection}
        >
          <Toggle label="Masquer l’horloge native GNOME" checked={config.hideClockOnBar} onChange={(v) => onChange({ hideClockOnBar: v })} />
          <Toggle label="Ouvrir au survol" checked={config.expandOnHover} onChange={(v) => onChange({ expandOnHover: v })} />
          <Toggle label="Pilule écran verrouillé (sobre)" hint="Heure uniquement, aucune donnée privée." checked={config.lockScreenPill} onChange={(v) => onChange({ lockScreenPill: v })} />
          <Toggle label="Masquer en plein écran" checked={config.hideOnFullscreen} onChange={(v) => onChange({ hideOnFullscreen: v })} />
          <Toggle label="Masquer en partage d’écran" checked={config.hideSharing} onChange={(v) => onChange({ hideSharing: v })} />
          <Toggle label="Balayage horizontal : piste suivante" checked={config.swipeTracks} onChange={(v) => onChange({ swipeTracks: v })} />
          {mode === 'advanced' && (
            <>
              <Slider label="Délai au survol" value={config.hoverDelayMs} min={0} max={500} step={20} unit=" ms" onChange={(v) => onChange({ hoverDelayMs: v })} />
              <Slider label="Fermeture auto (0 = rapide)" value={config.autoCollapseSec} min={0} max={15} unit=" s" onChange={(v) => onChange({ autoCollapseSec: v })} />
              <Toggle
                label="Titre en mode média compact"
                hint="Laissez désactivé pour respecter le design pur Apple."
                checked={config.compactShowTitle}
                onChange={(v) => onChange({ compactShowTitle: v })}
              />
            </>
          )}
        </Section>

        {/* 7. BATTERIE INTELLIGENTE & ALERTES */}
        <Section
          title="Batterie intelligente"
          sectionId="alerts"
          keywords="batterie charge décharge seuil alerte intelligente 80 20 préserver"
          search={search}
          onReset={onResetSection}
        >
          <Toggle
            label="Alerte charge & décharge intelligente"
            hint="Déclenchement unique avec hystérésis de 5 % pour préserver la batterie."
            checked={config.smartBatteryAlert}
            onChange={(v) => onChange({ smartBatteryAlert: v })}
          />
          {config.smartBatteryAlert && (
            <>
              <Slider
                label="Seuil charge haute (débrancher)"
                value={config.batteryChargeLimitPct}
                min={60}
                max={95}
                unit=" %"
                onChange={(v) => onChange({ batteryChargeLimitPct: v })}
              />
              <Slider
                label="Seuil décharge basse (recharger)"
                value={config.batteryDischargeLowPct}
                min={10}
                max={35}
                unit=" %"
                onChange={(v) => onChange({ batteryDischargeLowPct: v })}
              />
            </>
          )}
        </Section>

        {(mode === 'advanced' || search.trim() !== '') && (
          <Section
            title="Alertes & heures silencieuses"
            sectionId="alerts"
            keywords="alerte réseau vpn bluetooth majuscules micro caméra fedora température mémoire git push téléchargement silence"
            search={search}
            onReset={onResetSection}
          >
            <Toggle label="Heures silencieuses" checked={config.quietHoursEnabled} onChange={(v) => onChange({ quietHoursEnabled: v })} />
            {config.quietHoursEnabled && (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  value={config.quietHoursStart}
                  onChange={(e) => onChange({ quietHoursStart: e.target.value })}
                  className="rounded-lg border border-white/[0.1] bg-black/40 px-2.5 py-1 text-xs text-white"
                />
                <input
                  type="time"
                  value={config.quietHoursEnd}
                  onChange={(e) => onChange({ quietHoursEnd: e.target.value })}
                  className="rounded-lg border border-white/[0.1] bg-black/40 px-2.5 py-1 text-xs text-white"
                />
              </div>
            )}
            <Slider label="Durée des alertes" value={config.alertDurationSec} min={2} max={15} unit=" s" onChange={(v) => onChange({ alertDurationSec: v })} />
            <Toggle label="Fin de commande / git push" hint="Via le hook bash ilot-shell.sh" checked={config.enableCommandAlert} onChange={(v) => onChange({ enableCommandAlert: v })} />
            <Toggle label="Ne pas déranger" checked={config.enableDndAlert} onChange={(v) => onChange({ enableDndAlert: v })} />
            <Toggle label="Capture d’écran (miniature)" checked={config.enableScreenshotAction} onChange={(v) => onChange({ enableScreenshotAction: v })} />
            <Toggle label="Clé USB & éjection" checked={config.enableUsbAlert} onChange={(v) => onChange({ enableUsbAlert: v })} />
            <Toggle label="Réseau & hors ligne" checked={config.enableNetworkAlert} onChange={(v) => onChange({ enableNetworkAlert: v })} />
            <Toggle label="Verrouillage majuscules" checked={config.enableCapsLockAlert} onChange={(v) => onChange({ enableCapsLockAlert: v })} />
            <Toggle label="Rappel de rendez-vous" checked={config.enableCalendarAlert} onChange={(v) => onChange({ enableCalendarAlert: v })} />
            <Toggle label="Toast « Copié » (couleur)" checked={config.enableColorPickerToast} onChange={(v) => onChange({ enableColorPickerToast: v })} />
            <Toggle label="Alerte mémoire élevée (opt-in)" checked={config.enableMemAlert} onChange={(v) => onChange({ enableMemAlert: v })} />
            <Toggle label="Alerte température (opt-in)" checked={config.enableTempAlert} onChange={(v) => onChange({ enableTempAlert: v })} />
            <Toggle label="Mises à jour Fedora (opt-in)" checked={config.enableUpdatesAlert} onChange={(v) => onChange({ enableUpdatesAlert: v })} />
          </Section>
        )}

        {/* 8. RÈGLES & SURVEILLANCE */}
        {(mode === 'advanced' || search.trim() !== '') && (
          <Section
            title="Règles & surveillance"
            sectionId="rules"
            keywords="règle profil nuit batterie site url disque intervalle"
            search={search}
            onReset={onResetSection}
          >
            <Toggle label="Basculer de profil la nuit" checked={config.autoRuleNight} onChange={(v) => onChange({ autoRuleNight: v })} />
            <Toggle label="Basculer sur batterie faible" checked={config.autoRuleBattery} onChange={(v) => onChange({ autoRuleBattery: v })} />
            {config.autoRuleBattery && (
              <Slider label="Seuil batterie" value={config.autoRuleBatteryPct} min={5} max={50} unit="%" onChange={(v) => onChange({ autoRuleBatteryPct: v })} />
            )}
            <div className="space-y-1.5 pt-1">
              <label className="text-[12px] text-white/65">Sites à surveiller (opt-in, virgules)</label>
              <input
                type="text"
                value={config.monitoredSites}
                onChange={(e) => onChange({ monitoredSites: e.target.value })}
                placeholder="https://mon-site.fr, https://api.exemple.com"
                className="w-full rounded-lg border border-white/[0.1] bg-black/40 px-2.5 py-1.5 text-xs text-white placeholder:text-white/30 focus:border-[#0A84FF] focus:outline-none"
              />
            </div>
            <Slider label="Alerte disque libre sous" value={config.diskThreshold} min={0} max={50} unit="%" onChange={(v) => onChange({ diskThreshold: v })} />
          </Section>
        )}

        {/* 9. MODULES */}
        <Section
          title="Modules & activités"
          sectionId="modules"
          keywords="module média minuteur notifications osd étagère double activité confidentialité"
          search={search}
          onReset={onResetSection}
        >
          <Toggle label="Deux activités simultanées" hint="Bulle minuteur à droite pendant la musique." checked={config.enableDualActivity} onChange={(v) => onChange({ enableDualActivity: v })} />
          <Toggle label="Lecteur média MPRIS" checked={config.modules.media} onChange={(v) => onChange({ modules: { ...config.modules, media: v } })} />
          <Toggle label="Minuteur & Chronomètre" checked={config.modules.timer} onChange={(v) => onChange({ modules: { ...config.modules, timer: v } })} />
          <Toggle label="Notifications empilées" checked={config.modules.notifications} onChange={(v) => onChange({ modules: { ...config.modules, notifications: v } })} />
          <Toggle label="Volume & luminosité (OSD)" checked={config.modules.osd} onChange={(v) => onChange({ modules: { ...config.modules, osd: v } })} />
          <Toggle label="Étagère de fichiers" checked={config.modules.shelf} onChange={(v) => onChange({ modules: { ...config.modules, shelf: v } })} />
        </Section>

        {/* Sauvegarder un profil personnalisé */}
        <div className="space-y-2 border-t border-white/[0.07] pt-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder="Nom du profil perso…"
              maxLength={24}
              className="flex-1 rounded-lg border border-white/[0.1] bg-black/40 px-2.5 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-[#0A84FF] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                const name = newProfileName.trim();
                if (!name) return;
                onSaveCustomProfile(name);
                setNewProfileName('');
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/16"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Enregistrer</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onResetAll}
            className="text-xs text-white/40 underline-offset-4 hover:text-white/80 hover:underline"
          >
            Tout réinitialiser par défaut
          </button>
        </div>
      </div>
    </aside>
  );
}

export { getSectionResetPatch };
