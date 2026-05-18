import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-status-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './status-modal.component.html',
  styleUrls: ['./status-modal.component.css']
})
export class StatusModalComponent {
  @Input() isOpen: boolean = false;
  @Input() isEditMode: boolean = false;
  @Input() statusForm: any = {
    name: '',
    orderNumber: 1,
    colorHex: '#808080',
    maxDays: null,
    isTerminal: false
  };
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  closeModal() {
    this.close.emit();
  }

  onSave() {
    this.save.emit();
  }

  stopPropagation(event: Event) {
    event.stopPropagation();
  }
}