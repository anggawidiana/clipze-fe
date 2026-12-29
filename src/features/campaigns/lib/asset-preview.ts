import { useEffect, useState } from "react";

/**
 * Creates an object URL for a newly selected image file and revokes it when
 * the file changes or the component unmounts.
 */
export function useObjectUrlPreview(file: File | null | undefined): string | null {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  return previewUrl;
}
