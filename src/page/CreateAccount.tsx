import { useState } from "react";
import axios from "axios";
import { useFormik, type FormikErrors } from "formik";
import { Link, useNavigate } from "react-router-dom";
import logoImage from "../assets/images/loginpagelogo.png";
import { signupSchema, type SignupFormValues } from "../schemas/signupSchema";
import { registerUser } from "../api/authApi";
import { useAuthStore } from "../store/authstore";
import "./../styles/CreateAccount.css";

const initialValues: SignupFormValues = {
  fullName: "",
  email: "",
  phone: "",
  referralCode: "",
  password: "",
  confirmPassword: "",
  agree: false,
};

function CreateAccount() {
  const navigate = useNavigate();

  const setPendingVerificationEmail = useAuthStore(
    (state) => state.setPendingVerificationEmail
  );

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiError, setApiError] = useState("");

  const formik = useFormik<SignupFormValues>({
    initialValues,

    validate: (values) => {
      const result = signupSchema.safeParse(values);
      const errors: FormikErrors<SignupFormValues> = {};

      if (!result.success) {
        result.error.issues.forEach((issue) => {
          const field = issue.path[0];

          if (typeof field === "string" && field in initialValues) {
            if (!errors[field as keyof SignupFormValues]) {
              Object.assign(errors, { [field]: issue.message });
            }
          }
        });
      }

      return errors;
    },

    onSubmit: async (values, { setSubmitting }) => {
      setApiError("");

      try {
        const payload = {
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          referralCode: values.referralCode.trim(),
          password: values.password,
        };

        const response = await registerUser(payload);

        const verificationEmail = response.email ?? payload.email;

        setPendingVerificationEmail(verificationEmail);

        navigate("/otp-verify", {
          state: { email: verificationEmail },
        });
      } catch (error: unknown) {
        if (axios.isAxiosError<{ message?: string }>(error)) {
          setApiError(
            error.response?.data?.message ??
              error.message ??
              "Unable to create account. Please try again."
          );
        } else {
          setApiError("Something went wrong. Please try again.");
        }
      } finally {
        setSubmitting(false);
      }
    },
  });

  const hasError = (field: keyof SignupFormValues) =>
    Boolean(formik.touched[field] && formik.errors[field]);

  return (
    <div className="Page">
      <div className="create">
        <img src={logoImage} alt="logo" />

        <div className="form">
          <div className="createValue">
            <div className="line"></div>

            <div className="form">
              <form onSubmit={formik.handleSubmit} noValidate>
                <h2>Create Account</h2>

                <p className="description">
                  Join our exclusive circle of fine jewelry collectors.
                </p>

                <div className="grid">
                  <div className="fullname">
                    <label htmlFor="fullName">FULL NAME</label>

                    <input
                      type="text"
                      id="fullName"
                      placeholder="Enter Your Full Name"
                      aria-invalid={hasError("fullName")}
                      {...formik.getFieldProps("fullName")}
                    />

                    {hasError("fullName") && (
                      <p className="field-error">{formik.errors.fullName}</p>
                    )}
                  </div>

                  <div className="Email">
                    <label htmlFor="email">EMAIL ADDRESS</label>

                    <input
                      type="email"
                      id="email"
                      placeholder="Enter Your Email Address"
                      aria-invalid={hasError("email")}
                      {...formik.getFieldProps("email")}
                    />

                    {hasError("email") && (
                      <p className="field-error">{formik.errors.email}</p>
                    )}
                  </div>

                  <div className="mobile">
                    <label htmlFor="phone">MOBILE NO.</label>

                    <input
                      type="tel"
                      id="phone"
                      placeholder="Enter Your Mobile Number"
                      aria-invalid={hasError("phone")}
                      {...formik.getFieldProps("phone")}
                    />

                    {hasError("phone") && (
                      <p className="field-error">{formik.errors.phone}</p>
                    )}
                  </div>

                  <div className="referral">
                    <label htmlFor="referralCode">
                      REFERRAL CODE (OPTIONAL)
                    </label>

                    <input
                      type="text"
                      id="referralCode"
                      placeholder="Enter Referral Code"
                      aria-invalid={hasError("referralCode")}
                      {...formik.getFieldProps("referralCode")}
                    />

                    {hasError("referralCode") && (
                      <p className="field-error">
                        {formik.errors.referralCode}
                      </p>
                    )}
                  </div>

                  <div className="password">
                    <label htmlFor="password">PASSWORD</label>

                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        id="password"
                        placeholder="Password"
                        aria-invalid={hasError("password")}
                        {...formik.getFieldProps("password")}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        <i
                          className={`bi ${
                            showPassword ? "bi-eye-slash" : "bi-eye"
                          }`}
                        ></i>
                      </button>
                    </div>

                    {hasError("password") && (
                      <p className="field-error">{formik.errors.password}</p>
                    )}
                  </div>

                  <div className="confirmpass">
                    <label htmlFor="confirmPassword">
                      CONFIRM PASSWORD
                    </label>

                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        id="confirmPassword"
                        placeholder="Confirm Password"
                        aria-invalid={hasError("confirmPassword")}
                        {...formik.getFieldProps("confirmPassword")}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword((prev) => !prev)
                        }
                      >
                        <i
                          className={`bi ${
                            showConfirmPassword
                              ? "bi-eye-slash"
                              : "bi-eye"
                          }`}
                        ></i>
                      </button>
                    </div>

                    {hasError("confirmPassword") && (
                      <p className="field-error">
                        {formik.errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                <div className="agree">
                  <input
                    type="checkbox"
                    id="agree"
                    name="agree"
                    checked={formik.values.agree}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    aria-invalid={hasError("agree")}
                  />

                  <label htmlFor="agree">
                    I agree to the Terms of Service and Privacy Policy
                    including ethical sourcing standards.
                  </label>
                </div>

                {hasError("agree") && (
                  <p className="field-error">{formik.errors.agree}</p>
                )}

                {apiError && (
                  <p className="field-error api-error" role="alert">
                    {apiError}
                  </p>
                )}

                <button
                  type="submit"
                  className="accountCreate"
                  disabled={formik.isSubmitting}
                >
                  {formik.isSubmitting
                    ? "CREATING ACCOUNT..."
                    : "CREATE ACCOUNT"}
                </button>

                <p className="collection1">
                  <Link to="/collection">
                    <i className="bi bi-arrow-left-short"></i>
                    RETURN TO COLLECTIONS
                  </Link>
                </p>

                <p className="account">
                  Already have an account? <Link to="/login">Sign In</Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateAccount;
