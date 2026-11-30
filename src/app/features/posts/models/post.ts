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

// Ответ API на запрос списка постов (с параметрами пагинации).
export interface IPostResponse {
  posts: IPost[];
  total: number;
  skip: number;
  limit: number;
}

// Данные для создания поста: id выдаёт сервер.
export type IPostCreate = Omit<IPost, 'id'>;

// Поля, которые можно менять в модалке редактирования.
export type IPostEdit = Pick<IPost, 'title' | 'tags' | 'views'>;
