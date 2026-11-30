import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { meQueryKey } from "@/features/auth/auth-api";
import type { ProfileData } from "./profile-view";

export interface MyProfile extends ProfileData {
  id: number;
}

const profileKey = ["profile"] as const;

export function useMyProfile() {
  return useQuery({
    queryKey: profileKey,
    queryFn: () => api<{ user: MyProfile }>("/profile").then((r) => r.user),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: FormData) =>
      api<{ user: MyProfile }>("/profile", { method: "PATCH", body }),
    onSuccess: ({ user }) => {
      queryClient.setQueryData(profileKey, user);
      return queryClient.invalidateQueries({ queryKey: meQueryKey });
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { current_password: string; new_password: string }) =>
      api<void>("/profile/password", { method: "PATCH", body }),
  });
}
