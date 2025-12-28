import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { StoryList } from '../../src/components/StoryList';
import { StoryViewer } from '../../src/components/StoryViewer';
import { StoryTimer } from '../../src/services/StoryTimer';
import { StoryDataLoader } from '../../src/services/StoryDataLoader';
import type { Story } from '../../src/types/Story';

/**
 * Integration tests for edge cases and final polish
 * Tests: empty story list, single story, network failures, timer cleanup, memory leaks
 * Requirements: All
 */

describe('Edge Cases - Empty Story List', () => {
  beforeEach(() => {
    // Mock mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    });
  });

  it('should display empty state when no stories are provided', () => {
    const onStorySelect = vi.fn();
    const storyList = new StoryList([], onStorySelect);
    
    const element = storyList.render();
    
    expect(element.querySelector('.story-list-empty')).toBeTruthy();
    expect(element.textContent).toContain('No stories available');
  });

  it('should not call onStorySelect when empty list is rendered', () => {
    const onStorySelect = vi.fn();
    const storyList = new StoryList([], onStorySelect);
    
    storyList.render();
    
    expect(onStorySelect).not.toHaveBeenCalled();
  });
});

describe('Edge Cases - Single Story', () => {
  const singleStory: Story = {
    id: 'single-story',
    imageUrl: 'https://example.com/image.jpg',
    thumbnailUrl: 'https://example.com/thumb.jpg',
    duration: 5000
  };

  beforeEach(() => {
    // Mock mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    });
  });

  it('should render single story correctly', () => {
    const onStorySelect = vi.fn();
    const storyList = new StoryList([singleStory], onStorySelect);
    
    const element = storyList.render();
    const thumbnails = element.querySelectorAll('.story-thumbnail');
    
    expect(thumbnails.length).toBe(1);
  });

  it('should close viewer after single story completes', () => {
    const viewer = new StoryViewer([singleStory], 0);
    viewer.open();
    
    const container = document.querySelector('.story-viewer');
    expect(container).toBeTruthy();
    
    // Navigate to next (should close since it's the last story)
    viewer.next();
    
    // Viewer should be closed
    const containerAfter = document.querySelector('.story-viewer');
    expect(containerAfter).toBeFalsy();
  });

  it('should stay on first story when tapping left on single story', () => {
    const viewer = new StoryViewer([singleStory], 0);
    viewer.open();
    
    const initialIndex = viewer.getCurrentIndex();
    viewer.previous();
    
    expect(viewer.getCurrentIndex()).toBe(initialIndex);
    expect(viewer.getCurrentIndex()).toBe(0);
    
    viewer.close();
  });
});

describe('Edge Cases - Network Failures', () => {
  it('should handle fetch failure gracefully', async () => {
    const loader = new StoryDataLoader();
    
    // Mock fetch to fail
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
    
    await expect(loader.loadStories('/invalid-url')).rejects.toThrow();
  });

  it('should display error state when story image fails to load', () => {
    const story: Story = {
      id: 'broken-story',
      imageUrl: 'https://invalid-url.com/broken.jpg',
      thumbnailUrl: 'https://invalid-url.com/thumb.jpg',
      duration: 5000
    };

    const viewer = new StoryViewer([story], 0);
    viewer.open();
    
    // Simulate image load error
    const img = document.querySelector('.story-image') as HTMLImageElement;
    if (img) {
      img.dispatchEvent(new Event('error'));
    }
    
    // Error state should be visible
    const errorElement = document.querySelector('.story-error');
    expect(errorElement).toBeTruthy();
    
    viewer.close();
  });

  it('should handle invalid JSON data', async () => {
    const loader = new StoryDataLoader();
    
    // Mock fetch to return invalid JSON
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.reject(new Error('Invalid JSON'))
    } as Response);
    
    await expect(loader.loadStories('/invalid.json')).rejects.toThrow();
  });
});

describe('Timer Cleanup and Memory Leaks', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should clear timer when viewer is closed', () => {
    const story: Story = {
      id: 'test-story',
      imageUrl: 'https://example.com/image.jpg',
      duration: 5000
    };

    const viewer = new StoryViewer([story], 0);
    viewer.open();
    
    // Close viewer
    viewer.close();
    
    // Advance timers - callback should not be called
    vi.advanceTimersByTime(6000);
    
    // Viewer should remain closed
    const container = document.querySelector('.story-viewer');
    expect(container).toBeFalsy();
  });

  it('should reset timer on manual navigation', () => {
    const timer = new StoryTimer();
    const callback = vi.fn();
    
    timer.start(5000, callback);
    
    // Advance time partially
    vi.advanceTimersByTime(2000);
    
    // Reset timer
    timer.reset();
    
    // Advance remaining time
    vi.advanceTimersByTime(3000);
    
    // Callback should not have been called
    expect(callback).not.toHaveBeenCalled();
  });

  it('should clean up all timers when StoryTimer is reset', () => {
    const timer = new StoryTimer();
    const callback = vi.fn();
    
    // Start multiple times
    timer.start(5000, callback);
    timer.reset();
    timer.start(5000, callback);
    timer.reset();
    
    // Advance time
    vi.advanceTimersByTime(10000);
    
    // No callbacks should fire
    expect(callback).not.toHaveBeenCalled();
  });

  it('should not leak memory when opening and closing viewer multiple times', () => {
    const stories: Story[] = [
      { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 },
      { id: '2', imageUrl: 'https://example.com/2.jpg', duration: 5000 }
    ];

    // Open and close viewer multiple times
    for (let i = 0; i < 5; i++) {
      const viewer = new StoryViewer(stories, 0);
      viewer.open();
      viewer.close();
    }

    // Should only have no viewers in DOM
    const viewers = document.querySelectorAll('.story-viewer');
    expect(viewers.length).toBe(0);
  });
});

describe('Loading States', () => {
  beforeEach(() => {
    // Mock mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    });
  });

  it('should display loading state initially', () => {
    const onStorySelect = vi.fn();
    const storyList = new StoryList([], onStorySelect);
    
    storyList.setLoading(true);
    const element = storyList.render();
    
    expect(element.querySelector('.story-list-loading')).toBeTruthy();
    expect(element.textContent).toContain('Loading stories');
  });

  it('should hide loading state after stories are loaded', () => {
    const stories: Story[] = [
      { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 }
    ];
    const onStorySelect = vi.fn();
    const storyList = new StoryList([], onStorySelect);
    
    storyList.setLoading(true);
    storyList.render();
    
    storyList.setLoading(false);
    storyList.updateStories(stories);
    
    const element = document.querySelector('.story-list-loading');
    expect(element).toBeFalsy();
  });

  it('should show loading indicator in story viewer while image loads', () => {
    const story: Story = {
      id: 'test',
      imageUrl: 'https://example.com/image.jpg',
      duration: 5000
    };

    const viewer = new StoryViewer([story], 0);
    viewer.open();
    
    // Loading indicator should be visible initially
    const loadingElement = document.querySelector('.story-loading');
    expect(loadingElement).toBeTruthy();
    
    viewer.close();
  });
});

describe('Error States', () => {
  it('should display error state when image fails to load', () => {
    const story: Story = {
      id: 'broken',
      imageUrl: 'https://invalid.com/broken.jpg',
      duration: 5000
    };

    const viewer = new StoryViewer([story], 0);
    viewer.open();
    
    // Simulate image error
    const img = document.querySelector('.story-image') as HTMLImageElement;
    if (img) {
      img.dispatchEvent(new Event('error'));
    }
    
    const errorElement = document.querySelector('.story-error');
    expect(errorElement).toBeTruthy();
    
    viewer.close();
  });

  it('should provide retry button in error state', () => {
    const story: Story = {
      id: 'broken',
      imageUrl: 'https://invalid.com/broken.jpg',
      duration: 5000
    };

    const viewer = new StoryViewer([story], 0);
    viewer.open();
    
    const retryButton = document.querySelector('.retry-button');
    expect(retryButton).toBeTruthy();
    
    viewer.close();
  });
});

describe('Boundary Conditions', () => {
  const stories: Story[] = [
    { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 },
    { id: '2', imageUrl: 'https://example.com/2.jpg', duration: 5000 },
    { id: '3', imageUrl: 'https://example.com/3.jpg', duration: 5000 }
  ];

  it('should stay on first story when navigating previous from index 0', () => {
    const viewer = new StoryViewer(stories, 0);
    viewer.open();
    
    expect(viewer.getCurrentIndex()).toBe(0);
    viewer.previous();
    expect(viewer.getCurrentIndex()).toBe(0);
    
    viewer.close();
  });

  it('should close viewer when navigating next from last story', () => {
    const viewer = new StoryViewer(stories, stories.length - 1);
    viewer.open();
    
    expect(viewer.getCurrentIndex()).toBe(stories.length - 1);
    viewer.next();
    
    // Viewer should be closed
    const container = document.querySelector('.story-viewer');
    expect(container).toBeFalsy();
  });

  it('should handle invalid initial index by clamping to valid range', () => {
    const viewer = new StoryViewer(stories, 999);
    viewer.open();
    
    // Should clamp to last valid index
    expect(viewer.getCurrentIndex()).toBe(stories.length - 1);
    
    viewer.close();
  });

  it('should handle negative initial index by clamping to 0', () => {
    const viewer = new StoryViewer(stories, -5);
    viewer.open();
    
    // Should clamp to 0
    expect(viewer.getCurrentIndex()).toBe(0);
    
    viewer.close();
  });
});
