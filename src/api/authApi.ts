
import api from "./axios";
import type {
  LoginPayload,
  LoginRequest,
  LoginResponse,
  SignupPayload,
  RegisterResponse,
} from "../types/auth.type";

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
  data?: {
    email?: string;
  };
}

export interface ResendOtpResponse {
  success: boolean;
  message: string;
}

export const registerUser = async (
  payload: SignupPayload
): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>(
    "/users/register",
    payload
  );

  return response.data;
};

export const verifyRegistrationOtp = async (
  payload: VerifyOtpPayload
): Promise<VerifyOtpResponse> => {
  const response = await api.post<VerifyOtpResponse>(
    "/users/verify-registration-otp",
    payload
  );

  return response.data;
};

export const resendRegistrationOtp = async (
  email: string
): Promise<ResendOtpResponse> => {
  const response = await api.post<ResendOtpResponse>(
    "/users/resend-registration-otp",
    { email }
  );

  return response.data;
};

export const loginUser = async (
  payload: LoginPayload
): Promise<LoginResponse> => {
  const loginData: LoginRequest = {
    email: payload.loginInput,
    password: payload.password,
  };

  const response = await api.post<LoginResponse>(
    "/users/login",
    loginData
  );

  return response.data;
};
