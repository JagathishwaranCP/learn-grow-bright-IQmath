import type { Booking, TestResult } from "@/lib/activity";
import {
  HIRING_PASS_PERCENT,
  hiringResultId,
  hiringTrack,
  interviewBookingId,
  type HiringRound,
} from "@/lib/hiring-data";

export function scorePercent(result: TestResult) {
  return Math.round((result.score / Math.max(result.total, 1)) * 100);
}

export function resultsFor(results: TestResult[], testId: string) {
  return results.filter((result) => result.testId === testId);
}

export function bestResult(results: TestResult[], testId: string) {
  return resultsFor(results, testId).toSorted((left, right) => scorePercent(right) - scorePercent(left))[0];
}

export function roundCleared(results: TestResult[], trackSlug: string, roundId: string) {
  const best = bestResult(results, hiringResultId(trackSlug, roundId));
  return Boolean(best && scorePercent(best) >= HIRING_PASS_PERCENT);
}

export function previousRoundsCleared(results: TestResult[], trackSlug: string, roundId: string) {
  const track = hiringTrack(trackSlug);
  if (!track) return false;
  const index = track.rounds.findIndex((round) => round.id === roundId);
  if (index <= 0) return true;
  return track.rounds.slice(0, index).every((round) => roundCleared(results, trackSlug, round.id));
}

export function confirmedBooking(bookings: Booking[], itemId: string) {
  return bookings.find((booking) => booking.itemId === itemId && booking.status === "confirmed");
}

export function interviewReady(
  results: TestResult[],
  bookings: Booking[],
  trackSlug: string,
  roundId: string,
) {
  return (
    previousRoundsCleared(results, trackSlug, roundId) &&
    Boolean(confirmedBooking(bookings, interviewBookingId(trackSlug, roundId)))
  );
}

export function nextOpenRound(results: TestResult[], trackSlug: string, kind: HiringRound["kind"]) {
  const track = hiringTrack(trackSlug);
  if (!track) return undefined;
  const ofKind = track.rounds.filter((round) => round.kind === kind);
  return (
    ofKind.find(
      (round) =>
        previousRoundsCleared(results, trackSlug, round.id) &&
        !roundCleared(results, trackSlug, round.id),
    ) ?? ofKind.find((round) => previousRoundsCleared(results, trackSlug, round.id))
  );
}
