import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { StatusBadge } from '../components/StatusBadge';
import { useCampus } from '../context/CampusContext';
import { AvailabilityStatus } from '../types';
import { calculateAvailabilityStatus } from '../utils/campusEngine';

const QUICK_WAIT_PRESETS = [0, 5, 10, 15, 25];

export function ReportAvailabilityView() {
  const { resources, prefillReportResourceId, profile, submitReport, navigate } = useCampus();

  const [resourceId, setResourceId] = useState<string>(
    prefillReportResourceId || resources[0]?.id || ''
  );
  const [occupancyLevel, setOccupancyLevel] = useState<number>(45);
  const [estimatedWaitTime, setEstimatedWaitTime] = useState<number>(3);
  const [description, setDescription] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [published, setPublished] = useState<boolean>(false);

  useEffect(() => {
    if (prefillReportResourceId) {
      setResourceId(prefillReportResourceId);
    } else if (!resourceId && resources[0]) {
      setResourceId(resources[0].id);
    }
  }, [prefillReportResourceId, resources, resourceId]);

  const derivedStatus: AvailabilityStatus = calculateAvailabilityStatus(occupancyLevel);

  const handleStatusPreset = (targetStatus: AvailabilityStatus) => {
    setFormError(null);
    if (targetStatus === 'Available') {
      setOccupancyLevel(25);
      setEstimatedWaitTime(0);
    } else if (targetStatus === 'Moderately Occupied') {
      setOccupancyLevel(60);
      setEstimatedWaitTime(4);
    } else if (targetStatus === 'Crowded') {
      setOccupancyLevel(85);
      setEstimatedWaitTime(12);
    } else {
      setOccupancyLevel(98);
      setEstimatedWaitTime(20);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setPublished(false);
    setSubmitting(true);

    const res = await submitReport({
      resourceId,
      occupancyLevel,
      estimatedWaitTime,
      description,
    });

    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.error || 'Could not submit report.');
      return;
    }

    setPublished(true);
    setDescription('');
  };

  const displayName = profile?.full_name || 'Sai Tejas';
  const roleLabel = profile?.role === 'admin' ? 'Administrator' : 'Student';

  return (
    <AppShell maxWidthClass="max-w-4xl">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Report Resource Availability
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Submit a validated live pulse to update time-weighted occupancy and help fellow students plan ahead.
        </p>
      </div>

      {resources.length === 0 ? (
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-8 text-center">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No active resources are available for reporting right now.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-6"
        >
          {formError && (
            <div
              role="alert"
              className="p-3.5 rounded bg-light-error-container text-light-on-error-container border border-light-error/30 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm">{formError}</p>
            </div>
          )}

          {/* Resource Name */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Campus Resource
            </span>
            <select
              value={resourceId}
              onChange={(e) => {
                setResourceId(e.target.value);
                setPublished(false);
                setFormError(null);
              }}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            >
              {resources.map((res) => (
                <option key={res.id} value={res.id}>
                  {res.name} — {res.location} ({res.occupancy_pct}% current)
                </option>
              ))}
            </select>
          </label>

          {/* Availability Status Presets (derived directly from occupancy %) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Availability Status
              </span>
              <StatusBadge status={derivedStatus} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { id: 'Available', hint: '< 45% full', dot: 'bg-success' },
                  { id: 'Moderately Occupied', hint: '45–74% full', dot: 'bg-warning' },
                  { id: 'Crowded', hint: '75–94% full', dot: 'bg-light-error' },
                  { id: 'Full', hint: '95–100% full', dot: 'bg-light-error' },
                ] as { id: AvailabilityStatus; hint: string; dot: string }[]
              ).map((opt) => {
                const active = derivedStatus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleStatusPreset(opt.id)}
                    className={`p-3 rounded border text-left transition-colors ${
                      active
                        ? 'border-light-primary bg-light-surface-container dark:bg-dark-surface-container'
                        : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${opt.dot} shrink-0`} />
                      <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {opt.id}
                      </span>
                    </div>
                    <p className="font-mono text-mono-sm text-light-outline dark:text-dark-outline mt-1">
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Occupancy Level & Estimated Wait Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Observed Occupancy Level
                </span>
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                  {occupancyLevel}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={occupancyLevel}
                onChange={(e) => {
                  setOccupancyLevel(Number(e.target.value));
                  setFormError(null);
                }}
                aria-label="Observed occupancy level"
                className="w-full accent-light-primary"
              />
              <div className="flex justify-between font-mono text-mono-sm text-light-outline dark:text-dark-outline">
                <span>Empty (0%)</span>
                <span>Half (50%)</span>
                <span>Full (100%)</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Estimated Waiting Time (minutes)
                </span>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={estimatedWaitTime}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setEstimatedWaitTime(Number.isFinite(val) ? Math.min(120, Math.max(0, val)) : 0);
                  }}
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_WAIT_PRESETS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setEstimatedWaitTime(mins)}
                    className={`px-2.5 py-1 rounded font-mono text-mono-sm border transition-colors ${
                      estimatedWaitTime === mins
                        ? 'border-light-primary bg-light-surface-container text-light-primary dark:bg-dark-surface-container dark:text-dark-primary'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {mins === 0 ? 'No wait' : `${mins}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Description */}
          <label className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Optional Description
              </span>
              <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline">
                {description.trim().length} / 400
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={400}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Quiet floor has open desks near the windows; group pods are occupied."
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Submitted as <strong>{displayName}</strong> · {roleLabel} (2-minute cooldown per resource)
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 shadow-sm transition-colors duration-state-change whitespace-nowrap"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">
                {submitting ? 'Publishing...' : 'Submit Live Report'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Confirmation Banner */}
      {published && (
        <div
          className="bg-success-container border border-success rounded-md p-4 flex flex-wrap items-center justify-between gap-3"
          role="status"
        >
          <div className="flex items-center gap-2.5 text-on-success-container">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-lg">
              Live availability report published and weighted occupancy updated.
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigate('explorer', { resourceId })}
              className="font-label text-label-md text-on-success-container underline whitespace-nowrap"
            >
              Inspect Resource
            </button>
            <button
              type="button"
              onClick={() => navigate('activity')}
              className="font-label text-label-md text-on-success-container underline whitespace-nowrap"
            >
              View in Feed
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
