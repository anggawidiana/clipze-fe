import axios from "axios";
import { apiClient, resolveApiUrl } from "@/lib/axios";
import type {
  ApiEnvelope,
  ApiMeta,
  CreateJobInput,
  DeleteJobResult,
  DurationPreset,
  JobDetail,
  JobSummary,
  SourcePreview,
} from "@/types/job";

const JOBS_PATH = "/jobs";
const MAX_PAGE_SIZE = 100;

const DURATION_SECONDS: Record<DurationPreset, number> = {
  short: 15,
  medium: 30,
  long: 60,
};

interface JobListPage {
  jobs: JobSummary[];
  meta: ApiMeta | null;
}

async function fetchJobsPage(page: number): Promise<JobListPage> {
  const { data } = await apiClient.get<ApiEnvelope<JobSummary[]>>(JOBS_PATH, {
    params: { page, limit: MAX_PAGE_SIZE },
  });

  return { jobs: data.data, meta: data.meta };
}

function buildJobRequest(input: CreateJobInput): {
  payload: FormData | Record<string, string | number>;
} {
  const campaignId = input.campaignId?.trim() || null;
  const options: Record<string, string | number> = {
    language: input.language,
    aspectRatio: input.aspectRatio,
    framingMode: input.framingMode,
    clipTemplate: input.clipTemplate,
    subtitlePreset: input.subtitlePreset,
  };

  if (campaignId) {
    options.campaignId = campaignId;
  } else {
    options.durationSeconds = DURATION_SECONDS[input.durationPreset];
  }

  if (input.sourceType === "file") {
    if (!input.file) {
      throw new Error("File video belum dipilih.");
    }

    const formData = new FormData();
    formData.append("file", input.file);
    for (const [key, value] of Object.entries(options)) {
      formData.append(key, String(value));
    }

    return { payload: formData };
  }

  if (!input.sourceUrl) {
    throw new Error("Link video belum diisi.");
  }

  return {
    payload: { sourceUrl: input.sourceUrl, ...options },
  };
}

function parseContentDispositionFileName(header: unknown): string | null {
  if (typeof header !== "string") {
    return null;
  }

  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (encoded?.[1]) {
    try {
      return decodeURIComponent(encoded[1]);
    } catch {
      return encoded[1];
    }
  }

  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain?.[1] ?? null;
}

function saveBlob(blob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}

async function normalizeBlobError(error: unknown): Promise<unknown> {
  if (!axios.isAxiosError(error) || !(error.response?.data instanceof Blob)) {
    return error;
  }

  try {
    const text = await error.response.data.text();
    const parsed: unknown = JSON.parse(text);
    (error.response as { data: unknown }).data = parsed;
  } catch {
    // Keep the original error when the response body is not JSON.
  }

  return error;
}

async function downloadFile(
  requestUrl: string,
  fallbackFileName: string,
): Promise<void> {
  try {
    const response = await apiClient.get<Blob>(requestUrl, {
      responseType: "blob",
    });
    const fileName =
      parseContentDispositionFileName(
        response.headers["content-disposition"],
      ) ?? fallbackFileName;

    saveBlob(response.data, fileName);
  } catch (error) {
    throw await normalizeBlobError(error);
  }
}

export const jobsService = {
  /** Retrieves every Job, following the backend pagination until the last page. */
  async getJobs(): Promise<JobSummary[]> {
    const firstPage = await fetchJobsPage(1);
    const jobs = [...firstPage.jobs];
    const totalPages =
      typeof firstPage.meta?.totalPages === "number"
        ? firstPage.meta.totalPages
        : 1;

    for (let page = 2; page <= totalPages; page += 1) {
      const nextPage = await fetchJobsPage(page);
      jobs.push(...nextPage.jobs);
    }

    return jobs;
  },

  async getJobById(id: string): Promise<JobDetail> {
    const { data } = await apiClient.get<ApiEnvelope<JobDetail>>(
      `${JOBS_PATH}/${encodeURIComponent(id)}`,
    );

    return data.data;
  },

  async getSourcePreview(sourceUrl: string): Promise<SourcePreview> {
    const { data } = await apiClient.post<ApiEnvelope<SourcePreview>>(
      `${JOBS_PATH}/source-preview`,
      { sourceUrl },
    );

    return data.data;
  },

  async createJob(input: CreateJobInput): Promise<JobDetail> {
    const { payload } = buildJobRequest(input);
    const { data } = await apiClient.post<ApiEnvelope<JobDetail>>(
      JOBS_PATH,
      payload,
    );

    return data.data;
  },

  /** Deletes a Job, its Clips, and its files. Running Jobs are rejected (409). */
  async deleteJob(id: string): Promise<string> {
    const { data } = await apiClient.delete<ApiEnvelope<DeleteJobResult>>(
      `${JOBS_PATH}/${encodeURIComponent(id)}`,
    );

    return data.data.id;
  },

  async downloadClip(
    downloadUrl: string,
    fallbackFileName: string,
  ): Promise<void> {
    const absoluteUrl = resolveApiUrl(downloadUrl);

    if (!absoluteUrl) {
      throw new Error("Link unduhan klip tidak tersedia.");
    }

    await downloadFile(absoluteUrl, fallbackFileName);
  },

  async downloadAllClips(jobId: string): Promise<void> {
    await downloadFile(
      `${JOBS_PATH}/${encodeURIComponent(jobId)}/download`,
      `job-${jobId}-clips.zip`,
    );
  },
};
