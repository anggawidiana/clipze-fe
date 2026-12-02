import {
  createContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

export interface SelectedVideoSource {
  type: "file" | "link";
  file?: File;
  previewUrl?: string;
  url?: string;
  title: string;
  sizeFormatted?: string;
}

export interface ProjectCreationContextValue {
  videoSource: SelectedVideoSource | null;
  setFileSource: (file: File) => void;
  setLinkSource: (url: string, title?: string) => void;
  clearSource: () => void;
}

export const ProjectCreationContext = createContext<
  ProjectCreationContextValue | undefined
>(undefined);

export function ProjectCreationProvider({ children }: { children: ReactNode }) {
  const [videoSource, setVideoSource] = useState<SelectedVideoSource | null>(
    null
  );

  const setFileSource = useCallback((file: File) => {
    // Generate browser object URL for preview
    const previewUrl = URL.createObjectURL(file);
    const megabytes = (file.size / (1024 * 1024)).toFixed(1).replace(/\.0$/, "");
    const title = file.name.replace(/\.[^/.]+$/, ""); // Strip file extension

    setVideoSource((previous) => {
      if (previous?.previewUrl) {
        URL.revokeObjectURL(previous.previewUrl);
      }

      return {
        type: "file",
        file,
        previewUrl,
        title: title || "Video File",
        sizeFormatted: `${megabytes} MB`,
      };
    });
  }, []);

  const setLinkSource = useCallback((url: string, title?: string) => {
    let derivedTitle = title;
    if (!derivedTitle) {
      try {
        const parsed = new URL(url);
        if (parsed.hostname.includes("youtube") || parsed.hostname.includes("youtu.be")) {
          derivedTitle = "YouTube Video";
        } else {
          derivedTitle = `Video dari ${parsed.hostname}`;
        }
      } catch {
        derivedTitle = "Video Publik";
      }
    }

    setVideoSource((previous) => {
      if (previous?.previewUrl) {
        URL.revokeObjectURL(previous.previewUrl);
      }

      return {
        type: "link",
        url,
        title: derivedTitle,
      };
    });
  }, []);

  const clearSource = useCallback(() => {
    setVideoSource((previous) => {
      if (previous?.previewUrl) {
        URL.revokeObjectURL(previous.previewUrl);
      }

      return null;
    });
  }, []);

  return (
    <ProjectCreationContext.Provider
      value={{
        videoSource,
        setFileSource,
        setLinkSource,
        clearSource,
      }}
    >
      {children}
    </ProjectCreationContext.Provider>
  );
}
