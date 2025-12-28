import { describe, it, expect, beforeEach } from 'vitest';
import { ProgressBar } from '../../src/components/ProgressBar';

describe('ProgressBar Component', () => {
  let progressBar: ProgressBar;
  const totalStories = 5;

  beforeEach(() => {
    progressBar = new ProgressBar(totalStories);
  });

  it('should create a ProgressBar instance', () => {
    expect(progressBar).toBeDefined();
  });

  it('should render a container element', () => {
    const element = progressBar.render();
    
    expect(element).toBeInstanceOf(HTMLElement);
    expect(element.className).toBe('progress-bar-container');
  });

  it('should render individual progress bars for each story', () => {
    const element = progressBar.render();
    
    const bars = element.querySelectorAll('.progress-bar-wrapper');
    expect(bars.length).toBe(totalStories);
  });

  it('should set current story and update progress indicators', () => {
    const element = progressBar.render();
    progressBar.setCurrentStory(2);
    
    const bars = element.querySelectorAll('.progress-bar-wrapper');
    
    // First two bars should be completed
    expect(bars[0].classList.contains('progress-bar-completed')).toBe(true);
    expect(bars[1].classList.contains('progress-bar-completed')).toBe(true);
    
    // Third bar should be active
    expect(bars[2].classList.contains('progress-bar-active')).toBe(true);
    
    // Remaining bars should be upcoming
    expect(bars[3].classList.contains('progress-bar-upcoming')).toBe(true);
    expect(bars[4].classList.contains('progress-bar-upcoming')).toBe(true);
  });

  it('should update progress of current story', () => {
    const element = progressBar.render();
    progressBar.setCurrentStory(1);
    progressBar.updateProgress(50);
    
    const currentBar = element.querySelectorAll('.progress-bar-wrapper')[1];
    const fill = currentBar.querySelector('.progress-bar-fill') as HTMLElement;
    
    expect(fill.style.width).toBe('50%');
  });

  it('should clamp progress percentage between 0 and 100', () => {
    const element = progressBar.render();
    progressBar.setCurrentStory(0);
    
    progressBar.updateProgress(150);
    let fill = element.querySelector('.progress-bar-fill') as HTMLElement;
    expect(fill.style.width).toBe('100%');
    
    progressBar.updateProgress(-50);
    fill = element.querySelector('.progress-bar-fill') as HTMLElement;
    expect(fill.style.width).toBe('0%');
  });

  it('should reset all progress bars to initial state', () => {
    const element = progressBar.render();
    progressBar.setCurrentStory(3);
    progressBar.updateProgress(75);
    
    progressBar.reset();
    
    const bars = element.querySelectorAll('.progress-bar-wrapper');
    const fills = element.querySelectorAll('.progress-bar-fill') as NodeListOf<HTMLElement>;
    
    // All fills should be at 0%
    fills.forEach(fill => {
      expect(fill.style.width).toBe('0%');
    });
    
    // First bar should be active
    expect(bars[0].classList.contains('progress-bar-active')).toBe(true);
  });

  it('should handle boundary conditions for setCurrentStory', () => {
    const element = progressBar.render();
    
    // Should not crash with invalid indices
    progressBar.setCurrentStory(-1);
    progressBar.setCurrentStory(100);
    
    expect(element).toBeDefined();
  });

  it('should return current story index', () => {
    progressBar.render();
    progressBar.setCurrentStory(3);
    
    expect(progressBar.getCurrentStoryIndex()).toBe(3);
  });

  it('should return current progress percentage', () => {
    progressBar.render();
    progressBar.setCurrentStory(0);
    progressBar.updateProgress(65);
    
    expect(progressBar.getCurrentProgress()).toBe(65);
  });

  it('should mark completed stories with 100% width', () => {
    const element = progressBar.render();
    progressBar.setCurrentStory(2);
    
    const fills = element.querySelectorAll('.progress-bar-fill') as NodeListOf<HTMLElement>;
    
    // First two should be 100%
    expect(fills[0].style.width).toBe('100%');
    expect(fills[1].style.width).toBe('100%');
    
    // Current and upcoming should be 0%
    expect(fills[2].style.width).toBe('0%');
    expect(fills[3].style.width).toBe('0%');
  });
});
