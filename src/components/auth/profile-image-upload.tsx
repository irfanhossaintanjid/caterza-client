"use client";

import { CheckCircle2, UsersRound, X } from "lucide-react/dist/cjs/lucide-react.js";
import { ChangeEvent, useEffect, useState } from "react";
import { API_BASE_URL, readApiError } from "@/lib/auth-api";
import { authenticatedFetch } from "@/lib/authenticated-api";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const acceptedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

type ProfileImageUploadProps = {
  value: string;
  onChange: (imageUrl: string) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  onPendingChange?: (hasPendingUpload: boolean) => void;
  authenticated?: boolean;
};

export default function ProfileImageUpload({ value, onChange, onUploadingChange, onPendingChange, authenticated = false }: ProfileImageUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function setUploading(nextValue: boolean) {
    setIsUploading(nextValue);
    onUploadingChange?.(nextValue);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    setError("");

    if (!file) return;
    if (!acceptedTypes.has(file.type)) {
      const message = "Choose a JPG, JPEG, PNG, or WEBP image.";
      setError(message);
      showError(message);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      const message = "Profile photo must be 5 MB or smaller.";
      setError(message);
      showError(message);
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    onChange("");
    onPendingChange?.(true);
  }

  async function handleUpload() {
    if (!selectedFile || isUploading) return;

    setError("");
    setUploading(true);
    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const uploadUrl = `${API_BASE_URL}/api/uploads/profile-image`;
      const response = authenticated
        ? await authenticatedFetch(uploadUrl, { method: "POST", body: formData })
        : await fetch(uploadUrl, { method: "POST", body: formData, credentials: "include" });

      if (!response.ok) {
        throw new Error(await readApiError(response, "Profile photo upload failed. Please try again."));
      }

      const payload = await response.json() as { data?: { imageUrl?: string } };
      if (!payload.data?.imageUrl) {
        throw new Error("The upload response did not include an image URL.");
      }

      setSelectedFile(null);
      setPreviewUrl("");
      onChange(payload.data.imageUrl);
      onPendingChange?.(false);
      showSuccess("Profile photo uploaded successfully.");
    } catch (uploadError) {
      const message = getUserFacingError(uploadError, "Profile photo upload failed. Please try again.");
      setError(message);
      showError(message);
    } finally {
      setUploading(false);
    }
  }

  function handleRemove() {
    setSelectedFile(null);
    setPreviewUrl("");
    setError("");
    onChange("");
    onPendingChange?.(false);
  }

  const imageSource = previewUrl || value;

  return (
    <div className="rounded-xl border border-[#dcebe7] bg-[#f5fbf9] p-3 dark:border-[#2c655c] dark:bg-[#164c46]">
      <div className="flex flex-wrap items-center gap-3">
        <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border border-[#cce7df] bg-white text-[#0e766a] dark:border-[#39766c] dark:bg-[#1a544c] dark:text-[#9de5cc]">
          {imageSource ? <>
            {/* ImgBB returns the hosted URL at runtime, so this preview cannot use a static Next image import. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageSource} alt="Profile photo preview" className="size-full object-cover" />
          </> : <UsersRound size={19} />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="profile-image" className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#b9ddd3] bg-white px-2.5 py-2 text-[10px] font-bold text-[#0d6d62] transition hover:bg-[#e8f8f2] dark:border-[#39766c] dark:bg-[#1a544c] dark:text-[#a9edd8] dark:hover:bg-[#206158]">{imageSource ? "Change Photo" : "Choose Photo"}</label>
            <input id="profile-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="sr-only" />
            {selectedFile && <button type="button" onClick={handleUpload} disabled={isUploading} className="inline-flex items-center gap-1.5 rounded-md bg-[#145b59] px-2.5 py-2 text-[10px] font-bold text-white transition hover:bg-[#0c4947] disabled:cursor-not-allowed disabled:opacity-60">{isUploading ? "Uploading..." : "Upload Profile Photo"}</button>}
            {imageSource && !selectedFile && <button type="button" onClick={handleRemove} className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#a44747] hover:underline"><X size={12} /> Remove Photo</button>}
          </div>
          <p className="mt-1 text-[9px] leading-4 text-[#708c87] dark:text-[#afd4c8]">Upload a profile picture (JPG, PNG or WEBP). Maximum 5 MB.</p>
        </div>
      </div>
      {isUploading && <p className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold text-[#0e766a] dark:text-[#8ee1c4]"><span className="size-3 animate-spin rounded-full border-2 border-[#b7e9dc] border-t-[#0e766a]" /> Uploading securely to ImgBB...</p>}
      {value && !selectedFile && !isUploading && <p className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold text-[#2b846f] dark:text-[#9de5cc]"><CheckCircle2 size={13} /> Profile photo uploaded</p>}
      {error && <p role="alert" className="mt-2 text-[10px] font-semibold leading-4 text-[#a44747] dark:text-[#f2a9a9]">{error}</p>}
    </div>
  );
}
