import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FilePlus2,
  Headphones,
  List,
  NotebookPen,
  Pause,
  Play,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Book, ReaderNote } from '../types/library';
import { formatCompactNumber } from '../utils/search';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  allBooks: Book[];
  isFavorite: boolean;
  isUnlockedFull: boolean;
  availablePoints: number;
  onClose: () => void;
  onToggleFavorite: (bookId: string) => void;
  onOpenReader: (book: Book, chapterIndex?: number) => void;
  onPlayAudio: (book: Book) => void;
  onDownloadLicensed: (book: Book) => void;
  onUnlockFullEdition: (book: Book, cost: number) => void;
  onOpenSupplement: (book: Book) => void;
  onSelectBook: (book: Book) => void;
}

export function BookDetailModal({
  book,
  allBooks,
  isFavorite,
  isUnlockedFull,
  availablePoints,
  onClose,
  onToggleFavorite,
  onOpenReader,
  onPlayAudio,
  onDownloadLicensed,
  onUnlockFullEdition,
  onOpenSupplement,
  onSelectBook,
}: BookDetailModalProps) {
  if (!book) return null;

  const relatedBooks = allBooks
    .filter(
      (b) =>
        b.id !== book.id &&
        (b.categoryId === book.categoryId || b.collectionId === book.collectionId)
    )
    .slice(0, 3);

  const estimatedMinutes = Math.max(25, Math.round(book.pages * 1.4));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FBF9F5] border border-[#E4DED3] rounded-md max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E4DED3] pb-4 mb-6">
          <span className="text-xs font-mono uppercase tracking-wider text-[#234570]">
            Hồ sơ ấn phẩm · {book.categoryName}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thông tin sách"
            className="p-1.5 text-[#57534E] hover:text-[#1C1917]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4 max-w-[260px] mx-auto w-full space-y-4">
            <BookCover book={book} size="lg" />
            <div className="bg-white border border-[#E4DED3] rounded-sm p-3 text-xs text-[#57534E] space-y-1.5">
              <p className="font-semibold text-[#234570] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>
                  {book.isUserUploaded
                    ? `Ấn phẩm cộng đồng mở (${book.uploadedBy ?? 'Thành viên'})`
                    : 'Ấn phẩm đã kiểm định chất lượng'}
                </span>
              </p>
              <p className="tabular-nums">
                {book.pages} trang · Ước tính {estimatedMinutes} phút đọc
              </p>
            </div>
          </div>

          <div className="md:col-span-8 space-y-5">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] leading-snug">
                {book.title}
              </h2>
              <p className="mt-1.5 text-sm font-medium text-[#57534E]">{book.subtitle}</p>
            </div>

            <p className="text-sm sm:text-base text-[#1C1917] leading-relaxed">{book.summary}</p>

            {/* Accession Metadata Grid */}
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 pt-4 border-t border-[#E4DED3] text-xs">
              <div>
                <dt className="text-[#57534E]">Tác giả</dt>
                <dd className="font-semibold text-[#1C1917] mt-0.5">{book.author}</dd>
              </div>
              <div>
                <dt className="text-[#57534E]">Nhà xuất bản</dt>
                <dd className="font-semibold text-[#1C1917] mt-0.5">{book.publisher}</dd>
              </div>
              <div>
                <dt className="text-[#57534E]">Năm xuất bản</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#1C1917] mt-0.5">
                  {book.year}
                </dd>
              </div>
              <div>
                <dt className="text-[#57534E]">Định dạng</dt>
                <dd className="font-mono font-semibold text-[#234570] mt-0.5">
                  {book.formats.join(' · ')}
                </dd>
              </div>
              <div>
                <dt className="text-[#57534E]">Lượt đọc & nghe</dt>
                <dd className="tabular-nums font-semibold text-[#1C1917] mt-0.5">
                  {formatCompactNumber(book.reads)} đọc · {formatCompactNumber(book.listens)} nghe
                </dd>
              </div>
              <div>
                <dt className="text-[#57534E]">Đánh giá độc giả</dt>
                <dd className="inline-flex items-center gap-1 tabular-nums font-semibold text-[#1C1917] mt-0.5">
                  <Star className="w-3.5 h-3.5 text-[#8B5E34] fill-[#8B5E34]" />
                  {book.rating.toFixed(1)}/5 ({book.ratingCount})
                </dd>
              </div>
            </dl>

            {/* Chapter Preview */}
            <div className="pt-4 border-t border-[#E4DED3] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#234570]">
                  Mục lục đọc nhanh ({book.chapters.length} phần)
                </p>
                <button
                  type="button"
                  onClick={() => onOpenSupplement(book)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#234570] hover:underline"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>+ Bổ sung nội dung (+25đ)</span>
                </button>
              </div>
              <div className="divide-y divide-[#E4DED3] bg-white border border-[#E4DED3] rounded-sm">
                {book.chapters.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenReader(book, idx);
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-[#F3EFE8] flex items-center justify-between gap-3 transition-colors"
                  >
                    <span className="min-w-0 truncate">
                      <span className="font-medium text-[#1C1917]">{ch.title}</span>
                      {ch.contributedBy && (
                        <span className="ml-2 text-[11px] text-[#234570]">
                          (Bổ sung: {ch.contributedBy})
                        </span>
                      )}
                    </span>
                    <span className="font-mono tabular-nums text-[#234570] shrink-0">
                      {ch.durationMinutes} phút
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-[#57534E] bg-white border border-[#E4DED3] rounded-sm p-3">
              Bản quyền & cấp phép: {book.licenseNote} (ISBN: {book.isbn})
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenReader(book, 0);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#234570] hover:bg-[#193354] rounded-md transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>Đọc trực tuyến</span>
              </button>

              {book.formats.includes('Audio') && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlayAudio(book);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#234570] bg-white border border-[#234570]/40 hover:border-[#234570] rounded-md transition-colors"
                >
                  <Headphones className="w-4 h-4" />
                  <span>Nghe sách nói</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenSupplement(book)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#234570] bg-[#EEF2F7] hover:bg-[#234570] hover:text-white rounded-md transition-colors"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Bổ sung nội dung</span>
              </button>

              {isUnlockedFull ? (
                <button
                  type="button"
                  onClick={() => onDownloadLicensed(book)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium bg-emerald-800 text-white hover:bg-emerald-900 rounded-md transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải trọn bộ (Đã mở)</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onDownloadLicensed(book)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1C1917] bg-white border border-[#D6CEC0] hover:border-[#234570] rounded-md transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Tải bản đọc</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUnlockFullEdition(book, 30)}
                    title={`Bạn đang có ${availablePoints} Điểm Tri Thức`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#234570] bg-white border border-[#234570]/40 hover:border-[#234570] rounded-md transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Mở trọn bộ (30đ)</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => onToggleFavorite(book.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-md border transition-colors ${
                  isFavorite
                    ? 'bg-[#EEF2F7] border-[#234570] text-[#234570]'
                    : 'bg-white border-[#D6CEC0] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isFavorite ? 'fill-[#234570]' : ''}`} />
                <span>{isFavorite ? 'Đã yêu thích' : 'Lưu yêu thích'}</span>
              </button>
            </div>

            {relatedBooks.length > 0 && (
              <div className="pt-5 border-t border-[#E4DED3] space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                  Sách cùng lĩnh vực gợi ý cho bạn
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {relatedBooks.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectBook(rel)}
                      className="text-left p-3 bg-white border border-[#E4DED3] hover:border-[#234570] rounded-sm transition-colors space-y-1"
                    >
                      <p className="text-[11px] text-[#234570] font-medium truncate">
                        {rel.categoryName}
                      </p>
                      <p className="font-serif text-xs font-semibold text-[#1C1917] line-clamp-2">
                        {rel.title}
                      </p>
                      <p className="text-[11px] text-[#57534E] truncate">{rel.author}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface BookReaderModalProps {
  book: Book | null;
  initialChapterIndex: number;
  notes: ReaderNote[];
  onClose: () => void;
  onSaveProgress: (book: Book, chapterIndex: number, progressPercent: number) => void;
  onBookmarkQuote: (book: Book, chapterTitle: string, quote: string) => void;
  onSaveNote: (bookId: string, chapterTitle: string, note: string) => void;
  onOpenSupplement: (book: Book) => void;
}

export function BookReaderModal({
  book,
  initialChapterIndex,
  notes,
  onClose,
  onSaveProgress,
  onBookmarkQuote,
  onSaveNote,
  onOpenSupplement,
}: BookReaderModalProps) {
  const [chapterIndex, setChapterIndex] = useState(initialChapterIndex);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [fontFace, setFontFace] = useState<'sans' | 'serif'>('serif');
  const [theme, setTheme] = useState<'paper' | 'white' | 'night'>('paper');
  const [tocOpen, setTocOpen] = useState(false);
  const [noteInput, setNoteInput] = useState('');

  useEffect(() => {
    setChapterIndex(initialChapterIndex);
    setTocOpen(false);
  }, [book?.id, initialChapterIndex]);

  useEffect(() => {
    if (!book) return;
    const pct = Math.round(((chapterIndex + 1) / Math.max(1, book.chapters.length)) * 100);
    onSaveProgress(book, chapterIndex, pct);
  }, [book, chapterIndex, onSaveProgress]);

  if (!book) return null;

  const chapter = book.chapters[chapterIndex] ?? book.chapters[0];
  const bookNotes = notes.filter((n) => n.bookId === book.id);

  const themeClasses =
    theme === 'night'
      ? 'bg-[#17191C] text-[#E7E5E4]'
      : theme === 'white'
        ? 'bg-white text-[#1C1917]'
        : 'bg-[#FBF9F5] text-[#1C1917]';

  const textSizeClass =
    fontSize === 'sm' ? 'text-[15px]' : fontSize === 'lg' ? 'text-[19px]' : 'text-[17px]';
  const proseFontClass = fontFace === 'serif' ? 'font-serif' : 'font-sans';

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onSaveNote(book.id, chapter.title, noteInput.trim());
    setNoteInput('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-2 sm:p-6">
      <div
        className={`w-full max-w-4xl h-[92vh] rounded-md border border-[#E4DED3] flex flex-col overflow-hidden shadow-2xl ${themeClasses}`}
      >
        {/* Top Reader Toolbar */}
        <div
          className={`px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 ${
            theme === 'night' ? 'border-white/15' : 'border-[#E4DED3]'
          }`}
        >
          <div className="min-w-0 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTocOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border border-current/20 rounded-sm hover:border-current/45 shrink-0"
            >
              <List className="w-3.5 h-3.5" />
              <span>Mục lục</span>
            </button>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider opacity-70 truncate">
                Trình đọc trực tuyến Văn Võ · {book.formats.join(' / ')}
              </p>
              <h3 className="font-serif text-base font-semibold truncate">{book.title}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Font Family Switcher */}
            <div className="inline-flex border border-current/20 rounded-sm overflow-hidden text-xs">
              <button
                type="button"
                onClick={() => setFontFace('serif')}
                className={`px-2.5 py-1 font-serif ${
                  fontFace === 'serif' ? 'bg-[#234570] text-white' : 'opacity-75 hover:opacity-100'
                }`}
              >
                Chữ sách
              </button>
              <button
                type="button"
                onClick={() => setFontFace('sans')}
                className={`px-2.5 py-1 font-sans ${
                  fontFace === 'sans' ? 'bg-[#234570] text-white' : 'opacity-75 hover:opacity-100'
                }`}
              >
                Hiện đại
              </button>
            </div>

            {/* Font size */}
            <div className="inline-flex border border-current/20 rounded-sm overflow-hidden text-xs">
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  className={`px-2.5 py-1 ${
                    fontSize === sz ? 'bg-[#234570] text-white' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                </button>
              ))}
            </div>

            {/* Paper Theme */}
            <div className="inline-flex border border-current/20 rounded-sm overflow-hidden text-xs">
              {(
                [
                  { id: 'paper', label: 'Giấy ngà' },
                  { id: 'white', label: 'Sáng' },
                  { id: 'night', label: 'Ban đêm' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`px-2.5 py-1 ${
                    theme === t.id ? 'bg-[#234570] text-white' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng trình đọc"
              className="p-1.5 opacity-75 hover:opacity-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Optional Chapter Drawer */}
        {tocOpen && (
          <div
            className={`px-6 py-3 border-b text-xs space-y-1.5 ${
              theme === 'night' ? 'bg-black/25 border-white/15' : 'bg-[#F3EFE8] border-[#E4DED3]'
            }`}
          >
            <p className="font-semibold uppercase tracking-wider opacity-75">
              Danh sách chương trong ấn phẩm
            </p>
            <div className="flex flex-wrap gap-2">
              {book.chapters.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setChapterIndex(idx);
                    setTocOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-sm border text-left transition-colors ${
                    idx === chapterIndex
                      ? 'bg-[#234570] text-white border-[#234570]'
                      : 'border-current/20 hover:border-current/50'
                  }`}
                >
                  {ch.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Reading Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-10 py-8">
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="space-y-2 border-b border-current/15 pb-4">
              <p className="text-xs font-mono opacity-70 tabular-nums">
                Chương {chapterIndex + 1} / {book.chapters.length} · Tự động lưu trang đang đọc
              </p>
              <h4 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                {chapter.title}
              </h4>
              {(chapter.contributedBy || chapter.sourceNote) && (
                <p className="text-xs opacity-80">
                  {chapter.contributedBy ? `Đóng góp bởi: ${chapter.contributedBy}` : ''}
                  {chapter.contributedBy && chapter.sourceNote ? ' · ' : ''}
                  {chapter.sourceNote ? `Nguồn: ${chapter.sourceNote}` : ''}
                </p>
              )}
            </div>

            <div className={`space-y-5 leading-[1.85] ${textSizeClass} ${proseFontClass}`}>
              {chapter.content.map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'first-letter:text-4xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none'
                      : ''
                  }
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Highlightable Quote Box */}
            <div
              className={`p-5 rounded-md border space-y-3 ${
                theme === 'night'
                  ? 'bg-white/5 border-white/15'
                  : 'bg-[#F3EFE8]/70 border-[#E4DED3]'
              }`}
            >
              <p className="text-xs uppercase tracking-wider opacity-70">
                Điểm nhấn tri thức trong chương
              </p>
              <blockquote className="font-serif italic text-base leading-relaxed">
                “{chapter.highlightableQuote}”
              </blockquote>
              <button
                type="button"
                onClick={() => onBookmarkQuote(book, chapter.title, chapter.highlightableQuote)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#234570] text-white hover:bg-[#193354] rounded-sm transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Đánh dấu nội dung quan trọng này</span>
              </button>
            </div>

            {/* Personal Reading Notes */}
            <div
              className={`p-5 rounded-md border space-y-3 ${
                theme === 'night' ? 'bg-white/5 border-white/15' : 'bg-white/80 border-[#E4DED3]'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-80">
                <NotebookPen className="w-3.5 h-3.5" />
                <span>Ghi chú cá nhân của bạn ({bookNotes.length})</span>
              </div>

              <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Ghi lại ý hay hoặc suy ngẫm khi đọc chương này..."
                  className={`flex-1 px-3 py-2 text-xs rounded-sm border focus:outline-none ${
                    theme === 'night'
                      ? 'bg-black/30 border-white/20 text-white placeholder:text-white/50'
                      : 'bg-[#FBF9F5] border-[#D6CEC0] text-[#1C1917]'
                  }`}
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-[#234570] text-white hover:bg-[#193354] rounded-sm shrink-0"
                >
                  Lưu ghi chú
                </button>
              </form>

              {bookNotes.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-current/10">
                  {bookNotes.map((n) => (
                    <div key={n.id} className="text-xs space-y-0.5">
                      <p className="opacity-70 tabular-nums">
                        {n.chapterTitle} · {n.updatedAt}
                      </p>
                      <p className="font-medium">{n.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Chapter Bar */}
        <div
          className={`px-4 sm:px-6 py-3 border-t flex items-center justify-between gap-4 text-xs ${
            theme === 'night' ? 'border-white/15' : 'border-[#E4DED3]'
          }`}
        >
          <button
            type="button"
            disabled={chapterIndex === 0}
            onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-current/25 rounded-sm disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Chương trước</span>
          </button>

          <span className="font-mono tabular-nums opacity-75">
            Tiến độ {Math.round(((chapterIndex + 1) / book.chapters.length) * 100)}%
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenSupplement(book)}
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 border border-current/25 rounded-sm hover:border-current/50"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Bổ sung nội dung (+25đ)</span>
            </button>
            <button
              type="button"
              disabled={chapterIndex >= book.chapters.length - 1}
              onClick={() => setChapterIndex((i) => Math.min(book.chapters.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-current/25 rounded-sm disabled:opacity-40"
            >
              <span>Chương tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AudioPlayerBarProps {
  book: Book | null;
  isPlaying: boolean;
  progressSeconds: number;
  speed: number;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onSpeedChange: (speed: number) => void;
  onClose: () => void;
}

export function AudioPlayerBar({
  book,
  isPlaying,
  progressSeconds,
  speed,
  onTogglePlay,
  onSeek,
  onSpeedChange,
  onClose,
}: AudioPlayerBarProps) {
  if (!book) return null;

  const totalSeconds = (book.chapters[0]?.durationMinutes ?? 15) * 60;
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-[#193354] text-white border-t border-white/15 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Tạm dừng sách nói' : 'Phát sách nói'}
            className="w-10 h-10 rounded-md bg-white text-[#234570] flex items-center justify-center shrink-0 hover:bg-[#F3EFE8]"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <div className="min-w-0">
            <p className="text-xs text-white/70 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Đang phát sách nói</span>
            </p>
            <p className="text-sm font-serif font-semibold truncate">{book.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:max-w-md">
          <span className="font-mono text-[11px] tabular-nums text-white/80 shrink-0">
            {formatTime(progressSeconds)}
          </span>
          <input
            type="range"
            min={0}
            max={totalSeconds}
            value={Math.min(progressSeconds, totalSeconds)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Thanh thời lượng sách nói"
            className="w-full accent-white cursor-pointer"
          />
          <span className="font-mono text-[11px] tabular-nums text-white/80 shrink-0">
            {formatTime(totalSeconds)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {[1, 1.25, 1.5].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => onSpeedChange(spd)}
              className={`px-2 py-1 text-[11px] font-mono rounded-sm ${
                speed === spd ? 'bg-white text-[#234570] font-semibold' : 'text-white/80 hover:text-white'
              }`}
            >
              {spd}x
            </button>
          ))}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình phát sách nói"
            className="p-1.5 text-white/75 hover:text-white ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
