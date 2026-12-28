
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

export interface AuthMessageResponse {
  success: boolean;
  message: string;
}
export interface VerifyResetOptResponse extends AuthMessageResponse{

  data?: {
    resetToken?: string;
  };
}


export interface ChangePasswordPayload {
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
  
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

export const forgotPassword = async (
  email:string
  
): Promise<AuthMessageResponse> => {
  const response = await api.post<AuthMessageResponse>(
    "/users/forgot-password",
     { email }
  );

  return response.data;
};

export const verifyResetOtp = async(
  payload: VerifyOtpPayload
): Promise<VerifyResetOptResponse> => {
  const response = await api.post<VerifyResetOptResponse>(
  "/users/verify-otp",
  payload
  );
  return response.data;
};

export const changePassword = async(
  payload: ChangePasswordPayload
): Promise<AuthMessageResponse> => {
  const response = await api.post<AuthMessageResponse>(
    "/users/change-password",
    payload
  );
  return response.data;
};