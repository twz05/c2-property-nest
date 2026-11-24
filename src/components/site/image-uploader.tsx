import { ChevronLeft, ChevronRight, ImagePlus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/property-images";

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
}

export function ImageUploader({ files, onChange, disabled }: Props) {
  const [previews, setPreviews] = useState<string[]>([]);

  const key = useMemo(() => files.map((f) => `${f.name}:${f.size}`).join("|"), [files]);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const valid: File[] = [];
    for (const file of incoming) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name} isn't a JPG, PNG, WebP or AVIF image.`);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name} is larger than 8MB.`);
        continue;
      }
      valid.push(file);
    }
    if (valid.length) onChange([...files, ...valid]);
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= files.length) return;
    const next = [...files];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    onChange(next);
  };

  return (
    <div>
      <label
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-secondary/40 p-8 text-center transition hover:border-primary/50"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!disabled) addFiles(e.dataTransfer.files);
        }}
      >
        <ImagePlus className="size-6 text-primary" />
        <span className="text-sm font-semibold">Add photos</span>
        <span className="text-xs text-muted-foreground">
          Drag and drop or browse. Add as many as you like. JPG, PNG, WebP or AVIF, up to 8MB each.
          The first photo is the main image.
        </span>
        <input
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {files.length > 0 ? (
        <>
          <p className="mt-3 text-xs text-muted-foreground">
            {files.length} photo{files.length === 1 ? "" : "s"} ready to upload
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {files.map((file, i) => (
              <li key={`${file.name}-${i}`} className="panel overflow-hidden p-0">
                <div className="relative aspect-[4/3] bg-secondary">
                  {previews[i] ? (
                    <img src={previews[i]} alt="" className="size-full object-cover" />
                  ) : null}
                  {i === 0 ? (
                    <span className="absolute left-2 top-2 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                      Main
                    </span>
                  ) : null}
                  <button
                    type="button"
                    aria-label={`Remove photo ${i + 1}`}
                    onClick={() => onChange(files.filter((_, idx) => idx !== i))}
                    className="absolute right-2 top-2 rounded-md bg-background/90 p-1"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <div className="flex gap-1 p-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 flex-1 text-xs"
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                  >
                    <ChevronLeft className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 flex-1 text-xs"
                    disabled={i === files.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    <ChevronRight className="size-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
