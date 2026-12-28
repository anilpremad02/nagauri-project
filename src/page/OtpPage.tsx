
import { Link } from "react-router-dom";
import LogoImage from "./../assets/images/loginpagelogo.png";


import "./../styles/OtpPage.css";



function OtpPage() {
    
  return (
     <div className="Page">
        <div className="otp">
            <img src={LogoImage} alt="logo" />
            <div className="otpValue">
                <div className="line"></div>
                <div className="form1">
                    
                    <form onSubmit={(e) => e.preventDefault()}>
                    <h2>Verify Your Account</h2>
                    <p className="description">Enter the 4-digit code sent to your mobile number</p>
                    <div className="otpnum">
                        <input type="text" id="otp-0"  className="otp-n" maxLength={1}/>
                        <input type="text" id="otp-1" className="otp-n" maxLength={1} />
                        <input type="text" id="otp-2" className="otp-n" maxLength={1}/>
                        <input type="text" id="otp-3" className="otp-n" maxLength={1}/>
                    </div>
                    
                    <div className="buttons">
                    <button type="submit" className="verify">
                      <Link to="/reset-password">
                      VERIFY & PROCEED</Link>  
                    </button>
                    <div className="code">
                        <p><a href="">RESEND CODE</a></p>
                    </div>
                    </div>
                </form>
                </div>
            </div>
        </div>
    </div>
  )
}

export default OtpPage