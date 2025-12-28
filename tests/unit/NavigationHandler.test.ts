import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NavigationHandler } from '../../src/components/NavigationHandler';

describe('NavigationHandler', () => {
  let element: HTMLElement;
  let onPrevious: ReturnType<typeof vi.fn>;
  let onNext: ReturnType<typeof vi.fn>;
  let handler: NavigationHandler;

  beforeEach(() => {
    // Create a mock element with proper positioning
    element = document.createElement('div');
    element.style.width = '1000px';
    element.style.height = '800px';
    element.style.position = 'fixed';
    element.style.left = '0px';
    element.style.top = '0px';
    document.body.appendChild(element);

    // Mock getBoundingClientRect to return proper dimensions
    element.getBoundingClientRect = vi.fn(() => ({
      width: 1000,
      height: 800,
      left: 0,
      top: 0,
      right: 1000,
      bottom: 800,
      x: 0,
      y: 0,
      toJSON: () => {}
    }));

    // Create mock callbacks
    onPrevious = vi.fn();
    onNext = vi.fn();

    // Create handler
    handler = new NavigationHandler(element, onPrevious, onNext);
  });

  describe('attach and detach', () => {
    it('should attach event listeners', () => {
      handler.attach();
      
      // Verify by triggering a click event
      const clickEvent = new MouseEvent('click', {
        clientX: 100, // Left zone
        bubbles: true
      });
      element.dispatchEvent(clickEvent);
      
      expect(onPrevious).toHaveBeenCalledTimes(1);
    });

    it('should detach event listeners', () => {
      handler.attach();
      handler.detach();
      
      // Verify events no longer trigger callbacks
      const clickEvent = new MouseEvent('click', {
        clientX: 100,
        bubbles: true
      });
      element.dispatchEvent(clickEvent);
      
      expect(onPrevious).not.toHaveBeenCalled();
    });

    it('should not attach multiple times', () => {
      handler.attach();
      handler.attach();
      
      const clickEvent = new MouseEvent('click', {
        clientX: 100,
        bubbles: true
      });
      element.dispatchEvent(clickEvent);
      
      // Should only be called once, not twice
      expect(onPrevious).toHaveBeenCalledTimes(1);
    });
  });

  describe('click navigation', () => {
    beforeEach(() => {
      handler.attach();
    });

    it('should navigate to previous on left zone click (0-40%)', () => {
      // Click at 20% of width (200px out of 1000px)
      const clickEvent = new MouseEvent('click', {
        clientX: 200,
        bubbles: true
      });
      element.dispatchEvent(clickEvent);
      
      expect(onPrevious).toHaveBeenCalledTimes(1);
      expect(onNext).not.toHaveBeenCalled();
    });

    it('should navigate to next on right zone click (60-100%)', () => {
      // Click at 80% of width (800px out of 1000px)
      const clickEvent = new MouseEvent('click', {
        clientX: 800,
        bubbles: true
      });
      element.dispatchEvent(clickEvent);
      
      expect(onNext).toHaveBeenCalledTimes(1);
      expect(onPrevious).not.toHaveBeenCalled();
    });

    it('should not navigate on center zone click (40-60%)', () => {
      // Click at 50% of width (500px out of 1000px)
      const clickEvent = new MouseEvent('click', {
        clientX: 500,
        bubbles: true
      });
      element.dispatchEvent(clickEvent);
      
      expect(onPrevious).not.toHaveBeenCalled();
      expect(onNext).not.toHaveBeenCalled();
    });

    it('should handle click at left boundary (exactly 40%)', () => {
      // Click at exactly 40% (400px)
      const clickEvent = new MouseEvent('click', {
        clientX: 399,
        bubbles: true
      });
      element.dispatchEvent(clickEvent);
      
      expect(onPrevious).toHaveBeenCalledTimes(1);
    });

    it('should handle click at right boundary (exactly 60%)', () => {
      // Click at exactly 60% (600px)
      const clickEvent = new MouseEvent('click', {
        clientX: 600,
        bubbles: true
      });
      element.dispatchEvent(clickEvent);
      
      expect(onNext).toHaveBeenCalledTimes(1);
    });
  });

  describe('touch navigation', () => {
    beforeEach(() => {
      handler.attach();
    });

    it('should navigate to previous on left zone tap', () => {
      // Simulate tap at 20% of width
      const touchStartEvent = new TouchEvent('touchstart', {
        touches: [{ clientX: 200, clientY: 400 } as Touch],
        bubbles: true
      });
      const touchEndEvent = new TouchEvent('touchend', {
        changedTouches: [{ clientX: 200, clientY: 400 } as Touch],
        bubbles: true
      });

      element.dispatchEvent(touchStartEvent);
      element.dispatchEvent(touchEndEvent);
      
      expect(onPrevious).toHaveBeenCalledTimes(1);
      expect(onNext).not.toHaveBeenCalled();
    });

    it('should navigate to next on right zone tap', () => {
      // Simulate tap at 80% of width
      const touchStartEvent = new TouchEvent('touchstart', {
        touches: [{ clientX: 800, clientY: 400 } as Touch],
        bubbles: true
      });
      const touchEndEvent = new TouchEvent('touchend', {
        changedTouches: [{ clientX: 800, clientY: 400 } as Touch],
        bubbles: true
      });

      element.dispatchEvent(touchStartEvent);
      element.dispatchEvent(touchEndEvent);
      
      expect(onNext).toHaveBeenCalledTimes(1);
      expect(onPrevious).not.toHaveBeenCalled();
    });

    it('should ignore swipe gestures (horizontal movement > 10px)', () => {
      // Simulate swipe from 200px to 250px
      const touchStartEvent = new TouchEvent('touchstart', {
        touches: [{ clientX: 200, clientY: 400 } as Touch],
        bubbles: true
      });
      const touchEndEvent = new TouchEvent('touchend', {
        changedTouches: [{ clientX: 250, clientY: 400 } as Touch],
        bubbles: true
      });

      element.dispatchEvent(touchStartEvent);
      element.dispatchEvent(touchEndEvent);
      
      // Should not trigger navigation
      expect(onPrevious).not.toHaveBeenCalled();
      expect(onNext).not.toHaveBeenCalled();
    });

    it('should ignore swipe gestures (vertical movement > 10px)', () => {
      // Simulate vertical swipe
      const touchStartEvent = new TouchEvent('touchstart', {
        touches: [{ clientX: 200, clientY: 400 } as Touch],
        bubbles: true
      });
      const touchEndEvent = new TouchEvent('touchend', {
        changedTouches: [{ clientX: 200, clientY: 450 } as Touch],
        bubbles: true
      });

      element.dispatchEvent(touchStartEvent);
      element.dispatchEvent(touchEndEvent);
      
      // Should not trigger navigation
      expect(onPrevious).not.toHaveBeenCalled();
      expect(onNext).not.toHaveBeenCalled();
    });
  });
});
