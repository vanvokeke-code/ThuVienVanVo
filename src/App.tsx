import { CheckCircle2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutCategoriesSection } from './components/AboutCategoriesSection';
import { AuthModal } from './components/AuthModal';
import { AudioPlayerBar, BookDetailModal, BookReaderModal } from './components/BookModals';
import { CollectionsNewsSection } from './components/CollectionsNewsSection';
import { CommunityAuthorsSection } from './components/CommunityAuthorsSection';
import { AdminManagementModal, ComplianceModal } from './components/ComplianceAndAdminModals';
import { DigitalLibrarySection } from './components/DigitalLibrarySection';
import { FeaturedBooksSection } from './components/FeaturedBooksSection';
import { HeroSection } from './components/HeroSection';
import { KnowledgeLearningSection } from './components/KnowledgeLearningSection';
import { Navbar } from './components/Navbar';
import { SupplementContentModal, UploadBookModal } from './components/OpenContributionModals';
import { RegulationsContactFooter } from './components/RegulationsContactFooter';
import {
  BOOKS,
  COMMUNITY_POSTS,
  INITIAL_ADMIN_ACCOUNTS,
  INITIAL_ADMIN_REPORTS,
  INITIAL_AUDIT_LOGS,
  KNOWLEDGE_ARTICLES,
} from './data/libraryData';
import type {
  AdminAccount,
  AdminAuditLog,
  AdminReport,
  Book,
  BookChapter,
  BookFormat,
  BookGroup,
  BookSupplement,
  CommunityPost,
  KnowledgeArticle,
  KnowledgePointsState,
  ReaderNote,
  ReadingHistoryItem,
  RegisteredUser,
  SavedBookmark,
  UserComplianceState,
} from './types/library';
import { searchAndFilterBooks } from './utils/search';
import {
  getConfiguredWebhookUrl,
  postToAppsScript,
  saveWebhookUrl,
} from './utils/sheetsWebhook';

const STORAGE_KEYS = {
  favorites: 'vanvo_favorites_v1',
  bookmarks: 'vanvo_bookmarks_v1',
  history: 'vanvo_history_v1',
  compliance: 'vanvo_compliance_v1',
  users: 'vanvo_registered_users_v1',
  currentUser: 'vanvo_current_user_v1',
  notes: 'vanvo_notes_v1',
  uploadedBooks: 'vanvo_uploaded_books_v1',
  supplements: 'vanvo_book_supplements_v1',
  points: 'vanvo_knowledge_points_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function nowTimestampVi(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export default function App() {
  // Search & Catalog Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [selectedCollectionId, setSelectedCollectionId] = useState('all');
  const [selectedGroup, setSelectedGroup] = useState<BookGroup | 'Tất cả'>('Tất cả');
  const [selectedFormat, setSelectedFormat] = useState<BookFormat | 'Tất cả'>('Tất cả');
  const [yearFilter, setYearFilter] = useState<'all' | '2025' | '2024' | '2023'>('all');
  const [lengthFilter, setLengthFilter] = useState<'all' | 'short' | 'medium' | 'long'>('all');
  const [authorFilter, setAuthorFilter] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'rating' | 'alpha'>('popular');

  // Personal Library State
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadFromStorage(STORAGE_KEYS.favorites, ['nghe-thuat-quan-su-viet-nam', 'phuong-phap-tu-hoc-nghien-cuu'])
  );
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>(() =>
    loadFromStorage(STORAGE_KEYS.bookmarks, [
      {
        id: 'bm-init-1',
        bookId: 'phuong-phap-tu-hoc-nghien-cuu',
        bookTitle: 'Phương Pháp Tự Học & Tư Duy Nghiên Cứu Khoa Học',
        chapterTitle: 'Chương I: Ba cấp độ đọc sách và nghệ thuật đặt câu hỏi',
        excerpt:
          'Đọc mười cuốn sách mà không suy ngẫm chẳng bằng đọc kỹ một cuốn hay và biết biến tri thức thành hành động thực tế.',
        savedAt: '14/05/2026 08:45',
      },
    ])
  );
  const [history, setHistory] = useState<ReadingHistoryItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.history, [
      {
        bookId: 'viet-nam-su-luoc',
        bookTitle: 'Tiến Trình Lịch Sử & Di Sản Văn Hiến Việt Nam',
        mode: 'read',
        chapterIndex: 0,
        progressPercent: 50,
        updatedAt: '14/05/2026 09:10',
      },
    ])
  );

  // Compliance & Auth State
  const [compliance, setCompliance] = useState<UserComplianceState>(() =>
    loadFromStorage(STORAGE_KEYS.compliance, {
      fullName: '',
      email: '',
      accepted: false,
      acceptedAt: null,
      policyVersion: 'v2026.1',
    })
  );
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>(() =>
    loadFromStorage(STORAGE_KEYS.users, [
      {
        id: 'user-demo-1',
        username: 'docgia_vanvo',
        fullName: 'Độc giả Thư viện Văn Võ',
        email: 'docgia@thuvienvanvo.vn',
        phone: '0912345678',
        password: 'vanvo2026',
        readerGroup: 'Độc giả / Tự học',
        createdAt: '10/05/2026 08:00',
        acceptedRulesAt: '10/05/2026 08:00',
        policyVersion: 'v2026.1',
      },
    ])
  );
  const [currentUser, setCurrentUser] = useState<RegisteredUser | null>(() =>
    loadFromStorage(STORAGE_KEYS.currentUser, null)
  );
  const [authOpen, setAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [complianceOpen, setComplianceOpen] = useState(false);
  const [pendingComplianceAction, setPendingComplianceAction] = useState<(() => void) | null>(null);

  // Dynamic Content & Admin State
  const [articles, setArticles] = useState<KnowledgeArticle[]>(KNOWLEDGE_ARTICLES);
  const [posts, setPosts] = useState<CommunityPost[]>(COMMUNITY_POSTS);
  const [accounts, setAccounts] = useState<AdminAccount[]>(INITIAL_ADMIN_ACCOUNTS);
  const [reports, setReports] = useState<AdminReport[]>(INITIAL_ADMIN_REPORTS);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>(INITIAL_AUDIT_LOGS);
  const [adminOpen, setAdminOpen] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState<string>(() => getConfiguredWebhookUrl());

  // Modals, Notes, Open Library Contributions, Knowledge Points & Audio Player
  const [notes, setNotes] = useState<ReaderNote[]>(() =>
    loadFromStorage(STORAGE_KEYS.notes, [])
  );
  const [uploadedBooks, setUploadedBooks] = useState<Book[]>(() =>
    loadFromStorage(STORAGE_KEYS.uploadedBooks, [])
  );
  const [supplements, setSupplements] = useState<BookSupplement[]>(() =>
    loadFromStorage(STORAGE_KEYS.supplements, [])
  );
  const [knowledgePoints, setKnowledgePoints] = useState<KnowledgePointsState>(() =>
    loadFromStorage(STORAGE_KEYS.points, {
      points: 60,
      streakDays: 1,
      lastCheckInDate: null,
      completedTaskIds: [],
      unlockedBookIds: [],
      history: [
        {
          id: 'pt-init-1',
          label: 'Quà chào mừng bạn đọc mới Thư viện Văn Võ',
          delta: 60,
          timestamp: '14/05/2026 08:00',
        },
      ],
    })
  );
  const [uploadBookOpen, setUploadBookOpen] = useState(false);
  const [supplementBook, setSupplementBook] = useState<Book | null>(null);
  const [inspectedBook, setInspectedBook] = useState<Book | null>(null);
  const [readerBook, setReaderBook] = useState<Book | null>(null);
  const [readerChapterOverride, setReaderChapterOverride] = useState<number | null>(null);
  const [audioBook, setAudioBook] = useState<Book | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioSeconds, setAudioSeconds] = useState(0);
  const [audioSpeed, setAudioSpeed] = useState(1);

  // Toast message
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist Personal Library State
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage quota errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.compliance, JSON.stringify(compliance));
    } catch {
      // ignore
    }
  }, [compliance]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(registeredUsers));
    } catch {
      // ignore
    }
  }, [registeredUsers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
    } catch {
      // ignore
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.uploadedBooks, JSON.stringify(uploadedBooks));
    } catch {
      // ignore
    }
  }, [uploadedBooks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.supplements, JSON.stringify(supplements));
    } catch {
      // ignore
    }
  }, [supplements]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.points, JSON.stringify(knowledgePoints));
    } catch {
      // ignore
    }
  }, [knowledgePoints]);

  // Audio playback ticker
  useEffect(() => {
    if (!audioBook || !isAudioPlaying) return;
    const total = (audioBook.chapters[0]?.durationMinutes ?? 15) * 60;
    const timer = setInterval(() => {
      setAudioSeconds((prev) => {
        const next = prev + audioSpeed;
        if (next >= total) {
          setIsAudioPlaying(false);
          return total;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [audioBook, isAudioPlaying, audioSpeed]);

  const allBooks = useMemo(() => {
    const merged = [...uploadedBooks, ...BOOKS];
    if (supplements.length === 0) return merged;
    return merged.map((book) => {
      const extraChapters = supplements
        .filter((s) => s.bookId === book.id)
        .map((s) => s.chapter);
      if (extraChapters.length === 0) return book;
      return {
        ...book,
        chapters: [...book.chapters, ...extraChapters],
        pages: book.pages + extraChapters.length * 10,
      };
    });
  }, [uploadedBooks, supplements]);

  const activeInspectedBook = useMemo(
    () => (inspectedBook ? allBooks.find((b) => b.id === inspectedBook.id) ?? inspectedBook : null),
    [allBooks, inspectedBook]
  );

  const activeReaderBook = useMemo(
    () => (readerBook ? allBooks.find((b) => b.id === readerBook.id) ?? readerBook : null),
    [allBooks, readerBook]
  );

  const filteredBooks = useMemo(
    () =>
      searchAndFilterBooks(allBooks, {
        query: searchQuery,
        categoryId: selectedCategoryId,
        collectionId: selectedCollectionId,
        group: selectedGroup,
        format: selectedFormat,
        yearFilter,
        lengthFilter,
        authorQuery: authorFilter,
        sortBy,
      }),
    [
      allBooks,
      searchQuery,
      selectedCategoryId,
      selectedCollectionId,
      selectedGroup,
      selectedFormat,
      yearFilter,
      lengthFilter,
      authorFilter,
      sortBy,
    ]
  );

  const scrollToSection = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleFavorite = (bookId: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(bookId);
      const next = exists ? prev.filter((id) => id !== bookId) : [...prev, bookId];
      showToast(exists ? 'Đã bỏ sách khỏi danh sách yêu thích.' : 'Đã lưu sách vào tủ yêu thích.');
      return next;
    });
  };

  const awardPoints = useCallback(
    (taskId: string | null, delta: number, label: string, repeatable = false) => {
      const stamp = nowTimestampVi();
      setKnowledgePoints((prev) => {
        if (taskId && !repeatable && prev.completedTaskIds.includes(taskId)) {
          return prev;
        }
        const nextTasks =
          taskId && !prev.completedTaskIds.includes(taskId)
            ? [...prev.completedTaskIds, taskId]
            : prev.completedTaskIds;
        return {
          ...prev,
          points: prev.points + delta,
          completedTaskIds: nextTasks,
          history: [
            {
              id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              label,
              delta,
              timestamp: stamp,
            },
            ...prev.history,
          ].slice(0, 25),
        };
      });
    },
    []
  );

  const handleDailyCheckIn = () => {
    const todayIso = new Date().toISOString().slice(0, 10);
    if (knowledgePoints.lastCheckInDate === todayIso) {
      showToast('Bạn đã điểm danh đọc sách hôm nay rồi. Hẹn gặp lại ngày mai!');
      return;
    }
    const stamp = nowTimestampVi();
    setKnowledgePoints((prev) => ({
      ...prev,
      points: prev.points + 20,
      streakDays: prev.lastCheckInDate ? prev.streakDays + 1 : 1,
      lastCheckInDate: todayIso,
      completedTaskIds: prev.completedTaskIds.includes('checkin')
        ? prev.completedTaskIds
        : [...prev.completedTaskIds, 'checkin'],
      history: [
        {
          id: `pt-checkin-${Date.now()}`,
          label: 'Điểm danh đọc sách hàng ngày',
          delta: 20,
          timestamp: stamp,
        },
        ...prev.history,
      ].slice(0, 25),
    }));
    showToast('Điểm danh thành công! Bạn nhận được +20 Điểm Tri Thức.');
  };

  const handleSaveReadingProgress = useCallback(
    (book: Book, chapterIndex: number, progressPercent: number) => {
      const stamp = nowTimestampVi();
      setHistory((prev) => {
        const filtered = prev.filter(
          (item) => !(item.bookId === book.id && item.mode === 'read')
        );
        return [
          {
            bookId: book.id,
            bookTitle: book.title,
            mode: 'read' as const,
            chapterIndex,
            progressPercent,
            updatedAt: stamp,
          },
          ...filtered,
        ].slice(0, 12);
      });
      awardPoints('read_chapter', 15, `Đọc sách trực tuyến: ${book.title}`, false);
    },
    [awardPoints]
  );

  const handleBookmarkQuote = (book: Book, chapterTitle: string, excerpt: string) => {
    const newBm: SavedBookmark = {
      id: `bm-${Date.now()}`,
      bookId: book.id,
      bookTitle: book.title,
      chapterTitle,
      excerpt,
      savedAt: nowTimestampVi(),
    };
    setBookmarks((prev) => [newBm, ...prev]);
    awardPoints('bookmark_note', 15, `Đánh dấu tri thức: ${book.title}`, false);
    showToast('Đã đánh dấu đoạn nội dung quan trọng vào tủ cá nhân (+15đ nếu chưa nhận hôm nay).');
  };

  const handlePlayAudio = (book: Book) => {
    setAudioBook(book);
    setAudioSeconds(0);
    setIsAudioPlaying(true);
    setHistory((prev) => {
      const filtered = prev.filter(
        (item) => !(item.bookId === book.id && item.mode === 'audio')
      );
      return [
        {
          bookId: book.id,
          bookTitle: book.title,
          mode: 'audio' as const,
          chapterIndex: 0,
          progressPercent: 10,
          updatedAt: nowTimestampVi(),
        },
        ...filtered,
      ].slice(0, 12);
    });
    awardPoints('listen_audio', 10, `Nghe sách nói: ${book.title}`, false);
    showToast(`Đang phát sách nói: ${book.title}`);
  };

  const handleDownloadLicensed = (book: Book) => {
    if (!compliance.accepted) {
      setPendingComplianceAction(() => () => handleDownloadLicensed(book));
      setComplianceOpen(true);
      showToast('Vui lòng xác nhận tuân thủ nội quy thư viện trước khi tải tài liệu.');
      return;
    }

    const isFullUnlocked = knowledgePoints.unlockedBookIds.includes(book.id);
    const content = [
      `THƯ VIỆN VĂN VÕ (https://thuvienvanvo.vn) — ${isFullUnlocked ? 'ẤN BẢN TRỌN BỘ ĐÃ MỞ KHÓA' : 'TÀI LIỆU HỌC TẬP ĐƯỢC CẤP PHÉP'}`,
      `Tên sách: ${book.title}`,
      `Tác giả: ${book.author}`,
      `Nhà xuất bản: ${book.publisher} (${book.year})`,
      `ISBN: ${book.isbn}`,
      `Ghi chú bản quyền: ${book.licenseNote}`,
      `Người tải: ${compliance.fullName} (${compliance.email})`,
      `--------------------------------------------------`,
      book.summary,
      '',
      ...book.chapters.flatMap((c) => [
        c.title,
        ...(c.contributedBy ? [`[Đóng góp bởi: ${c.contributedBy} · Nguồn: ${c.sourceNote ?? ''}]`] : []),
        ...c.content,
        `Trích dẫn: "${c.highlightableQuote}"`,
        '',
      ]),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}-thu-vien-van-vo.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(
      isFullUnlocked
        ? `Đã tải xuống ấn bản trọn bộ: ${book.title}`
        : `Đã tải xuống bản đọc cấp phép: ${book.title}`
    );
  };

  const handleUnlockFullEdition = (book: Book, cost: number) => {
    if (knowledgePoints.unlockedBookIds.includes(book.id)) {
      handleDownloadLicensed(book);
      return;
    }
    if (knowledgePoints.points < cost) {
      showToast(
        `Bạn cần thêm ${cost - knowledgePoints.points} Điểm Tri Thức để mở trọn bộ (hiện có ${knowledgePoints.points} điểm). Hãy điểm danh, đọc sách hoặc tải sách lên!`
      );
      return;
    }
    const stamp = nowTimestampVi();
    setKnowledgePoints((prev) => ({
      ...prev,
      points: prev.points - cost,
      unlockedBookIds: [...prev.unlockedBookIds, book.id],
      history: [
        {
          id: `pt-unlock-${Date.now()}`,
          label: `Đổi điểm mở trọn bộ: ${book.title}`,
          delta: -cost,
          timestamp: stamp,
        },
        ...prev.history,
      ].slice(0, 25),
    }));
    showToast(`Đã mở khóa trọn bộ "${book.title}" bằng ${cost} Điểm Tri Thức!`);
  };

  const handleRequireCompliance = (action: () => void) => {
    setPendingComplianceAction(() => action);
    setComplianceOpen(true);
    showToast('Vui lòng xác nhận tuân thủ nội quy trước khi đăng tải lần đầu.');
  };

  const handleOpenUploadModal = () => {
    if (!compliance.accepted) {
      handleRequireCompliance(() => setUploadBookOpen(true));
      return;
    }
    setUploadBookOpen(true);
  };

  const handleOpenSupplementModal = (book: Book) => {
    if (!compliance.accepted) {
      handleRequireCompliance(() => setSupplementBook(book));
      return;
    }
    setSupplementBook(book);
  };

  const handleConfirmCompliance = (fullName: string, email: string) => {
    const timestamp = nowTimestampVi();
    setCompliance((prev) => ({
      ...prev,
      fullName,
      email,
      accepted: true,
      acceptedAt: timestamp,
    }));
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actor: fullName,
        action: 'Xác nhận tuân thủ nội quy',
        target: `Phiên bản ${compliance.policyVersion}`,
        timestamp,
      },
      ...prev,
    ]);
    setComplianceOpen(false);
    showToast('Đã lưu xác nhận tuân thủ Nội quy Thư viện Văn Võ.');
    if (pendingComplianceAction) {
      const fn = pendingComplianceAction;
      setPendingComplianceAction(null);
      fn();
    }
  };

  const addAuditLog = (action: string, target: string) => {
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actor: currentUser?.fullName ?? 'Quản trị viên Văn Võ',
        action,
        target,
        timestamp: nowTimestampVi(),
      },
      ...prev,
    ]);
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917] ${audioBook ? 'pb-20' : ''}`}>
      <Navbar
        currentUser={currentUser}
        onOpenAuth={(mode = 'login') => {
          setAuthInitialMode(mode);
          setAuthOpen(true);
        }}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main className="flex-1">
        {/* 01. Hero */}
        <HeroSection
          books={allBooks}
          searchQuery={searchQuery}
          selectedFormat={selectedFormat}
          latestHistory={history[0] ?? null}
          onSearchChange={setSearchQuery}
          onFormatChange={(fmt) => {
            setSelectedFormat(fmt);
            scrollToSection('#thu-vien-sach');
          }}
          onSelectCategory={(catId) => {
            setSelectedCategoryId(catId);
            scrollToSection('#thu-vien-sach');
          }}
          onSelectAuthor={(authorName) => {
            setAuthorFilter(authorName);
            scrollToSection('#thu-vien-sach');
          }}
          onOpenBook={(book) => setInspectedBook(book)}
          onResumeReading={(book, mode) => {
            if (mode === 'audio') {
              handlePlayAudio(book);
            } else {
              setReaderChapterOverride(null);
              setReaderBook(book);
            }
          }}
          onJumpToCatalog={() => scrollToSection('#thu-vien-sach')}
          onJumpToLearning={() => scrollToSection('#hoc-tap')}
        />

        {/* 02. About & 03. Categories */}
        <AboutCategoriesSection
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={(catId) => {
            setSelectedCategoryId(catId);
            scrollToSection('#thu-vien-sach');
          }}
        />

        {/* 04. Featured Books & Full Smart Catalog */}
        <FeaturedBooksSection
          books={filteredBooks}
          totalBooksCount={allBooks.length}
          searchQuery={searchQuery}
          selectedCategoryId={selectedCategoryId}
          selectedCollectionId={selectedCollectionId}
          selectedGroup={selectedGroup}
          selectedFormat={selectedFormat}
          yearFilter={yearFilter}
          lengthFilter={lengthFilter}
          authorFilter={authorFilter}
          sortBy={sortBy}
          favoriteIds={favoriteIds}
          onSearchChange={setSearchQuery}
          onCategoryChange={setSelectedCategoryId}
          onCollectionChange={setSelectedCollectionId}
          onGroupChange={setSelectedGroup}
          onFormatChange={setSelectedFormat}
          onYearFilterChange={setYearFilter}
          onLengthFilterChange={setLengthFilter}
          onAuthorFilterChange={setAuthorFilter}
          onSortChange={setSortBy}
          onResetFilters={() => {
            setSearchQuery('');
            setSelectedCategoryId('all');
            setSelectedCollectionId('all');
            setSelectedGroup('Tất cả');
            setSelectedFormat('Tất cả');
            setYearFilter('all');
            setLengthFilter('all');
            setAuthorFilter('');
          }}
          onToggleFavorite={handleToggleFavorite}
          onOpenReader={(book) => {
            setReaderChapterOverride(null);
            setReaderBook(book);
          }}
          onPlayAudio={handlePlayAudio}
          onInspectBook={(book) => setInspectedBook(book)}
          onOpenUploadBook={handleOpenUploadModal}
          onOpenSupplementBook={handleOpenSupplementModal}
        />

        {/* 05. Digital Library & Knowledge Points */}
        <DigitalLibrarySection
          books={allBooks}
          activeAudioBook={audioBook}
          isAudioPlaying={isAudioPlaying}
          favoriteIds={favoriteIds}
          bookmarks={bookmarks}
          history={history}
          knowledgePoints={knowledgePoints}
          onOpenReader={(book) => setReaderBook(book)}
          onPlayAudio={handlePlayAudio}
          onToggleAudioPlay={() => setIsAudioPlaying((p) => !p)}
          onDownloadLicensed={handleDownloadLicensed}
          onDailyCheckIn={handleDailyCheckIn}
          onOpenUploadBook={handleOpenUploadModal}
          onOpenSupplementBook={handleOpenSupplementModal}
          onUnlockFullEdition={handleUnlockFullEdition}
          onJumpToSection={scrollToSection}
        />

        {/* 06. Knowledge Sharing & 07. Learning Hub */}
        <KnowledgeLearningSection
          articles={articles}
          hasAcceptedRules={compliance.accepted}
          onRequireCompliance={handleRequireCompliance}
          onAddArticle={(newArt) => {
            const created: KnowledgeArticle = {
              ...newArt,
              id: `kn-${Date.now()}`,
              date: nowTimestampVi().split(' ')[0],
              status: 'approved',
            };
            setArticles((prev) => [created, ...prev]);
            addAuditLog('Tiếp nhận bài viết chia sẻ', created.title);
            showToast('Đã đăng bài viết chia sẻ tri thức thành công.');
          }}
          onQuizCompleted={() => {
            awardPoints('quiz', 30, 'Hoàn thành bài tự đánh giá kiến thức', false);
            showToast('Đã nộp bài tự đánh giá (+30 Điểm Tri Thức nếu chưa nhận).');
          }}
        />

        {/* 08. Community & 09. Authors */}
        <CommunityAuthorsSection
          posts={posts}
          hasAcceptedRules={compliance.accepted}
          onRequireCompliance={handleRequireCompliance}
          onAddPost={(newPost) => {
            const created: CommunityPost = {
              ...newPost,
              id: `cp-${Date.now()}`,
              createdAt: nowTimestampVi(),
              likes: 1,
              replies: 0,
              status: 'approved',
            };
            setPosts((prev) => [created, ...prev]);
            addAuditLog('Đăng thảo luận cộng đồng', created.title);
            showToast('Đã gửi bài thảo luận lên cộng đồng.');
          }}
          onLikePost={(postId) => {
            setPosts((prev) =>
              prev.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p))
            );
          }}
          onFilterByAuthor={(name) => {
            setAuthorFilter(name);
            scrollToSection('#thu-vien-sach');
          }}
        />

        {/* 10. Collections & 11. News & Events */}
        <CollectionsNewsSection
          selectedCollectionId={selectedCollectionId}
          onSelectCollection={(colId) => {
            setSelectedCollectionId(colId);
            scrollToSection('#thu-vien-sach');
          }}
        />

        {/* 12. Regulations, 13. Contact & Footer */}
        <RegulationsContactFooter
          compliance={compliance}
          onOpenCompliance={() => setComplianceOpen(true)}
          onSubmitReport={(rep) => {
            const created: AdminReport = {
              ...rep,
              id: `rep-${Date.now()}`,
              createdAt: nowTimestampVi(),
              status: 'Chờ xử lý',
            };
            setReports((prev) => [created, ...prev]);
            addAuditLog('Tiếp nhận phản ánh mới', created.subject);
            showToast('Đã gửi phản ánh tới Ban quản trị.');
          }}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      {/* Modals & Persistent Audio Player */}
      <BookDetailModal
        book={activeInspectedBook}
        allBooks={allBooks}
        isFavorite={activeInspectedBook ? favoriteIds.includes(activeInspectedBook.id) : false}
        isUnlockedFull={
          activeInspectedBook
            ? knowledgePoints.unlockedBookIds.includes(activeInspectedBook.id)
            : false
        }
        availablePoints={knowledgePoints.points}
        onClose={() => setInspectedBook(null)}
        onToggleFavorite={handleToggleFavorite}
        onOpenReader={(b, chIdx) => {
          setReaderChapterOverride(typeof chIdx === 'number' ? chIdx : null);
          setReaderBook(b);
        }}
        onPlayAudio={handlePlayAudio}
        onDownloadLicensed={handleDownloadLicensed}
        onUnlockFullEdition={handleUnlockFullEdition}
        onOpenSupplement={handleOpenSupplementModal}
        onSelectBook={(b) => setInspectedBook(b)}
      />

      <BookReaderModal
        book={activeReaderBook}
        initialChapterIndex={
          readerChapterOverride !== null
            ? readerChapterOverride
            : activeReaderBook
              ? history.find((h) => h.bookId === activeReaderBook.id && h.mode === 'read')
                  ?.chapterIndex ?? 0
              : 0
        }
        notes={notes}
        onClose={() => {
          setReaderBook(null);
          setReaderChapterOverride(null);
        }}
        onSaveProgress={handleSaveReadingProgress}
        onBookmarkQuote={handleBookmarkQuote}
        onSaveNote={(bookId, chapterTitle, note) => {
          setNotes((prev) => [
            {
              id: `note-${Date.now()}`,
              bookId,
              chapterTitle,
              note,
              updatedAt: nowTimestampVi(),
            },
            ...prev,
          ]);
          awardPoints('bookmark_note', 15, `Lưu ghi chú đọc sách (${chapterTitle})`, false);
          showToast('Đã lưu ghi chú đọc sách cá nhân.');
        }}
        onOpenSupplement={handleOpenSupplementModal}
      />

      <UploadBookModal
        open={uploadBookOpen}
        defaultAuthorName={currentUser?.fullName || compliance.fullName || ''}
        onClose={() => setUploadBookOpen(false)}
        onPublishBook={(newBook) => {
          setUploadedBooks((prev) => [newBook, ...prev]);
          awardPoints('upload_book', 50, `Tải sách lên thư viện: ${newBook.title}`, true);
          addAuditLog('Đăng tải sách mới lên thư viện mở', newBook.title);
          if (webhookUrl) {
            void postToAppsScript(webhookUrl, {
              type: 'upload_book',
              title: newBook.title,
              author: newBook.author,
              categoryName: newBook.categoryName,
              summary: newBook.summary,
              chapterTitle: newBook.chapters[0]?.title ?? '',
              content: newBook.chapters[0]?.content.join('\n\n') ?? '',
              licenseNote: newBook.licenseNote,
              uploadedBy: newBook.uploadedBy ?? 'Thành viên cộng đồng',
            });
          }
          showToast(
            webhookUrl
              ? `Đã xuất bản "${newBook.title}" & đồng bộ Google Sheets (+50 Điểm Tri Thức)!`
              : `Đã xuất bản "${newBook.title}" lên Thư viện Văn Võ (+50 Điểm Tri Thức)!`
          );
        }}
      />

      <SupplementContentModal
        book={supplementBook}
        defaultContributor={currentUser?.fullName || compliance.fullName || ''}
        onClose={() => setSupplementBook(null)}
        onSubmitSupplement={(bookId: string, chapter: BookChapter) => {
          const targetBook = allBooks.find((b) => b.id === bookId);
          setSupplements((prev) => [
            ...prev,
            {
              id: chapter.id,
              bookId,
              chapter,
              addedAt: nowTimestampVi(),
            },
          ]);
          awardPoints(
            'supplement_book',
            25,
            `Bổ sung nội dung sách: ${targetBook?.title ?? bookId}`,
            true
          );
          addAuditLog('Bổ sung chương/nội dung sách', `${targetBook?.title ?? bookId} — ${chapter.title}`);
          if (webhookUrl) {
            void postToAppsScript(webhookUrl, {
              type: 'supplement_book',
              title: targetBook?.title ?? bookId,
              contributedBy: chapter.contributedBy ?? 'Thành viên Văn Võ',
              categoryName: targetBook?.categoryName ?? '',
              chapterTitle: chapter.title,
              content: chapter.content.join('\n\n'),
              sourceNote: chapter.sourceNote ?? '',
            });
          }
          showToast(
            webhookUrl
              ? 'Đã lưu bổ sung & gửi dữ liệu về Google Sheets (+25 Điểm Tri Thức)!'
              : 'Đã lưu phần nội dung bổ sung (+25 Điểm Tri Thức)!'
          );
        }}
      />

      <AudioPlayerBar
        book={audioBook}
        isPlaying={isAudioPlaying}
        progressSeconds={audioSeconds}
        speed={audioSpeed}
        onTogglePlay={() => setIsAudioPlaying((p) => !p)}
        onSeek={(s) => setAudioSeconds(s)}
        onSpeedChange={setAudioSpeed}
        onClose={() => {
          setIsAudioPlaying(false);
          setAudioBook(null);
        }}
      />

      <AuthModal
        open={authOpen}
        initialMode={authInitialMode}
        currentUser={currentUser}
        registeredUsers={registeredUsers}
        compliance={compliance}
        favoritesCount={favoriteIds.length}
        bookmarksCount={bookmarks.length}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setCompliance({
            fullName: user.fullName,
            email: user.email || user.phone || '',
            accepted: true,
            acceptedAt: user.acceptedRulesAt,
            policyVersion: user.policyVersion,
          });
          setAuthOpen(false);
          showToast(`Chào mừng trở lại, ${user.fullName}.`);
        }}
        onRegisterSuccess={(newUser) => {
          setRegisteredUsers((prev) => [...prev, newUser]);
          setCurrentUser(newUser);
          setCompliance({
            fullName: newUser.fullName,
            email: newUser.email || newUser.phone || '',
            accepted: true,
            acceptedAt: newUser.acceptedRulesAt,
            policyVersion: newUser.policyVersion,
          });
          setAccounts((prev) => [
            {
              id: newUser.id,
              name: `${newUser.fullName} (@${newUser.username})`,
              email: newUser.email || newUser.phone || '',
              role: 'Độc giả',
              status: 'Hoạt động',
              acceptedRulesAt: newUser.acceptedRulesAt,
              contributions: 0,
            },
            ...prev,
          ]);
          addAuditLog('Đăng ký thành viên & xác nhận nội quy', `${newUser.fullName} (@${newUser.username})`);
          if (webhookUrl) {
            void postToAppsScript(webhookUrl, {
              type: 'register',
              username: newUser.username,
              fullName: newUser.fullName,
              email: newUser.email,
              phone: newUser.phone,
              readerGroup: newUser.readerGroup,
              policyVersion: newUser.policyVersion,
            });
          }
          setAuthOpen(false);
          showToast(`Đăng ký thành công! Chào mừng ${newUser.fullName} đến với Thư viện Văn Võ.`);
        }}
        onLogout={() => {
          const name = currentUser?.fullName ?? 'thành viên';
          setCurrentUser(null);
          setAuthOpen(false);
          showToast(`Đã đăng xuất khỏi tài khoản ${name}.`);
        }}
        onViewRegulations={() => scrollToSection('#noi-quy')}
        onOpenShelf={() => scrollToSection('#doc-va-nghe')}
      />

      <ComplianceModal
        open={complianceOpen}
        compliance={compliance}
        onClose={() => {
          setComplianceOpen(false);
          setPendingComplianceAction(null);
        }}
        onConfirm={handleConfirmCompliance}
      />

      <AdminManagementModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        accounts={accounts}
        articles={articles}
        posts={posts}
        books={allBooks}
        uploadedBooks={uploadedBooks}
        supplements={supplements}
        registeredUsers={registeredUsers}
        reports={reports}
        auditLogs={auditLogs}
        compliance={compliance}
        webhookUrl={webhookUrl}
        onSaveWebhookUrl={(url) => {
          saveWebhookUrl(url);
          setWebhookUrl(url);
          addAuditLog(
            url ? 'Cập nhật kết nối Google Apps Script' : 'Gỡ kết nối Google Apps Script',
            url ? 'Web App /exec' : 'Đã xóa URL'
          );
          showToast(
            url
              ? 'Đã lưu đường dẫn Google Apps Script. Dữ liệu mới sẽ tự động gửi về Sheet & Gmail.'
              : 'Đã xóa đường dẫn Google Apps Script.'
          );
        }}
        onTestWebhook={async (url) => {
          const res = await postToAppsScript(url, {
            type: 'test',
            sender: currentUser?.fullName || 'Quản trị viên Văn Võ',
            note: 'Kiểm tra kết nối từ bảng Quản trị Thư viện Văn Võ.',
          });
          if (res.sent) {
            addAuditLog('Kiểm tra kết nối Apps Script', 'Đã gửi tín hiệu thử tới Google Sheets');
            showToast('Đã gửi tín hiệu kiểm tra! Hãy kiểm tra hộp thư Vanvokeke@gmail.com.');
          } else {
            showToast(res.reason || 'Không thể gửi kiểm tra tới Google Apps Script.');
          }
        }}
        onSyncAllToSheets={async (url) => {
          let count = 0;
          for (const u of registeredUsers) {
            const r = await postToAppsScript(url, {
              type: 'register',
              username: u.username,
              fullName: u.fullName,
              email: u.email,
              phone: u.phone,
              readerGroup: u.readerGroup,
              policyVersion: u.policyVersion,
            });
            if (r.sent) count++;
          }
          for (const b of uploadedBooks) {
            const r = await postToAppsScript(url, {
              type: 'upload_book',
              title: b.title,
              author: b.author,
              categoryName: b.categoryName,
              summary: b.summary,
              chapterTitle: b.chapters[0]?.title ?? '',
              content: b.chapters[0]?.content.join('\n\n') ?? '',
              licenseNote: b.licenseNote,
              uploadedBy: b.uploadedBy ?? 'Thành viên cộng đồng',
            });
            if (r.sent) count++;
          }
          for (const s of supplements) {
            const parent = allBooks.find((bk) => bk.id === s.bookId);
            const r = await postToAppsScript(url, {
              type: 'supplement_book',
              title: parent?.title ?? s.bookId,
              contributedBy: s.chapter.contributedBy ?? 'Thành viên Văn Võ',
              categoryName: parent?.categoryName ?? '',
              chapterTitle: s.chapter.title,
              content: s.chapter.content.join('\n\n'),
              sourceNote: s.chapter.sourceNote ?? '',
            });
            if (r.sent) count++;
          }
          addAuditLog('Đồng bộ hàng loạt lên Google Sheets', `${count} bản ghi`);
          showToast(`Đã gửi đồng bộ ${count} bản ghi lên Google Sheets & Gmail!`);
        }}
        onUpdateAccountStatus={(id, status) => {
          setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
          const target = accounts.find((a) => a.id === id)?.name ?? id;
          addAuditLog(`Cập nhật trạng thái thành viên (${status})`, target);
        }}
        onToggleArticleStatus={(id, status) => {
          setArticles((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
          addAuditLog(`Kiểm duyệt bài viết (${status})`, id);
        }}
        onTogglePostStatus={(id, status) => {
          setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
          addAuditLog(`Kiểm duyệt thảo luận (${status})`, id);
        }}
        onUpdateReportStatus={(id, status) => {
          setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
          addAuditLog(`Cập nhật trạng thái báo cáo (${status})`, id);
        }}
        onUpdatePolicyVersion={(version) => {
          setCompliance((prev) => ({ ...prev, policyVersion: version }));
          addAuditLog('Cập nhật phiên bản nội quy', version);
          showToast(`Đã cập nhật phiên bản nội quy: ${version}`);
        }}
      />

      {/* Non-blocking Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed top-20 right-4 z-50 max-w-sm bg-[#1C1917] text-white text-xs sm:text-sm px-4 py-3 rounded-md shadow-xl flex items-center justify-between gap-3 border border-white/10"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Đóng thông báo"
            className="text-white/70 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
