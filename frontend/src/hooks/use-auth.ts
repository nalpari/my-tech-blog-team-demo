"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import type { AuthResponse, LoginRequest, SignupRequest } from "@/types";

export function useLogin() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  return useMutation<AuthResponse, Error, LoginRequest>({
    mutationFn: async (data) => {
      const res = await api.post("/auth/login", data);
      return res.data;
    },
    onSuccess: (data) => {
      login(data);
      router.push("/");
    },
  });
}

export function useSignup() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  return useMutation<AuthResponse, Error, SignupRequest>({
    mutationFn: async (data) => {
      const res = await api.post("/auth/signup", data);
      return res.data;
    },
    onSuccess: (data) => {
      login(data);
      router.push("/");
    },
  });
}
