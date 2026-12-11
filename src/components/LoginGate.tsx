import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, User } from 'lucide-react';

interface LoginGateProps {
  onLogin: (learnerName: string) => void;
}

const VALID_ACCESS_CODE = 'FAS252005';

export const LoginGate: React.FC<LoginGateProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanCode = code.trim().toUpperCase();

    if (!cleanName) {
      setError('من فضلك أدخل اسمك الكامل للمتابعة.');
      return;
    }

    if (cleanCode !== VALID_ACCESS_CODE) {
      setError('كود الدخول غير صحيح. تأكد من كتابة الكود الخاص بالمنصة بشكل صحيح.');
      return;
    }

    setError(null);
    onLogin(cleanName);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-[460px] bg-white rounded-3xl border border-slate-200 p-7 sm:p-9 shadow-sm">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          {!logoError ? (
            <img
              src="/assets/aistudio/Gemini_Generated_Image_446vc9446vc9446v_45811952.jpg"
              alt="Fasla"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="w-20 h-20 rounded-2xl object-cover shadow-sm mb-4"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-[#0E3168] text-white font-en text-3xl font-extrabold flex items-center justify-center mb-4">
              F
            </div>
          )}

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0E3168]">
            مرحباً بك في <span className="font-en">Fasla</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            بوابة الدخول — الفصل الثاني: التواصل اليومي (A1 مبتدئ)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="learner-name" className="block text-sm font-bold text-[#0F1E3A] mb-1.5">
              الاسم الكامل
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="learner-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="اكتب اسمك هنا..."
                className="w-full h-12 pr-10 pl-4 rounded-xl border-2 border-slate-200 focus:border-[#1768E5] focus:outline-none text-sm sm:text-base font-medium text-[#0F1E3A] bg-white transition-colors"
                autoComplete="name"
              />
            </div>
          </div>

          <div>
            <label htmlFor="access-code" className="block text-sm font-bold text-[#0F1E3A] mb-1.5">
              كود الدخول
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="access-code"
                type="text"
                dir="ltr"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="أدخل كود الدخول..."
                className="w-full h-12 pr-10 pl-4 rounded-xl border-2 border-slate-200 focus:border-[#1768E5] focus:outline-none font-en text-base font-semibold tracking-wider text-[#0F1E3A] bg-white transition-colors text-left"
                autoComplete="off"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold flex items-center gap-2"
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#1768E5] hover:bg-[#0E54C4] text-white font-bold text-base transition-colors flex items-center justify-center gap-2 shadow-xs mt-2"
          >
            <span>دخول وبدء التعلّم</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          سيتم حفظ درجاتك طوال الدروس الستة وإرسال التقرير النهائي في نهاية الوحدة.
        </p>
      </div>
    </div>
  );
};
