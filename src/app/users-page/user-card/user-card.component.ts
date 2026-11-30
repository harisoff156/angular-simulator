import { UpperCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BoldOnHoverDirective } from '../../directives/bold-on-hover.directive';
import { IUser } from '../../models/user';
import { PhonePipe } from '../../pipes/phone.pipe';

@Component({
  selector: 'app-user-card',
  imports: [UpperCasePipe, PhonePipe, BoldOnHoverDirective],
  templateUrl: './user-card.component.html',
  styleUrl: './user-card.component.scss',
})
export class UserCardComponent {

  @Input({ required: true }) user!: IUser;
  @Output() readonly userDeleted = new EventEmitter<number>();

}
