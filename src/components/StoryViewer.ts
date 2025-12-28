/**
 * StoryViewer component - full-screen story viewing interface
 * Integrates ProgressBar, NavigationHandler, and StoryTimer
 * Handles story display, navigation, loading states, and automatic progression
 */
import { Story } from '../types/Story';
import { ProgressBar } from './ProgressBar';
import { NavigationHandler } from './NavigationHandler';
import { StoryTimer } from '../services/StoryTimer';

export class StoryViewer {
  private stories: Story[];
  private currentIndex: number = 0;
  private container: HTMLElement | null = null;
  private imageElement: HTMLImageElement | null = null;
  private loadingElement: HTMLElement | null = null;
  private errorElement: HTMLElement | null = null;
  private progressBar: ProgressBar;
  private navigationHandler: NavigationHandler | null = null;
  private timer: StoryTimer;
  private isOpen: boolean = false;
  private progressUpdateInterval: number | null = null;
  private transitionsEnabled: boolean = true;
  private isTransitioning: boolean = false;
  private transitionDirection: 'left' | 'right' | null = null;
  private preloadedImages: Map<number, HTMLImageElement> = new Map();
  private visibilityChangeHandler: (() => void) | null = null;
  private onCompleteCallback: ((completedIndex: number) => void) | null = null;

  /**
   * Creates a new StoryViewer
   * @param stories - Array of stories to display
   * @param initialIndex - Index of the story to display first (default 0)
   * @param enableTransitions - Whether to enable slide transitions (default true)
   * @param onComplete - Callback when story sequence completes (optional)
   */
  constructor(
    stories: Story[], 
    initialIndex: number = 0, 
    enableTransitions: boolean = true,
    onComplete?: (completedIndex: number) => void
  ) {
    this.stories = stories;
    this.currentIndex = Math.max(0, Math.min(initialIndex, stories.length - 1));
    this.progressBar = new ProgressBar(stories.length);
    this.timer = new StoryTimer();
    this.transitionsEnabled = enableTransitions;
    this.onCompleteCallback = onComplete || null;
    this.setupVisibilityHandler();
  }

  /**
   * Opens the story viewer in full-screen mode
   */
  open(): void {
    if (this.isOpen) {
      return;
    }

    this.isOpen = true;
    this.render();
    this.displayStory(this.currentIndex);
    this.attachVisibilityHandler();
    this.attachEscapeKeyHandler();
  }

  /**
   * Closes the story viewer and cleans up resources
   */
  close(): void {
    if (!this.isOpen) {
      return;
    }

    this.isOpen = false;
    this.cleanup();
    this.detachVisibilityHandler();
    this.detachEscapeKeyHandler();

    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }

    this.container = null;
  }

  /**
   * Navigates to the next story
   */
  next(): void {
    if (this.isTransitioning) {
      return; // Prevent navigation during transition
    }

    if (this.currentIndex < this.stories.length - 1) {
      this.transitionDirection = 'left'; // Moving forward = slide left
      this.currentIndex++;
      this.displayStory(this.currentIndex);
    } else {
      // Last story - trigger completion callback
      const completedIndex = this.currentIndex;
      this.close();
      
      // Call the completion callback if provided
      if (this.onCompleteCallback) {
        this.onCompleteCallback(completedIndex);
      }
    }
  }

  /**
   * Navigates to the previous story
   */
  previous(): void {
    if (this.isTransitioning) {
      return; // Prevent navigation during transition
    }

    if (this.currentIndex > 0) {
      this.transitionDirection = 'right'; // Moving backward = slide right
      this.currentIndex--;
      this.displayStory(this.currentIndex);
    }
    // If already at first story, do nothing (boundary condition)
  }

  /**
   * Gets the current story index
   * @returns Current story index
   */
  getCurrentIndex(): number {
    return this.currentIndex;
  }

  /**
   * Enables or disables transition effects
   * @param enabled - Whether transitions should be enabled
   */
  setTransitionsEnabled(enabled: boolean): void {
    this.transitionsEnabled = enabled;
  }

  /**
   * Gets whether transitions are enabled
   * @returns Whether transitions are enabled
   */
  getTransitionsEnabled(): boolean {
    return this.transitionsEnabled;
  }

  /**
   * Renders the story viewer UI
   */
  private render(): void {
    // Create main container
    this.container = document.createElement('div');
    this.container.className = 'story-viewer';

    // Create close button
    const closeButton = document.createElement('button');
    closeButton.className = 'story-close-button';
    closeButton.innerHTML = '×';
    closeButton.setAttribute('aria-label', 'Close story viewer');
    closeButton.addEventListener('click', (e) => {
      // Stop event propagation to prevent NavigationHandler from intercepting
      e.stopPropagation();
      e.preventDefault();
      this.close();
    });
    // Also handle touch events separately to ensure they don't trigger navigation
    closeButton.addEventListener('touchend', (e) => {
      e.stopPropagation();
      e.preventDefault();
      this.close();
    });
    this.container.appendChild(closeButton);

    // Create and add progress bar
    const progressBarElement = this.progressBar.render();
    this.container.appendChild(progressBarElement);

    // Create story content container
    const contentContainer = document.createElement('div');
    contentContainer.className = 'story-content';

    // Create loading indicator
    this.loadingElement = document.createElement('div');
    this.loadingElement.className = 'story-loading';
    this.loadingElement.innerHTML = '<div class="loading-spinner"></div>';
    contentContainer.appendChild(this.loadingElement);

    // Create error state
    this.errorElement = document.createElement('div');
    this.errorElement.className = 'story-error';
    this.errorElement.innerHTML = '<p>Failed to load story</p><button class="retry-button">Retry</button>';
    this.errorElement.style.display = 'none';
    
    // Add retry button handler
    const retryButton = this.errorElement.querySelector('.retry-button');
    if (retryButton) {
      retryButton.addEventListener('click', () => {
        this.displayStory(this.currentIndex);
      });
    }
    
    contentContainer.appendChild(this.errorElement);

    // Create image element
    this.imageElement = document.createElement('img');
    this.imageElement.className = 'story-image';
    this.imageElement.style.display = 'none';
    contentContainer.appendChild(this.imageElement);

    this.container.appendChild(contentContainer);

    // Add to DOM
    document.body.appendChild(this.container);

    // Set up navigation handler
    this.navigationHandler = new NavigationHandler(
      this.container,
      () => this.previous(),
      () => this.next()
    );
    this.navigationHandler.attach();
  }

  /**
   * Displays a story at the specified index
   * @param index - Index of the story to display
   */
  private displayStory(index: number): void {
    // Cleanup previous story
    this.stopTimer();
    this.stopProgressUpdates();

    // Update progress bar
    this.progressBar.setCurrentStory(index);

    // Get story
    const story = this.stories[index];
    if (!story) {
      this.showError();
      return;
    }

    // Show loading state
    this.showLoading();

    // Preload next story image in background
    this.preloadNextStory(index);

    // Load image
    if (this.imageElement) {
      // Check if image is already preloaded
      const preloadedImage = this.preloadedImages.get(index);
      
      if (preloadedImage && preloadedImage.complete) {
        // Image already loaded - use it immediately
        this.hideLoading();
        this.hideError();
        
        if (this.transitionsEnabled && this.transitionDirection) {
          this.applyTransition(story.imageUrl);
        } else {
          this.imageElement.src = story.imageUrl;
          this.imageElement.style.display = 'block';
          this.startTimer(story.duration || 5000);
        }
      } else {
        // Create a new image to preload
        const img = new Image();
        
        img.onload = () => {
          // Image loaded successfully
          this.hideLoading();
          this.hideError();
          
          if (this.imageElement) {
            // Apply transition if enabled
            if (this.transitionsEnabled && this.transitionDirection) {
              this.applyTransition(story.imageUrl);
            } else {
              // No transition - just update image
              this.imageElement.src = story.imageUrl;
              this.imageElement.style.display = 'block';
              this.startTimer(story.duration || 5000);
            }
          } else {
            this.startTimer(story.duration || 5000);
          }
        };

        img.onerror = () => {
          // Image failed to load
          this.hideLoading();
          this.showError();
        };

        // Start loading
        img.src = story.imageUrl;
      }
    }
  }

  /**
   * Preloads the next story image in the background for better performance
   * @param currentIndex - Current story index
   */
  private preloadNextStory(currentIndex: number): void {
    const nextIndex = currentIndex + 1;
    
    if (nextIndex >= this.stories.length) {
      return; // No next story to preload
    }

    // Check if already preloaded
    if (this.preloadedImages.has(nextIndex)) {
      return;
    }

    const nextStory = this.stories[nextIndex];
    if (!nextStory || !nextStory.imageUrl) {
      return;
    }

    // Preload the image
    const img = new Image();
    img.src = nextStory.imageUrl;
    this.preloadedImages.set(nextIndex, img);
  }

  /**
   * Applies crossfade transition effect when changing stories
   * @param newImageUrl - URL of the new image to display
   */
  private applyTransition(newImageUrl: string): void {
    if (!this.imageElement || !this.container) {
      return;
    }

    // Mark as transitioning
    this.isTransitioning = true;
    this.container.classList.add('transitioning');

    // Create a new image element for the incoming story
    const newImage = document.createElement('img');
    newImage.className = 'story-image';
    newImage.src = newImageUrl;
    newImage.style.opacity = '0';
    newImage.style.display = 'block';

    // Add new image to container
    const contentContainer = this.container.querySelector('.story-content');
    if (contentContainer) {
      contentContainer.appendChild(newImage);
    }

    // Wait a frame for the new image to be added to DOM
    requestAnimationFrame(() => {
      // Fade out old image
      if (this.imageElement) {
        this.imageElement.style.opacity = '0';
      }

      // Fade in new image
      newImage.style.opacity = '1';

      // After transition completes, clean up
      setTimeout(() => {
        // Remove old image
        if (this.imageElement && this.imageElement.parentNode) {
          this.imageElement.parentNode.removeChild(this.imageElement);
        }

        // Set new image as the current image
        this.imageElement = newImage;

        if (this.container) {
          this.container.classList.remove('transitioning');
        }
        this.isTransitioning = false;
        this.transitionDirection = null;

        // Start timer after transition completes
        const story = this.stories[this.currentIndex];
        this.startTimer(story.duration || 5000);
      }, 300); // Match CSS transition duration
    });
  }

  /**
   * Starts the automatic progression timer
   * @param duration - Duration in milliseconds
   */
  private startTimer(duration: number): void {
    this.timer.start(duration, () => {
      // Timer completed - advance to next story
      this.next();
    });

    // Start progress updates
    this.startProgressUpdates();
  }

  /**
   * Stops the automatic progression timer
   */
  private stopTimer(): void {
    this.timer.reset();
  }

  /**
   * Starts periodic progress bar updates
   */
  private startProgressUpdates(): void {
    this.stopProgressUpdates();

    // Update progress every 50ms for smooth animation
    this.progressUpdateInterval = window.setInterval(() => {
      const percentage = this.timer.getElapsedPercentage();
      this.progressBar.updateProgress(percentage);
    }, 50);
  }

  /**
   * Stops periodic progress bar updates
   */
  private stopProgressUpdates(): void {
    if (this.progressUpdateInterval !== null) {
      window.clearInterval(this.progressUpdateInterval);
      this.progressUpdateInterval = null;
    }
  }

  /**
   * Shows the loading indicator
   */
  private showLoading(): void {
    if (this.loadingElement) {
      this.loadingElement.style.display = 'flex';
    }
    if (this.imageElement) {
      this.imageElement.style.display = 'none';
    }
  }

  /**
   * Hides the loading indicator
   */
  private hideLoading(): void {
    if (this.loadingElement) {
      this.loadingElement.style.display = 'none';
    }
  }

  /**
   * Shows the error state
   */
  private showError(): void {
    if (this.errorElement) {
      this.errorElement.style.display = 'flex';
    }
    if (this.imageElement) {
      this.imageElement.style.display = 'none';
    }
  }

  /**
   * Hides the error state
   */
  private hideError(): void {
    if (this.errorElement) {
      this.errorElement.style.display = 'none';
    }
  }

  /**
   * Cleans up resources to prevent memory leaks
   */
  private cleanup(): void {
    this.stopTimer();
    this.stopProgressUpdates();

    if (this.navigationHandler) {
      this.navigationHandler.detach();
      this.navigationHandler = null;
    }

    if (this.imageElement) {
      this.imageElement.src = '';
      this.imageElement.classList.remove(
        'transition-enabled',
        'slide-left-enter',
        'slide-left-active',
        'slide-left-exit',
        'slide-right-enter',
        'slide-right-active',
        'slide-right-exit'
      );
    }

    if (this.container) {
      this.container.classList.remove('transitioning');
    }

    this.isTransitioning = false;
    this.transitionDirection = null;
    
    // Clear preloaded images
    this.preloadedImages.clear();
  }

  /**
   * Sets up the Page Visibility API handler to pause timers when tab is inactive
   */
  private setupVisibilityHandler(): void {
    this.visibilityChangeHandler = () => {
      if (document.hidden) {
        // Tab is hidden - pause timer
        this.timer.pause();
      } else {
        // Tab is visible - resume timer
        this.timer.resume();
      }
    };
  }

  /**
   * Attaches the visibility change handler
   */
  private attachVisibilityHandler(): void {
    if (this.visibilityChangeHandler) {
      document.addEventListener('visibilitychange', this.visibilityChangeHandler);
    }
  }

  /**
   * Detaches the visibility change handler
   */
  private detachVisibilityHandler(): void {
    if (this.visibilityChangeHandler) {
      document.removeEventListener('visibilitychange', this.visibilityChangeHandler);
    }
  }

  /**
   * Handles escape key press to close viewer
   */
  private handleEscapeKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' || event.key === 'Esc') {
      this.close();
    }
  };

  /**
   * Attaches the escape key handler
   */
  private attachEscapeKeyHandler(): void {
    document.addEventListener('keydown', this.handleEscapeKey);
  }

  /**
   * Detaches the escape key handler
   */
  private detachEscapeKeyHandler(): void {
    document.removeEventListener('keydown', this.handleEscapeKey);
  }
}
