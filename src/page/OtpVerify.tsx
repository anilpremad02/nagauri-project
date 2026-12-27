
import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import LogoImage from "../assets/images/loginpagelogo.png";
import "../styles/OtpVerify.css";
import {
  verifyRegistrationOtp,
  resendRegistrationOtp,
} from "../api/authApi";

export default function OtpVerify() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(15);
  const [resendLoading, setResendLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const submitted = useRef(false);

  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const verifyOtp = async (value: string) => {
    if (submitted.current || value.length !== 4) return;

    submitted.current = true;
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await verifyRegistrationOtp({
        email,
        otp: value,
      });

      if (response.success) {
        navigate("/login");
      } else {
        setError(response.message || "Invalid OTP. Please try again.");
        submitted.current = false;
        setOtp(["", "", "", ""]);
        inputRefs.current[0]?.focus();
      }
    } catch {
      setError("OTP verification failed. Please try again.");
      submitted.current = false;
      setOtp(["", "", "", ""]);
      inputRefs.current[0]?.focus();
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
      const response = await resendRegistrationOtp(email);

      if (response.success) {
        setOtp(["", "", "", ""]);
        setTimer(15);
        submitted.current = false;
        setSuccessMessage("A new OTP has been sent to your email.");
        inputRefs.current[0]?.focus();
      } else {
        setError(response.message || "Unable to resend OTP.");
      }
    } catch (error: any) {
      setError(
        error.response?.data?.message ||
          "Failed to resend OTP. Please try again."
      );
    } finally {
      setResendLoading(false);
    }
  };

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);

    const updatedOtp = [...otp];
    updatedOtp[index] = digit;

    setOtp(updatedOtp);
    setError("");
    setSuccessMessage("");

    if (digit && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    const completeOtp = updatedOtp.join("");

    if (completeOtp.length === 4) {
      verifyOtp(completeOtp);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const pastedOtp = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);

    const updatedOtp = [
      pastedOtp[0] || "",
      pastedOtp[1] || "",
      pastedOtp[2] || "",
      pastedOtp[3] || "",
    ];

    setOtp(updatedOtp);

    if (pastedOtp.length === 4) {
      inputRefs.current[3]?.focus();
      verifyOtp(pastedOtp);
    } else {
      inputRefs.current[pastedOtp.length]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyOtp(otp.join(""));
  };

  return (
    <div className="Page">
      <div className="otp">
        <img src={LogoImage} alt="logo" />

        <div className="otpValue">
          <div className="line"></div>

          <div className="form1">
            <form onSubmit={handleSubmit}>
              <h2>Verify Your Email</h2>

              <p className="description">
                A 4-digit OTP has been sent to
              </p>

              <p className="email">{email}</p>

              <div className="otpnum">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={
                      index === 0 ? "one-time-code" : "off"
                    }
                    className="otp-n"
                    maxLength={1}
                    value={digit}
                    disabled={loading || resendLoading}
                    onChange={(e) =>
                      handleChange(index, e.target.value)
                    }
                    onKeyDown={(e) =>
                      handleKeyDown(index, e)
                    }
                    onPaste={handlePaste}
                  />
                ))}
              </div>

              {error && (
                <p className="otp-error">{error}</p>
              )}

              {successMessage && (
                <p className="otp-success">{successMessage}</p>
              )}

              <div className="buttons">
                <button
                  type="submit"
                  className="verify"
                  disabled={
                    loading ||
                    resendLoading ||
                    otp.join("").length !== 4
                  }
                >
                  {loading ? "VERIFYING..." : "VERIFY & PROCEED"}
                </button>

                <div className="code">
                  <p className="resendTimer">
                    {timer > 0 ? (
                      <span>
                        Resend code in{" "}
                        <strong>
                          00:{String(timer).padStart(2, "0")}
                        </strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="resendBtn"
                        onClick={handleResendOtp}
                        disabled={resendLoading || loading}
                      >
                        {resendLoading
                          ? "SENDING..."
                          : "RESEND CODE"}
                      </button>
                    )}
                  </p>

                  <p className="register">
                    <a href="/create-account">
                      <i className="bi bi-arrow-left"></i>
                      Back to Register
                    </a>
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
