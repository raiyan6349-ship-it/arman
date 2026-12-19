import React, { useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import {
  Lock,
  LogIn,
  Mail,
  User as UserIcon,
  UserPlus,
  X,
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { Language } from '../lib/i18n';

interface AuthLampModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onSuccess: (message: string) => void;
}

type LampThemeId = 'ice' | 'violet' | 'emerald' | 'amber' | 'rose';

interface LampTheme {
  id: LampThemeId;
  label: string;
  labelBn: string;
  rimHex: string;
  beamTop: string;
  beamBottom: string;
  floorGlow: string;
  btnGradient: string;
  btnText: string;
  btnShadow: string;
  accentText: string;
  borderGlow: string;
  swatchHex: string;
}

const LAMP_THEMES: LampTheme[] = [
  {
    id: 'ice',
    label: 'Ice Glow',
    labelBn: 'আইস গ্লো',
    rimHex: '#DCE8FF',
    beamTop: 'rgba(219, 234, 254, 0.34)',
    beamBottom: 'rgba(147, 197, 253, 0.02)',
    floorGlow: 'rgba(191, 219, 254, 0.28)',
    btnGradient: 'linear-gradient(135deg, #F8FAFC 0%, #C7D7FE 100%)',
    btnText: '#0A1020',
    btnShadow: '0 10px 28px -6px rgba(191, 219, 254, 0.42)',
    accentText: '#BFDBFE',
    borderGlow: 'rgba(191, 219, 254, 0.32)',
    swatchHex: '#BFDBFE',
  },
  {
    id: 'violet',
    label: 'Royal Violet',
    labelBn: 'রয়্যাল ভায়োলেট',
    rimHex: '#DDD6FE',
    beamTop: 'rgba(167, 139, 250, 0.38)',
    beamBottom: 'rgba(109, 40, 217, 0.02)',
    floorGlow: 'rgba(139, 92, 246, 0.34)',
    btnGradient: 'linear-gradient(135deg, #C4B5FD 0%, #7C3AED 100%)',
    btnText: '#FFFFFF',
    btnShadow: '0 10px 28px -6px rgba(124, 58, 237, 0.58)',
    accentText: '#C4B5FD',
    borderGlow: 'rgba(167, 139, 250, 0.38)',
    swatchHex: '#8B5CF6',
  },
  {
    id: 'emerald',
    label: 'Emerald Pulse',
    labelBn: 'এমেরাল্ড পালস',
    rimHex: '#A7F3D0',
    beamTop: 'rgba(52, 211, 153, 0.34)',
    beamBottom: 'rgba(5, 150, 105, 0.02)',
    floorGlow: 'rgba(16, 185, 129, 0.3)',
    btnGradient: 'linear-gradient(135deg, #6EE7B7 0%, #059669 100%)',
    btnText: '#042F2E',
    btnShadow: '0 10px 28px -6px rgba(16, 185, 129, 0.52)',
    accentText: '#6EE7B7',
    borderGlow: 'rgba(52, 211, 153, 0.36)',
    swatchHex: '#10B981',
  },
  {
    id: 'amber',
    label: 'Warm Amber',
    labelBn: 'ওয়ার্ম অ্যাম্বার',
    rimHex: '#FDE68A',
    beamTop: 'rgba(251, 191, 36, 0.32)',
    beamBottom: 'rgba(217, 119, 6, 0.02)',
    floorGlow: 'rgba(245, 158, 11, 0.28)',
    btnGradient: 'linear-gradient(135deg, #FDE68A 0%, #F59E0B 100%)',
    btnText: '#1C1917',
    btnShadow: '0 10px 28px -6px rgba(245, 158, 11, 0.48)',
    accentText: '#FCD34D',
    borderGlow: 'rgba(251, 191, 36, 0.35)',
    swatchHex: '#F59E0B',
  },
  {
    id: 'rose',
    label: 'Rose Neon',
    labelBn: 'রোজ নিয়ন',
    rimHex: '#FECDD3',
    beamTop: 'rgba(251, 113, 133, 0.34)',
    beamBottom: 'rgba(225, 29, 72, 0.02)',
    floorGlow: 'rgba(244, 63, 94, 0.32)',
    btnGradient: 'linear-gradient(135deg, #FDA4AF 0%, #E11D48 100%)',
    btnText: '#FFFFFF',
    btnShadow: '0 10px 28px -6px rgba(225, 29, 72, 0.55)',
    accentText: '#FDA4AF',
    borderGlow: 'rgba(251, 113, 133, 0.36)',
    swatchHex: '#F43F5E',
  },
];

export const AuthLampModal: React.FC<AuthLampModalProps> = ({
  open,
  language,
  onClose,
  onGoogleSignIn,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [lampOn, setLampOn] = useState(true);
  const [themeIndex, setThemeIndex] = useState(0);
  const [cordKey, setCordKey] = useState(0);
  const [pullVec, setPullVec] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingCord, setIsDraggingCord] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    lastX: number;
    lastY: number;
    scaleX: number;
    scaleY: number;
    travel: number;
  } | null>(null);
  const springRafRef = useRef<number | null>(null);
  const pullVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastWheelRef = useRef<number>(0);

  pullVecRef.current = pullVec;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const theme = LAMP_THEMES[themeIndex];
  const isBn = language === 'bn';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (springRafRef.current !== null) cancelAnimationFrame(springRafRef.current);
    };
  }, []);

  if (!open) return null;

  const stopSpring = () => {
    if (springRafRef.current !== null) {
      cancelAnimationFrame(springRafRef.current);
      springRafRef.current = null;
    }
  };

  const animateSpringToRest = (startX: number, startY: number) => {
    stopSpring();
    let x = startX;
    let y = startY;
    let vx = 0;
    let vy = 0;
    const stiffness = 0.22;
    const damping = 0.72;

    const tick = () => {
      vx = (vx - x * stiffness) * damping;
      vy = (vy - y * stiffness) * damping;
      x += vx;
      y += vy;
      if (Math.abs(x) < 0.4 && Math.abs(y) < 0.4 && Math.abs(vx) < 0.4 && Math.abs(vy) < 0.4) {
        setPullVec({ x: 0, y: 0 });
        springRafRef.current = null;
        return;
      }
      setPullVec({ x, y });
      springRafRef.current = requestAnimationFrame(tick);
    };
    springRafRef.current = requestAnimationFrame(tick);
  };

  const stepLampColor = (delta = 1) => {
    setLampOn(true);
    setCordKey((k) => k + 1);
    setThemeIndex((i) => (i + delta + LAMP_THEMES.length) % LAMP_THEMES.length);
  };

  const handleCordPointerDown = (e: React.PointerEvent<SVGGElement>) => {
    e.preventDefault();
    e.stopPropagation();
    stopSpring();
    const rect = svgRef.current?.getBoundingClientRect();
    const scaleX = rect && rect.width > 0 ? 280 / rect.width : 1;
    const scaleY = rect && rect.height > 0 ? 340 / rect.height : 1;
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      scaleX,
      scaleY,
      travel: 0,
    };
    setIsDraggingCord(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCordPointerMove = (e: React.PointerEvent<SVGGElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const rawX = (e.clientX - start.clientX) * start.scaleX;
    const rawY = (e.clientY - start.clientY) * start.scaleY;

    // Allow free 360-degree movement anywhere around the lamp area
    const clampedX = Math.max(-135, Math.min(82, rawX));
    const clampedY = Math.max(-68, Math.min(126, rawY));
    setPullVec({ x: clampedX, y: clampedY });

    // Cycle colors dynamically as the user pulls/swings the bead around
    const stepDist = Math.hypot(e.clientX - start.lastX, e.clientY - start.lastY);
    start.travel += stepDist;
    start.lastX = e.clientX;
    start.lastY = e.clientY;
    if (start.travel >= 64) {
      start.travel = 0;
      setLampOn(true);
      setThemeIndex((i) => (i + 1) % LAMP_THEMES.length);
    }
  };

  const handleCordPointerUp = (e: React.PointerEvent<SVGGElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    const releaseVec = { ...pullVecRef.current };
    const totalMove = Math.hypot(releaseVec.x, releaseVec.y);
    dragStartRef.current = null;
    setIsDraggingCord(false);
    // Always change color on click/tap or release
    if (totalMove < 12) {
      setThemeIndex((i) => (i + 1) % LAMP_THEMES.length);
      animateSpringToRest(0, 26);
    } else {
      setThemeIndex((i) => (i + 1) % LAMP_THEMES.length);
      animateSpringToRest(releaseVec.x, releaseVec.y);
    }
  };

  const handleLampWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastWheelRef.current < 160) return;
    lastWheelRef.current = now;
    const dx = Math.abs(e.deltaX) > 1 ? Math.sign(e.deltaX) * 28 : 0;
    const dy = Math.abs(e.deltaY) > 1 ? Math.sign(e.deltaY) * 26 : 0;
    if (dx !== 0 || dy !== 0) {
      const forward = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY > 0 : e.deltaX > 0;
      setLampOn(true);
      setThemeIndex((i) => (i + (forward ? 1 : -1) + LAMP_THEMES.length) % LAMP_THEMES.length);
      animateSpringToRest(dx || (forward ? 18 : -18), dy || 18);
    }
  };

  const handleSwitchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setErrorMsg(null);
    setLampOn(true);
    setThemeIndex(nextMode === 'login' ? 1 : 0);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) return;
    setSubmitting(true);

    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim().slice(0, 80) });
        }
        onSuccess(isBn ? 'অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!' : 'Account created successfully.');
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
        onSuccess(isBn ? 'সফলভাবে সাইন ইন হয়েছে!' : 'Signed in successfully.');
      }
      onClose();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          isBn
            ? 'ইমেইল লগইন এখনো চালু করা হয়নি। নিচে Google বাটন দিয়ে সাইন ইন করুন।'
            : 'Email sign-in is not enabled yet. Please use Continue with Google below.'
        );
      } else if (code === 'auth/email-already-in-use') {
        setErrorMsg(
          isBn
            ? 'এই ইমেইলে আগেই অ্যাকাউন্ট আছে। Login ট্যাবে গিয়ে সাইন ইন করুন।'
            : 'An account already exists with this email. Try logging in.'
        );
      } else if (code === 'auth/weak-password') {
        setErrorMsg(
          isBn
            ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
            : 'Password must be at least 6 characters.'
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setErrorMsg(
          isBn
            ? 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।'
            : 'Incorrect email or password.'
        );
      } else {
        setErrorMsg(
          isBn
            ? 'সাইন ইন করা যায়নি। অনুগ্রহ করে Google দিয়ে চেষ্টা করুন।'
            : 'Could not complete request. Please try Continue with Google.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleClick = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onGoogleSignIn();
      if (auth.currentUser) {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#020408]/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'signup' ? 'Create Account' : 'Sign In'}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative w-full max-w-[880px] rounded-3xl overflow-hidden bg-[#05080F] border border-white/10 shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        style={{
          boxShadow: lampOn
            ? `0 32px 90px rgba(0,0,0,0.85), 0 0 80px -25px ${theme.floorGlow}`
            : '0 32px 90px rgba(0,0,0,0.9)',
          transition: 'box-shadow 0.45s ease',
        }}
      >
        {/* Ambient Studio Heading */}
        <div className="relative flex items-center justify-between px-6 sm:px-8 pt-6 pb-2 z-20">
          <div className="flex flex-col">
            <span
              className="font-display text-lg sm:text-xl font-bold tracking-tight transition-colors duration-300"
              style={{ color: lampOn ? theme.rimHex : '#94A3B8' }}
            >
              securebuy.bold
            </span>
            <span className="text-[11px] tracking-[0.22em] uppercase text-slate-500 mt-0.5">
              {isBn ? 'ডিজিটাল সাবস্ক্রিপশন স্টোর' : 'Digital Marketplace'}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Split Layout: Interactive Pull-Cord Desk Lamp + Glass Auth Card */}
        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-6 px-6 sm:px-8 pb-8 pt-2 items-center">
          {/* Left: Articulated Desk Lamp with Interactive Drag/Scroll Pull-Cord */}
          <div
            onWheel={handleLampWheel}
            className="md:col-span-5 relative flex flex-col items-center justify-center min-h-[260px] md:min-h-[410px] select-none touch-none"
          >
            {/* Soft back studio glow */}
            <div
              className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500"
              style={{
                opacity: lampOn ? 1 : 0,
                background: `radial-gradient(circle at 46% 36%, ${theme.floorGlow} 0%, transparent 68%)`,
              }}
            />

            <svg
              ref={svgRef}
              viewBox="0 0 280 340"
              className="relative w-full max-w-[260px] md:max-w-[290px] h-auto overflow-visible"
              role="img"
              aria-label="Interactive desk lamp with 360-degree color-changing pull cord"
            >
              <defs>
                <linearGradient id="lampBeamGrad" x1="0.5" y1="0" x2="0.5" y2="1">
                  <stop offset="0%" stopColor={theme.beamTop} />
                  <stop offset="100%" stopColor={theme.beamBottom} />
                </linearGradient>
                <radialGradient id="lampFloorGrad" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0%" stopColor={theme.floorGlow} />
                  <stop offset="100%" stopColor="rgba(0,0,0,0)" />
                </radialGradient>
                <linearGradient id="shadeBodyGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1E293B" />
                  <stop offset="65%" stopColor="#0F172A" />
                  <stop offset="100%" stopColor="#070B12" />
                </linearGradient>
              </defs>

              {/* Volumetric Light Cone */}
              <polygon
                points="84,96 204,96 266,296 14,296"
                fill="url(#lampBeamGrad)"
                style={{
                  opacity: lampOn ? 1 : 0,
                  transition: 'opacity 0.45s ease',
                }}
              />

              {/* Floor Light Puddle */}
              <ellipse
                cx="140"
                cy="298"
                rx="118"
                ry="24"
                fill="url(#lampFloorGrad)"
                style={{
                  opacity: lampOn ? 1 : 0,
                  transition: 'opacity 0.45s ease',
                }}
              />

              {/* Lamp Base */}
              <ellipse cx="136" cy="298" rx="64" ry="12" fill="#0E1420" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
              <ellipse cx="136" cy="295" rx="52" ry="8" fill="#151C2C" />
              {/* Base pivot ring */}
              <circle
                cx="136"
                cy="292"
                r="7.5"
                fill="#070B12"
                stroke={lampOn ? theme.rimHex : '#475569'}
                strokeWidth="2.2"
                style={{ transition: 'stroke 0.35s ease' }}
              />

              {/* Lower Arm */}
              <line x1="136" y1="290" x2="94" y2="196" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
              <line x1="136" y1="290" x2="94" y2="196" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" strokeLinecap="round" />

              {/* Upper Arm */}
              <line x1="94" y1="196" x2="146" y2="96" stroke="#1E293B" strokeWidth="8.5" strokeLinecap="round" />
              <line x1="94" y1="196" x2="146" y2="96" stroke="rgba(255,255,255,0.14)" strokeWidth="1.4" strokeLinecap="round" />

              {/* Mid Elbow Pivot Joint */}
              <circle
                cx="94"
                cy="196"
                r="9.5"
                fill="#070B12"
                stroke={lampOn ? theme.rimHex : '#475569'}
                strokeWidth="2.4"
                style={{ transition: 'stroke 0.35s ease' }}
              />
              <circle cx="94" cy="196" r="2.8" fill={lampOn ? theme.rimHex : '#475569'} />

              {/* Shade Mount Neck */}
              <circle
                cx="146"
                cy="96"
                r="6.5"
                fill="#070B12"
                stroke={lampOn ? theme.rimHex : '#475569'}
                strokeWidth="2"
              />

              {/* Lamp Dome Shade */}
              <path
                d="M78,94 C78,44 108,28 144,28 C180,28 210,44 210,94 Z"
                fill="url(#shadeBodyGrad)"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.2"
              />
              {/* Bottom Rim Glow Ring */}
              <ellipse
                cx="144"
                cy="96"
                rx="66"
                ry="11"
                fill={lampOn ? '#0F172A' : '#090D16'}
                stroke={lampOn ? theme.rimHex : '#334155'}
                strokeWidth="2.4"
                style={{ transition: 'stroke 0.35s ease' }}
              />
              {/* Bulb core glow */}
              <ellipse
                cx="144"
                cy="98"
                rx="22"
                ry="5"
                fill={lampOn ? theme.rimHex : '#1E293B'}
                style={{
                  filter: lampOn ? `drop-shadow(0 0 12px ${theme.rimHex})` : 'none',
                  transition: 'all 0.35s ease',
                }}
              />

              {/* Interactive 360° Free-Moving Pull-Cord Switch */}
              {(() => {
                const anchorX = 183;
                const anchorY = 98;
                const beadX = anchorX + pullVec.x;
                const beadY = 170 + pullVec.y;
                const ctrlX = anchorX + pullVec.x * 0.32;
                const ctrlY = anchorY + (beadY - anchorY) * 0.62;
                const cordPath = `M ${anchorX} ${anchorY} Q ${ctrlX} ${ctrlY} ${beadX} ${beadY}`;
                return (
                  <g
                    key={cordKey}
                    onPointerDown={handleCordPointerDown}
                    onPointerMove={handleCordPointerMove}
                    onPointerUp={handleCordPointerUp}
                    onPointerCancel={handleCordPointerUp}
                    className={isDraggingCord ? 'cursor-grabbing' : 'cursor-grab'}
                    role="button"
                    tabIndex={0}
                    aria-label="Drag cord in any direction or scroll to change lamp color"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        stepLampColor(1);
                        animateSpringToRest(16, 22);
                      }
                    }}
                  >
                    {/* Elastic curved cord */}
                    <path
                      d={cordPath}
                      fill="none"
                      stroke={lampOn ? theme.rimHex : '#64748B'}
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      style={{ transition: isDraggingCord ? 'none' : 'stroke 0.3s ease' }}
                    />
                    {/* Wide invisible hit target centered on the bead for effortless 360° grabbing */}
                    <circle cx={beadX} cy={beadY} r="26" fill="transparent" />
                    {/* Glowing pull bead handle */}
                    <circle
                      cx={beadX}
                      cy={beadY}
                      r={isDraggingCord ? 9.5 : 8}
                      fill="#070B12"
                      stroke={lampOn ? theme.rimHex : '#64748B'}
                      strokeWidth="2.6"
                      style={{
                        filter: lampOn
                          ? `drop-shadow(0 0 ${isDraggingCord ? 16 : 9}px ${theme.rimHex})`
                          : 'none',
                        transition: isDraggingCord ? 'none' : 'stroke 0.3s ease, filter 0.3s ease',
                      }}
                    />
                    <circle
                      cx={beadX}
                      cy={beadY}
                      r="2.6"
                      fill={lampOn ? theme.rimHex : '#475569'}
                    />
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* Right: Glassmorphic Login / Sign Up Card */}
          <div className="md:col-span-7 relative">
            <div
              className="rounded-2xl p-6 sm:p-7 bg-[#0B101B]/90 backdrop-blur-xl border transition-all duration-400"
              style={{
                borderColor: lampOn ? theme.borderGlow : 'rgba(255,255,255,0.1)',
                boxShadow: lampOn
                  ? `inset 0 1px 0 rgba(255,255,255,0.08), 0 20px 50px -15px ${theme.floorGlow}`
                  : 'inset 0 1px 0 rgba(255,255,255,0.05)',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium tracking-[0.2em] uppercase text-slate-400">
                  {isBn ? 'আপনার অ্যাকাউন্ট' : 'Your Space'}
                </span>
                <span
                  className="text-[11px] font-mono transition-colors duration-300"
                  style={{ color: lampOn ? theme.accentText : '#64748B' }}
                >
                  {lampOn ? (isBn ? theme.labelBn : theme.label) : isBn ? 'লাইট বন্ধ' : 'Light Off'}
                </span>
              </div>

              <h2 className="font-display text-3xl font-bold text-white tracking-tight mt-2">
                {mode === 'signup'
                  ? isBn
                    ? 'সাইন আপ'
                    : 'Sign Up'
                  : isBn
                  ? 'লগইন করুন'
                  : 'Welcome Back'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {mode === 'signup'
                  ? isBn
                    ? 'দ্রুত অর্ডার ও ট্র্যাকিংয়ের জন্য অ্যাকাউন্ট তৈরি করুন'
                    : 'Create an account to manage subscriptions & orders'
                  : isBn
                  ? 'আপনার অর্ডার ও লাইসেন্স দেখতে সাইন ইন করুন'
                  : 'Sign in to access orders, keys & saved plans'}
              </p>

              {/* Two Interactive Mode Tabs with Icons (Changes Lamp Color Too!) */}
              <div className="mt-5 flex items-center gap-6 border-b border-white/10">
                <button
                  type="button"
                  onClick={() => handleSwitchMode('login')}
                  className="inline-flex items-center gap-1.5 pb-2.5 text-sm font-medium border-b-2 transition-all duration-200 cursor-pointer"
                  style={{
                    color: mode === 'login' ? '#FFFFFF' : '#64748B',
                    borderColor: mode === 'login' ? theme.rimHex : 'transparent',
                  }}
                >
                  <LogIn className="w-4 h-4" />
                  {isBn ? 'লগইন' : 'Login'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('signup')}
                  className="inline-flex items-center gap-1.5 pb-2.5 text-sm font-medium border-b-2 transition-all duration-200 cursor-pointer"
                  style={{
                    color: mode === 'signup' ? '#FFFFFF' : '#64748B',
                    borderColor: mode === 'signup' ? theme.rimHex : 'transparent',
                  }}
                >
                  <UserPlus className="w-4 h-4" />
                  {isBn ? 'সাইন আপ' : 'Sign Up'}
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} className="mt-5 space-y-3.5">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      {isBn ? 'নাম' : 'Name'}
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={isBn ? 'আপনার নাম' : 'Your name'}
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/40 transition-colors"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    {isBn ? 'ইমেইল' : 'Email'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={isBn ? 'আপনার ইমেইল লিখুন' : 'Enter your email'}
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/40 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    {isBn ? 'পাসওয়ার্ড' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'signup'
                          ? isBn
                            ? 'পাসওয়ার্ড তৈরি করুন'
                            : 'Create password'
                          : isBn
                          ? 'পাসওয়ার্ড লিখুন'
                          : 'Enter password'
                      }
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/40 transition-colors"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 py-2.5 px-4 text-sm font-semibold rounded-xl transition-all duration-300 cursor-pointer disabled:opacity-60 hover:brightness-105"
                  style={{
                    background: lampOn ? theme.btnGradient : '#1E293B',
                    color: lampOn ? theme.btnText : '#CBD5E1',
                    boxShadow: lampOn ? theme.btnShadow : 'none',
                  }}
                >
                  {submitting
                    ? isBn
                      ? 'প্রসেস হচ্ছে...'
                      : 'Please wait...'
                    : mode === 'signup'
                    ? isBn
                      ? 'অ্যাকাউন্ট তৈরি করুন'
                      : 'Create Account'
                    : isBn
                    ? 'সাইন ইন করুন'
                    : 'Sign In'}
                </button>
              </form>

              <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wider text-slate-500">
                <span className="h-px flex-1 bg-white/10" />
                <span>{isBn ? 'অথবা' : 'Or continue with'}</span>
                <span className="h-px flex-1 bg-white/10" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleClick}
                className="w-full py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-white text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
                <span>{isBn ? 'Google দিয়ে এগিয়ে যান' : 'Continue with Google'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
