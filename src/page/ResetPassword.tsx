import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import LogoImage from "../assets/images/loginpagelogo.png";
import { changePassword } from "../api/authApi";
import "../styles/ResetPassword.css";

export default function ResetPassWord() {
  const location = useLocation();
  const navigate = useNavigate();
  const resetToken = location.state?.resetToken;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  
  if (!resetToken) return <Navigate to="/forgot-password" replace />;

  const validate = () => {
    if (password.length < 8) return "Password must be at least 8 characters.";
    if (password !== confirmPassword) return "Passwords do not match.";
    return "";
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const message = validate();
    setError(message);
    if (message) return;

    setLoading(true);

    try {
      const response = await changePassword({
        resetToken,
        newPassword: password,
        confirmPassword,
      });

      if (response.success) {
        navigate("/login", { replace: true });
      } else {
        setError(response.message);
      }
    } catch {
      setError("Could not update password. Please request a new OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <img className="logo" src={LogoImage} alt="Nagauri Sringar" />

      <form className="card" onSubmit={handleSubmit}>
        <h2>Create New Password</h2>
        <p className="subtitle">Set a new password for your account</p>

        <div className="field">
          <label htmlFor="password">CREATE PASSWORD</label>
          <div className="input">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              aria-label="Toggle password"
              onClick={() => setShowPassword(!showPassword)}
            >
              <i className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
            </button>
          </div>
        </div>

        <div className="field">
          <label htmlFor="confirmPassword">CONFIRM PASSWORD</label>
          <div className="input">
            <input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm Password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button
              type="button"
              aria-label="Toggle confirm password"
              onClick={() => setShowConfirm(!showConfirm)}
            >
              <i className={showConfirm ? "bi bi-eye-slash" : "bi bi-eye"}></i>
            </button>
          </div>
        </div>

        {error && <p className="error" role="alert">{error}</p>}

        <button type="submit" className="submit" disabled={loading}>
          {loading ? "UPDATING..." : "UPDATE PASSWORD"}
        </button>
      </form>
    </div>
  );
}