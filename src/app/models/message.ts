export enum MessageType {
  SUCCESS = 'success',
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
}

export interface IMessage {
  readonly id: number;
  readonly text: string;
  readonly type: MessageType;
}
