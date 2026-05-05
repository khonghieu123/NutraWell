'use client';

interface ResultsCountProps {
  start: number;
  end: number;
  total: number;
}

export function ResultsCount({ start, end, total }: ResultsCountProps) {
  return (
    <div className="text-sm text-muted-foreground">
      Showing{' '}
      <span className="font-semibold text-foreground">
        {start}-{end}
      </span>{' '}
      of{' '}
      <span className="font-semibold text-foreground">{total}</span> products
    </div>
  );
}
