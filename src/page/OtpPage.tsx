import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import LogoImage from "../assets/images/loginpagelogo.png";
import { forgotPassword, verifyResetOtp } from "../api/authApi";
import "../styles/OtpPage.css";

function OtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const email: string = location.state?.email ?? "";

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(15);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (timer === 0) return;
    const id = setTimeout(() => setTimer(timer - 1), 1000);
    return () => clearTimeout(id);
  }, [timer]);

  if (!email) return <Navigate to="/forgot-password" replace />;

  const verifyOtp = async (code: string) => {
    if (code.length !== 4 || loading) return;

    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await verifyResetOtp({ email, otp: code });
      const resetToken = response.data?.resetToken;

      if (response.success && resetToken) {
        navigate("/reset-password", { state: { resetToken } });
      } else {
        setError(response.message);
      }
    } catch {
      setError("Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (timer > 0 || resendLoading || loading) return;

    setResendLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await forgotPassword(email);

      if (response.success) {
        setOtp(["", "", "", ""]);
        setTimer(15);
        setSuccessMessage("A new code has been sent.");
      } else {
        setError(response.message);
      }
    } catch {
      setError("Could not resend the code. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const updated = [...otp];
    updated[index] = digit;

    setOtp(updated);
    setError("");
    setSuccessMessage("");

    if (digit && index < 3) inputRefs.current[index + 1]?.focus();
    if (updated.join("").length === 4) verifyOtp(updated.join(""));
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);

    setOtp([0, 1, 2, 3].map((i) => pasted[i] ?? ""));
    setError("");
    inputRefs.current[Math.min(pasted.length, 3)]?.focus();
    verifyOtp(pasted);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    verifyOtp(otp.join(""));
  };

  return (
    <div className="otp-page">
      <img className="otp-logo" src={LogoImage} alt="Nagauri Sringar" />

      <form className="otp-card" onSubmit={handleSubmit}>
        <h2>Verify Your Account</h2>
        <p className="otp-description">Enter the 4-digit code sent to {email}</p>

        <div className="otp-boxes">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${index + 1}`}
              value={digit}
              disabled={loading || resendLoading}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
            />
          ))}
        </div>

        {error && <p className="otp-error" role="alert">{error}</p>}
        {successMessage && <p className="otp-success">{successMessage}</p>}

        <button
          type="submit"
          className="otp-verify"
          disabled={loading || resendLoading || otp.join("").length !== 4}
        >
          {loading ? "VERIFYING..." : "VERIFY & PROCEED"}
        </button>

        <div className="otp-resend">
          {timer > 0 ? (
            <span>
              Resend code in <strong>00:{String(timer).padStart(2, "0")}</strong>
            </span>
          ) : (
            <button type="button" onClick={handleResendOtp} disabled={resendLoading || loading}>
              {resendLoading ? "SENDING..." : "RESEND CODE"}
            </button>
          )}
        </div>


      </form>
    </div>
  );
}

export default OtpPage;