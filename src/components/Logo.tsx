interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Marca tipográfica reutilizável da USERAMA:
 * "use" pequeno e espaçado acima, "rama" grande em negrito abaixo
 * e "MODA FEMININA" em caixa alta discreta na base.
 */
export function Logo({
  size = 'md',
  showSubtitle = true,
  tone = 'light',
  className = '',
}: LogoProps) {
  const textColor =
    tone === 'dark' ? 'text-userama-ink' : 'text-userama-text';
  const mutedColor =
    tone === 'dark' ? 'text-userama-ink-muted' : 'text-userama-text-strong/90';

  const sizeStyles = {
    sm: {
      use: 'text-[10px] tracking-[0.42em] leading-none',
      rama: 'text-xl font-bold tracking-tight leading-[0.92]',
      subtitle: 'text-[8px] tracking-[0.34em] mt-1',
    },
    md: {
      use: 'text-xs tracking-[0.46em] leading-none',
      rama: 'text-3xl font-bold tracking-tight leading-[0.9]',
      subtitle: 'text-[9px] tracking-[0.36em] mt-1.5',
    },
    lg: {
      use: 'text-sm sm:text-base tracking-[0.52em] leading-none',
      rama: 'text-5xl sm:text-6xl font-bold tracking-tight leading-[0.88]',
      subtitle: 'text-[10px] sm:text-xs tracking-[0.42em] mt-2',
    },
  }[size];

  return (
    <span
      className={`inline-flex flex-col items-start select-none ${textColor} ${className}`}
    >
      <span className={`font-light lowercase pl-[2px] ${sizeStyles.use}`}>
        use
      </span>
      <span className={`lowercase ${sizeStyles.rama}`}>rama</span>
      {showSubtitle && (
        <span
          className={`font-medium uppercase ${mutedColor} ${sizeStyles.subtitle}`}
        >
          MODA FEMININA
        </span>
      )}
    </span>
  );
}
