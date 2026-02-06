export interface LoginData {
  email: string;
  password: string;
}
export interface ForgotPassword {
  email: string;
}
export interface ResetPassword {
  email: string;
  code: string;
}
export interface RegisterData {
  name: string;
  email: string;
  password: string;
}
export interface ChangePass {
  password: string;
  confirmPassword?: string;
  email: string;
  code: string
}

export interface AuthResMessage {
  message: string
}
export interface User {
  id: string;
  email: string;
  role?: "admin" | "employee";
  createdAt: string;
  updatedAt: string;

  // Flattened employee fields (from /auth/user/me)
  firstName?: string | null;
  lastName?: string | null;
  avatarUrl?: string | null;
  designation?: string | null;
  department?: { id: string; name: string } | null;

  // Full objects if needed
  account?: {
    id: string;
    employeeId: string;
    loginEmail: string;
    status: "pending" | "active" | "disabled";
    slackId?: string | null;
    skypeId?: string | null;
    githubId?: string | null;
  } | null;
  employee?: any | null;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface ErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}
