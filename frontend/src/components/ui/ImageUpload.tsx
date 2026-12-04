import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { api, getErrorMessage } from "../../lib/api";
import type { ApiResponse, StoredImage } from "../../types/api";

export function ImageUpload({
  value,
  onChange,
  label = "Upload image",
  aspect = "aspect-video",
}: {
  value?: string | null;
  onChange: (url: string) => void;
  label?: string;
  aspect?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File) => {
    setError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await api.post<ApiResponse<StoredImage>>("/admin/uploads", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange(response.data.data.url);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-300 hover:text-red-200"
          >
            <X className="h-3.5 w-3.5" /> Remove
          </button>
        ) : null}
      </div>
      <div
        className={`relative flex ${aspect} w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/15 bg-ink/50`}
      >
        {value ? (
          <img src={value} alt="Upload preview" className="h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-xs text-muted transition hover:bg-white/[0.03] hover:text-white"
            disabled={uploading}
          >
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
            {uploading ? "Uploading…" : "Choose a JPEG, PNG, WebP or GIF (max 5 MB)"}
          </button>
        )}
      </div>
      <div className="flex items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/5 disabled:opacity-60"
        >
          {uploading ? "Uploading…" : value ? "Replace image" : "Select image"}
        </button>
        <input
          type="url"
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder="…or paste an image URL"
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-ink/70 px-3 py-1.5 text-xs text-white placeholder:text-muted/50 outline-none focus:border-primary"
        />
      </div>
      {error ? <p className="text-xs text-red-300">{error}</p> : null}
    </div>
  );
}
