import {
  AvailabilityStatus,
  ComputedResource,
  DataFreshness,
  ResourceRecord,
  ResourceReport,
  SmartRecommendation,
} from '../types';

export const REPORT_COOLDOWN_SECONDS = 120;

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return (fullName.trim().slice(0, 2) || 'ST').toUpperCase();
}

export function calculateAvailabilityStatus(occupancyPct: number): AvailabilityStatus {
  if (occupancyPct >= 95) return 'Full';
  if (occupancyPct >= 75) return 'Crowded';
  if (occupancyPct >= 45) return 'Moderately Occupied';
  return 'Available';
}

export function formatTimeAgo(isoTimestamp: string | null): string {
  if (!isoTimestamp) return 'No recent reports';
  const diffMs = Date.now() - new Date(isoTimestamp).getTime();
  if (diffMs < 0) return 'Just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function computeTimeWeightedResource(
  resource: ResourceRecord,
  allReports: ResourceReport[],
  isDemoSeed: boolean
): ComputedResource {
  const resourceReports = allReports
    .filter((r) => r.resource_id === resource.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const now = Date.now();
  const windowReports = resourceReports.filter(
    (r) => now - new Date(r.created_at).getTime() <= 180 * 60 * 1000
  );

  const baselinePct = Math.min(
    100,
    Math.max(0, Math.round((resource.current_occupancy / Math.max(1, resource.total_capacity)) * 100))
  );

  let occupancyPct = baselinePct;
  let estimatedWaitTime =
    baselinePct >= 95 ? 15 : baselinePct >= 75 ? 10 : baselinePct >= 45 ? 3 : 0;
  let freshness: DataFreshness = 'Insufficient Data';
  const lastReportedAt = resourceReports[0]?.created_at ?? null;

  if (windowReports.length > 0) {
    let weightedOcc = 0;
    let weightedWait = 0;
    let totalWeight = 0;

    for (const rep of windowReports) {
      const ageMinutes = Math.max(0, (now - new Date(rep.created_at).getTime()) / 60000);
      // Exponential time decay: half-life ~ 31 minutes
      const weight = Math.exp(-ageMinutes / 45);
      weightedOcc += rep.occupancy_level * weight;
      weightedWait += rep.estimated_wait_time * weight;
      totalWeight += weight;
    }

    if (totalWeight > 0) {
      occupancyPct = Math.min(100, Math.max(0, Math.round(weightedOcc / totalWeight)));
      estimatedWaitTime = Math.max(0, Math.round(weightedWait / totalWeight));
    }

    const newestAgeMin = (now - new Date(windowReports[0].created_at).getTime()) / 60000;
    if (newestAgeMin <= 45) {
      freshness = 'Live';
    } else if (newestAgeMin <= 120) {
      freshness = 'Aging';
    } else {
      freshness = 'Outdated';
    }
  } else if (resourceReports.length > 0) {
    freshness = 'Outdated';
  } else {
    freshness = 'Insufficient Data';
  }

  const computedOccupied =
    windowReports.length > 0
      ? Math.min(
          resource.total_capacity,
          Math.max(0, Math.round((occupancyPct / 100) * resource.total_capacity))
        )
      : resource.current_occupancy;

  const freePct = Math.max(0, 100 - occupancyPct);
  const availabilityStatus = calculateAvailabilityStatus(occupancyPct);

  return {
    ...resource,
    current_occupancy: computedOccupied,
    occupancy_pct: occupancyPct,
    free_pct: freePct,
    availability_status: availabilityStatus,
    estimated_wait_time: estimatedWaitTime,
    freshness,
    last_reported_at: lastReportedAt,
    recent_report_count: windowReports.length,
    recent_reports: resourceReports.slice(0, 5),
    is_demo_seed: isDemoSeed && windowReports.length === 0,
  };
}

export function validateReportInput(
  input: {
    resourceId: string;
    occupancyLevel: number;
    estimatedWaitTime: number;
    description: string;
  },
  userReports: ResourceReport[]
): { valid: boolean; error?: string; retryAfterSec?: number } {
  if (!input.resourceId) {
    return { valid: false, error: 'Please select a campus resource.' };
  }
  if (
    !Number.isFinite(input.occupancyLevel) ||
    input.occupancyLevel < 0 ||
    input.occupancyLevel > 100
  ) {
    return { valid: false, error: 'Occupancy level must be between 0% and 100%.' };
  }
  if (
    !Number.isFinite(input.estimatedWaitTime) ||
    input.estimatedWaitTime < 0 ||
    input.estimatedWaitTime > 120
  ) {
    return { valid: false, error: 'Estimated wait time must be between 0 and 120 minutes.' };
  }
  if (input.description.trim().length > 400) {
    return { valid: false, error: 'Description cannot exceed 400 characters.' };
  }

  const now = Date.now();
  const latestForSameResource = userReports
    .filter((r) => r.resource_id === input.resourceId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

  if (latestForSameResource) {
    const elapsedSec = Math.floor((now - new Date(latestForSameResource.created_at).getTime()) / 1000);
    if (elapsedSec < REPORT_COOLDOWN_SECONDS) {
      const remaining = REPORT_COOLDOWN_SECONDS - elapsedSec;
      return {
        valid: false,
        retryAfterSec: remaining,
        error: `Please wait ${remaining}s before submitting another report for this resource.`,
      };
    }
  }

  return { valid: true };
}

export function generateSmartRecommendations(
  resources: ComputedResource[]
): SmartRecommendation[] {
  const active = resources.filter((r) => r.is_active);
  if (active.length < 2) return [];

  const congested = active
    .filter((r) => r.availability_status === 'Crowded' || r.availability_status === 'Full' || r.occupancy_pct >= 60)
    .sort((a, b) => b.occupancy_pct - a.occupancy_pct);

  const recommendations: SmartRecommendation[] = [];
  const usedTargets = new Set<string>();

  for (const source of congested) {
    const candidates = active
      .filter(
        (cand) =>
          cand.id !== source.id &&
          cand.occupancy_pct < source.occupancy_pct &&
          (cand.availability_status === 'Available' ||
            cand.availability_status === 'Moderately Occupied')
      )
      .map((cand) => {
        const sameCategoryBonus = cand.category === source.category ? 35 : 0;
        const occImprovement = source.occupancy_pct - cand.occupancy_pct;
        const waitImprovement = Math.max(0, source.estimated_wait_time - cand.estimated_wait_time);
        const reusePenalty = usedTargets.has(cand.id) ? 20 : 0;
        const score = sameCategoryBonus + occImprovement + waitImprovement * 2 - reusePenalty;
        return { cand, score };
      })
      .sort((a, b) => b.score - a.score);

    if (candidates.length > 0) {
      const best = candidates[0].cand;
      usedTargets.add(best.id);

      const bestOpenSeats = Math.max(0, best.total_capacity - best.current_occupancy);
      const waitSavings = Math.max(0, source.estimated_wait_time - best.estimated_wait_time);
      const categoryPhrase =
        best.category === source.category
          ? `in the same ${best.category} category`
          : `as a nearby ${best.category} alternative`;

      const explanation = `${source.name} is ${source.availability_status.toLowerCase()} at ${
        source.occupancy_pct
      }% occupancy${
        source.estimated_wait_time > 0 ? ` (~${source.estimated_wait_time} min wait)` : ''
      }. ${best.name} ${categoryPhrase} is ${best.availability_status.toLowerCase()} at ${
        best.occupancy_pct
      }% occupancy with ${bestOpenSeats} open spaces${
        best.estimated_wait_time === 0 ? ' and zero wait time.' : ` (~${best.estimated_wait_time} min wait).`
      }`;

      recommendations.push({
        id: `rec-${source.id}-${best.id}`,
        sourceResource: source,
        recommendedResource: best,
        explanation,
        freeSeatsDelta: best.free_pct - source.free_pct,
        waitSavingsMinutes: waitSavings,
        score: candidates[0].score,
      });
    }
  }

  return recommendations.slice(0, 6);
}
