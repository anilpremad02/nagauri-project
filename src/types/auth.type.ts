
export interface SignupPayload {
  fullName: string;
  email: string;
  phone: string;
  referralCode?: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  email?: string;
  success?: boolean;
}

export interface LoginPayload {
  loginInput: string;
  password: string;
}





export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
 
  id: string;
  email: string;
  fullName: string;
  phone?: string;

  
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    user: AuthUser;
  };
}
