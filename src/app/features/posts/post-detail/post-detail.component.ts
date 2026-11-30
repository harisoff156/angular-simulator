import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { Tag } from 'primeng/tag';
import { IPost } from '../models/post';

@Component({
  selector: 'app-post-detail',
  imports: [Card, Tag, Button, RouterLink],
  templateUrl: './post-detail.component.html',
  styleUrl: './post-detail.component.scss',
})
export class PostDetailComponent {
  // Пост уже загружен резолвером, компонент запросов не делает.
  protected readonly post: IPost;

  constructor(route: ActivatedRoute) {
    this.post = route.snapshot.data['post'];
  }
}
