/**
 * ProgressBar component - displays progress indicators for story viewing
 * Shows individual progress bars for each story with animation
 */
export class ProgressBar {
  private totalStories: number;
  private currentStoryIndex: number = 0;
  private currentProgress: number = 0;
  private container: HTMLElement | null = null;
  private progressBars: HTMLElement[] = [];

  /**
   * Creates a new ProgressBar component
   * @param totalStories - Total number of stories in the sequence
   */
  constructor(totalStories: number) {
    this.totalStories = totalStories;
  }

  /**
   * Renders the progress bar component
   * @returns HTMLElement containing all progress bars
   */
  render(): HTMLElement {
    this.container = document.createElement('div');
    this.container.className = 'progress-bar-container';

    // Create individual progress bars for each story
    for (let i = 0; i < this.totalStories; i++) {
      const progressBarWrapper = this.createProgressBar(i);
      this.progressBars.push(progressBarWrapper);
      this.container.appendChild(progressBarWrapper);
    }

    return this.container;
  }

  /**
   * Creates a single progress bar element
   * @param index - Index of the story this progress bar represents
   * @returns HTMLElement representing the progress bar
   */
  private createProgressBar(index: number): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'progress-bar-wrapper';
    wrapper.setAttribute('data-story-index', index.toString());

    const background = document.createElement('div');
    background.className = 'progress-bar-background';

    const fill = document.createElement('div');
    fill.className = 'progress-bar-fill';
    fill.style.width = '0%';

    background.appendChild(fill);
    wrapper.appendChild(background);

    return wrapper;
  }

  /**
   * Sets the current story and updates progress indicators
   * @param index - Index of the current story
   */
  setCurrentStory(index: number): void {
    if (index < 0 || index >= this.totalStories) {
      return;
    }

    this.currentStoryIndex = index;
    this.currentProgress = 0;

    // Update all progress bars
    this.progressBars.forEach((bar, i) => {
      const fill = bar.querySelector('.progress-bar-fill') as HTMLElement;
      
      if (i < index) {
        // Completed stories - 100% filled
        fill.style.width = '100%';
        bar.classList.add('progress-bar-completed');
        bar.classList.remove('progress-bar-active', 'progress-bar-upcoming');
      } else if (i === index) {
        // Current story - show current progress
        fill.style.width = '0%';
        bar.classList.add('progress-bar-active');
        bar.classList.remove('progress-bar-completed', 'progress-bar-upcoming');
      } else {
        // Upcoming stories - empty
        fill.style.width = '0%';
        bar.classList.add('progress-bar-upcoming');
        bar.classList.remove('progress-bar-completed', 'progress-bar-active');
      }
    });
  }

  /**
   * Updates the progress of the current story
   * @param percentage - Progress percentage (0-100)
   */
  updateProgress(percentage: number): void {
    // Clamp percentage between 0 and 100
    const clampedPercentage = Math.max(0, Math.min(100, percentage));
    this.currentProgress = clampedPercentage;

    // Update the current story's progress bar
    if (this.currentStoryIndex >= 0 && this.currentStoryIndex < this.progressBars.length) {
      const currentBar = this.progressBars[this.currentStoryIndex];
      const fill = currentBar.querySelector('.progress-bar-fill') as HTMLElement;
      
      if (fill) {
        fill.style.width = `${clampedPercentage}%`;
      }
    }
  }

  /**
   * Resets all progress bars to initial state
   */
  reset(): void {
    this.currentStoryIndex = 0;
    this.currentProgress = 0;

    this.progressBars.forEach((bar) => {
      const fill = bar.querySelector('.progress-bar-fill') as HTMLElement;
      fill.style.width = '0%';
      bar.classList.remove('progress-bar-completed', 'progress-bar-active', 'progress-bar-upcoming');
    });

    // Set first bar as active
    if (this.progressBars.length > 0) {
      this.progressBars[0].classList.add('progress-bar-active');
    }
  }

  /**
   * Gets the current story index
   * @returns Current story index
   */
  getCurrentStoryIndex(): number {
    return this.currentStoryIndex;
  }

  /**
   * Gets the current progress percentage
   * @returns Current progress percentage (0-100)
   */
  getCurrentProgress(): number {
    return this.currentProgress;
  }
}
