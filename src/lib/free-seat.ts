/**
 * The free webinar seat booked in this browser. People book it with only an
 * email, without an account, so the browser remembers it: the webinar page
 * then says "You're in" and the bar at the top of the site stays away.
 */
const KEY = "acn_free_seat";
const BOOKED = "acn-free-seat-booked";

/** The email used for this webinar in this browser, if any. */
export function freeSeatEmail(webinarId: string): string | null {
  try {
    const seat = JSON.parse(localStorage.getItem(KEY) ?? "null") as { id?: string; email?: string } | null;
    return seat?.id === webinarId ? (seat.email ?? null) : null;
  } catch {
    return null;
  }
}

export function rememberFreeSeat(webinarId: string, email: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ id: webinarId, email }));
  } catch {
    // Private browsing: remembered for this page only.
  }
  window.dispatchEvent(new Event(BOOKED));
}

/** Calls `listener` when a free seat is booked on this page. Returns how to stop. */
export function onFreeSeatBooked(listener: () => void): () => void {
  window.addEventListener(BOOKED, listener);
  return () => window.removeEventListener(BOOKED, listener);
}
