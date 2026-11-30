import { Component, Inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { APP_CONFIG, IAppConfig } from '../config/app-config';
import { MessageService } from '../services/message.service';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, FaIconComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {

  protected readonly services = [
    'Прогулки в горы летом',
    'Зимние походы в горы',
    'Посещение храмов в горах',
    'Экстремальные виды туризма',
    'Походы в джунглях Амазонии',
    'Поездка в Африку',
  ];

  protected readonly tips = [
    'Как собрать в долгий поход?',
    'Жизненно важные предметы для похода',
    'Медицинская страховка, гарантии безопасности',
    'Если вы врач — загляните сюда',
  ];

  protected readonly companyName: string;

  constructor(
    protected readonly messageService: MessageService,
    @Inject(APP_CONFIG) config: IAppConfig,
  ) {
    this.companyName = config.companyName;
  }

  protected subscribe(event: SubmitEvent): void {
    event.preventDefault();
    this.messageService.showInfo('Рассылка пока недоступна.');
  }

}
