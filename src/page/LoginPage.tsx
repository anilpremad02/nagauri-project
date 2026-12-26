
import { useState } from "react";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import loginpagelogo from "../assets/images/loginpagelogo.png";
import "../styles/LoginPage.css";
import { loginSchema } from "../schemas/loginSchema";
import { loginUser } from "../api/authApi";
import { useAuthStore } from "../store/authstore";

function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");

  const formik = useFormik({
    initialValues: {
      loginInput: "",
      password: "",
    },

    validationSchema: loginSchema,

    onSubmit: async (values, { setSubmitting }) => {
      try {
        setApiError("");

        const response = await loginUser(values);

        if (response.success) {
          setAuth(
            response.data.accessToken,
            response.data.user
          );

          navigate("/dashboard");
        } else {
          setApiError(response.message);
        }
      } catch (error: unknown) {
        if (
          typeof error === "object" &&
          error !== null &&
          "response" in error
        ) {
          const apiResponse = error as {
            response?: {
              data?: {
                message?: string;
              };
            };
          };

          setApiError(
            apiResponse.response?.data?.message ||
              "Login failed. Please try again."
          );
        } else {
          setApiError("Something went wrong. Please try again.");
        }
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="Page">
      <div className="login">
        <img src={loginpagelogo} alt="logo" />

        <div className="loginValue">
          <div className="line"></div>

          <div className="form">
            <form onSubmit={formik.handleSubmit}>
              <h2>Welcome Back</h2>

              <p className="description">
                Please Enter Your Details to Access Your Account.
              </p>

              <div className="input">
                <label htmlFor="loginInput">
                  EMAIL OR MOBILE NUMBER
                </label>

                <input
                  type="text"
                  id="loginInput"
                  name="loginInput"
                  placeholder="Enter email or mobile number"
                  value={formik.values.loginInput}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />

                {formik.touched.loginInput &&
                  formik.errors.loginInput && (
                    <span>{formik.errors.loginInput}</span>
                  )}
              </div>

              <div className="password">
                <label htmlFor="password">PASSWORD</label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Password"
                    value={formik.values.password}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    <i
                      className={
                        showPassword
                          ? "bi bi-eye-slash"
                          : "bi bi-eye"
                      }
                    ></i>
                  </button>
                </div>

                {formik.touched.password &&
                  formik.errors.password && (
                    <span>{formik.errors.password}</span>
                  )}
              </div>

              <div className="forget">
                <a href="/resetpassword">
                  Forgot Password
                </a>
              </div>

              {apiError && (
                <p className="api-error">{apiError}</p>
              )}

              <button
                type="submit"
                className="SignIn"
                disabled={formik.isSubmitting}
              >
                {formik.isSubmitting ? "SIGNING IN..." : "SIGN IN"}
              </button>

              <p className="createAccount">
                Don't have an account?
                <a href="/create-account">
                  Create Account
                  <i className="bi bi-arrow-right-short"></i>
                </a>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
