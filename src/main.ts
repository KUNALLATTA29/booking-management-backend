import { StoryDataLoader } from './services/StoryDataLoader';
import { StoryList } from './components/StoryList';
import { StoryViewer } from './components/StoryViewer';
import type { User } from './types/Story';

// Main application entry point
console.log('Instagram Stories - Application Starting...');

// Global state
let loadedUsers: User[] = [];
let storyViewer: StoryViewer | null = null;

/**
 * Handles user selection from the story list
 * Opens the StoryViewer with the selected user's stories
 * @param userIndex - Index of the selected user
 */
function handleUserSelection(userIndex: number): void {
  if (loadedUsers.length === 0) {
    console.error('No users available to view');
    return;
  }

  const user = loadedUsers[userIndex];
  if (!user || !user.stories || user.stories.length === 0) {
    console.error('User has no stories');
    return;
  }

    // Close existing viewer if open
  if (storyViewer) {
    storyViewer.close();
  }

    // Create and open new story viewer with onComplete callback
    storyViewer = new StoryViewer(user.stories, 0, true, () => {
      // When current user's stories complete, open next user's stories
      const nextUserIndex = userIndex + 1;
      
      if (nextUserIndex < loadedUsers.length) {
        // Open next user's stories automatically
      console.log(`User ${userIndex} (${user.username}) stories completed, opening user ${nextUserIndex}`);
        handleUserSelection(nextUserIndex);
      } else {
        // All users' stories completed, close viewer
        console.log('All stories completed');
        if (storyViewer) {
          storyViewer.close();
          storyViewer = null;
        }
      }
    });
    
  storyViewer.open();
}

/**
 * Displays an error message in the container
 * @param container - Container element to display error in
 * @param error - Error object or message
 */
function displayError(container: HTMLElement, error: unknown): void {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  
  container.innerHTML = `
    <div class="error-container">
      <div class="error-icon">⚠️</div>
      <h2>Failed to Load Stories</h2>
      <p class="error-message">${errorMessage}</p>
      <button class="retry-button" onclick="location.reload()">Retry</button>
    </div>
  `;
}

/**
 * Initializes the application
 * Loads story data and sets up the story list
 */
async function initApp(): Promise<void> {
  const container = document.getElementById('story-list-container');
  
  if (!container) {
    console.error('Story list container not found in DOM');
    return;
  }

  // Create story list with loading state
  const storyList = new StoryList([], handleUserSelection);

  // Show loading state
  storyList.setLoading(true);
  container.appendChild(storyList.render());

  // Initialize data loader
  const loader = new StoryDataLoader();
  
  try {
    // Load user data from external file
    loadedUsers = await loader.loadStories('/data/stories.json');
    console.log(`Successfully loaded ${loadedUsers.length} users with stories`);
    
    // Convert users to story format for display (using first story as thumbnail)
    const userThumbnails = loadedUsers.map(user => ({
      id: user.id,
      imageUrl: user.stories[0]?.imageUrl || user.thumbnailUrl,
      thumbnailUrl: user.thumbnailUrl,
      duration: 5000
    }));
    
    // Update story list with loaded data
    storyList.setLoading(false);
    storyList.updateStories(userThumbnails);
  } catch (error) {
    console.error('Failed to load stories:', error);
    
    // Hide loading state
    storyList.setLoading(false);
    
    // Display error state
    displayError(container, error);
  }
}

// Start the application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  // DOM already loaded
  initApp();
}
