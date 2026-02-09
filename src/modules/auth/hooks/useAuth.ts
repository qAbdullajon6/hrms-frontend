import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { changePassword, forgotPassword, getProfile, loginUser, refreshToken, registerUser, resetPassword, setPassword, updateMe, verify2FA } from "../service/authApi";
import type { ChangePass, ForgotPassword, LoginData, RegisterData, ResetPassword } from "../types/authTypes";
import {
  loginStart,
  loginSuccess,
  loginFailure,
  setProfile,
  refreshStart,
  refreshSuccess,
  refreshFailure,
  logout
} from "@/features/auth/authSlice";
import type { RootState } from "@/app/store";
import { useEffect } from "react";

export const useLogin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: LoginData) => loginUser(data),
    onMutate: () => {
      dispatch(loginStart());
    },
    onSuccess: (data) => {
      if (data && "requires2FA" in data && data.requires2FA) return;
      dispatch(loginSuccess(data as any));
      navigate("/");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Login failed";
      dispatch(loginFailure(message));
    },
  });
};

export const useVerify2FA = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: import("../types/authTypes").Verify2FAData) => verify2FA(data),
    onMutate: () => {
      dispatch(loginStart());
    },
    onSuccess: (data) => {
      dispatch(loginSuccess(data));
      navigate("/");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Kod noto'g'ri yoki muddati tugagan.";
      dispatch(loginFailure(message));
    },
  });
};

export const useProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
    enabled: !!localStorage.getItem('accessToken'), // Only run if token exists
    retry: (failureCount, error: any) => {
      // Don't retry on 401 errors
      if (error?.response?.status === 401) {
        return false;
      }
      return failureCount < 2;
    },
  });

  // React Query v5: onSuccess/onError removed. Handle side effects via effects.
  useEffect(() => {
    if (query.data) {
      dispatch(setProfile(query.data));
    }
  }, [dispatch, query.data]);

  useEffect(() => {
    const error: any = query.error;
    if (!error) return;

    // Don't navigate during login process
    const isLoggingIn = window.location.pathname === "/login";

    (async () => {
      if (error?.response?.status === 401) {
        try {
          dispatch(refreshStart());
          const { accessToken } = await refreshToken();
          dispatch(refreshSuccess(accessToken));
          queryClient.invalidateQueries({ queryKey: ["profile"] });
        } catch {
          dispatch(refreshFailure());
          if (!isLoggingIn) navigate("/login");
        }
        return;
      }

      if (!isLoggingIn) {
        dispatch(logout());
        navigate("/login");
      }
    })();
  }, [dispatch, navigate, query.error, queryClient]);

  return query;
};

export const useRefreshToken = () => {
  const dispatch = useDispatch();

  return useMutation({
    mutationFn: refreshToken,
    onMutate: () => {
      dispatch(refreshStart());
    },
    onSuccess: (data) => {
      dispatch(refreshSuccess(data.accessToken));
    },
    onError: () => {
      dispatch(refreshFailure());
    },
  });
};

export const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return () => {
    dispatch(logout());
    queryClient.clear();
    navigate('/login');
  };
};

export const useAuth = () => {
  return useSelector((state: RootState) => state.auth);
};

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: (data: ForgotPassword) => forgotPassword(data),
  });
};

export const useRestetPassword = () => {
  return useMutation({
    mutationFn: (data: ResetPassword) => resetPassword(data),
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: (data: ChangePass) => changePassword(data),
  });
};

export const useSetPassword = () => {
  return useMutation({
    mutationFn: (data: { token: string; newPassword: string }) => setPassword(data),
  });
};

export const useUpdateMe = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { twoFactorEnabled?: boolean; emailNotificationsEnabled?: boolean }) => updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: (data: RegisterData) => registerUser(data),
  });
};
