export interface IPostReactions {
  likes: number;
  dislikes: number;
}

export interface IPost {
  id: number;
  title: string;
  body: string;
  tags: string[];
  reactions: IPostReactions;
  views: number;
  userId: number;
}

export interface IPostResponse {
  posts: IPost[];
  total: number;
  skip: number;
  limit: number;
}

export type IPostCreate = Omit<IPost, 'id'>;

export type IPostEdit = Pick<IPost, 'title' | 'tags' | 'views'>;
