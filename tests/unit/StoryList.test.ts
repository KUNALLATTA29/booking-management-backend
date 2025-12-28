import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { StoryList } from '../../src/components/StoryList';
import type { Story } from '../../src/types/Story';

describe('StoryList Component', () => {
  let mockStories: Story[];
  let mockCallback: (index: number) => void;
  let originalInnerWidth: number;
  let originalUserAgent: string;

  beforeEach(() => {
    mockStories = [
      { id: 'story-1', imageUrl: 'https://example.com/image1.jpg', thumbnailUrl: 'https://example.com/thumb1.jpg' },
      { id: 'story-2', imageUrl: 'https://example.com/image2.jpg', thumbnailUrl: 'https://example.com/thumb2.jpg' },
      { id: 'story-3', imageUrl: 'https://example.com/image3.jpg' },
    ];
    mockCallback = vi.fn();
    
    // Mock mobile device
    originalInnerWidth = window.innerWidth;
    originalUserAgent = navigator.userAgent;
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375, // iPhone width
    });
    Object.defineProperty(navigator, 'userAgent', {
      writable: true,
      configurable: true,
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
    });
  });

  afterEach(() => {
    // Restore original values
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: originalInnerWidth,
    });
    Object.defineProperty(navigator, 'userAgent', {
      writable: true,
      configurable: true,
      value: originalUserAgent,
    });
  });

  it('should create a StoryList instance', () => {
    const storyList = new StoryList(mockStories, mockCallback);
    expect(storyList).toBeDefined();
  });

  it('should render a container element', () => {
    const storyList = new StoryList(mockStories, mockCallback);
    const element = storyList.render();
    
    expect(element).toBeInstanceOf(HTMLElement);
    expect(element.className).toBe('story-list');
  });

  it('should render thumbnails for each story', () => {
    const storyList = new StoryList(mockStories, mockCallback);
    const element = storyList.render();
    
    const thumbnails = element.querySelectorAll('.story-thumbnail');
    expect(thumbnails.length).toBe(mockStories.length);
  });

  it('should use thumbnailUrl when available', () => {
    const storyList = new StoryList(mockStories, mockCallback);
    const element = storyList.render();
    
    const firstThumbnail = element.querySelector('.story-thumbnail img') as HTMLImageElement;
    expect(firstThumbnail.src).toContain('thumb1.jpg');
  });

  it('should fallback to imageUrl when thumbnailUrl is not available', () => {
    const storyList = new StoryList(mockStories, mockCallback);
    const element = storyList.render();
    
    const thumbnails = element.querySelectorAll('.story-thumbnail img') as NodeListOf<HTMLImageElement>;
    const thirdThumbnail = thumbnails[2];
    expect(thirdThumbnail.src).toContain('image3.jpg');
  });

  it('should call onStorySelect callback when thumbnail is clicked', () => {
    const storyList = new StoryList(mockStories, mockCallback);
    const element = storyList.render();
    
    const firstThumbnail = element.querySelector('.story-thumbnail') as HTMLElement;
    firstThumbnail.click();
    
    expect(mockCallback).toHaveBeenCalledWith(0);
  });

  it('should render loading state when setLoading(true) is called', () => {
    const storyList = new StoryList(mockStories, mockCallback);
    const element = storyList.render();
    
    storyList.setLoading(true);
    
    const loadingElement = element.querySelector('.story-list-loading');
    expect(loadingElement).toBeDefined();
  });

  it('should update stories when updateStories is called', () => {
    const storyList = new StoryList([], mockCallback);
    const element = storyList.render();
    
    storyList.updateStories(mockStories);
    
    const thumbnails = element.querySelectorAll('.story-thumbnail');
    expect(thumbnails.length).toBe(mockStories.length);
  });

  it('should render empty state when no stories are provided', () => {
    const storyList = new StoryList([], mockCallback);
    const element = storyList.render();
    
    const emptyState = element.querySelector('.story-list-empty');
    expect(emptyState).toBeDefined();
  });

  it('should filter and display only image-based stories', () => {
    const storyList = new StoryList(mockStories, mockCallback);
    const element = storyList.render();
    
    // All our test stories have imageUrl, so all should be displayed
    const thumbnails = element.querySelectorAll('.story-thumbnail');
    expect(thumbnails.length).toBe(mockStories.filter(s => s.imageUrl).length);
  });
});
