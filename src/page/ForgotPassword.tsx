import { Link, useNavigate } from "react-router-dom";
import LogoImage from "./../assets/images/loginpagelogo.png";


import "./../styles/ForgotPassword.css";
import { useState, type FormEvent } from "react";
import { forgotPassword } from "../api/authApi";

function ForgotPassword() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await forgotPassword(email.trim());

      if (response.success) {
        navigate("/forgot-otp", { state: { email: email.trim() } });
      } else {
        setError(response.message);
      }
    } catch {
      setError("Could not send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="Page">
        <div className="forgot">
            <img src={LogoImage} alt="logo" />
            <div className="forgotValue">
                <div className="line"></div>
                <div className="form">
                <form onSubmit={handleSubmit}>
                    <h2>Reset Your Password</h2>
                    <p className="description">Enter your registered email or mobile number and we'll send you OTP to reset your password.</p>
                    <div className="email">
                        <label htmlFor="">EMAIL OR MOBILE NUMBER</label>
                    <input id="email" type="text" placeholder="Enter Email or 10-digit Mobile Number" name="loginInput" value={email} required 
                    onChange={(e) => setEmail(e.target.value)}/>
                    </div>
                  {error && <p className="np-error" role="alert">{error}</p>}
                    <div className="buttons">
                    <button type="submit" className="np-submit" disabled={loading}>
                        {loading ? "SENDING ..." : "SEND OTP"}
                    </button>
                    <div className="login1">
                        <Link to="/login">Back to Login?</Link>
                    </div>
                    </div>
                </form>
                </div>
            </div>
        </div>
    </div>
  )
}

export default ForgotPassword