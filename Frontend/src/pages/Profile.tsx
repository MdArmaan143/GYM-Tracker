import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { useRef, useState } from "react";

export default function Profile() {
  const { user, refreshProfile, logout } = useAuth();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const onUpload = async () => {
    if (!inputRef.current || !inputRef.current.files || inputRef.current.files.length === 0) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("avatar", inputRef.current.files[0]);
      await api.post("/upload/avatar", form, { headers: { "Content-Type": "multipart/form-data" } });
      await refreshProfile();
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <div className="text-sm">Name: {user?.name}</div>
      <div className="text-sm">Email: {user?.email}</div>
      {user?.profile?.avatarUrl && (
        <img src={user.profile.avatarUrl} alt="avatar" className="w-24 h-24 rounded-full" />
      )}
      <div className="flex items-center gap-2">
        <input ref={inputRef} type="file" accept="image/*" />
        <Button onClick={onUpload} disabled={uploading}>{uploading ? "Uploading..." : "Upload Avatar"}</Button>
      </div>
      <Button variant="outline" onClick={logout}>Logout</Button>
    </div>
  );
}


