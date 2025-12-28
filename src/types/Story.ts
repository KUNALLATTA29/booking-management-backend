export interface Story {
  id: string;
  imageUrl: string;
  thumbnailUrl?: string;
  duration?: number;
}

export interface StoryData {
  stories: Story[];
}