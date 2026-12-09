import { Checkbox, Collapse, SegmentedControl, Switch, Tooltip, UnstyledButton } from '@mantine/core';
import { ChevronDown, HelpCircle, Sliders04, XClose } from '@untitledui/icons';
import { useState } from 'react';
import { IconButton } from '../ui';
import { filterSections } from '../lib/filterSections';
import classes from './MapFilterPanel.module.css';
import type {
  MapDisplaySetting,
  MapFeatureKind,
  MapFilterGroup,
  MapFilterParent,
  MapFilterSection,
  MapFilters,
} from '../types';

export interface MapFilterPanelProps {
  filters: MapFilters;
  kinds: Record<string, MapFeatureKind>;
  /** Features on the map per kind. Kinds with none are left out unless `filters.showEmpty`. */
  counts: Record<string, number>;
  /** Kinds turned off. */
  hidden: ReadonlySet<string>;
  onHiddenChange: (hidden: Set<string>) => void;
  /** The source tab shown in each section; the map shows only its kinds. */
  sourceIds: Readonly<Record<string, string>>;
  onSourceChange: (sectionId: string, sourceId: string) => void;
  /** Display setting ids that are on. */
  display: ReadonlySet<string>;
  onDisplayChange: (display: Set<string>) => void;
  onClose: () => void;
}

function Help({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <Tooltip label={text} multiline w={240} withArrow>
      <span className={classes.help} tabIndex={0} aria-label={text}>
        <HelpCircle size={14} />
      </span>
    </Tooltip>
  );
}

function Chevron({ open, label, onClick }: { open: boolean; label: string; onClick: () => void }) {
  return (
    <UnstyledButton
      className={classes.chevron}
      data-open={open || undefined}
      aria-label={`${open ? 'Collapse' : 'Expand'} ${label}`}
      aria-expanded={open}
      onClick={onClick}
    >
      <ChevronDown size={16} />
    </UnstyledButton>
  );
}

function KindIcon({ kind }: { kind?: MapFeatureKind }) {
  return kind?.icon ? <img className={classes.icon} src={kind.icon.default.url} alt="" /> : <span className={classes.icon} />;
}

type Entry = { key: string } | { parent: MapFilterParent; keys: string[] };

const toggled = (set: ReadonlySet<string>, id: string) => {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
};

/**
 * Floating panel of feature kinds, grouped by data source, that turns them on and off on the map.
 * A map with several products stacks each product's own panel as a collapsible section.
 */
export function MapFilterPanel({
  filters,
  kinds,
  counts,
  hidden,
  onHiddenChange,
  sourceIds,
  onSourceChange,
  display,
  onDisplayChange,
  onClose,
}: MapFilterPanelProps) {
  const sections = filterSections(filters);
  const stacked = sections.length > 1;
  // Stacked products start closed so every product's header shows on open, not just the first.
  const [collapsed, setCollapsed] = useState<Set<string>>(
    () => new Set(stacked ? sections.map((section) => section.id) : []),
  );
  const [expandedParents, setExpandedParents] = useState<Set<string>>(new Set());

  const isListed = (key: string) => Boolean(kinds[key]) && (filters.showEmpty || (counts[key] ?? 0) > 0);
  const entries = (group: MapFilterGroup): Entry[] =>
    group.kinds.flatMap((item): Entry[] => {
      if (typeof item === 'string') return isListed(item) ? [{ key: item }] : [];
      const keys = item.kinds.filter(isListed);
      return keys.length > 0 ? [{ parent: item, keys }] : [];
    });
  const setKinds = (keys: string[], visible: boolean) => {
    const next = new Set(hidden);
    for (const key of keys) {
      if (visible) next.delete(key);
      else next.add(key);
    }
    onHiddenChange(next);
  };
  const resetKinds = (keys: string[]) => {
    const next = new Set(hidden);
    for (const key of keys) {
      if (kinds[key]?.defaultHidden) next.add(key);
      else next.delete(key);
    }
    onHiddenChange(next);
  };

  const groupsOf = (section: MapFilterSection) => {
    const source = section.sources.find((item) => item.id === sourceIds[section.id]) ?? section.sources[0];
    const groups =
      source?.groups
        .map((group) => {
          const items = entries(group);
          return { group, items, keys: items.flatMap((item) => ('key' in item ? [item.key] : item.keys)) };
        })
        .filter(({ items }) => items.length > 0) ?? [];
    return { source, groups };
  };

  const kindRow = (key: string, nested = false) => {
    const kind = kinds[key];
    return (
      <li key={key} className={classes.row} data-nested={nested || undefined}>
        <Checkbox
          size="sm"
          radius="sm"
          checked={!hidden.has(key)}
          onChange={(event) => setKinds([key], event.currentTarget.checked)}
          aria-label={kind.label}
        />
        <KindIcon kind={kind} />
        <span className={classes.label}>{kind.label}</span>
        <Help text={kind.description} />
        <span className={classes.count}>{counts[key] ?? 0}</span>
        <IconButton label={`${kind.label} settings`} icon={<Sliders04 size={16} />} size={28} />
      </li>
    );
  };

  const parentRow = (parent: MapFilterParent, keys: string[]) => {
    const shownCount = keys.filter((key) => !hidden.has(key)).length;
    const open = expandedParents.has(parent.id);
    return (
      <li key={parent.id}>
        <div className={classes.row}>
          <Checkbox
            size="sm"
            radius="sm"
            checked={shownCount === keys.length}
            indeterminate={shownCount > 0 && shownCount < keys.length}
            onChange={() => setKinds(keys, shownCount < keys.length)}
            aria-label={parent.label}
          />
          <KindIcon kind={kinds[keys[0]]} />
          <span className={classes.label}>{parent.label}</span>
          <span className={classes.count}>{keys.reduce((sum, key) => sum + (counts[key] ?? 0), 0)}</span>
          <span className={classes.rowAction}>
            <Chevron open={open} label={parent.label} onClick={() => setExpandedParents(toggled(expandedParents, parent.id))} />
          </span>
        </div>
        <Collapse expanded={open}>
          <ul className={classes.rows}>{keys.map((key) => kindRow(key, true))}</ul>
        </Collapse>
      </li>
    );
  };

  const sectionBody = (section: MapFilterSection) => {
    const { source, groups } = groupsOf(section);
    const slot = (id: string) => `${section.id}:${id}`;
    const displayOpen = !collapsed.has(slot('display'));
    return (
      <>
        {section.sources.length > 1 && (
          <SegmentedControl
            fullWidth
            radius="md"
            size="sm"
            color="primary"
            value={source?.id}
            onChange={(next) => onSourceChange(section.id, next)}
            data={section.sources.map((item) => ({
              value: item.id,
              label: (
                <span className={classes.sourceLabel}>
                  {item.label}
                  <Help text={item.description} />
                </span>
              ),
            }))}
          />
        )}

        {groups.length === 0 && (
          <p className={classes.empty}>
            {source && source.label !== filters.label
              ? `${source.label} layers aren't available on this map yet.`
              : 'Nothing to show on this map yet.'}
          </p>
        )}

        {groups.map(({ group, items, keys }) => {
          const open = !collapsed.has(slot(group.id));
          const anyShown = keys.some((key) => !hidden.has(key));
          return (
            <div key={group.id} className={classes.group}>
              <div className={classes.groupHeader}>
                <span className={classes.groupLabel}>{group.label}</span>
                <UnstyledButton className={classes.link} onClick={() => resetKinds(keys)}>
                  Reset
                </UnstyledButton>
                <span className={classes.divider} aria-hidden>
                  |
                </span>
                <UnstyledButton className={classes.link} onClick={() => setKinds(keys, false)} disabled={!anyShown}>
                  Deselect all
                </UnstyledButton>
                <Chevron open={open} label={group.label} onClick={() => setCollapsed(toggled(collapsed, slot(group.id)))} />
              </div>
              <Collapse expanded={open}>
                <ul className={classes.rows}>{items.map((item) => ('key' in item ? kindRow(item.key) : parentRow(item.parent, item.keys)))}</ul>
              </Collapse>
            </div>
          );
        })}

        {section.display && displayGroup(section.display, slot('display'), displayOpen)}
      </>
    );
  };

  function displayGroup(settings: MapDisplaySetting[], key: string, open: boolean) {
    if (settings.length === 0) return null;
    return (
      <div className={classes.group}>
        <div className={classes.groupHeader}>
          <span className={classes.groupLabel}>Display settings</span>
          <Chevron open={open} label="display settings" onClick={() => setCollapsed(toggled(collapsed, key))} />
        </div>
        <Collapse expanded={open}>
          <ul className={classes.rows}>
            {settings.map((setting) => (
              <li key={setting.id} className={classes.row}>
                <Switch
                  size="sm"
                  color="primary"
                  checked={display.has(setting.id)}
                  onChange={() => onDisplayChange(toggled(display, setting.id))}
                  aria-label={setting.label}
                />
                <span className={classes.label}>{setting.label}</span>
                <Help text={setting.description} />
                {setting.configurable && (
                  <span className={classes.rowAction}>
                    <IconButton label={`${setting.label} settings`} icon={<Sliders04 size={16} />} size={28} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Collapse>
      </div>
    );
  }

  return (
    <section className={classes.panel} aria-label={filters.label}>
      <header className={classes.header}>
        <span className={classes.title}>{filters.label}</span>
        <IconButton label={`Close ${filters.label.toLowerCase()}`} icon={<XClose size={16} />} size={28} onClick={onClose} />
      </header>

      <div className={classes.body}>
        {stacked
          ? sections.map((section) => {
              const open = !collapsed.has(section.id);
              return (
                <div key={section.id} className={classes.section}>
                  <div className={classes.sectionHeader}>
                    <span className={classes.sectionLabel}>{section.label}</span>
                    <Chevron
                      open={open}
                      label={section.label}
                      onClick={() => setCollapsed(toggled(collapsed, section.id))}
                    />
                  </div>
                  <Collapse expanded={open}>
                    <div className={classes.sectionBody}>{sectionBody(section)}</div>
                  </Collapse>
                </div>
              );
            })
          : sections[0] && sectionBody(sections[0])}
        {stacked && filters.display && (
          <div className={classes.section}>
            {displayGroup(filters.display, 'map:display', !collapsed.has('map:display'))}
          </div>
        )}
      </div>
    </section>
  );
}
