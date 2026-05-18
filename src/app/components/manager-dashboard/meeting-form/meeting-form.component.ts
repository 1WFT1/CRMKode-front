import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MeetingService } from '../../../services/meeting.service';
import { DealService } from '../../../services/deal.service';
import { AuthService } from '../../../services/auth.service';
import { CreateMeetingRequest } from '../../../models/meeting.model';
import { Deal } from '../../../models/deal.model';
import { ModalService } from '../../../services/modal.service';

@Component({
  selector: 'app-meeting-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './meeting-form.component.html',
  styleUrls: ['./meeting-form.component.css']
})
export class MeetingFormComponent implements OnInit {
  isEditMode: boolean = false;
  meetingId: number | null = null;
  returnTo: string = 'dashboard';
  isFromDashboard: boolean = false;
  startTimeError: boolean = false;
  endTimeError: boolean = false;
  
  dealIdFromUrl: number | null = null;
  deals: Deal[] = [];
  users: any[] = [];
  
  formData: CreateMeetingRequest = {
    dealId: 0,
    title: '',
    type: 0,
    startTime: '',
    endTime: '',
    location: '',
    videoLink: '',
    participantIds: [],
    reminderMinutes: [1440, 60, 15],
    comment: '',
    outcome: ''
  };
  
  meetingTypes = [
    { value: 0, label: '🏢 Офлайн (в офисе)', icon: 'fas fa-building' },
    { value: 1, label: '💻 Онлайн (видеоконференция)', icon: 'fas fa-video' },
    { value: 2, label: '📞 Телефонный звонок', icon: 'fas fa-phone' }
  ];
  
  reminderOptions = [
    { value: 1440, label: 'За 1 день' },
    { value: 60, label: 'За 1 час' },
    { value: 15, label: 'За 15 минут' }
  ];
  
  loading = false;
  loadingData = false;
  errorMessage = '';
  currentUser: any;

  constructor(
    private meetingService: MeetingService,
    private dealService: DealService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private modalService: ModalService 
  ) {}

  ngOnInit() {
    console.log('=== ngOnInit вызван ===');
    this.currentUser = this.authService.getUser();
    
    // Читаем параметры
    this.route.queryParams.subscribe(params => {
      this.returnTo = params['returnTo'] || 'dashboard';
      this.isFromDashboard = params['fromDashboard'] === 'true';
      console.log('returnTo =', this.returnTo);
      console.log('isFromDashboard =', this.isFromDashboard);
    });
    
    // Проверяем режим работы
    this.route.params.subscribe(params => {
      console.log('Параметры маршрута:', params);
      
      if (params['id']) {
        this.isEditMode = true;
        this.meetingId = +params['id'];
        console.log('РЕЖИМ РЕДАКТИРОВАНИЯ! ID встречи:', this.meetingId);
        this.loadMeetingAndData();
      } else if (params['dealId']) {
        this.isEditMode = false;
        this.dealIdFromUrl = +params['dealId'];
        console.log('РЕЖИМ СОЗДАНИЯ! ID сделки:', this.dealIdFromUrl);
        this.loadCreateData();
      } else {
        console.log('РЕЖИМ СОЗДАНИЯ (без параметров)');
        this.isEditMode = false;
        this.loadCreateData();
      }
    });
  }
  


  // Новый метод для редактирования
  loadMeetingAndData() {
    this.loadingData = true;
    
    console.log('=== loadMeetingAndData вызван ===');
    console.log('Загрузка встречи с ID:', this.meetingId);
    
    this.meetingService.getMeeting(this.meetingId!).subscribe({
      next: (meeting) => {
        console.log('Данные встречи получены:', meeting);
        
        // ЗАПОЛНЯЕМ ФОРМУ ВСЕМИ ДАННЫМИ
        this.formData = {
          dealId: meeting.dealId,
          title: meeting.title,
          type: meeting.type === 'Offline' ? 0 : (meeting.type === 'Online' ? 1 : 2),
          startTime: this.formatDateTimeForInput(new Date(meeting.startTime)),
          endTime: this.formatDateTimeForInput(new Date(meeting.endTime)),
          location: meeting.location || '',
          videoLink: meeting.videoLink || '',
          participantIds: meeting.participants?.map(p => p.userId) || [this.currentUser?.id],
          reminderMinutes: meeting.reminderMinutes?.length ? meeting.reminderMinutes : [1440, 60, 15],
          comment: meeting.comment || '',      // ← ЭТА СТРОКА ДОЛЖНА БЫТЬ
          outcome: meeting.outcome || ''       // ← ЭТА СТРОКА ДОЛЖНА БЫТЬ
        };
        
        console.log('Форма заполнена:', this.formData);
        
        // Загружаем сделки
        this.dealService.getDeals().subscribe({
          next: (deals) => {
            if (this.currentUser?.role === 'Manager') {
              this.deals = deals.filter(d => d.managerId === this.currentUser.id);
            } else {
              this.deals = deals;
            }
            this.loadUsers();
          },
          error: (err) => {
            console.error('Ошибка загрузки сделок:', err);
            this.loadingData = false;
          }
        });
      },
      error: (err) => {
        console.error('Ошибка загрузки встречи:', err);
        this.loadingData = false;
      }
    });
  }

  loadCreateData() {
    this.loadingData = true;
    
    this.dealService.getDeals().subscribe({
      next: (deals) => {
        if (this.currentUser?.role === 'Manager') {
          this.deals = deals.filter(d => d.managerId === this.currentUser.id);
        } else {
          this.deals = deals;
        }
        
        if (this.dealIdFromUrl && this.deals.find(d => d.id === this.dealIdFromUrl)) {
          this.formData.dealId = this.dealIdFromUrl;
        }
        
        this.loadUsers();
        this.setDefaultDateTime();
      },
      error: (err) => {
        console.error('Ошибка загрузки сделок:', err);
        this.loadingData = false;
      }
    });
  }

  loadUsers() {
    this.dealService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        if (this.currentUser && !this.formData.participantIds.includes(this.currentUser.id)) {
          this.formData.participantIds.push(this.currentUser.id);
        }
        this.loadingData = false;
        console.log('Загружены пользователи:', this.users);
        console.log('Участники после загрузки:', this.formData.participantIds);
      },
      error: (err) => {
        console.error('Ошибка загрузки пользователей:', err);
        this.loadingData = false;
      }
    });
  }

  setDefaultDateTime() {
    if (!this.formData.startTime) {
      const now = new Date();
      const startTime = new Date(now);
      startTime.setHours(now.getHours() + 2);
      startTime.setMinutes(0);
      this.formData.startTime = this.formatDateTimeForInput(startTime);
    }
    
    if (!this.formData.endTime) {
      const endTime = new Date(this.formData.startTime);
      const endDate = new Date(endTime);
      endDate.setHours(endDate.getHours() + 1);
      this.formData.endTime = this.formatDateTimeForInput(endDate);
    }
  }

  formatDateTimeForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  onTypeChange() {
    if (this.formData.type === 1) {
      this.formData.location = '';
    } else if (this.formData.type === 0) {
      this.formData.videoLink = '';
    }
  }

  toggleParticipant(userId: number, event: any) {
    if (event.target.checked) {
      if (!this.formData.participantIds.includes(userId)) {
        this.formData.participantIds.push(userId);
      }
    } else {
      const index = this.formData.participantIds.indexOf(userId);
      if (index > -1) {
        this.formData.participantIds.splice(index, 1);
      }
    }
  }

  isParticipantSelected(userId: number): boolean {
    return this.formData.participantIds.includes(userId);
  }

  toggleReminder(minutes: number, event: any) {
    if (event.target.checked) {
      if (!this.formData.reminderMinutes.includes(minutes)) {
        this.formData.reminderMinutes.push(minutes);
      }
    } else {
      const index = this.formData.reminderMinutes.indexOf(minutes);
      if (index > -1) {
        this.formData.reminderMinutes.splice(index, 1);
      }
    }
  }

  isReminderSelected(minutes: number): boolean {
    return this.formData.reminderMinutes.includes(minutes);
  }

  validateDates(): boolean {
    const startTime = new Date(this.formData.startTime);
    const endTime = new Date(this.formData.endTime);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    
    // Проверка: дата начала не может быть в прошлом
    if (startTime < now) {
      this.errorMessage = 'Дата и время начала не могут быть в прошлом';
      return false;
    }
    
    // Проверка: дата окончания не может быть раньше даты начала
    if (endTime <= startTime) {
      this.errorMessage = 'Дата и время окончания должны быть позже даты начала';
      return false;
    }
    
    return true;
  }
  

  onSubmit() {
  if (!this.formData.dealId || this.formData.dealId === 0) {
    this.errorMessage = 'Выберите сделку';
    return;
  }
  
  if (!this.formData.title) {
    this.errorMessage = 'Введите тему встречи';
    return;
  }
  
  if (!this.formData.startTime || !this.formData.endTime) {
    this.errorMessage = 'Укажите дату и время встречи';
    return;
  }

  this.loading = true;
  this.errorMessage = '';

  // Преобразуем даты в ISO строку
  const startTime = new Date(this.formData.startTime);
  const endTime = new Date(this.formData.endTime);
  
  const requestData = {
    dealId: this.formData.dealId,
    title: this.formData.title,
    type: this.formData.type,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    location: this.formData.location,
    videoLink: this.formData.videoLink,
    participantIds: this.formData.participantIds,
    reminderMinutes: this.formData.reminderMinutes,
    comment: this.formData.comment
  };

  const createOrUpdate = this.isEditMode && this.meetingId
    ? this.meetingService.updateMeeting(this.meetingId, requestData)
    : this.meetingService.createMeeting(requestData);

  createOrUpdate.subscribe({
    next: (response) => {
      console.log('Встреча сохранена:', response);
      
      // ✅ ЗАПУСКАЕМ НАПОМИНАНИЯ
      this.startReminderTimer({
        title: this.formData.title,
        startTime: startTime.toISOString(),
        reminderMinutes: this.formData.reminderMinutes
      });
      
      this.router.navigate(['/dashboard'], { queryParams: { section: this.returnTo } });
    },
    error: (err) => {
      console.error('Ошибка:', err);
      this.errorMessage = err.error?.message || 'Ошибка при сохранении встречи';
      this.loading = false;
    }
  });
}

  // Метод для запуска таймеров напоминаний
  startReminderTimer(meetingData: any) {
    const startTime = new Date(meetingData.startTime);
    const now = new Date();
    
    console.log('=========================================');
    console.log('🔔 ЗАПУСК ТАЙМЕРА НАПОМИНАНИЙ');
    console.log(`📅 Встреча: "${meetingData.title}"`);
    console.log(`⏰ Начало: ${startTime.toLocaleTimeString()}`);
    console.log(`🕐 Текущее время: ${now.toLocaleTimeString()}`);
    console.log('=========================================');
    
    if (meetingData.reminderMinutes && meetingData.reminderMinutes.length > 0) {
      meetingData.reminderMinutes.forEach((minutes: number) => {
        const reminderTime = new Date(startTime.getTime() - minutes * 60 * 1000);
        const delay = reminderTime.getTime() - now.getTime();
        
        console.log(`📢 Напоминание за ${minutes} мин:`);
        console.log(`   - Время напоминания: ${reminderTime.toLocaleTimeString()}`);
        console.log(`   - Задержка: ${(delay / 1000).toFixed(0)} секунд`);
        
        if (delay > 0) {
          setTimeout(() => {
            console.log(`💥 СРАБОТАЛО НАПОМИНАНИЕ за ${minutes} минут!`);
            
            this.modalService.confirm({
              type: 'reminder',
              title: meetingData.title,
              minutesUntil: minutes,
              startTime: startTime,
              onSnooze: (snoozeMinutes: number) => {
                console.log(`⏰ Отложенное напоминание через ${snoozeMinutes} минут`);
                setTimeout(() => {
                  this.modalService.confirm({
                    type: 'reminder',
                    title: meetingData.title,
                    minutesUntil: snoozeMinutes,
                    startTime: startTime,
                    onSnooze: (snoozeMinutes2: number) => {
                      console.log(`Ещё одно откладывание на ${snoozeMinutes2} мин`);
                    }
                  });
                }, snoozeMinutes * 60 * 1000);
              }
            });
          }, delay);
        } else {
          console.log(`   ⚠️ ПРОПУЩЕНО: время уже прошло!`);
        }
      });
    } else {
      console.log('⚠️ Напоминания не выбраны');
    }
  }

  navigateBack() {
    console.log('=== navigateBack ===');
    console.log('returnTo =', this.returnTo);
    console.log('isFromDashboard =', this.isFromDashboard);
    console.log('dealIdFromUrl =', this.dealIdFromUrl);
    
    // Если явно указан returnTo = dashboard - возвращаемся на дашборд
    if (this.returnTo === 'dashboard') {
      console.log('Возврат на ДАШБОРД (по returnTo)');
      this.router.navigate(['/dashboard']);
    }
    // Если пришли из календаря
    else if (this.returnTo === 'calendar') {
      console.log('Возврат в КАЛЕНДАРЬ');
      this.router.navigate(['/dashboard'], { queryParams: { section: 'calendar' } });
    }
    // Если пришли с дашборда (fromDashboard = true)
    else if (this.isFromDashboard) {
      console.log('Возврат на ДАШБОРД');
      this.router.navigate(['/dashboard']);
    }
    // Если пришли из карточки сделки (есть dealId)
    else if (this.dealIdFromUrl) {
      console.log('Возврат в КАРТОЧКУ СДЕЛКИ, ID:', this.dealIdFromUrl);
      this.router.navigate(['/deals', this.dealIdFromUrl]);
    }
    // По умолчанию
    else {
      console.log('Возврат на ДАШБОРД (по умолчанию)');
      this.router.navigate(['/dashboard']);
    }
  }

  cancel() {
    this.navigateBack();
  }
}