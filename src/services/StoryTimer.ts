/**
 * Service for managing story timer with automatic progression
 * Handles timing logic for 5-second story duration with pause/resume capabilities
 */
export class StoryTimer {
  private timerId: number | null = null;
  private startTime: number = 0;
  private elapsedTime: number = 0;
  private duration: number = 0;
  private isPaused: boolean = false;
  private onCompleteCallback: (() => void) | null = null;

  /**
   * Starts the timer for the specified duration
   * @param duration - Duration in milliseconds (default 5000ms)
   * @param onComplete - Callback function to execute when timer completes
   */
  start(duration: number, onComplete: () => void): void {
    // Clean up any existing timer
    this.reset();

    this.duration = duration;
    this.onCompleteCallback = onComplete;
    this.startTime = Date.now();
    this.elapsedTime = 0;
    this.isPaused = false;

    // Start the timer
    this.timerId = window.setTimeout(() => {
      this.handleComplete();
    }, duration);
  }

  /**
   * Pauses the timer, preserving elapsed time
   */
  pause(): void {
    if (this.timerId === null || this.isPaused) {
      return;
    }

    // Calculate elapsed time before pausing
    this.elapsedTime += Date.now() - this.startTime;
    this.isPaused = true;

    // Clear the current timer
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  /**
   * Resumes the timer from where it was paused
   */
  resume(): void {
    if (!this.isPaused || this.onCompleteCallback === null) {
      return;
    }

    this.isPaused = false;
    this.startTime = Date.now();

    // Calculate remaining time
    const remainingTime = this.duration - this.elapsedTime;

    if (remainingTime <= 0) {
      // Timer should have already completed
      this.handleComplete();
      return;
    }

    // Start timer for remaining duration
    this.timerId = window.setTimeout(() => {
      this.handleComplete();
    }, remainingTime);
  }

  /**
   * Resets the timer and clears all state
   * Ensures proper cleanup to prevent memory leaks
   */
  reset(): void {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }

    this.startTime = 0;
    this.elapsedTime = 0;
    this.duration = 0;
    this.isPaused = false;
    this.onCompleteCallback = null;
  }

  /**
   * Gets the current elapsed time as a percentage of total duration
   * @returns Percentage (0-100) of elapsed time
   */
  getElapsedPercentage(): number {
    if (this.duration === 0) {
      return 0;
    }

    let currentElapsed = this.elapsedTime;

    // If timer is running (not paused), add current session time
    if (!this.isPaused && this.timerId !== null) {
      currentElapsed += Date.now() - this.startTime;
    }

    const percentage = (currentElapsed / this.duration) * 100;

    // Clamp between 0 and 100
    return Math.min(Math.max(percentage, 0), 100);
  }

  /**
   * Handles timer completion
   * Executes callback and cleans up timer state
   */
  private handleComplete(): void {
    const callback = this.onCompleteCallback;
    this.reset();

    if (callback) {
      callback();
    }
  }
}
