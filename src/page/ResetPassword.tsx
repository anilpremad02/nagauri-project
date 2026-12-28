import LogoImage from "../assets/images/loginpagelogo.png";
import "../styles/ResetPassword.css"

export default function ResetPassWord() {
  return (
    <div className="page">
      <img className="logo" src={LogoImage} alt="Nagauri Sringar" />

      <form className="card">
        <h2>Create New Password</h2>
        <p className="subtitle">Set a new password for your account</p>

        <div className="field">
          <label htmlFor="password">CREATE PASSWORD</label>
          <div className="input">
            <input id="password" type="password" placeholder="Password" />
            <button type="button" aria-label="Show password">
              <i className="bi bi-eye"></i>
            </button>
          </div>
        </div>

        <div className="field">
          <label htmlFor="confirmPassword">CONFIRM PASSWORD</label>
          <div className="input">
            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm Password"
            />
            <button type="button" aria-label="Show password">
              <i className="bi bi-eye"></i>
            </button>
          </div>
        </div>

        <button type="submit" className="submit">
          UPDATE PASSWORD
        </button>
      </form>
    </div>
  );
}