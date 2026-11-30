import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  convertToParamMap,
  RedirectCommand,
  Router,
} from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { firstValueFrom, isObservable, Observable } from 'rxjs';
import { APP_CONFIG, APP_CONFIG_VALUE } from '../../config/app-config';
import { loaderInterceptor } from '../../interceptors/loader.interceptor';
import { LoaderService } from '../../services/loader.service';
import { MessageService } from '../../services/message.service';
import { IPost } from './models/post';
import { PostApiService } from './post-api.service';
import { postResolver } from './post.resolver';
import { PostService } from './post.service';

const post: IPost = {
  id: 5,
  title: 'Title',
  body: 'Body',
  tags: ['a'],
  reactions: { likes: 1, dislikes: 0 },
  views: 10,
  userId: 2,
};

describe('posts feature', () => {
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_CONFIG, useValue: APP_CONFIG_VALUE },
        provideHttpClient(withInterceptors([loaderInterceptor])),
        provideHttpClientTesting(),
        { provide: DialogService, useValue: {} },
        PostService,
      ],
    });
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controller.verify();
    TestBed.inject(MessageService).ngOnDestroy();
  });

  it('requests posts with limit and skip and without the global loader', () => {
    const loader = TestBed.inject(LoaderService);
    let loading = false;
    loader.isLoading$.subscribe((value) => (loading = value));

    TestBed.inject(PostApiService).getPosts(20, 40).subscribe();
    const request = controller.expectOne((req) => req.url === 'https://dummyjson.com/posts');

    expect(request.request.params.get('limit')).toBe('20');
    expect(request.request.params.get('skip')).toBe('40');
    expect(loading).toBe(false);
    request.flush({ posts: [], total: 0, skip: 40, limit: 20 });
  });

  it('shows the global loader until all requests finish', () => {
    const loader = TestBed.inject(LoaderService);
    const http = TestBed.inject(HttpClient);
    let loading = false;
    loader.isLoading$.subscribe((value) => (loading = value));

    http.get('/one').subscribe();
    http.get('/two').subscribe();
    expect(loading).toBe(true);

    controller.expectOne('/one').flush({});
    expect(loading).toBe(true);
    controller.expectOne('/two').flush({});
    expect(loading).toBe(false);
  });

  it('resolver returns the post', async () => {
    const route = { paramMap: convertToParamMap({ id: '5' }) } as ActivatedRouteSnapshot;
    const result = TestBed.runInInjectionContext(() => postResolver(route, {} as never));
    const promise = firstValueFrom(result as Observable<unknown>);

    controller.expectOne('https://dummyjson.com/posts/5').flush(post);

    expect(isObservable(result)).toBe(true);
    expect(await promise).toEqual(post);
  });

  it('resolver redirects to the list and shows a message on a 404', async () => {
    const route = { paramMap: convertToParamMap({ id: '999' }) } as ActivatedRouteSnapshot;
    const result = TestBed.runInInjectionContext(() => postResolver(route, {} as never));
    const promise = firstValueFrom(result as Observable<unknown>);

    controller
      .expectOne('https://dummyjson.com/posts/999')
      .flush('not found', { status: 404, statusText: 'Not Found' });

    const value = await promise;
    expect(value).toBeInstanceOf(RedirectCommand);
    expect(
      TestBed.inject(Router).serializeUrl((value as RedirectCommand).redirectTo as never),
    ).toBe('/posts');
    expect(TestBed.inject(MessageService).messages.length).toBe(1);
  });
});
