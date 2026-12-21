"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { apiErrorMessage, uploadImage, type UploadPurpose } from "@/lib/api";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 3 * 1024 * 1024;

interface Props {
  label: string;
  purpose: UploadPurpose;
  value: string | null;
  onChange: (url: string | null) => void;
  error?: string;
  optional?: boolean;
}

export function ImageUploadField({ label, purpose, value, onChange, error, optional }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ACCEPTED.includes(file.type)) {
      toast.error("Use a JPEG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Image must be 3 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const result = await uploadImage(file, purpose);
      onChange(result.url);
      toast.success("Image uploaded.");
    } catch (uploadError) {
      toast.error(apiErrorMessage(uploadError));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {optional ? <span className="font-normal text-slate-400"> (optional)</span> : null}
      </Label>

      <div className="flex items-center gap-3">
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-cover" />
          ) : (
            <ImagePlus className="size-5" aria-hidden="true" />
          )}
        </div>

        <input ref={inputRef} type="file" accept={ACCEPTED.join(",")} className="sr-only" onChange={handleFile} aria-label={label} />
        <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>
          {uploading ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
          {uploading ? "Uploading..." : value ? "Replace" : "Choose image"}
        </Button>
        {value && !uploading ? (
          <Button type="button" variant="ghost" size="icon" aria-label="Remove image" onClick={() => onChange(null)}>
            <X className="size-4" />
          </Button>
        ) : null}
      </div>

      {error ? <p className="text-xs text-rose-600">{error}</p> : <p className="text-xs text-slate-500">JPEG, PNG or WebP, up to 3 MB.</p>}
    </div>
  );
}
