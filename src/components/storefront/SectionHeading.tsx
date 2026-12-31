import React from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  scriptTitle?: boolean;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  scriptTitle = false,
}) => {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl'}>
      {eyebrow && (
        <p className="mb-2.5 text-xs font-medium uppercase tracking-[0.26em] text-gold-300/90">
          {eyebrow}
        </p>
      )}
      <h2
        className={
          scriptTitle
            ? 'gold-text font-display text-4xl font-medium italic tracking-tight sm:text-5xl'
            : 'gold-text font-display text-3xl font-semibold tracking-tight sm:text-5xl'
        }
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-sm leading-relaxed text-ivory-300 sm:text-base">
          {subtitle}
        </p>
      )}
      <div
        className={`mt-5 h-[1px] w-24 bg-gradient-to-r from-transparent via-gold-400/70 to-transparent ${
          align === 'center' ? 'mx-auto' : 'from-gold-400/80 to-transparent'
        }`}
      />
    </div>
  );
};
