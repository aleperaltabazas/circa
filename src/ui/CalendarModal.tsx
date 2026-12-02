import { ReactNode, useState } from "react";
import { GameState, Puzzle, Schedule } from "../game/types";
import { statusFor } from "../game/previousPuzzles";
import { addMonths, dayKind, monthGrid, monthOf } from "../game/calendar";
import { Locale } from "../i18n/types";
import { STRINGS } from "../i18n/strings";
import { formatMonthYear } from "./dateFormat";
import { Markdown } from "./Markdown";
import styles from "./CalendarModal.module.css";

const STATUS_ICON = { won: "✅", lost: "❌", inProgress: "🕓", notStarted: "" } as const;

export function CalendarModal({
  todayIso,
  initialDate,
  schedule,
  puzzles,
  history,
  locale,
  onSelect,
  onClose,
}: {
  todayIso: string;
  initialDate: string;
  schedule: Schedule;
  puzzles: Puzzle[];
  history: Record<string, GameState>;
  locale: Locale;
  onSelect: (date: string) => void;
  onClose: () => void;
}) {
  const s = STRINGS[locale];
  const c = s.calendar;
  const todayMonth = monthOf(todayIso);
  const firstScheduled = Object.keys(schedule).sort()[0];
  const minMonth = firstScheduled && monthOf(firstScheduled) < todayMonth ? monthOf(firstScheduled) : todayMonth;
  const [month, setMonth] = useState(monthOf(initialDate) > todayMonth ? todayMonth : monthOf(initialDate));
  const [hovered, setHovered] = useState<string | null>(null);

  function infoFor(date: string): ReactNode {
    const kind = dayKind(date, todayIso, schedule);
    if (kind === "none") return c.noPuzzle;
    if (kind === "future") return c.notYet;
    const puzzle = puzzles.find((p) => p.id === schedule[date]);
    return puzzle ? (
      <>
        {c.firstHintLabel} <Markdown>{puzzle.hints[locale][0]}</Markdown>
      </>
    ) : c.noPuzzle;
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-label={s.previousPuzzles.title}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className={styles.title}>{s.previousPuzzles.title}</h2>
        <div className={styles.nav}>
          <button
            type="button"
            className={styles.navBtn}
            aria-label={c.prevMonth}
            disabled={month <= minMonth}
            onClick={() => setMonth(addMonths(month, -1))}
          >
            ‹
          </button>
          <span className={styles.monthLabel}>{formatMonthYear(month, locale)}</span>
          <button
            type="button"
            className={styles.navBtn}
            aria-label={c.nextMonth}
            disabled={month >= todayMonth}
            onClick={() => setMonth(addMonths(month, 1))}
          >
            ›
          </button>
        </div>
        <div className={styles.grid} onMouseLeave={() => setHovered(null)}>
          {c.weekdays.map((w, i) => (
            <div key={i} className={styles.weekday} aria-hidden="true">{w}</div>
          ))}
          {monthGrid(month).flat().map((date, i) => {
            if (!date) return <div key={`empty-${i}`} />;
            const kind = dayKind(date, todayIso, schedule);
            const playable = kind === "playable";
            const status = statusFor(date, history);
            const cls = [
              styles.day,
              playable ? styles.playable : styles.unavailable,
              date === todayIso ? styles.today : "",
              date === initialDate ? styles.selected : "",
            ].join(" ");
            return (
              <button
                key={date}
                type="button"
                className={cls}
                aria-disabled={!playable}
                aria-label={`${Number(date.slice(8))} — ${
                  playable ? s.previousPuzzles[status] : kind === "future" ? c.notYet : c.noPuzzle
                }`}
                onMouseEnter={() => setHovered(date)}
                onFocus={() => setHovered(date)}
                onBlur={() => setHovered(null)}
                onClick={() => playable && onSelect(date)}
              >
                <span>{Number(date.slice(8))}</span>
                {playable && <span className={styles.status}>{STATUS_ICON[status]}</span>}
              </button>
            );
          })}
        </div>
        <p className={styles.info} aria-live="polite">
          {hovered ? infoFor(hovered) : c.hoverPrompt}
        </p>
        <div className={styles.actions}>
          <button className={styles.close} type="button" onClick={onClose}>
            {s.close}
          </button>
        </div>
      </div>
    </div>
  );
}
