import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SKIP_LOADER } from '../../interceptors/loader.interceptor';
import { IPost, IPostCreate, IPostEdit, IPostResponse } from './models/post';

@Injectable({ providedIn: 'root' })
export class PostApiService {
  private readonly postsUrl = 'https://dummyjson.com/posts';

  constructor(private readonly http: HttpClient) {}

  public getPosts(limit: number, skip: number): Observable<IPostResponse> {
    return this.http.get<IPostResponse>(this.postsUrl, {
      params: { limit, skip },
      context: new HttpContext().set(SKIP_LOADER, true),
    });
  }

  public getPost(id: number): Observable<IPost> {
    return this.http.get<IPost>(`${this.postsUrl}/${id}`);
  }

  public createPost(post: IPostCreate): Observable<IPost> {
    return this.http.post<IPost>(`${this.postsUrl}/add`, post);
  }

  public updatePost(id: number, changes: IPostEdit): Observable<IPost> {
    return this.http.put<IPost>(`${this.postsUrl}/${id}`, changes);
  }

  public deletePost(id: number): Observable<IPost> {
    return this.http.delete<IPost>(`${this.postsUrl}/${id}`);
  }
}
