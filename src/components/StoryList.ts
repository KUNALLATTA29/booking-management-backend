import type { Story } from '../types/Story';

/**
 * StoryList component - displays horizontally scrollable story previews
 * Handles story selection and mobile-only detection
 */
export class StoryList {
  private stories: Story[];
  private onStorySelect: (index: number) => void;
  private container: HTMLElement | null = null;
  private isLoading: boolean = false;

  /**
   * Creates a new StoryList component
   * @param stories - Array of stories to display
   * @param onStorySelect - Callback function when a story is selected
   */
  constructor(stories: Story[], onStorySelect: (index: number) => void) {
    this.stories = stories;
    this.onStorySelect = onStorySelect;
  }

  /**
   * Renders the story list component
   * @returns HTMLElement containing the story list
   */
  render(): HTMLElement {
    this.container = document.createElement('div');
    this.container.className = 'story-list';

    // Check if device is mobile
    if (!this.isMobileDevice()) {
      this.renderDesktopMessage();
      return this.container;
    }

    // Render loading state if needed
    if (this.isLoading) {
      this.renderLoadingState();
      return this.container;
    }

    // Render story thumbnails
    this.renderStoryThumbnails();

    return this.container;
  }

  /**
   * Sets the loading state and re-renders
   * @param loading - Whether the component is in loading state
   */
  setLoading(loading: boolean): void {
    this.isLoading = loading;
    if (this.container) {
      this.container.innerHTML = '';
      if (loading) {
        this.renderLoadingState();
      } else {
        this.renderStoryThumbnails();
      }
    }
  }

  /**
   * Updates the stories and re-renders
   * @param stories - New array of stories
   */
  updateStories(stories: Story[]): void {
    this.stories = stories;
    if (this.container) {
      this.container.innerHTML = '';
      this.renderStoryThumbnails();
    }
  }

  /**
   * Checks if the current device is mobile
   * @returns true if mobile device, false otherwise
   */
  private isMobileDevice(): boolean {
    // Check viewport width
    const isMobileWidth = window.innerWidth <= 768;
    
    // Check user agent for mobile devices
    const isMobileUserAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );

    // For demo purposes, also allow desktop if in mobile viewport
    const isInMobileViewport = window.innerWidth <= 768;

    return isMobileWidth || isMobileUserAgent || isInMobileViewport;
  }

  /**
   * Renders a message for desktop users
   */
  private renderDesktopMessage(): void {
    if (!this.container) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = 'desktop-message';
    messageDiv.innerHTML = `
      <div class="desktop-message-content">
        <h2>📱 Mobile Only</h2>
        <p>This Instagram Stories feature is designed for mobile devices.</p>
        <p>Please access this page from a mobile device or resize your browser window to mobile dimensions.</p>
      </div>
    `;

    this.container.appendChild(messageDiv);
  }

  /**
   * Renders the loading state
   */
  private renderLoadingState(): void {
    if (!this.container) return;

    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'story-list-loading';
    loadingDiv.innerHTML = `
      <div class="loading-spinner"></div>
      <p>Loading stories...</p>
    `;

    this.container.appendChild(loadingDiv);
  }

  /**
   * Renders story thumbnails in a horizontal scrollable container
   */
  private renderStoryThumbnails(): void {
    if (!this.container) return;

    // Filter to only image-based stories (all stories in our case are image-based)
    const imageStories = this.stories.filter(story => story.imageUrl);

    if (imageStories.length === 0) {
      this.renderEmptyState();
      return;
    }

    // Create scrollable container
    const scrollContainer = document.createElement('div');
    scrollContainer.className = 'story-list-scroll';

    // Create thumbnail for each story
    imageStories.forEach((story, index) => {
      const thumbnail = this.createThumbnail(story, index);
      scrollContainer.appendChild(thumbnail);
    });

    this.container.appendChild(scrollContainer);
  }

  /**
   * Creates a thumbnail element for a story
   * @param story - Story data
   * @param index - Index of the story in the array
   * @returns HTMLElement representing the thumbnail
   */
  private createThumbnail(story: Story, index: number): HTMLElement {
    const thumbnailDiv = document.createElement('div');
    thumbnailDiv.className = 'story-thumbnail';
    thumbnailDiv.setAttribute('data-story-id', story.id);
    thumbnailDiv.setAttribute('data-story-index', index.toString());

    // Create image element with lazy loading
    const img = document.createElement('img');
    img.src = story.imageUrl; // Use imageUrl as thumbnail since thumbnailUrl doesn't exist
    img.alt = `Story ${story.id}`;
    img.className = 'story-thumbnail-image';
    
    // Enable native lazy loading for better performance
    img.loading = 'lazy';

    // Handle image load error
    img.onerror = () => {
      img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999"%3EError%3C/text%3E%3C/svg%3E';
    };

    thumbnailDiv.appendChild(img);

    // Add click handler
    thumbnailDiv.addEventListener('click', () => {
      this.handleThumbnailClick(index);
    });

    // Add touch feedback
    thumbnailDiv.addEventListener('touchstart', () => {
      thumbnailDiv.classList.add('story-thumbnail-active');
    });

    thumbnailDiv.addEventListener('touchend', () => {
      thumbnailDiv.classList.remove('story-thumbnail-active');
    });

    return thumbnailDiv;
  }

  /**
   * Handles thumbnail click event
   * @param index - Index of the clicked story
   */
  private handleThumbnailClick(index: number): void {
    this.onStorySelect(index);
  }

  /**
   * Renders empty state when no stories are available
   */
  private renderEmptyState(): void {
    if (!this.container) return;

    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'story-list-empty';
    emptyDiv.innerHTML = `
      <p>No stories available</p>
    `;

    this.container.appendChild(emptyDiv);
  }
}
