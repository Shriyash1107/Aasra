"use client";

import { useMemo, useState } from "react";

import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { ApiError } from "../../lib/api";

type DocKey = "gov_id_front" | "gov_id_back" | "license" | "rc" | "insurance" | "vehicle_photo" | "profile_photo";

type DocUploadState =
  | { kind: "empty" }
  | { kind: "selected"; file: File }
  | { kind: "error"; message: string };

type VerificationSubmitPayload = {
  // TODO: align with backend DTO when available
  gov_id_front?: File;
  gov_id_back?: File;
  license?: File;
  rc?: File;
  insurance?: File;
  vehicle_photo?: File;
  profile_photo?: File;
};

function DocUploadCard({
  title,
  description,
  state,
  onSelectFile,
  preview,
}: {
  title: string;
  description: string;
  state: DocUploadState;
  onSelectFile: (file: File) => void;
  preview?: string | null;
}) {
  const statusBadge =
    state.kind === "empty" ? (
      <Badge variant="outline" className="rounded-full">Pending</Badge>
    ) : state.kind === "selected" ? (
      <Badge variant="outline" className="rounded-full border-emerald-500/30 text-emerald-700 bg-emerald-500/10">Ready</Badge>
    ) : (
      <Badge variant="outline" className="rounded-full border-danger/40 text-danger bg-danger/10">Error</Badge>
    );

  return (
    <div className="rounded-3xl border border-border bg-card/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-text">{title}</div>
          <div className="mt-1 text-[12px] text-muted">{description}</div>
        </div>
        {statusBadge}
      </div>

      {state.kind === "selected" ? (
        <div className="mt-3 text-[12px] text-muted">Selected: {state.file.name}</div>
      ) : null}
      {state.kind === "error" ? <div className="mt-3 text-[12px] text-danger">{state.message}</div> : null}

      {preview ? (
        <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-background/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={`${title} preview`} className="h-28 w-full object-cover" />
        </div>
      ) : null}

      <label className="mt-3 inline-flex w-full cursor-pointer items-center justify-center rounded-2xl border border-border bg-background/30 px-4 py-3 text-sm font-semibold text-text hover:bg-background/50">
        <input
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            if (!file) return;
            onSelectFile(file);
          }}
        />
        {state.kind === "selected" ? "Replace" : "Upload"}
      </label>

      <div className="mt-2 text-[11px] text-muted">
        TODO: enforce backend-supported file types, sizes, and page limits.
      </div>
    </div>
  );
}

function buildPreviewFromFile(file: File) {
  if (file.type.startsWith("image/")) {
    return URL.createObjectURL(file);
  }
  return null;
}

export default function DriverVerificationPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [docs, setDocs] = useState<Record<DocKey, DocUploadState>>({
    gov_id_front: { kind: "empty" },
    gov_id_back: { kind: "empty" },
    license: { kind: "empty" },
    rc: { kind: "empty" },
    insurance: { kind: "empty" },
    vehicle_photo: { kind: "empty" },
    profile_photo: { kind: "empty" },
  });

  const [previews, setPreviews] = useState<Partial<Record<DocKey, string | null>>>({});

  const completeness = useMemo(() => {
    const required: DocKey[] = [
      "gov_id_front",
      "gov_id_back",
      "license",
      "rc",
      "insurance",
      "vehicle_photo",
      "profile_photo",
    ];
    const filled = required.filter((k) => docs[k].kind === "selected").length;
    return Math.round((filled / required.length) * 100);
  }, [docs]);

  const canSubmit = useMemo(() => {
    const required: DocKey[] = [
      "gov_id_front",
      "gov_id_back",
      "license",
      "rc",
      "insurance",
      "vehicle_photo",
      "profile_photo",
    ];
    return required.every((k) => docs[k].kind === "selected");
  }, [docs]);

  function setDocFile(key: DocKey, file: File) {
    setError(null);
    setSuccess(null);

    const preview = buildPreviewFromFile(file);
    setPreviews((p) => ({ ...p, [key]: preview }));
    setDocs((d) => ({ ...d, [key]: { kind: "selected", file } }));
  }

  async function onSubmit() {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // API requirement: POST /api/driver-verification/submit
      // File fields and form-data keys must match backend DTO.
      // TODO: align keys with backend DTO once available.
      const formData = new FormData();

      const requiredKeys: DocKey[] = [
        "gov_id_front",
        "gov_id_back",
        "license",
        "rc",
        "insurance",
        "vehicle_photo",
        "profile_photo",
      ];

      for (const key of requiredKeys) {
        const doc = docs[key];
        if (doc.kind !== "selected") continue;
        formData.append(key, doc.file);
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3000/api"}/driver-verification/submit`, {
        method: "POST",
        headers: {
          ...(typeof window !== "undefined" && localStorage.getItem("aasra_access_token")
            ? { Authorization: `Bearer ${localStorage.getItem("aasra_access_token")}` }
            : {}),
        },
        body: formData,
      });

      const contentType = res.headers.get("content-type") ?? "";
      const data = contentType.includes("application/json")
        ? await res.json().catch(() => null)
        : await res.text().catch(() => null);

      if (!res.ok) {
        const message =
          (data && typeof data === "object" && "message" in data && typeof (data as any).message === "string" &&
            (data as any).message) ||
          (typeof data === "string" && data) ||
          `Request failed (${res.status})`;
        throw new ApiError(message, res.status, data);
      }

      void res;
      void data;

      setSuccess("Verification submitted successfully.");
    } catch (e: unknown) {
      const msg = (() => {
        if (e instanceof ApiError) return e.message;
        if (e instanceof Error) return e.message;
        return "Failed to submit verification";
      })();
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-10 pt-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl border border-primary/20 bg-primary/10">🪪</div>
            <div>
              <h1 className="text-base font-bold text-text">Driver Verification</h1>
              <div className="mt-0.5 text-[12px] text-muted">Upload documents for approval</div>
            </div>
          </div>
        </div>
        <Badge variant="outline" className="rounded-full">{completeness}%</Badge>
      </header>

      {error ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      {success ? (
        <div className="mt-4 rounded-3xl border border-primary/40 bg-primary/10 p-3 text-sm text-text">
          {success}
        </div>
      ) : null}

      <div className="mt-4 grid gap-3">
        <section className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-sm font-semibold text-text">Government ID</div>
          <div className="mt-1 text-[12px] text-muted">Upload front and back for verification</div>
          <div className="mt-3 grid gap-3">
            <DocUploadCard
              title="Upload Front"
              description="Front side of government ID"
              state={docs.gov_id_front}
              onSelectFile={(f) => setDocFile("gov_id_front", f)}
              preview={previews.gov_id_front ?? null}
            />
            <DocUploadCard
              title="Upload Back"
              description="Back side of government ID"
              state={docs.gov_id_back}
              onSelectFile={(f) => setDocFile("gov_id_back", f)}
              preview={previews.gov_id_back ?? null}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-sm font-semibold text-text">Driving License</div>
          <div className="mt-1 text-[12px] text-muted">Upload your driving license</div>
          <div className="mt-3">
            <DocUploadCard
              title="Upload License"
              description="Driving license document"
              state={docs.license}
              onSelectFile={(f) => setDocFile("license", f)}
              preview={previews.license ?? null}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-sm font-semibold text-text">Vehicle Documents</div>
          <div className="mt-1 text-[12px] text-muted">RC, insurance, and vehicle photo</div>
          <div className="mt-3 grid gap-3">
            <DocUploadCard
              title="RC Upload"
              description="Vehicle registration certificate (RC)"
              state={docs.rc}
              onSelectFile={(f) => setDocFile("rc", f)}
              preview={previews.rc ?? null}
            />
            <DocUploadCard
              title="Insurance Upload"
              description="Vehicle insurance document"
              state={docs.insurance}
              onSelectFile={(f) => setDocFile("insurance", f)}
              preview={previews.insurance ?? null}
            />
            <DocUploadCard
              title="Vehicle Photo Upload"
              description="Photo of the vehicle"
              state={docs.vehicle_photo}
              onSelectFile={(f) => setDocFile("vehicle_photo", f)}
              preview={previews.vehicle_photo ?? null}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-sm font-semibold text-text">Verification Checklist</div>
          <div className="mt-1 text-[12px] text-muted">Complete all required items</div>
          <div className="mt-3 grid gap-2 text-[12px] text-muted">
            {(
              [
                ["gov_id_front", "Government ID"],
                ["license", "License"],
                ["rc", "Vehicle Documents"],
                ["profile_photo", "Profile Photo"],
              ] as const
            ).map(([k, label]) => {
              const ok = docs[k].kind === "selected";
              return (
                <div key={k} className="flex items-center justify-between gap-3">
                  <div className="font-semibold text-text">{label}</div>
                  <Badge variant="outline" className="rounded-full">{ok ? "Done" : "Pending"}</Badge>
                </div>
              );
            })}
            <div className="mt-1 text-[11px]">
              TODO: map additional checklist items to backend requirements.
            </div>
          </div>

          <div className="mt-4">
            <DocUploadCard
              title="Profile Photo"
              description="A clear profile photo for the driver account"
              state={docs.profile_photo}
              onSelectFile={(f) => setDocFile("profile_photo", f)}
              preview={previews.profile_photo ?? null}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-text">Submit Verification</div>
              <div className="mt-1 text-[12px] text-muted">Documents will be reviewed by the verification team</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-muted">Ready</div>
              <div className="mt-1 text-sm font-extrabold text-text">{canSubmit ? "Yes" : "No"}</div>
            </div>
          </div>

          <div className="mt-3">
            <Button className="w-full rounded-2xl" disabled={!canSubmit || loading} onClick={() => void onSubmit()}>
              {loading ? "Submitting…" : "Submit"}
            </Button>
          </div>

          <div className="mt-2 text-[11px] text-muted">
            API: <span className="font-semibold text-text">POST /api/driver-verification/submit</span>
            <div className="mt-1">TODO: update multipart upload integration in apiFetch (supports FormData).</div>
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card/30 p-4">
          <div className="text-sm font-semibold text-text">Need status updates?</div>
          <div className="mt-1 text-[12px] text-muted">Check your verification status anytime.</div>
          <Button
            variant="outline"
            className="mt-3 w-full rounded-2xl"
            onClick={() => {
              window.location.href = "/driver/verification/status";
            }}
          >
            Go to Status
          </Button>
        </section>
      </div>
    </div>
  );
}

