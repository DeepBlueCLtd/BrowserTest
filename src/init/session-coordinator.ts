/**
 * Session Coordinator
 * Manages session lifecycle and coordinates session-related events
 */

import { SessionService } from '../services/session.js';
import { info, warn } from '../utils/logger.js';
import type { SessionData } from '../types/contracts.js';
import { STORAGE_KEYS } from '../types/contracts.js';
import '../components/qd-timeout-warning.js';
import type { QdTimeoutWarning } from '../components/qd-timeout-warning.js';

/** How long before the idle logout the warning appears */
const WARNING_MS = 60_000;

/**
 * Session coordinator for managing session lifecycle
 */
export class SessionCoordinator {
  private sessionService: SessionService;
  private expiryTimeoutId?: number;
  private warningTimeoutId?: number;
  private warning?: QdTimeoutWarning;
  private activityTrackingActive = false;

  constructor() {
    this.sessionService = new SessionService();
  }

  /**
   * Initialize session coordinator
   * - Load existing session from storage
   * - Schedule expiry check
   * - Setup activity tracking
   */
  initialize(): void {
    const session = this.sessionService.getSession();

    if (session) {
      info(`Existing session loaded for ${session.serviceId}`);

      // Check if session is expired
      if (this.sessionService.isExpired()) {
        warn('Session expired, clearing');
        this.expireSession();
        return;
      }

      // Schedule expiry check
      this.scheduleExpiryCheck(session);

      // Setup activity tracking
      this.setupActivityTracking();
    } else {
      info('No existing session found');
    }

    // A login on this page starts a session that the checks above never saw,
    // so start the timer and activity tracking for it too
    document.addEventListener('qd:login', this.handleLogin);
  }

  /** Start expiry and activity tracking for a session created on this page. */
  private handleLogin = (): void => {
    const session = this.sessionService.getSession();
    if (!session) {
      return;
    }
    this.scheduleExpiryCheck(session);
    this.setupActivityTracking();
  };

  /**
   * End a session that timed out, leaving a marker so the login form can
   * explain why the student was logged out (SRD 013 SEC-10).
   */
  private expireSession(): void {
    this.hideWarning();
    sessionStorage.setItem(STORAGE_KEYS.SESSION_EXPIRED, new Date().toISOString());
    document.dispatchEvent(
      new CustomEvent('qd:session-expired', { bubbles: true, composed: true }),
    );
    this.sessionService.clearSession();
  }

  /**
   * Schedule expiry check based on session timeout
   */
  private scheduleExpiryCheck(session: SessionData): void {
    // Clear existing timeout
    if (this.expiryTimeoutId !== undefined) {
      window.clearTimeout(this.expiryTimeoutId);
    }

    // Calculate time until expiry
    const now = new Date().getTime();
    const expiresAt = new Date(session.expiresAt).getTime();
    const timeUntilExpiry = expiresAt - now;

    if (timeUntilExpiry <= 0) {
      // Session already expired
      this.expireSession();
      return;
    }

    // Schedule expiry
    this.expiryTimeoutId = window.setTimeout(() => {
      info('Session expired (timeout)');
      this.expireSession();
    }, timeUntilExpiry);

    // Warn a minute before, with a way to stay (audit F6, WCAG 2.2.1)
    this.hideWarning();
    if (this.warningTimeoutId !== undefined) {
      window.clearTimeout(this.warningTimeoutId);
    }
    this.warningTimeoutId = window.setTimeout(
      () => this.showWarning(Math.round(Math.min(timeUntilExpiry, WARNING_MS) / 1000)),
      Math.max(0, timeUntilExpiry - WARNING_MS),
    );
  }

  /** Show the timeout warning, unless it is already showing. */
  private showWarning(seconds: number): void {
    if (this.warning || !this.sessionService.getSession()) return;
    const warning = document.createElement('qd-timeout-warning');
    warning.seconds = seconds;
    warning.addEventListener('qd:stay-logged-in', this.handleStayLoggedIn);
    document.body.appendChild(warning);
    this.warning = warning;
  }

  /** Remove the timeout warning, if it is showing. */
  private hideWarning(): void {
    this.warning?.remove();
    this.warning = undefined;
  }

  /** The student chose to keep the session: extend it now, without the debounce. */
  private handleStayLoggedIn = (): void => {
    this.sessionService.updateActivity();
    const session = this.sessionService.getSession();
    if (session) {
      this.scheduleExpiryCheck(session);
    } else {
      this.hideWarning();
    }
  };

  /**
   * Setup activity tracking to extend session on user interaction
   */
  private setupActivityTracking(): void {
    if (this.activityTrackingActive) {
      return;
    }
    this.activityTrackingActive = true;
    const activityHandler = (): void => {
      const session = this.sessionService.getSession();
      if (!session) {
        return;
      }

      // Update activity timestamp and extend expiry
      this.sessionService.updateActivity();

      // Reschedule expiry check
      const updatedSession = this.sessionService.getSession();
      if (updatedSession) {
        this.scheduleExpiryCheck(updatedSession);
      }
    };

    // Track common user activities. focusin counts too: a screen reader keeps
    // its reading keys, but moving through controls still moves focus (audit F6)
    const events = ['click', 'keydown', 'scroll', 'mousemove', 'focusin'];

    // Debounce activity updates to avoid excessive writes
    let activityDebounceTimeout: number | undefined;
    const debouncedHandler = (event: Event): void => {
      // The warning taking focus is not the student coming back
      if (this.warning && event.composedPath().includes(this.warning)) {
        return;
      }
      if (activityDebounceTimeout !== undefined) {
        window.clearTimeout(activityDebounceTimeout);
      }

      activityDebounceTimeout = window.setTimeout(() => {
        activityHandler();
      }, 5000); // Update activity at most once per 5 seconds
    };

    events.forEach((event) => {
      document.addEventListener(event, debouncedHandler, { passive: true });
    });
  }

  /**
   * Cleanup session coordinator
   */
  cleanup(): void {
    if (this.expiryTimeoutId !== undefined) {
      window.clearTimeout(this.expiryTimeoutId);
    }
    if (this.warningTimeoutId !== undefined) {
      window.clearTimeout(this.warningTimeoutId);
    }
    this.hideWarning();
    document.removeEventListener('qd:login', this.handleLogin);
  }

  /**
   * Get the session service instance
   */
  getSessionService(): SessionService {
    return this.sessionService;
  }
}
