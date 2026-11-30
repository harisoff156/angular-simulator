import { Inject, Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { APP_CONFIG, IAppConfig } from '../config/app-config';
import { IMessage, MessageType } from '../models/message';

@Injectable({ providedIn: 'root' })
export class MessageService implements OnDestroy {

  private readonly messagesSubject = new BehaviorSubject<readonly IMessage[]>([]);
  readonly messages$ = this.messagesSubject.asObservable();

  private timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 0;

  constructor(@Inject(APP_CONFIG) private readonly config: IAppConfig) {}

  get messages(): readonly IMessage[] {
    return this.messagesSubject.value;
  }

  showWarn(text: string): void {
    this.addMessage(text, MessageType.WARNING);
  }

  showError(text: string): void {
    this.addMessage(text, MessageType.ERROR);
  }

  showSuccess(text: string): void {
    this.addMessage(text, MessageType.SUCCESS);
  }

  showInfo(text: string): void {
    this.addMessage(text, MessageType.INFO);
  }

  closeMessage(id: number): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    const messages = this.messagesSubject.value.filter((message) => message.id !== id);
    this.messagesSubject.next(messages);
  }

  ngOnDestroy(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
  }

  private addMessage(text: string, type: MessageType): void {
    if (!this.config.enableNotifications) {
      return;
    }
    const message: IMessage = { id: ++this.nextId, text, type };
    const timer = setTimeout(() => this.closeMessage(message.id), 5000);
    this.timers.set(message.id, timer);
    this.messagesSubject.next([message, ...this.messagesSubject.value]);
  }

}
