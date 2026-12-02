import heroThumbnail from "@/assets/hero.png";
import type { Job, CreateJobInput } from "@/types/job";
import type { ClipItem } from "@/features/project-detail/types";

// Sample royalty-free fallback video for preview playback
export const SAMPLE_VIDEO_FALLBACK =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

const initialClips: ClipItem[] = [
  {
    id: "clip-1",
    title: "Momen Paling Emosional & Menegangkan",
    score: 9.2,
    startFormatted: "01:15",
    endFormatted: "01:52",
    durationFormatted: "00:37 duration",
    currentTimeFormatted: "00:00",
    totalTimeFormatted: "00:37",
    reason:
      "Klimaks percakapan dengan nada suara tinggi dan ekspresi emosi yang kuat.",
    thumbnailUrl: heroThumbnail,
    videoUrl: SAMPLE_VIDEO_FALLBACK,
  },
  {
    id: "clip-2",
    title: "Penjelasan Solusi Inti",
    score: 8.7,
    startFormatted: "03:40",
    endFormatted: "04:18",
    durationFormatted: "00:38 duration",
    currentTimeFormatted: "00:00",
    totalTimeFormatted: "00:38",
    reason:
      "Pemaparan poin utama yang padat, jelas, dan sangat relevan untuk audiens singkat.",
    thumbnailUrl: heroThumbnail,
    videoUrl: SAMPLE_VIDEO_FALLBACK,
  },
  {
    id: "clip-3",
    title: "Kesimpulan & Call to Action",
    score: 7.9,
    startFormatted: "07:10",
    endFormatted: "07:45",
    durationFormatted: "00:35 duration",
    currentTimeFormatted: "00:00",
    totalTimeFormatted: "00:35",
    reason:
      "Penutup yang ringkas dan memberikan ajakan bertindak yang kuat.",
    thumbnailUrl: heroThumbnail,
    videoUrl: SAMPLE_VIDEO_FALLBACK,
  },
];

// Initial mock jobs in memory
const mockJobsStore: Job[] = [
  {
    id: "recent-1",
    title: "Kenapa Mereka Bersatu Sih_!!!",
    status: "done",
    progress: 100,
    createdAt: "2026-10-20",
    sourceType: "url",
    durationPreset: "medium",
    language: "auto",
    aspectRatio: "16:9",
    clips: initialClips,
  },
  {
    id: "recent-2",
    title: "Tips Coding Efektif dengan AI",
    status: "done",
    progress: 100,
    createdAt: "2026-10-18",
    sourceType: "file",
    durationPreset: "short",
    language: "id",
    aspectRatio: "9:16",
    clips: initialClips.slice(0, 2),
  },
  {
    id: "recent-3",
    title: "Podcast Seputar Teknologi #42",
    status: "running",
    progress: 48,
    createdAt: "2026-10-15",
    sourceType: "url",
    durationPreset: "long",
    language: "id",
    aspectRatio: "16:9",
    clips: [],
  },
];

// Map tracking progress update timestamps for running jobs
const jobCreatedTimestamps = new Map<string, number>();

export function getMockJobs(): Job[] {
  return [...mockJobsStore];
}

export function getMockJobById(id: string): Job | null {
  const job = mockJobsStore.find((j) => j.id === id);
  if (!job) {
    // If not found, return null or a fallback default
    return null;
  }

  // Simulate progress progression for queued / running jobs
  if (job.status === "queued" || job.status === "running") {
    const startTime = jobCreatedTimestamps.get(job.id) || Date.now();
    const elapsedSeconds = (Date.now() - startTime) / 1000;

    if (elapsedSeconds < 2) {
      job.status = "queued";
      job.progress = 0;
    } else if (elapsedSeconds < 5) {
      job.status = "running";
      job.progress = 30;
    } else if (elapsedSeconds < 8) {
      job.status = "running";
      job.progress = 65;
    } else if (elapsedSeconds < 11) {
      job.status = "running";
      job.progress = 90;
    } else {
      job.status = "done";
      job.progress = 100;
      if (job.clips.length === 0) {
        job.clips = generateMockClips(job);
      }
    }
  }

  return { ...job };
}

function generateMockClips(job: Job): ClipItem[] {
  const videoSrc = job.previewUrl || SAMPLE_VIDEO_FALLBACK;
  return [
    {
      id: `${job.id}-clip-1`,
      title: `${job.title} - Highlight 1`,
      score: 8.9,
      startFormatted: "00:15",
      endFormatted: "00:48",
      durationFormatted: "00:33 duration",
      currentTimeFormatted: "00:00",
      totalTimeFormatted: "00:33",
      reason:
        "Momen terpenting dengan hook pembuka yang kuat dan dinamika percakapan menarik.",
      thumbnailUrl: heroThumbnail,
      videoUrl: videoSrc,
    },
    {
      id: `${job.id}-clip-2`,
      title: `${job.title} - Highlight 2`,
      score: 8.2,
      startFormatted: "01:20",
      endFormatted: "01:56",
      durationFormatted: "00:36 duration",
      currentTimeFormatted: "00:00",
      totalTimeFormatted: "00:36",
      reason:
        "Diskusi mendalam yang memberikan wawasan kunci secara ringkas.",
      thumbnailUrl: heroThumbnail,
      videoUrl: videoSrc,
    },
    {
      id: `${job.id}-clip-3`,
      title: `${job.title} - Highlight 3`,
      score: 7.5,
      startFormatted: "03:10",
      endFormatted: "03:42",
      durationFormatted: "00:32 duration",
      currentTimeFormatted: "00:00",
      totalTimeFormatted: "00:32",
      reason:
        "Closing statement yang padat dan persuasif untuk audiens.",
      thumbnailUrl: heroThumbnail,
      videoUrl: videoSrc,
    },
  ];
}

export function createMockJob(input: CreateJobInput): Job {
  const id = `clipze-${Math.random().toString(36).substring(2, 8)}`;
  const now = new Date().toISOString().split("T")[0];

  const isErrorTrigger =
    input.title.toLowerCase().includes("error") ||
    (input.url && input.url.toLowerCase().includes("error"));

  const newJob: Job = {
    id,
    title: input.title || "Video Baru Tanpa Judul",
    status: isErrorTrigger ? "error" : "queued",
    progress: 0,
    createdAt: now,
    sourceType: input.sourceType,
    sourceUrl: input.url,
    previewUrl: input.previewUrl,
    durationPreset: input.durationPreset,
    language: input.language,
    aspectRatio: input.aspectRatio,
    errorMessage: isErrorTrigger
      ? "Format video tidak didukung atau file mengalami kerusakan saat diunggah."
      : undefined,
    clips: [],
  };

  jobCreatedTimestamps.set(id, Date.now());
  mockJobsStore.unshift(newJob);

  return { ...newJob };
}
