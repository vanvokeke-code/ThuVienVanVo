import {
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  RefreshCw,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { RegisteredUser, UserComplianceState } from '../types/library';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  currentUser: RegisteredUser | null;
  registeredUsers: RegisteredUser[];
  compliance: UserComplianceState;
  favoritesCount: number;
  bookmarksCount: number;
  onClose: () => void;
  onLoginSuccess: (user: RegisteredUser) => void;
  onRegisterSuccess: (user: RegisteredUser) => void;
  onLogout: () => void;
  onViewRegulations: () => void;
  onOpenShelf: () => void;
}

function generateCaptchaCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i += 1) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

function isValidPhone(val: string): boolean {
  const digits = val.replace(/[\s.-]/g, '');
  return /^(\+84|0)\d{8,10}$/.test(digits);
}

export function AuthModal({
  open,
  initialMode = 'login',
  currentUser,
  registeredUsers,
  compliance,
  favoritesCount,
  bookmarksCount,
  onClose,
  onLoginSuccess,
  onRegisterSuccess,
  onLogout,
  onViewRegulations,
  onOpenShelf,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register form state
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [readerGroup, setReaderGroup] = useState('Độc giả / Tự học');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptchaCode());
  const [captchaInput, setCaptchaInput] = useState('');
  const [acceptRules, setAcceptRules] = useState(false);
  const [regError, setRegError] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setLoginError('');
      setRegError('');
      setCaptchaCode(generateCaptchaCode());
      setCaptchaInput('');
    }
  }, [open, initialMode]);

  if (!open) return null;

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaCode());
    setCaptchaInput('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const raw = loginIdentifier.trim().toLowerCase();
    const cleanedPhone = raw.replace(/[\s.-]/g, '');

    const matched = registeredUsers.find((u) => {
      const uEmail = (u.email || '').toLowerCase();
      const uPhone = (u.phone || '').replace(/[\s.-]/g, '');
      const uName = (u.username || '').toLowerCase();
      return uName === raw || uEmail === raw || (uPhone !== '' && uPhone === cleanedPhone);
    });

    if (!matched) {
      setLoginError(
        'Không tìm thấy tài khoản khớp với tên đăng nhập, email hoặc số điện thoại này.'
      );
      return;
    }

    if (matched.password !== loginPassword) {
      setLoginError('Mật khẩu chưa chính xác. Vui lòng thử lại.');
      return;
    }

    setLoginPassword('');
    onLoginSuccess(matched);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    const trimmedUsername = username.trim();
    const trimmedName = fullName.trim() || trimmedUsername;
    const trimmedContact = contact.trim();

    if (!/^[a-zA-Z0-9._-]{3,24}$/.test(trimmedUsername)) {
      setRegError(
        'Tên đăng nhập cần từ 3–24 ký tự (chỉ gồm chữ cái không dấu, số, dấu chấm hoặc gạch dưới).'
      );
      return;
    }

    if (
      registeredUsers.some(
        (u) => (u.username || '').toLowerCase() === trimmedUsername.toLowerCase()
      )
    ) {
      setRegError('Tên đăng nhập này đã được sử dụng. Vui lòng chọn tên đăng nhập khác.');
      return;
    }

    const emailMatch = isValidEmail(trimmedContact);
    const phoneMatch = isValidPhone(trimmedContact);

    if (!emailMatch && !phoneMatch) {
      setRegError(
        'Vui lòng nhập Email hợp lệ (vd: ten@domain.vn) hoặc Số điện thoại Việt Nam hợp lệ (vd: 0912345678).'
      );
      return;
    }

    const normalizedContact = emailMatch
      ? trimmedContact.toLowerCase()
      : trimmedContact.replace(/[\s.-]/g, '');

    const duplicateContact = registeredUsers.some((u) => {
      if (emailMatch && u.email) {
        return u.email.toLowerCase() === normalizedContact;
      }
      if (phoneMatch && u.phone) {
        return u.phone.replace(/[\s.-]/g, '') === normalizedContact;
      }
      return false;
    });

    if (duplicateContact) {
      setRegError('Email hoặc số điện thoại này đã được đăng ký trước đó. Vui lòng đăng nhập.');
      return;
    }

    if (regPassword.length < 6) {
      setRegError('Mật khẩu cần có ít nhất 6 ký tự để bảo mật tài khoản.');
      return;
    }

    if (regPassword !== confirmPassword) {
      setRegError('Nhập lại mật khẩu chưa trùng khớp.');
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setRegError('Mã xác nhận không phải người máy chưa chính xác. Vui lòng nhập lại.');
      refreshCaptcha();
      return;
    }

    if (!acceptRules) {
      setRegError('Bạn cần đồng ý tuân thủ Nội quy Thư viện Văn Võ để hoàn tất đăng ký.');
      return;
    }

    const now = new Date();
    const stamp = `${String(now.getDate()).padStart(2, '0')}/${String(
      now.getMonth() + 1
    ).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newUser: RegisteredUser = {
      id: `user-${Date.now()}`,
      username: trimmedUsername,
      fullName: trimmedName,
      email: emailMatch ? normalizedContact : '',
      phone: phoneMatch ? normalizedContact : '',
      password: regPassword,
      readerGroup,
      createdAt: stamp,
      acceptedRulesAt: stamp,
      policyVersion: compliance.policyVersion,
    };

    setRegPassword('');
    setConfirmPassword('');
    setCaptchaInput('');
    onRegisterSuccess(newUser);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FBF9F5] border border-[#E4DED3] rounded-md max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4DED3] pb-4">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-[#234570] shrink-0" />
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#234570]">
                Thành viên Thư viện Văn Võ
              </p>
              <h3 className="font-serif text-xl font-bold text-[#1C1917]">
                {currentUser ? 'Hồ sơ tài khoản độc giả' : 'Đăng nhập & Đăng ký tài khoản'}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại tài khoản"
            className="p-1 text-[#57534E] hover:text-[#1C1917]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Logged-in Profile State */}
        {currentUser ? (
          <div className="space-y-5">
            <div className="bg-white border border-[#E4DED3] rounded-md p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-md bg-[#234570] text-white font-serif font-bold text-lg flex items-center justify-center shrink-0">
                  {currentUser.fullName
                    .split(/\s+/)
                    .slice(-2)
                    .map((w) => w[0]?.toUpperCase())
                    .join('')}
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-lg font-bold text-[#1C1917] truncate">
                    {currentUser.fullName}
                  </p>
                  <p className="text-xs text-[#57534E] truncate">
                    @{currentUser.username} · {currentUser.email || currentUser.phone}
                  </p>
                  <p className="text-xs font-medium text-[#234570] mt-0.5">
                    {currentUser.readerGroup}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E4DED3] grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#57534E] block">Ngày tham gia</span>
                  <span className="font-mono tabular-nums font-medium text-[#1C1917]">
                    {currentUser.createdAt}
                  </span>
                </div>
                <div>
                  <span className="text-[#57534E] block">Tủ cá nhân</span>
                  <span className="tabular-nums font-medium text-[#1C1917]">
                    {favoritesCount} sách yêu thích · {bookmarksCount} đánh dấu
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-sm text-xs text-emerald-950 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Đã xác nhận tuân thủ Nội quy Thư viện Văn Võ</span>
              </p>
              <p className="tabular-nums">
                Thời điểm xác nhận: <strong>{currentUser.acceptedRulesAt}</strong> · Phiên bản{' '}
                {currentUser.policyVersion}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4DED3]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenShelf();
                }}
                className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#234570] text-white hover:bg-[#193354] rounded-md transition-colors"
              >
                Mở tủ sách cá nhân
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium border border-[#D6CEC0] text-[#1C1917] hover:border-rose-700 hover:text-rose-800 rounded-md transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        ) : (
          /* Logged-out Tabs: Login & Register */
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE8] border border-[#E4DED3] rounded-md">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setLoginError('');
                }}
                className={`py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors ${
                  mode === 'login'
                    ? 'bg-[#234570] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setRegError('');
                  refreshCaptcha();
                }}
                className={`py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors ${
                  mode === 'register'
                    ? 'bg-[#234570] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Đăng ký tài khoản
              </button>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#1C1917] mb-1">
                    Tên đăng nhập / Email / Số điện thoại *
                  </label>
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="docgia_vanvo hoặc email / số điện thoại"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D6CEC0] rounded-sm focus:outline-none focus:border-[#234570]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1C1917] mb-1">
                    Mật khẩu *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Nhập mật khẩu của bạn"
                      className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-[#D6CEC0] rounded-sm focus:outline-none focus:border-[#234570]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917] p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 p-3 rounded-sm">
                    {loginError}
                  </p>
                )}

                <div className="bg-[#EEF2F7] border border-[#234570]/20 rounded-sm p-3 text-xs text-[#1C1917] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-medium text-[#234570]">Tài khoản trải nghiệm:</span>{' '}
                    <span className="font-mono">docgia_vanvo</span> ·{' '}
                    <span className="font-mono">vanvo2026</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginIdentifier('docgia_vanvo');
                      setLoginPassword('vanvo2026');
                      setLoginError('');
                    }}
                    className="text-xs font-medium text-[#234570] underline shrink-0"
                  >
                    Điền nhanh
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      refreshCaptcha();
                    }}
                    className="text-xs text-[#234570] hover:underline"
                  >
                    Chưa có tài khoản? Đăng ký ngay
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium text-white bg-[#234570] hover:bg-[#193354] rounded-md transition-colors"
                  >
                    Đăng nhập
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <p className="text-xs text-[#57534E]">
                  Vui lòng điền thông tin cơ bản và xác nhận mã bảo mật để tạo tài khoản thành viên Thư viện Văn Võ.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      Tên đăng nhập *
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="vd: nguyenvana"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEC0] rounded-sm focus:outline-none focus:border-[#234570]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      Họ và tên (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEC0] rounded-sm focus:outline-none focus:border-[#234570]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      Email hoặc Số điện thoại *
                    </label>
                    <input
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="email@domain.vn hoặc 0912345678"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEC0] rounded-sm focus:outline-none focus:border-[#234570]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      Đối tượng bạn đọc
                    </label>
                    <select
                      value={readerGroup}
                      onChange={(e) => setReaderGroup(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEC0] rounded-sm focus:outline-none focus:border-[#234570]"
                    >
                      <option value="Độc giả / Tự học">Độc giả / Tự học</option>
                      <option value="Học viên / Sinh viên">Học viên / Sinh viên</option>
                      <option value="Giảng viên / Nghiên cứu">Giảng viên / Nghiên cứu</option>
                      <option value="Cán bộ / Chiến sĩ">Cán bộ / Chiến sĩ</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      Mật khẩu * (tối thiểu 6 ký tự)
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••"
                        className="w-full px-3 py-2 pr-9 text-sm bg-white border border-[#D6CEC0] rounded-sm focus:outline-none focus:border-[#234570]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917] p-1"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      Nhập lại mật khẩu *
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6CEC0] rounded-sm focus:outline-none focus:border-[#234570]"
                    />
                  </div>
                </div>

                {/* Human Verification Code (Captcha) */}
                <div className="bg-white border border-[#E4DED3] rounded-sm p-3.5 space-y-2">
                  <label className="block text-xs font-medium text-[#1C1917]">
                    Mã xác nhận không phải người máy *
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="flex items-center justify-between gap-2 bg-[#F3EFE8] border border-[#D6CEC0] rounded-sm px-3 py-1.5 select-none">
                      <svg
                        viewBox="0 0 156 36"
                        className="w-36 h-8 shrink-0"
                        role="img"
                        aria-label={`Mã xác nhận ${captchaCode}`}
                      >
                        <line x1="6" y1="10" x2="150" y2="28" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
                        <line x1="12" y1="30" x2="144" y2="8" stroke="#CBD5E1" strokeWidth="1" />
                        {captchaCode.split('').map((ch, idx) => (
                          <text
                            key={`${ch}-${idx}`}
                            x={14 + idx * 22}
                            y={25 + (idx % 2 === 0 ? -1 : 2)}
                            fill="#234570"
                            fontFamily="JetBrains Mono, monospace"
                            fontWeight="700"
                            fontSize="19"
                            transform={`rotate(${idx % 2 === 0 ? -6 : 5} ${14 + idx * 22} 22)`}
                          >
                            {ch}
                          </text>
                        ))}
                      </svg>
                      <button
                        type="button"
                        onClick={refreshCaptcha}
                        title="Tạo mã mới"
                        aria-label="Làm mới mã xác nhận"
                        className="p-1.5 text-[#57534E] hover:text-[#234570] transition-colors"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>

                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                      placeholder="Nhập 6 ký tự trên"
                      className="flex-1 px-3 py-2 text-sm font-mono uppercase tracking-widest bg-[#FBF9F5] border border-[#D6CEC0] rounded-sm focus:outline-none focus:border-[#234570]"
                    />
                  </div>
                </div>

                {/* Integrated Compliance Acceptance on Registration */}
                <div className="bg-white border border-[#E4DED3] rounded-sm p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#234570]">
                      <ShieldCheck className="w-4 h-4" />
                      <span>XÁC NHẬN TUÂN THỦ NỘI QUY</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewRegulations();
                      }}
                      className="text-[11px] text-[#234570] underline"
                    >
                      Đọc toàn văn nội quy
                    </button>
                  </div>
                  <label className="flex items-start gap-2 cursor-pointer select-none text-xs font-medium text-[#1C1917]">
                    <input
                      type="checkbox"
                      checked={acceptRules}
                      onChange={(e) => setAcceptRules(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#234570]"
                    />
                    <span>Tôi đồng ý tuân thủ Nội quy Thư viện Văn Võ.</span>
                  </label>
                </div>

                {regError && (
                  <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 p-3 rounded-sm">
                    {regError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-xs text-[#234570] hover:underline"
                  >
                    Đã có tài khoản? Đăng nhập
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium text-white bg-[#234570] hover:bg-[#193354] rounded-md transition-colors"
                  >
                    Đăng ký tài khoản
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
