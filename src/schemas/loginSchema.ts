
import * as Yup from "yup";

export const loginSchema = Yup.object({
  loginInput: Yup.string()
    .required("Email or mobile number is required")
    .test(
      "email-or-mobile",
      "Enter a valid email or mobile number",
      (value) => {
        if (!value) return false;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mobileRegex = /^[0-9]{10}$/;

        return (
          emailRegex.test(value) ||
          mobileRegex.test(value)
        );
      }
    ),

  password: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
});
