/**
 * Notification seam - deliberately inert.
 *
 * The site ships with no reminders of its own. A browser tab cannot wake a
 * closed phone, and a reminder that silently misses days is worse than none.
 * This file exists so a reminder can be added later without touching the rest
 * of the app: everything else calls only these four functions.
 *
 * The app calls notifier.init() on boot and nothing else. To add reminders,
 * implement arm() here (web push: register a push subscription against a
 * server that sends at Fajr and Asr, and handle 'push' in sw.js), or replace
 * this module with a stub that does nothing at all. No other file needs to
 * change.
 */
export const notifier = {
  id: 'none',

  /** No reminder channel is configured in this build. */
  get supported() {
    return false;
  },

  status() {
    return { state: 'off', label: 'مفيش تنبيه جوّه الموقع' };
  },

  async init() {},

  /** Reserve a reminder for a moment in time. Intentionally does nothing. */
  arm(_moment) {},

  disarm() {},
};
