import { useState } from 'react';
import { Popover, UnstyledButton } from '@mantine/core';
import { Calendar, ChevronLeft, ChevronRight } from '@untitledui/icons';
import classes from './MapDatePicker.module.css';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (n: number) => String(n).padStart(2, '0');
export const toISODate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Parses `YYYY-MM-DD` as a local date; falls back to today for empty/invalid input. */
function parseISODate(iso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (match) {
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (!Number.isNaN(date.getTime())) return date;
  }
  return new Date();
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export interface MapDatePickerProps {
  /** Selected date as `YYYY-MM-DD`. */
  value: string;
  onChange: (iso: string) => void;
}

/** Map toolbar control: a calendar button that opens a month grid to pick the map's date. */
export function MapDatePicker({ value, onChange }: MapDatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parseISODate(value);
  const [view, setView] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));
  const today = new Date();

  const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const leadBlanks = new Date(view.getFullYear(), view.getMonth(), 1).getDay();
  const cells: (number | null)[] = [
    ...Array.from({ length: leadBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const shiftMonth = (delta: number) =>
    setView((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));

  const pick = (day: number) => {
    onChange(toISODate(new Date(view.getFullYear(), view.getMonth(), day)));
    setOpen(false);
  };

  const label = selected.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <Popover
      opened={open}
      onChange={setOpen}
      position="left-start"
      withArrow
      withinPortal
      shadow="md"
      radius="md"
    >
      <Popover.Target>
        <UnstyledButton
          className={classes.trigger}
          data-active={open || undefined}
          aria-label={`Change date (currently ${label})`}
          onClick={() => setOpen((value) => !value)}
        >
          <span className={classes.triggerDate}>{label}</span>
          <Calendar className={classes.triggerIcon} width={18} height={18} />
        </UnstyledButton>
      </Popover.Target>
      <Popover.Dropdown className={classes.dropdown}>
        <div className={classes.header}>
          <UnstyledButton
            className={classes.nav}
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
          >
            <ChevronLeft width={16} height={16} />
          </UnstyledButton>
          <span className={classes.monthLabel}>
            {MONTHS[view.getMonth()]} {view.getFullYear()}
          </span>
          <UnstyledButton
            className={classes.nav}
            aria-label="Next month"
            onClick={() => shiftMonth(1)}
          >
            <ChevronRight width={16} height={16} />
          </UnstyledButton>
        </div>
        <div className={classes.weekdays}>
          {WEEKDAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className={classes.grid}>
          {cells.map((day, index) => {
            if (day === null) return <span key={`blank-${index}`} />;
            const date = new Date(view.getFullYear(), view.getMonth(), day);
            return (
              <UnstyledButton
                key={day}
                className={classes.day}
                data-selected={sameDay(date, selected) || undefined}
                data-today={sameDay(date, today) || undefined}
                onClick={() => pick(day)}
              >
                {day}
              </UnstyledButton>
            );
          })}
        </div>
      </Popover.Dropdown>
    </Popover>
  );
}
