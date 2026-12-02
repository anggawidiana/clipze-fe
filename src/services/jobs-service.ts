import type { Job, CreateJobInput } from "@/types/job";
import {
  getMockJobs,
  getMockJobById,
  createMockJob,
} from "./mock-jobs-data";

// By default we use mock mode so everything runs client-side with no backend needed
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

export const jobsService = {
  async getJobs(): Promise<Job[]> {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      return getMockJobs();
    }
    // Real backend call: const { data } = await apiClient.get<Job[]>("/jobs"); return data;
    return getMockJobs();
  },

  async getJobById(id: string): Promise<Job | null> {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 100));
      return getMockJobById(id);
    }
    // Real backend call: const { data } = await apiClient.get<Job>(`/jobs/${id}`); return data;
    return getMockJobById(id);
  },

  async createJob(input: CreateJobInput): Promise<Job> {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      return createMockJob(input);
    }
    // Real backend call: multipart/form-data upload via apiClient.post("/jobs", formData)
    return createMockJob(input);
  },

  downloadClip(jobId: string, clipId: string, title?: string) {
    const filename = `${title || clipId}.mp4`;
    // Create simulated file download
    const blob = new Blob(
      [
        `Simulated MP4 video content for Clipze Job ${jobId}, Clip ${clipId}\nFile: ${filename}`,
      ],
      { type: "video/mp4" }
    );
    const downloadUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(downloadUrl);
  },

  downloadAllClips(jobId: string) {
    const filename = `clipze-project-${jobId}-clips.zip`;
    const blob = new Blob(
      [`Simulated ZIP bundle for Clipze Project ${jobId}`],
      { type: "application/zip" }
    );
    const downloadUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(downloadUrl);
  },
};
