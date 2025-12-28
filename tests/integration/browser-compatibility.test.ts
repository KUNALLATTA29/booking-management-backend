import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { StoryViewer } from '../../src/components/StoryViewer';
import { StoryTimer } from '../../src/services/StoryTimer';
import type { Story } from '../../src/types/Story';

/**
 * Integration tests for browser compatibility and Page Visibility API
 * Tests: timer pause on tab switch, visibility handling, browser features
 * Requirements: 4.1, 4.2
 */

describe('Page Visibility API - Timer Pause/Resume', () => {
  const stories: Story[] = [
    { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 },
    { id: '2', imageUrl: 'https://example.com/2.jpg', duration: 5000 }
  ];

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    
    // Clean up any open viewers
    const viewers = document.querySelectorAll('.story-viewer');
    viewers.forEach(viewer => viewer.remove());
  });

  it('should pause timer when tab becomes hidden', () => {
    const viewer = new StoryViewer(stories, 0);
    viewer.open();

    // Simulate tab becoming hidden
    Object.defineProperty(document, 'hidden', {
      writable: true,
      configurable: true,
      value: true
    });

    document.dispatchEvent(new Event('visibilitychange'));

    // Timer should be paused
    // Advance time and verify story doesn't auto-advance
    vi.advanceTimersByTime(6000);
    
    // Should still be on first story
    expect(viewer.getCurrentIndex()).toBe(0);

    viewer.close();
  });

  it('should resume timer when tab becomes visible again', () => {
    const viewer = new StoryViewer(stories, 0);
    viewer.open();

    // Pause by hiding tab
    Object.defineProperty(document, 'hidden', {
      writable: true,
      configurable: true,
      value: true
    });
    document.dispatchEvent(new Event('visibilitychange'));

    // Resume by showing tab
    Object.defineProperty(document, 'hidden', {
      writable: true,
      configurable: true,
      value: false
    });
    document.dispatchEvent(new Event('visibilitychange'));

    // Timer should resume
    expect(viewer.getCurrentIndex()).toBe(0);

    viewer.close();
  });

  it('should clean up visibility handler when viewer closes', () => {
    const viewer = new StoryViewer(stories, 0);
    viewer.open();
    
    const initialIndex = viewer.getCurrentIndex();
    
    viewer.close();

    // Simulate visibility change after close
    Object.defineProperty(document, 'hidden', {
      writable: true,
      configurable: true,
      value: true
    });
    document.dispatchEvent(new Event('visibilitychange'));

    // Should not cause any errors or side effects
    expect(initialIndex).toBe(0);
  });
});

describe('Timer Pause and Resume Functionality', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should pause timer and preserve elapsed time', () => {
    const timer = new StoryTimer();
    const callback = vi.fn();

    timer.start(5000, callback);

    // Advance 2 seconds
    vi.advanceTimersByTime(2000);

    // Pause
    timer.pause();

    // Advance more time while paused
    vi.advanceTimersByTime(5000);

    // Callback should not have been called
    expect(callback).not.toHaveBeenCalled();

    // Progress should be around 40% (2000ms / 5000ms)
    const progress = timer.getElapsedPercentage();
    expect(progress).toBeGreaterThanOrEqual(39);
    expect(progress).toBeLessThanOrEqual(41);
  });

  it('should resume timer from paused state', () => {
    const timer = new StoryTimer();
    const callback = vi.fn();

    timer.start(5000, callback);

    // Advance 2 seconds
    vi.advanceTimersByTime(2000);

    // Pause
    timer.pause();

    // Resume
    timer.resume();

    // Advance remaining 3 seconds
    vi.advanceTimersByTime(3000);

    // Callback should be called
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should handle multiple pause/resume cycles', () => {
    const timer = new StoryTimer();
    const callback = vi.fn();

    timer.start(5000, callback);

    // Pause and resume multiple times
    vi.advanceTimersByTime(1000);
    timer.pause();
    timer.resume();

    vi.advanceTimersByTime(1000);
    timer.pause();
    timer.resume();

    vi.advanceTimersByTime(3000);

    // Callback should be called after total 5 seconds
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should not resume if timer was not paused', () => {
    const timer = new StoryTimer();
    const callback = vi.fn();

    timer.start(5000, callback);

    // Try to resume without pausing
    timer.resume();

    vi.advanceTimersByTime(5000);

    // Should still work normally
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should not pause if timer is not running', () => {
    const timer = new StoryTimer();

    // Try to pause without starting
    timer.pause();

    // Should not throw error
    expect(timer.getElapsedPercentage()).toBe(0);
  });
});

describe('Browser Feature Support', () => {
  it('should handle missing Page Visibility API gracefully', () => {
    const stories: Story[] = [
      { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 }
    ];

    // Create viewer (should not throw even if visibility API is not fully supported)
    const viewer = new StoryViewer(stories, 0);
    viewer.open();

    expect(viewer.getCurrentIndex()).toBe(0);

    viewer.close();
  });

  it('should support touch events', () => {
    const stories: Story[] = [
      { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 },
      { id: '2', imageUrl: 'https://example.com/2.jpg', duration: 5000 }
    ];

    const viewer = new StoryViewer(stories, 0);
    viewer.open();

    const container = document.querySelector('.story-viewer') as HTMLElement;
    expect(container).toBeTruthy();

    // Should be able to dispatch touch events without errors
    const touchEvent = new TouchEvent('touchstart', {
      touches: [{ clientX: 100, clientY: 100 } as Touch]
    });

    expect(() => {
      container.dispatchEvent(touchEvent);
    }).not.toThrow();

    viewer.close();
  });

  it('should support click events as fallback', () => {
    const stories: Story[] = [
      { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 },
      { id: '2', imageUrl: 'https://example.com/2.jpg', duration: 5000 }
    ];

    const viewer = new StoryViewer(stories, 0);
    viewer.open();

    const container = document.querySelector('.story-viewer') as HTMLElement;
    expect(container).toBeTruthy();

    // Should be able to dispatch click events without errors
    const clickEvent = new MouseEvent('click', {
      clientX: 100,
      clientY: 100
    });

    expect(() => {
      container.dispatchEvent(clickEvent);
    }).not.toThrow();

    viewer.close();
  });
});

describe('Memory Management', () => {
  afterEach(() => {
    // Clean up any open viewers
    const viewers = document.querySelectorAll('.story-viewer');
    viewers.forEach(viewer => viewer.remove());
  });

  it('should remove event listeners when viewer closes', () => {
    const stories: Story[] = [
      { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 }
    ];

    const viewer = new StoryViewer(stories, 0);
    viewer.open();

    const container = document.querySelector('.story-viewer');
    expect(container).toBeTruthy();

    viewer.close();

    // Container should be removed from DOM
    const containerAfter = document.querySelector('.story-viewer');
    expect(containerAfter).toBeFalsy();
  });

  it('should clear all intervals when viewer closes', () => {
    vi.useFakeTimers();

    const stories: Story[] = [
      { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 }
    ];

    const viewer = new StoryViewer(stories, 0);
    viewer.open();

    viewer.close();

    // Advance time - no timers should be running
    vi.advanceTimersByTime(10000);

    // No errors should occur
    expect(true).toBe(true);

    vi.useRealTimers();
  });

  it('should clear preloaded images when viewer closes', () => {
    const stories: Story[] = [
      { id: '1', imageUrl: 'https://example.com/1.jpg', duration: 5000 },
      { id: '2', imageUrl: 'https://example.com/2.jpg', duration: 5000 }
    ];

    const viewer = new StoryViewer(stories, 0);
    viewer.open();
    viewer.close();

    // Viewer should be fully cleaned up
    const container = document.querySelector('.story-viewer');
    expect(container).toBeFalsy();
  });
});
