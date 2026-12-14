import { useState } from 'react';
import type { Book } from '../types/library';

interface BookCoverProps {
  book: Book;
  size?: 'sm' | 'md' | 'lg';
}

function CoverMotifSvg({ motif, color }: { motif: Book['coverStyle']['motif']; color: string }) {
  switch (motif) {
    case 'drum':
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 opacity-85" fill="none" stroke={color} strokeWidth="1.2">
          <circle cx="40" cy="40" r="30" />
          <circle cx="40" cy="40" r="21" strokeDasharray="3 3" />
          <circle cx="40" cy="40" r="10" />
          <path d="M40 6v10M40 64v10M6 40h10M64 40h10M16 16l7 7M57 57l7 7M64 16l-7 7M23 57l-7 7" />
        </svg>
      );
    case 'topo':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 opacity-80" fill="none" stroke={color} strokeWidth="1.2">
          <path d="M10 58c15-16 25-6 36-22 8-11 16-14 24-12" />
          <path d="M8 46c16-14 26-4 38-20 7-9 15-12 26-10" />
          <path d="M12 68c16-14 26-5 36-18 8-10 15-13 22-11" />
          <circle cx="44" cy="34" r="5" />
        </svg>
      );
    case 'lattice':
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 opacity-85" fill="none" stroke={color} strokeWidth="1.2">
          <rect x="16" y="16" width="48" height="48" />
          <path d="M16 40h48M40 16v48M16 16l48 48M64 16L16 64" />
          <circle cx="40" cy="40" r="6" fill={color} fillOpacity="0.18" />
        </svg>
      );
    case 'landscape':
      return (
        <svg viewBox="0 0 80 80" className="w-16 h-16 opacity-85" fill="none" stroke={color} strokeWidth="1.2">
          <rect x="12" y="16" width="56" height="48" />
          <path d="M12 52c12-10 22-10 30-2 8 7 16 4 26-8" />
          <path d="M12 58c16-4 34 2 56-6" />
          <circle cx="52" cy="28" r="5" />
        </svg>
      );
    case 'astrolabe':
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 opacity-85" fill="none" stroke={color} strokeWidth="1.2">
          <circle cx="40" cy="42" r="24" />
          <circle cx="40" cy="42" r="15" />
          <circle cx="40" cy="14" r="4" />
          <path d="M40 18v48M16 42h48M23 25l34 34" />
        </svg>
      );
    case 'pillar':
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 opacity-85" fill="none" stroke={color} strokeWidth="1.2">
          <path d="M18 62h44M22 22h36M28 22v40M40 22v40M52 22v40M16 22l24-10 24 10" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 opacity-85" fill="none" stroke={color} strokeWidth="1.2">
          <circle cx="40" cy="40" r="26" />
          <polygon points="40,18 46,40 40,62 34,40" />
          <path d="M14 40h52" />
        </svg>
      );
    case 'scroll':
    default:
      return (
        <svg viewBox="0 0 80 80" className="w-14 h-14 opacity-85" fill="none" stroke={color} strokeWidth="1.2">
          <rect x="20" y="16" width="40" height="48" rx="2" />
          <path d="M28 28h24M28 38h24M28 48h16" />
        </svg>
      );
  }
}

export function BookCover({ book, size = 'md' }: BookCoverProps) {
  const [imgError, setImgError] = useState(false);

  const paddingClass =
    size === 'sm' ? 'p-3' : size === 'lg' ? 'p-6' : 'p-4';
  const titleClass =
    size === 'sm'
      ? 'text-xs leading-snug'
      : size === 'lg'
        ? 'text-lg leading-snug'
        : 'text-sm leading-snug';

  if (book.coverImage && !imgError) {
    return (
      <div className="relative w-full aspect-[3/4] overflow-hidden rounded-md bg-[#EAE4D9] border border-[#E4DED3] group">
        <img
          src={book.coverImage}
          alt={`Bìa sách ${book.title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        {/* Archival Obi / Vietnamese Edition Belly-Band */}
        <div className="absolute inset-x-0 bottom-0 bg-[#FBF9F5]/95 backdrop-blur-[2px] border-t border-[#E4DED3] px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2 text-[10px] tracking-wider uppercase text-[#57534E]">
            <span className="truncate">{book.coverStyle.editionLabel}</span>
            <span className="tabular-nums shrink-0">{book.year}</span>
          </div>
          <p className="mt-1 font-serif font-semibold text-xs sm:text-[13px] text-[#1C1917] line-clamp-2 leading-snug">
            {book.title}
          </p>
          <p className="mt-0.5 text-[11px] text-[#57534E] truncate">{book.author}</p>
        </div>
      </div>
    );
  }

  // Tactile bespoke cloth-bound hardcover fallback / edition cover
  return (
    <div
      className={`relative w-full aspect-[3/4] rounded-md overflow-hidden border border-black/15 shadow-sm flex flex-col justify-between book-cloth-grain ${paddingClass}`}
      style={{
        backgroundColor: book.coverStyle.bg,
        color: book.coverStyle.ink,
      }}
    >
      {/* Left spine groove */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/25 via-black/10 to-transparent"
      />
      {/* Thin gold/navy inner framing border */}
      <div
        aria-hidden="true"
        className="absolute inset-2.5 border pointer-events-none opacity-35"
        style={{ borderColor: book.coverStyle.accent }}
      />

      <div className="relative z-10 pl-2">
        <p
          className="text-[10px] tracking-[0.14em] uppercase opacity-80 truncate"
          style={{ color: book.coverStyle.accent }}
        >
          {book.coverStyle.editionLabel}
        </p>
        <h4 className={`mt-2 font-serif font-semibold line-clamp-3 ${titleClass}`}>
          {book.title}
        </h4>
      </div>

      <div className="relative z-10 pl-2 flex items-center justify-center my-auto">
        <CoverMotifSvg motif={book.coverStyle.motif} color={book.coverStyle.accent} />
      </div>

      <div className="relative z-10 pl-2 pt-2 border-t border-current/15 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium truncate opacity-90">{book.author}</p>
          <p className="text-[10px] opacity-65 truncate">{book.publisher}</p>
        </div>
        <span className="text-[10px] font-mono tabular-nums opacity-75 shrink-0">{book.year}</span>
      </div>
    </div>
  );
}
