"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, CircleCheck, Clock, Flame, ImageUp, X } from "lucide-react";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import Modal from "@/src/components/ui/Modal";
import PageHeader from "@/src/components/ui/PageHeader";
import { cn } from "@/src/components/ui/cn";
import { Checkbox, Input, Label, Select, Textarea } from "@/src/components/ui/Field";
import { ErrorState, LoadingState } from "@/src/components/ui/States";
import { useToast } from "@/src/components/providers/ToastProvider";
import { useApi } from "@/src/hooks/useApi";
import { errorMessage } from "@/src/lib/api";
import { resizeImage } from "@/src/lib/images";
import { notifyBadgesChanged } from "../../api";
import { getReportFormOptions, submitReport, type ReportCategory, type ReportFormOptions } from "../api";
import { REPORT_CATEGORIES } from "../labels";
import Stepper from "./Stepper";

const STEPS = ["What happened", "Details", "Review"];
const MAX_PHOTOS = 3;

const pad = (n: number) => String(n).padStart(2, "0");
const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

interface FormState {
  category: ReportCategory;
  title: string;
  description: string;
  /** "zone:12", "site:3" ou "other" */
  location: string;
  locationDetails: string;
  date: string;
  time: string;
  anonymous: boolean;
  photos: { dataUrl: string; fileName: string }[];
}

function initialForm(): FormState {
  const now = new Date();
  return {
    category: "incident",
    title: "",
    description: "",
    location: "",
    locationDetails: "",
    date: localDate(now),
    time: localTime(now),
    anonymous: false,
    photos: [],
  };
}

export default function ReportWizard() {
  const { data: options, loading, error, reload } = useApi(getReportFormOptions);

  if (loading && !options) return <LoadingState />;
  if (error && !options) return <ErrorState message={error} onRetry={reload} />;
  if (!options) return null;
  return <Wizard options={options} />;
}

function Wizard({ options }: { options: ReportFormOptions }) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  // Le site de l'employé en premier dans la liste des lieux
  const locations = [...options.locations].sort(
    (a, b) => Number(b.siteId === options.defaultSiteId) - Number(a.siteId === options.defaultSiteId)
  );

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors([]);
  }

  const dirty = form.title.trim() !== "" || form.description.trim() !== "" || form.photos.length > 0;

  function cancel() {
    if (dirty) setConfirmCancel(true);
    else router.push("/employee/reports");
  }

  const occurredAt = () => new Date(`${form.date}T${form.time || "00:00"}`);

  function validateDetails() {
    const problems: string[] = [];
    if (form.title.trim().length < 3) problems.push("Give your report a short title (3 characters minimum).");
    if (form.description.trim().length < 5) problems.push("Describe what happened.");
    if (!form.location) problems.push("Select where it happened.");
    if (form.location === "other" && !form.locationDetails.trim()) problems.push("Describe the location.");
    if (!form.date || !form.time) problems.push("Enter the date and time.");
    else if (occurredAt().getTime() > Date.now() + 5 * 60 * 1000) problems.push("The date cannot be in the future.");
    setErrors(problems);
    return problems.length === 0;
  }

  async function addPhotos(files: FileList | null) {
    if (!files) return;
    const room = MAX_PHOTOS - form.photos.length;
    const selected = Array.from(files).slice(0, room);
    if (files.length > room) toast.error(`You can attach up to ${MAX_PHOTOS} photos.`);
    try {
      const resized = await Promise.all(
        selected.map(async (file) => {
          if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image.`);
          return { dataUrl: await resizeImage(file), fileName: file.name.replace(/\.[^.]+$/, ".jpg") };
        })
      );
      set("photos", [...form.photos, ...resized]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function locationLabel() {
    if (form.location === "other") return form.locationDetails;
    const [kind, rawId] = form.location.split(":");
    const id = Number(rawId);
    for (const site of locations) {
      if (kind === "site" && site.siteId === id) return site.siteName;
      const zone = site.zones.find((z) => z.id === id);
      if (kind === "zone" && zone) return `${zone.name} · ${site.siteName}`;
    }
    return "—";
  }

  function dateLabel() {
    const d = occurredAt();
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    if (d.toDateString() === today.toDateString()) return `Today, ${time}`;
    if (d.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`;
    return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}, ${time}`;
  }

  async function submit() {
    setSubmitting(true);
    setErrors([]);
    const [kind, rawId] = form.location.split(":");
    try {
      const { report, message } = await submitReport({
        category: form.category,
        title: form.title.trim(),
        description: form.description.trim(),
        zoneId: kind === "zone" ? Number(rawId) : null,
        siteId: kind === "site" ? Number(rawId) : null,
        locationDetails: form.location === "other" ? form.locationDetails.trim() : null,
        occurredAt: occurredAt().toISOString(),
        anonymous: options.allowAnonymous && form.anonymous,
        photos: form.photos,
      });
      toast.success(`${message} (${report.reference})`);
      notifyBadgesChanged();
      router.push(`/employee/reports/${report.id}`);
    } catch (err) {
      setErrors([errorMessage(err)]);
      setSubmitting(false);
    }
  }

  const categoryInfo = REPORT_CATEGORIES.find((c) => c.value === form.category)!;

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        title="Report Safety Issue"
        description="Takes less than two minutes."
        action={
          <Button variant="secondary" size="lg" icon={<X size={20} />} onClick={cancel} className="min-w-40 border-white/80">
            Cancel
          </Button>
        }
      />

      <Stepper steps={STEPS} current={step} />

      {/* Étape 1 : type */}
      {step === 0 && (
        <Card tone="panel" className="p-6 lg:p-8">
          <h2 className="font-secondary text-lg font-semibold text-white">What would you like to report?</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3" role="radiogroup" aria-label="Report type">
            {REPORT_CATEGORIES.map((c) => {
              const selected = form.category === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => set("category", c.value)}
                  className={cn(
                    "flex flex-col items-center rounded-2xl border px-6 py-8 text-center transition-colors",
                    selected ? "border-primary bg-[#4F2A12]" : "border-white/40 hover:bg-white/5"
                  )}
                >
                  <span className={cn("flex h-12 w-12 items-center justify-center rounded-xl", selected ? "bg-primary" : "bg-[#2C2C2E]")}>
                    <Flame size={24} className={selected ? "text-white" : "text-primary"} />
                  </span>
                  <span className="mt-5 font-secondary text-base font-bold text-white">{c.label}</span>
                  <span className="mt-2 font-secondary text-sm text-white/70">{c.description}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-8 flex justify-end">
            <Button size="lg" onClick={() => setStep(1)} className="min-w-44 text-lg">
              Next <ArrowRight size={22} />
            </Button>
          </div>
        </Card>
      )}

      {/* Étape 2 : détails */}
      {step === 1 && (
        <Card tone="panel" className="max-w-[860px] p-6 lg:p-8">
          <h2 className="font-secondary text-lg font-semibold text-white">
            Tell us about the {categoryInfo.label.toLowerCase()}
          </h2>
          <div className="mt-6 flex flex-col gap-6">
            <div>
              <Label htmlFor="report-title">Title</Label>
              <Input id="report-title" maxLength={255} placeholder="Brief summary" value={form.title} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="report-description">Description</Label>
              <Textarea
                id="report-description"
                maxLength={5000}
                placeholder="What happened and what did you observe?"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="report-location">Location</Label>
              <Select id="report-location" value={form.location} onChange={(e) => set("location", e.target.value)}>
                <option value="" disabled>
                  Select a location
                </option>
                {locations.map((site) => (
                  <optgroup key={site.siteId} label={site.siteName}>
                    {site.zones.map((zone) => (
                      <option key={zone.id} value={`zone:${zone.id}`}>
                        {zone.name}
                      </option>
                    ))}
                    <option value={`site:${site.siteId}`}>{site.siteName} (other area)</option>
                  </optgroup>
                ))}
                <option value="other">Other location...</option>
              </Select>
              {form.location === "other" && (
                <Input
                  aria-label="Describe the location"
                  className="mt-3"
                  maxLength={255}
                  placeholder="Describe where it happened"
                  value={form.locationDetails}
                  onChange={(e) => set("locationDetails", e.target.value)}
                />
              )}
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <Label htmlFor="report-date">Date</Label>
                <Input
                  id="report-date"
                  type="date"
                  icon={<CalendarDays size={18} />}
                  max={localDate(new Date())}
                  value={form.date}
                  onChange={(e) => set("date", e.target.value)}
                  className="[&_input]:[color-scheme:dark]"
                />
              </div>
              <div>
                <Label htmlFor="report-time">Time</Label>
                <Input
                  id="report-time"
                  type="time"
                  icon={<Clock size={18} />}
                  value={form.time}
                  onChange={(e) => set("time", e.target.value)}
                  className="[&_input]:[color-scheme:dark]"
                />
              </div>
            </div>
            <div>
              <p className="mb-2 font-secondary text-sm font-medium text-white">
                Upload images <span className="font-normal text-grey">(optional, up to {MAX_PHOTOS})</span>
              </p>
              <div className="flex flex-wrap gap-3">
                {form.photos.length < MAX_PHOTOS && (
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    aria-label="Add photos"
                    className="flex h-28 w-32 items-center justify-center rounded-lg border border-white/60 text-white hover:bg-white/5"
                  >
                    <ImageUp size={30} />
                  </button>
                )}
                {form.photos.map((photo, i) => (
                  <div key={i} className="relative h-28 w-32 overflow-hidden rounded-lg border border-white/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.dataUrl} alt={photo.fileName} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      aria-label={`Remove ${photo.fileName}`}
                      onClick={() => set("photos", form.photos.filter((_, j) => j !== i))}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => addPhotos(e.target.files)}
              />
            </div>
          </div>

          {errors.length > 0 && (
            <ul role="alert" className="mt-6 list-disc pl-5 font-secondary text-sm text-[#FF4D4D]">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}

          <div className="mt-10 flex justify-between gap-4">
            <Button variant="secondary" size="lg" onClick={() => { setErrors([]); setStep(0); }} className="min-w-36 border-white/80">
              <ArrowLeft size={20} /> Back
            </Button>
            <Button size="lg" onClick={() => validateDetails() && setStep(2)} className="min-w-36">
              Review <ArrowRight size={20} />
            </Button>
          </div>
        </Card>
      )}

      {/* Étape 3 : relecture */}
      {step === 2 && (
        <Card tone="panel" className="max-w-[860px] p-6 lg:p-8">
          <h2 className="font-secondary text-lg font-semibold text-white">Review your report</h2>
          <dl className="mt-6 font-secondary">
            {[
              ["Type", categoryInfo.label],
              ["Title", form.title.trim()],
              ["Description", form.description.trim()],
              ["Location", locationLabel()],
              ["Date & Time", dateLabel()],
              ["Photo", form.photos.length ? `${form.photos.length} attached` : "None"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-8 border-b border-white/15 py-4 last:border-0">
                <dt className="shrink-0 text-base text-grey">{label}</dt>
                <dd className="whitespace-pre-line text-right text-base text-white">{value}</dd>
              </div>
            ))}
          </dl>

          {options.allowAnonymous && (
            <div className="mt-4">
              <Checkbox
                checked={form.anonymous}
                onChange={(v) => set("anonymous", v)}
                label="Hide my name from reviewers (anonymous report)"
              />
            </div>
          )}

          {errors.length > 0 && (
            <p role="alert" className="mt-6 font-secondary text-sm text-[#FF4D4D]">
              {errors.join(" ")}
            </p>
          )}

          <div className="mt-10 flex justify-between gap-4">
            <Button variant="secondary" size="lg" onClick={() => setStep(1)} disabled={submitting} className="min-w-36 border-white/80">
              <ArrowLeft size={20} /> Back
            </Button>
            <Button size="lg" loading={submitting} icon={!submitting && <CircleCheck size={22} />} onClick={submit} className="min-w-36 text-lg">
              Submit
            </Button>
          </div>
        </Card>
      )}

      <Modal
        open={confirmCancel}
        title="Discard this report?"
        onClose={() => setConfirmCancel(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmCancel(false)}>
              Keep editing
            </Button>
            <Button variant="danger" onClick={() => router.push("/employee/reports")}>
              Discard
            </Button>
          </>
        }
      >
        <p className="text-grey">What you entered will be lost.</p>
      </Modal>
    </div>
  );
}
