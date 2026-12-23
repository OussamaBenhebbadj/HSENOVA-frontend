"use client";

import { useRef, useState } from "react";
import { Building2, Trash2, Upload } from "lucide-react";
import Button from "@/src/components/ui/Button";
import { useToast } from "@/src/components/providers/ToastProvider";
import { errorMessage } from "@/src/lib/api";
import { removeCompanyLogo, uploadCompanyLogo } from "../api";

const MAX_BYTES = 500 * 1024;
const MIN_SIZE = 256;
const ACCEPTED = ["image/png", "image/svg+xml"];

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Impossible de lire le fichier."));
    reader.readAsDataURL(file);
  });
}

function imageSize(dataUrl: string) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error("Image invalide."));
    img.src = dataUrl;
  });
}

interface Props {
  logoUrl: string | null;
  onChange: (logoUrl: string | null) => void;
}

export default function LogoUploader({ logoUrl, onChange }: Props) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    try {
      if (!ACCEPTED.includes(file.type)) throw new Error("Use a PNG or SVG file.");
      if (file.size > MAX_BYTES) throw new Error("The logo must be smaller than 500 KB.");

      const dataUrl = await readAsDataUrl(file);
      if (file.type === "image/png") {
        const { width, height } = await imageSize(dataUrl);
        if (width < MIN_SIZE || height < MIN_SIZE) {
          throw new Error(`The logo must be at least ${MIN_SIZE}×${MIN_SIZE}px (yours: ${width}×${height}).`);
        }
      }

      setBusy(true);
      const { logoUrl: saved, message } = await uploadCompanyLogo(dataUrl);
      onChange(saved);
      toast.success(message);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove() {
    setBusy(true);
    try {
      toast.success((await removeCompanyLogo()).message);
      onChange(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-start gap-4">
      <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-white/60">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="Company logo" className="h-full w-full object-contain" />
        ) : (
          <Building2 size={28} className="text-white" />
        )}
      </div>
      <div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={busy}
            icon={<Upload size={16} />}
            onClick={() => inputRef.current?.click()}
            className="h-10 border-white/60 px-5 font-normal"
          >
            Upload logo
          </Button>
          {logoUrl && (
            <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} onClick={remove} disabled={busy} className="h-10 text-[#FF4D4D]">
              Remove
            </Button>
          )}
        </div>
        <p className="mt-2 font-secondary text-xs text-white">PNG or SVG, at least 256×256px.</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
