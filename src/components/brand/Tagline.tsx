import { clsx } from 'clsx';

export const TAGLINE = ['Newcomer Guide', 'Housing', 'Jobs', 'PR', 'First Car'] as const;

interface TaglineProps {
  /** Typography and colour. The pipe dividers follow the text colour. */
  className?: string;
  /** Classes for the pipe dividers, e.g. height. */
  dividerClassName?: string;
}

/** The brand's newcomer pillars, pipe-separated as in the banner artwork. */
export function Tagline({ className, dividerClassName }: TaglineProps) {
  return (
    <p className={clsx('flex items-center whitespace-nowrap font-bold', className)} aria-label={TAGLINE.join(', ')}>
      {TAGLINE.map((item, i) => (
        <span key={item} className="flex items-center" aria-hidden="true">
          {i > 0 && <span className={clsx('mx-[0.5em] w-[1.5px] bg-current opacity-80', dividerClassName ?? 'h-[1.1em]')} />}
          {item}
        </span>
      ))}
    </p>
  );
}
