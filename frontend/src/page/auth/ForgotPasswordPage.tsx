import React, { useRef, useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import {
  forgotPassword,
  verifyOtp,
  resetPassword,
} from "../../features/user/userSlice";
import { InputField } from "../../components/common/InputField";
import {
  Mail,
  KeyRound,
  Lock,
  ArrowLeft,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const ForgotPasswordPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loadingStatus, error } = useAppSelector((state) => state.user);

  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const resetToken = useRef<string | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [localError, setLocalError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (step === 2) {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [step]);

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return setLocalError("Vui lòng nhập email");

    const res = await dispatch(forgotPassword(email));
    if (forgotPassword.fulfilled.match(res)) {
      setLocalError(null);
      setStep(2);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;

    const newOtp = otp.split("");
    while (newOtp.length < 6) newOtp.push("");

    newOtp[index] = value;

    const newOtpString = newOtp.join("").slice(0, 6);
    setOtp(newOtpString);

    if (value !== "" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    setOtp(pastedData);

    if (pastedData.length > 0) {
      const focusIndex = Math.min(pastedData.length, 5);
      inputRefs.current[focusIndex]?.focus();
    }
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 6) return setLocalError("Mã OTP phải đủ 6 số");

    const res = await dispatch(verifyOtp({ email, otp }));
    if (verifyOtp.fulfilled.match(res)) {
      resetToken.current = res.payload.resetToken;
      setLocalError(null);
      setStep(3);
    }
  };

  const handleStep3 = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPassword || newPassword.length < 8) {
      return setLocalError("Mật khẩu tối thiểu 8 ký tự.");
    } else {
      if (!/[0-9]/.test(newPassword))
        return setLocalError("Cần ít nhất 1 chữ số.");
      else if (!/[a-z]/.test(newPassword))
        return setLocalError("Cần ít nhất 1 chữ thường.");
      else if (!/[A-Z]/.test(newPassword))
        return setLocalError("Cần ít nhất 1 chữ hoa.");
      else if (!/[^a-zA-Z0-9]/.test(newPassword))
        return setLocalError("Cần ký tự đặc biệt (!@#...).");
    }
    if (newPassword !== confirmPassword)
      return setLocalError("Mật khẩu không khớp");

    const res = await dispatch(
      resetPassword({ resetToken: resetToken.current, password: newPassword })
    );
    if (resetPassword.fulfilled.match(res)) {
      setSuccessMsg("Đổi mật khẩu thành công! Đang về trang đăng nhập...");
      setTimeout(() => navigate("/login"), 2000);
    }
  };

  const renderHeader = () => {
    if (step === 1)
      return {
        icon: <Mail className="w-8 h-8 text-white" />,
        title: "Quên mật khẩu",
        desc: "Nhập email để nhận mã xác thực.",
      };
    if (step === 2)
      return {
        icon: <KeyRound className="w-8 h-8 text-white" />,
        title: "Xác thực OTP",
        desc: `Mã đã gửi tới ${email}`,
      };
    return {
      icon: <Lock className="w-8 h-8 text-white" />,
      title: "Đặt lại mật khẩu",
      desc: "Nhập mật khẩu mới của bạn.",
    };
  };

  const headerInfo = renderHeader();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-green-600 p-6 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            {headerInfo.icon}
          </div>
          <h2 className="text-2xl font-bold text-white">{headerInfo.title}</h2>
          <p className="text-green-100 text-sm mt-2">{headerInfo.desc}</p>
        </div>

        {/* Body */}
        <div className="p-8">
          {(error || localError) && !successMsg && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
              <p className="text-sm text-red-700">{localError || error}</p>
            </div>
          )}
          {successMsg && (
            <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
              <p className="text-sm text-green-700">{successMsg}</p>
            </div>
          )}

          {/* FORM STEP 1  */}
          {step === 1 && (
            <form onSubmit={handleStep1} className="space-y-6">
              <InputField
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                name="email"
              />
              <button
                type="submit"
                disabled={loadingStatus === "loading"}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                {loadingStatus === "loading" ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Gửi mã OTP"
                )}
              </button>
            </form>
          )}

          {/* FORM STEP 2  */}
          {step === 2 && (
            <form onSubmit={handleStep2} className="space-y-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
                  Nhập mã 6 số
                </label>
                {/* Container cho 6 ô input */}
                <div
                  className="flex justify-between gap-2 px-2"
                  onPaste={handleOtpPaste}
                >
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <input
                      key={index}
                      ref={(el) => (inputRefs.current[index] = el)}
                      type="text"
                      maxLength={1}
                      value={otp[index] || ""}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-12 h-12 text-center text-xl font-bold text-gray-700 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all shadow-sm"
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loadingStatus === "loading"}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                {loadingStatus === "loading" ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Xác thực OTP"
                )}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtp("");
                  }}
                  className="text-sm text-green-600 hover:underline font-medium"
                >
                  Gửi lại mã?
                </button>
              </div>
            </form>
          )}

          {/* FORM STEP 3 */}
          {step === 3 && (
            <form onSubmit={handleStep3} className="space-y-5">
              <InputField
                label="Mật khẩu mới"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                name="newPassword"
              />
              <InputField
                label="Xác nhận mật khẩu"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                name="confirmPassword"
              />
              <button
                type="submit"
                disabled={loadingStatus === "loading" || !!successMsg}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                {loadingStatus === "loading" ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  "Đổi mật khẩu"
                )}
              </button>
            </form>
          )}

          {/* Footer */}
          <div className="mt-8 text-center border-t border-gray-100 pt-6">
            <Link
              to="/login"
              className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-green-600 transition"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
