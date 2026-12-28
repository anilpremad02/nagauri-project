import LogoImage from "./../assets/images/loginpagelogo.png";


import "./../styles/ForgotPassword.css";

function ForgotPassword() {
    
  return (
    <div className="Page">
        <div className="forgot">
            <img src={LogoImage} alt="logo" />
            <div className="forgotValue">
                <div className="line"></div>
                <div className="form">
                <form onSubmit={(e) => e.preventDefault()}>
                    <h2>Reset Your Password</h2>
                    <p className="description">Enter your registered email or mobile number and we'll send you OTP to reset your password.</p>
                    <div className="email">
                        <label htmlFor="">EMAIL OR MOBILE NUMBER</label>
                    <input type="text" placeholder="Enter Email or 10-digit Mobile Number" name="loginInput" />
                    </div>
                    <div className="buttons">
                    <button type="submit" className="Btna">SEND OTP</button>
                    <div className="login1">
                        <a href="/login">Back to Login?</a>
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