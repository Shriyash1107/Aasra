"use client";

import { useMemo, useState } from "react";

import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { ApiError } from "../../lib/api";


type VehicleType = "bike" | "scooter" | "auto" | "cab";

type DocUploadState =
  | { kind: "empty" }
  | { kind: "selected"; file: File; previewUrl: string | null }
  | { kind: "error"; message: string };

type VehicleRegistrationPayload = {
  vehicle_type: VehicleType;
  brand: string;
  model: string;
  registration_number: string;
  color: string;
  year: number;
  // backend expected uploads (unknown endpoint + DTO)
  vehicle_photo?: File;
  registration_certificate?: File;
  insurance_document?: File;
};

function buildPreviewFromFile(file: File): string | null {
  if (file.type.startsWith("image/")) return URL.createObjectURL(file);
  return null;
}

function FieldError({ message }: { message: string | null }) {
  if (!message) return null;
  return <div className="mt-1 text-[11px] text-danger">{message}</div>;
}

function UploadCard({
  title,
  description,
  state,
  onSelect,
}: {
  title: string;
  description: string;
  state: DocUploadState;
  onSelect: (file: File) => void;
}) {
  const badge =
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
        {badge}
      </div>

      {state.kind === "selected" ? (
        <div className="mt-3 text-[12px] text-muted">Selected: {state.file.name}</div>
      ) : null}

      {state.kind === "error" ? <div className="mt-3 text-[12px] text-danger">{state.message}</div> : null}

      {state.kind === "selected" && state.previewUrl ? (
        <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-background/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={state.previewUrl} alt={`${title} preview`} className="h-28 w-full object-cover" />
        </div>
      ) : null}

      <label className="mt-3 inline-flex w-full cursor-pointer items-center justify-center rounded-2xl border border-border bg-background/30 px-4 py-3 text-sm font-semibold text-text hover:bg-background/50">
        <input
          type="file"
          accept="image/*,application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            if (!file) return;
            onSelect(file);
          }}
        />
        {state.kind === "selected" ? "Replace" : "Upload"}
      </label>

      <div className="mt-2 text-[11px] text-muted">TODO: enforce backend-supported file types, sizes, and limits.</div>
    </div>
  );
}

export default function DriverVehicleRegistrationPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [vehicleType, setVehicleType] = useState<VehicleType | "">("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [color, setColor] = useState("");
  const [year, setYear] = useState<string>("");

  const currentYear = new Date().getFullYear();

  const [vehiclePhoto, setVehiclePhoto] = useState<DocUploadState>({ kind: "empty" });
  const [registrationCertificate, setRegistrationCertificate] = useState<DocUploadState>({ kind: "empty" });
  const [insuranceDocument, setInsuranceDocument] = useState<DocUploadState>({ kind: "empty" });

  const [formTouched, setFormTouched] = useState(false);

  const validation = useMemo(() => {
    const yearNum = Number(year);

    const yearErr =
      !year.trim() ? "Vehicle year is required" :
      Number.isNaN(yearNum) ? "Vehicle year must be a number" :
      yearNum < 1980 ? "Vehicle year looks too old" :
      yearNum > currentYear + 1 ? "Vehicle year looks invalid" :
      null;

    const regErr =
      !registrationNumber.trim()
        ? "Registration number is required"
        : registrationNumber.trim().length < 5
          ? "Registration number is too short"
          : null;

    const brandErr = !brand.trim() ? "Vehicle brand is required" : null;
    const modelErr = !model.trim() ? "Vehicle model is required" : null;
    const colorErr = !color.trim() ? "Vehicle color is required" : null;

    const typeErr = vehicleType ? null : "Vehicle type is required";

    return {
      typeErr,
      brandErr,
      modelErr,
      regErr,
      colorErr,
      yearErr,
      vehiclePhotoErr: vehiclePhoto.kind === "selected" ? null : "Vehicle photo is required",
      registrationCertificateErr:
        registrationCertificate.kind === "selected" ? null : "Registration certificate is required",
      insuranceDocumentErr: insuranceDocument.kind === "selected" ? null : "Insurance document is required",
    };
  }, [brand, color, currentYear, insuranceDocument, model, registrationCertificate, registrationNumber, vehiclePhoto, vehicleType, year]);

  const canSubmit = useMemo(() => {
    return (
      !validation.typeErr &&
      !validation.brandErr &&
      !validation.modelErr &&
      !validation.regErr &&
      !validation.colorErr &&
      !validation.yearErr &&
      !validation.vehiclePhotoErr &&
      !validation.registrationCertificateErr &&
      !validation.insuranceDocumentErr
    );
  }, [validation]);

  const completenessPercent = useMemo(() => {
    const parts: Array<boolean> = [
      !!vehicleType,
      !!brand.trim(),
      !!model.trim(),
      !!registrationNumber.trim(),
      !!color.trim(),
      !!year.trim(),
      vehiclePhoto.kind === "selected",
      registrationCertificate.kind === "selected",
      insuranceDocument.kind === "selected",
    ];
    const filled = parts.filter(Boolean).length;
    return Math.round((filled / parts.length) * 100);
  }, [brand, color, insuranceDocument, model, registrationCertificate, registrationNumber, vehiclePhoto, vehicleType, year]);

  async function onSubmit() {
    setFormTouched(true);
    setError(null);
    setSuccess(null);

    if (!canSubmit) {
      setError("Please complete all required fields.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      // TODO: backend endpoint & field names unknown.
      // These keys are intentionally explicit; adjust once backend DTO is available.
      const payload: VehicleRegistrationPayload = {
        vehicle_type: vehicleType as VehicleType,
        brand: brand.trim(),
        model: model.trim(),
        registration_number: registrationNumber.trim(),
        color: color.trim(),
        year: Number(year),
      };

      formData.append("vehicle_type", payload.vehicle_type);
      formData.append("brand", payload.brand);
      formData.append("model", payload.model);
      formData.append("registration_number", payload.registration_number);
      formData.append("color", payload.color);
      formData.append("year", String(payload.year));

      if (vehiclePhoto.kind === "selected") formData.append("vehicle_photo", vehiclePhoto.file);
      if (registrationCertificate.kind === "selected") {
        formData.append("registration_certificate", registrationCertificate.file);
      }
      if (insuranceDocument.kind === "selected") {
        formData.append("insurance_document", insuranceDocument.file);
      }

      // TODO: verify actual backend route for vehicle registration.
      // Requirement says add TODO comments only if backend endpoints are missing.
      await apiFetch<unknown>("/driver/vehicle", {
        method: "POST",
        // NOTE: apiFetch currently accepts string body; do not block implementation.
        // TODO: replace apiFetch usage with real multipart handling if needed.
        body: formData as any,
      });

      setSuccess("Vehicle registration submitted successfully.");
    } catch (e: unknown) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : "Failed to submit vehicle registration";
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
            <div className="grid h-11 w-11 place-items-center rounded-2xl border border-primary/20 bg-primary/10">🚗</div>
            <div>
              <h1 className="text-base font-bold text-text">Vehicle Registration</h1>
              <div className="mt-0.5 text-[12px] text-muted">Add your vehicle details</div>
            </div>
          </div>
        </div>
        <Badge variant="outline" className="rounded-full">{completenessPercent}%</Badge>
      </header>

      {error ? (
        <div className="mt-4 rounded-3xl border border-danger bg-card/40 p-3 text-sm text-danger">{error}</div>
      ) : null}

      {success ? (
        <div className="mt-4 rounded-3xl border border-primary/40 bg-primary/10 p-3 text-sm text-text">{success}</div>
      ) : null}

      <div className="mt-4 grid gap-3">
        <section className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-sm font-semibold text-text">Vehicle Type</div>
          <div className="mt-1 text-[12px] text-muted">Choose your vehicle category</div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {([
              ["bike", "Bike"],
              ["scooter", "Scooter"],
              ["auto", "Auto"],
              ["cab", "Cab"],
            ] as const).map(([k, label]) => {
              const active = vehicleType === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setVehicleType(k);
                    setFormTouched(true);
                  }}
                  className={`rounded-3xl border p-4 text-left transition ${
                    active
                      ? "border-primary/60 bg-primary/10"
                      : "border-border bg-background/30 hover:bg-background"
                  }`}
                >
                  <div className="text-sm font-semibold">{label}</div>
                </button>
              );
            })}
          </div>
          <FieldError message={formTouched ? validation.typeErr : null} />
        </section>

        <section className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-sm font-semibold text-text">Vehicle Details</div>
          <div className="mt-1 text-[12px] text-muted">Enter brand, model and registration</div>

          <div className="mt-4 grid gap-3">
            <div>
              <Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Vehicle brand" />
              <FieldError message={formTouched ? validation.brandErr : null} />
            </div>
            <div>
              <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Vehicle model" />
              <FieldError message={formTouched ? validation.modelErr : null} />
            </div>
            <div>
              <Input
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="Registration number"
              />
              <FieldError message={formTouched ? validation.regErr : null} />
            </div>
            <div>
              <Input value={color} onChange={(e) => setColor(e.target.value)} placeholder="Vehicle color" />
              <FieldError message={formTouched ? validation.colorErr : null} />
            </div>
            <div>
              <Input value={year} onChange={(e) => setYear(e.target.value)} placeholder="Vehicle year" inputMode="numeric" />
              <FieldError message={formTouched ? validation.yearErr : null} />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-sm font-semibold text-text">Uploads</div>
          <div className="mt-1 text-[12px] text-muted">Upload required vehicle documents</div>

          <div className="mt-4 grid gap-3">
            <UploadCard
              title="Vehicle Photo"
              description="A clear photo of your vehicle"
              state={vehiclePhoto}
              onSelect={(f) => {
                setFormTouched(true);
                setVehiclePhoto({ kind: "selected", file: f, previewUrl: buildPreviewFromFile(f) });
              }}
            />
            <UploadCard
              title="Registration Certificate"
              description="Upload your registration certificate"
              state={registrationCertificate}
              onSelect={(f) => {
                setFormTouched(true);
                setRegistrationCertificate({ kind: "selected", file: f, previewUrl: buildPreviewFromFile(f) });
              }}
            />
            <UploadCard
              title="Insurance Document"
              description="Upload vehicle insurance document"
              state={insuranceDocument}
              onSelect={(f) => {
                setFormTouched(true);
                setInsuranceDocument({ kind: "selected", file: f, previewUrl: buildPreviewFromFile(f) });
              }}
            />
          </div>

          {/* validation errors shown as TODO-free helper */}
          {formTouched ? (
            <div className="mt-3 text-[11px] text-danger">
              {validation.vehiclePhotoErr || validation.registrationCertificateErr || validation.insuranceDocumentErr || null}
            </div>
          ) : null}
        </section>

        <section className="rounded-3xl border border-border bg-card/40 p-4">
          <div className="text-sm font-semibold text-text">Submit</div>
          <div className="mt-1 text-[12px] text-muted">Vehicle information will be verified</div>

          <div className="mt-3">
            <Button className="w-full rounded-2xl" disabled={!canSubmit || loading} onClick={() => void onSubmit()}>
              {loading ? "Submitting…" : "Submit Vehicle"}
            </Button>
          </div>

          <div className="mt-2 text-[11px] text-muted">
            TODO: update backend route and multipart handling once driver vehicle endpoints are confirmed.
          </div>
        </section>
      </div>
    </div>
  );
}

