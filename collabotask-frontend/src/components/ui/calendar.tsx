import * as React from "react";
import { cn } from "cn";
import {
  DayPicker,
  getDefaultClassNames,
  type CustomComponents,
  type DayButton,
} from "react-day-picker";
import { IconButton } from "@/components/common/icon-button";
import { CaretLeftIcon, CaretRightIcon } from "@/components/common/icons";
import { chromeTransition, edgeLadderQuiet, focusRing } from "@/lib/styles";
import { weekStart } from "@/lib/week-start";

// At module level: components made inside render are new types every time, so React would rebuild all 42 days and both
// arrows whenever the parent re-renders, and focus would fall to <body>. The labels are ADR-041 §14's.
const calendarComponents: Partial<CustomComponents> = {
  PreviousMonthButton: (props) => (
    <IconButton {...props} aria-label="Previous month" />
  ),
  NextMonthButton: (props) => <IconButton {...props} aria-label="Next month" />,
  Chevron: ({ orientation }) =>
    orientation === "left" ? <CaretLeftIcon /> : <CaretRightIcon />,
  DayButton: CalendarDayButton,
};

// ADR-041 §9, §10, §17. The surface is the picker's, not the Calendar's. Always six rows, other months' days blank,
// nothing disabled (a past day can be picked and looks like any other), no dropdowns, no ranges. Remove due date is the picker's.
function Calendar({
  className,
  classNames,
  locale,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      weekStartsOn={weekStart(locale?.code ?? navigator.language)}
      locale={locale}
      className={className}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn("relative flex flex-col", defaultClassNames.months),
        month: cn("flex flex-col gap-1", defaultClassNames.month),
        // A sibling of the month in v10, so `months` is the positioned box. Over the month's head (h-control-height); the name sits left of it.
        nav: cn(
          "absolute top-0 right-0 flex h-[var(--control-height)] items-center gap-1",
          defaultClassNames.nav,
        ),
        month_caption: cn(
          "flex h-[var(--control-height)] items-center px-3",
          defaultClassNames.month_caption,
        ),
        caption_label: cn(
          "text-sm font-medium select-none",
          defaultClassNames.caption_label,
        ),
        month_grid: cn("border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex gap-1", defaultClassNames.weekdays),
        weekday: cn(
          "text-muted-foreground h-4 w-[var(--control-height)] text-xs leading-4 font-normal select-none",
          defaultClassNames.weekday,
        ),
        week: cn("mt-1 flex gap-1", defaultClassNames.week),
        day: cn(
          "size-[var(--control-height)] p-0 text-center select-none",
          defaultClassNames.day,
        ),
        ...classNames,
      }}
      components={{ ...calendarComponents, ...components }}
      {...props}
      fixedWeeks
      showOutsideDays={false}
    />
  );
}

// The edge ladder starts transparent. The selected day is plum words and a 1px inset plum ring, no fill; `inset-ring-*`,
// not `ring-1 ring-inset`, because Tailwind's `ring-*` share one shadow and the focus ring would replace it.
// Today is semibold only, and `aria-current="date"` (react-day-picker doesn't set it).
function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <button
      ref={ref}
      data-day={day.isoDate}
      aria-current={modifiers.today ? "date" : undefined}
      className={cn(
        `size-full rounded-md text-sm aria-[current=date]:font-semibold ${edgeLadderQuiet} ${focusRing} ${chromeTransition}`,
        modifiers.selected && "text-primary inset-ring-primary inset-ring-1",
        className,
      )}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
