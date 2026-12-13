interface TabularNumberProps {
  value: number;
}

// w-2 fits Poppins's widest digit at text-xs (ADR-061 §4); both scale with rem. Use it at text-xs only.
export default function TabularNumber({ value }: TabularNumberProps) {
  return (
    <span>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {String(value)
          .split("")
          .map((digit, i) => (
            <span
              key={i}
              className="inline-block w-2 text-center"
            >
              {digit}
            </span>
          ))}
      </span>
    </span>
  );
}
