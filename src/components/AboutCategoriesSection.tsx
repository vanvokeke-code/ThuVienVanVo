import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { ABOUT_ITEMS, CATEGORIES } from '../data/libraryData';

interface AboutCategoriesSectionProps {
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
}

export function AboutCategoriesSection({
  selectedCategoryId,
  onSelectCategory,
}: AboutCategoriesSectionProps) {
  const [activeAboutId, setActiveAboutId] = useState(ABOUT_ITEMS[0].id);
  const activeItem = ABOUT_ITEMS.find((item) => item.id === activeAboutId) ?? ABOUT_ITEMS[0];

  const primaryCategories = CATEGORIES.filter((c) => c.tier === 'primary');
  const secondaryCategories = CATEGORIES.filter((c) => c.tier === 'secondary');

  return (
    <>
      {/* 02. ABOUT – Giới thiệu thư viện */}
      <section id="gioi-thieu" className="py-16 lg:py-20 border-b border-[#E4DED3] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#234570]">
              02. Giới thiệu Thư viện Văn Võ
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1C1917]">
              Thư viện Văn Võ – Không gian tri thức mở
            </h2>
            <p className="mt-3 text-base text-[#57534E] leading-relaxed">
              Nơi hội tụ những nguồn tài liệu hữu ích, tạo môi trường thuận lợi cho việc nghiên cứu,
              trao đổi, học tập và phát triển kiến thức.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 7 Pillars Selector */}
            <div className="lg:col-span-5 divide-y divide-[#E4DED3] border-t border-b border-[#E4DED3]">
              {ABOUT_ITEMS.map((item) => {
                const isSelected = item.id === activeAboutId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveAboutId(item.id)}
                    className={`w-full text-left py-3.5 px-3 flex items-center justify-between gap-4 transition-colors ${
                      isSelected
                        ? 'bg-[#EEF2F7] text-[#234570]'
                        : 'hover:bg-[#FBF9F5] text-[#1C1917]'
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono text-xs tabular-nums text-[#57534E] shrink-0">
                        {item.index}
                      </span>
                      <span className="text-sm font-medium truncate">{item.title}</span>
                    </div>
                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 transition-opacity ${
                        isSelected ? 'opacity-100 text-[#234570]' : 'opacity-30'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Active Pillar Content */}
            <div className="lg:col-span-7 bg-[#FBF9F5] border border-[#E4DED3] rounded-md p-6 sm:p-8 lg:p-10 space-y-5">
              <div className="flex items-center justify-between gap-4 border-b border-[#E4DED3] pb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-[#234570]">
                  Mục {activeItem.index} · Hồ sơ thư viện
                </span>
                <span className="text-xs text-[#57534E]">Thư viện Văn Võ</span>
              </div>

              <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                {activeItem.title}
              </h3>

              <p className="text-base sm:text-lg font-medium text-[#234570] leading-relaxed">
                {activeItem.summary}
              </p>

              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                {activeItem.detail}
              </p>

              <div className="pt-4 border-t border-[#E4DED3] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#57534E]">
                <div>
                  <span className="block font-medium text-[#1C1917]">Chuẩn mực học thuật</span>
                  <span>Trích dẫn nguồn gốc & tác giả rõ ràng</span>
                </div>
                <div>
                  <span className="block font-medium text-[#1C1917]">Tiếp cận đa thiết bị</span>
                  <span>Hỗ trợ đọc PDF, EPUB & nghe sách nói</span>
                </div>
                <div>
                  <span className="block font-medium text-[#1C1917]">Cộng đồng văn minh</span>
                  <span>Tuân thủ bộ 10 quy định minh bạch</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. CATEGORIES – Khám phá kho tàng tri thức */}
      <section id="danh-muc" className="py-16 lg:py-20 border-b border-[#E4DED3] bg-[#FBF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#234570]">
                03. Khám phá kho tàng tri thức
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1C1917]">
                Mở rộng hiểu biết qua từng lĩnh vực
              </h2>
              <p className="mt-3 text-base text-[#57534E] leading-relaxed">
                Hệ thống tài liệu được phân loại khoa học, giúp người đọc dễ dàng tìm kiếm và tiếp cận
                những nội dung phù hợp với nhu cầu học tập.
              </p>
            </div>

            {selectedCategoryId !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="self-start md:self-auto px-4 py-2 text-xs font-medium border border-[#234570] text-[#234570] hover:bg-[#234570] hover:text-white rounded-md transition-colors whitespace-nowrap"
              >
                Hiển thị tất cả lĩnh vực
              </button>
            )}
          </div>

          {/* 6 Primary Categories */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {primaryCategories.map((cat, idx) => {
              const isActive = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`text-left p-6 rounded-md border transition-all flex flex-col justify-between gap-4 ${
                    isActive
                      ? 'bg-[#234570] text-white border-[#234570] shadow-sm'
                      : 'bg-white text-[#1C1917] border-[#E4DED3] hover:border-[#234570]/50'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`font-mono tabular-nums ${
                          isActive ? 'text-white/75' : 'text-[#57534E]'
                        }`}
                      >
                        0{idx + 1} · Lĩnh vực trọng tâm
                      </span>
                      <span
                        className={`font-mono tabular-nums ${
                          isActive ? 'text-white/85' : 'text-[#234570]'
                        }`}
                      >
                        {cat.bookCount} đầu sách
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-semibold">{cat.name}</h3>
                    <p
                      className={`text-sm leading-relaxed ${
                        isActive ? 'text-white/85' : 'text-[#57534E]'
                      }`}
                    >
                      {cat.description}
                    </p>
                  </div>

                  <div
                    className={`pt-3 border-t text-xs font-medium flex items-center justify-between ${
                      isActive
                        ? 'border-white/20 text-white'
                        : 'border-[#F3EFE8] text-[#234570]'
                    }`}
                  >
                    <span>Lọc tài liệu thuộc lĩnh vực này</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* 6 Secondary Categories */}
          <div className="mt-8 pt-8 border-t border-[#E4DED3]">
            <p className="text-xs font-medium uppercase tracking-wider text-[#57534E] mb-4">
              Các danh mục bổ sung
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {secondaryCategories.map((cat) => {
                const isActive = selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`text-left p-4 rounded-md border transition-colors flex items-start justify-between gap-3 ${
                      isActive
                        ? 'bg-[#234570] text-white border-[#234570]'
                        : 'bg-[#F3EFE8]/70 text-[#1C1917] border-[#E4DED3] hover:bg-white hover:border-[#234570]/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold">{cat.name}</h3>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          isActive ? 'text-white/80' : 'text-[#57534E]'
                        }`}
                      >
                        {cat.description}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-mono tabular-nums shrink-0 ${
                        isActive ? 'text-white/90' : 'text-[#234570]'
                      }`}
                    >
                      {cat.bookCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
