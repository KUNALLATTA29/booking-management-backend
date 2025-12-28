import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { StoryList } from '../../src/components/StoryList';
import type { Story } from '../../src/types/Story';

/**
 * Integration tests for mobile device detection and orientation handling
 * Tests: mobile detection, desktop message, portrait/landscape orientations
 * Requirements: 1.5
 */

describe('Mobile Device Detection', () => {
  const stories: Story[] = [
    { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 }
  ];

  let originalUserAgent: string;
  let originalInnerWidth: number;

  beforeEach(() => {
    originalUserAgent = navigator.userAgent;
    originalInnerWidth = window.innerWidth;
  });

  afterEach(() => {
    // Restore original values
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: originalInnerWidth
    });
  });

  it('should display desktop message when viewport width is greater than 768px', () => {
    // Mock desktop viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024
    });

    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);
    const element = storyList.render();

    const desktopMessage = element.querySelector('.desktop-message');
    expect(desktopMessage).toBeTruthy();
    expect(element.textContent).toContain('Mobile Only');
  });

  it('should display stories when viewport width is 768px or less', () => {
    // Mock mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    });

    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);
    const element = storyList.render();

    const desktopMessage = element.querySelector('.desktop-message');
    expect(desktopMessage).toBeFalsy();
    
    const storyThumbnails = element.querySelectorAll('.story-thumbnail');
    expect(storyThumbnails.length).toBeGreaterThan(0);
  });

  it('should detect mobile user agent', () => {
    // Mock mobile user agent
    Object.defineProperty(navigator, 'userAgent', {
      writable: true,
      configurable: true,
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
    });

    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);
    const element = storyList.render();

    // Should show stories, not desktop message
    const desktopMessage = element.querySelector('.desktop-message');
    expect(desktopMessage).toBeFalsy();
  });

  it('should detect Android user agent', () => {
    // Mock Android user agent
    Object.defineProperty(navigator, 'userAgent', {
      writable: true,
      configurable: true,
      value: 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36'
    });

    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);
    const element = storyList.render();

    // Should show stories, not desktop message
    const desktopMessage = element.querySelector('.desktop-message');
    expect(desktopMessage).toBeFalsy();
  });
});

describe('Portrait and Landscape Orientations', () => {
  const stories: Story[] = [
    { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 },
    { id: '2', imageUrl: 'https://example.com/2.jpg', duration: 5000 }
  ];

  it('should render correctly in portrait orientation (width < height)', () => {
    // Mock portrait orientation
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 667
    });

    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);
    const element = storyList.render();

    expect(element.querySelector('.story-list-scroll')).toBeTruthy();
  });

  it('should render correctly in landscape orientation (width > height)', () => {
    // Mock landscape orientation
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 667
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 375
    });

    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);
    const element = storyList.render();

    expect(element.querySelector('.story-list-scroll')).toBeTruthy();
  });

  it('should maintain functionality when orientation changes', () => {
    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);

    // Start in portrait
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375
    });
    
    const element = storyList.render();
    expect(element.querySelector('.story-list-scroll')).toBeTruthy();

    // Simulate orientation change to landscape
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 667
    });

    // Re-render
    storyList.updateStories(stories);
    
    // Should still work
    expect(element.querySelector('.story-list-scroll')).toBeTruthy();
  });
});

describe('Responsive Design', () => {
  const stories: Story[] = [
    { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 }
  ];

  it('should handle very small mobile screens (320px)', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 320
    });

    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);
    const element = storyList.render();

    expect(element.querySelector('.story-list-scroll')).toBeTruthy();
  });

  it('should handle tablet-sized screens (768px)', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768
    });

    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);
    const element = storyList.render();

    // At exactly 768px, should still show stories
    expect(element.querySelector('.story-list-scroll')).toBeTruthy();
  });

  it('should handle large mobile screens (414px)', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 414
    });

    const onStorySelect = vi.fn();
    const storyList = new StoryList(stories, onStorySelect);
    const element = storyList.render();

    expect(element.querySelector('.story-list-scroll')).toBeTruthy();
  });
});
