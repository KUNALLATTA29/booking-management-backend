/**
 * NavigationHandler - manages tap/click navigation for story viewer
 * Divides viewer into left (40%), center (20%), right (40%) tap zones
 * Handles both touch and mouse events for navigation
 */
export class NavigationHandler {
  private element: HTMLElement;
  private onPrevious: () => void;
  private onNext: () => void;
  private isAttached: boolean = false;

  // Bound event handlers for proper cleanup
  private boundTouchStartHandler: (e: TouchEvent) => void;
  private boundTouchEndHandler: (e: TouchEvent) => void;
  private boundClickHandler: (e: MouseEvent) => void;

  // Touch tracking
  private touchStartX: number = 0;
  private touchStartY: number = 0;

  // Debouncing for rapid taps
  private lastTapTime: number = 0;
  private readonly DEBOUNCE_DELAY: number = 100; // 100ms debounce

  /**
   * Creates a new NavigationHandler
   * @param element - The element to attach navigation to (typically the story viewer)
   * @param onPrevious - Callback for navigating to previous story
   * @param onNext - Callback for navigating to next story
   */
  constructor(element: HTMLElement, onPrevious: () => void, onNext: () => void) {
    this.element = element;
    this.onPrevious = onPrevious;
    this.onNext = onNext;

    // Bind event handlers to maintain context
    this.boundTouchStartHandler = this.handleTouchStart.bind(this);
    this.boundTouchEndHandler = this.handleTouchEnd.bind(this);
    this.boundClickHandler = this.handleClick.bind(this);
  }

  /**
   * Attaches event listeners to the element
   */
  attach(): void {
    if (this.isAttached) {
      return;
    }

    // Touch events for mobile
    this.element.addEventListener('touchstart', this.boundTouchStartHandler, { passive: false });
    this.element.addEventListener('touchend', this.boundTouchEndHandler, { passive: false });

    // Click events for mouse/desktop support
    this.element.addEventListener('click', this.boundClickHandler);

    this.isAttached = true;
  }

  /**
   * Detaches event listeners from the element
   * Important for cleanup to prevent memory leaks
   */
  detach(): void {
    if (!this.isAttached) {
      return;
    }

    this.element.removeEventListener('touchstart', this.boundTouchStartHandler);
    this.element.removeEventListener('touchend', this.boundTouchEndHandler);
    this.element.removeEventListener('click', this.boundClickHandler);

    this.isAttached = false;
  }

  /**
   * Handles touchstart event
   * Records initial touch position and prevents default behaviors
   */
  private handleTouchStart(e: TouchEvent): void {
    // Prevent default touch behaviors (scrolling, zooming)
    e.preventDefault();

    if (e.touches.length > 0) {
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
    }
  }

  /**
   * Handles touchend event
   * Determines tap zone and triggers appropriate navigation
   */
  private handleTouchEnd(e: TouchEvent): void {
    // Prevent default touch behaviors
    e.preventDefault();

    if (e.changedTouches.length === 0) {
      return;
    }

    const touch = e.changedTouches[0];
    const touchEndX = touch.clientX;
    const touchEndY = touch.clientY;

    // Check if this was a tap (not a swipe)
    // Allow small movement tolerance (10px)
    const deltaX = Math.abs(touchEndX - this.touchStartX);
    const deltaY = Math.abs(touchEndY - this.touchStartY);

    if (deltaX > 10 || deltaY > 10) {
      // This was a swipe, not a tap - ignore it
      return;
    }

    // Determine which zone was tapped
    this.handleTapAtPosition(touchEndX);
  }

  /**
   * Handles click event (for mouse/desktop support)
   * Determines click zone and triggers appropriate navigation
   */
  private handleClick(e: MouseEvent): void {
    const clickX = e.clientX;
    this.handleTapAtPosition(clickX);
  }

  /**
   * Determines which navigation zone was tapped/clicked and triggers navigation
   * Includes debouncing to prevent rapid tap issues
   * @param x - X coordinate of the tap/click
   */
  private handleTapAtPosition(x: number): void {
    // Debounce rapid taps
    const currentTime = Date.now();
    if (currentTime - this.lastTapTime < this.DEBOUNCE_DELAY) {
      return; // Ignore tap - too soon after last tap
    }
    this.lastTapTime = currentTime;

    const elementRect = this.element.getBoundingClientRect();
    const elementWidth = elementRect.width;
    const relativeX = x - elementRect.left;

    // Calculate zone boundaries
    // Left zone: 0% - 40%
    // Center zone: 40% - 60%
    // Right zone: 60% - 100%
    const leftZoneEnd = elementWidth * 0.4;
    const rightZoneStart = elementWidth * 0.6;

    if (relativeX < leftZoneEnd) {
      // Left zone - navigate to previous
      this.onPrevious();
    } else if (relativeX >= rightZoneStart) {
      // Right zone - navigate to next
      this.onNext();
    }
    // Center zone (40%-60%) - no action (could be used for pause/close in future)
  }
}
