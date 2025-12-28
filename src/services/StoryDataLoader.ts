import type { Story, StoryData } from '../types/Story';

/**
 * Service for loading story data from external JSON files
 * Handles network errors, timeouts, and data validation
 */
export class StoryDataLoader {
  private readonly DEFAULT_TIMEOUT = 10000; // 10 seconds

  /**
   * Loads users with their stories from an external JSON file
   * @param url - URL of the JSON file containing user data
   * @returns Promise resolving to array of User objects
   * @throws Error if fetch fails, times out, or data is invalid
   */
  async loadStories(url: string): Promise<User[]> {
    try {
      // Create abort controller for timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.DEFAULT_TIMEOUT);

      let response: Response;
      try {
        response = await fetch(url, {
          signal: controller.signal,
        });
      } catch (error) {
        clearTimeout(timeoutId);
        
        // Handle timeout specifically
        if (error instanceof Error && error.name === 'AbortError') {
          throw new Error(`Request timeout: Failed to load stories from ${url} within ${this.DEFAULT_TIMEOUT}ms`);
        }
        
        // Handle network errors
        throw new Error(`Network error: Failed to fetch stories from ${url}. ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      clearTimeout(timeoutId);

      // Check response status
      if (!response.ok) {
        throw new Error(`HTTP error: Failed to load stories. Status: ${response.status} ${response.statusText}`);
      }

      // Parse JSON
      let data: unknown;
      try {
        data = await response.json();
      } catch (error) {
        throw new Error(`Invalid JSON: Failed to parse story data. ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      // Validate data structure
      this.validateStoryData(data);

      const storyData = data as StoryData;
      return storyData.users;
    } catch (error) {
      // Re-throw with context if not already our error
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Unexpected error loading stories: ${String(error)}`);
    }
  }

  /**
   * Validates that the loaded data matches the expected StoryData structure
   * @param data - Data to validate
   * @throws Error if data structure is invalid
   */
  private validateStoryData(data: unknown): asserts data is StoryData {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid data: Expected an object');
    }

    if (!('users' in data)) {
      throw new Error('Invalid data: Missing "users" property');
    }

    const storyData = data as { users: unknown };

    if (!Array.isArray(storyData.users)) {
      throw new Error('Invalid data: "users" must be an array');
    }

    // Validate each user object
    storyData.users.forEach((user, index) => {
      if (!user || typeof user !== 'object') {
        throw new Error(`Invalid user at index ${index}: Expected an object`);
      }

      const userObj = user as Record<string, unknown>;

      if (typeof userObj.id !== 'string' || !userObj.id) {
        throw new Error(`Invalid user at index ${index}: Missing or invalid "id" property`);
      }

      if (typeof userObj.username !== 'string' || !userObj.username) {
        throw new Error(`Invalid user at index ${index}: Missing or invalid "username" property`);
      }

      if (typeof userObj.thumbnailUrl !== 'string' || !userObj.thumbnailUrl) {
        throw new Error(`Invalid user at index ${index}: Missing or invalid "thumbnailUrl" property`);
      }

      if (!Array.isArray(userObj.stories)) {
        throw new Error(`Invalid user at index ${index}: "stories" must be an array`);
      }

      // Validate each story in the user's stories
      (userObj.stories as unknown[]).forEach((story, storyIndex) => {
        if (!story || typeof story !== 'object') {
          throw new Error(`Invalid story at index ${storyIndex} for user ${userObj.id}: Expected an object`);
        }

        const storyObj = story as Record<string, unknown>;

        if (typeof storyObj.id !== 'string' || !storyObj.id) {
          throw new Error(`Invalid story at index ${storyIndex} for user ${userObj.id}: Missing or invalid "id" property`);
        }

        if (typeof storyObj.imageUrl !== 'string' || !storyObj.imageUrl) {
          throw new Error(`Invalid story at index ${storyIndex} for user ${userObj.id}: Missing or invalid "imageUrl" property`);
      }

      if (storyObj.duration !== undefined && typeof storyObj.duration !== 'number') {
          throw new Error(`Invalid story at index ${storyIndex} for user ${userObj.id}: "duration" must be a number`);
      }
      });
    });
  }
}