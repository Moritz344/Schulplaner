import { Component, EventEmitter, Output, inject } from '@angular/core';
import { Electron } from '../../electron';
import { AppStateService } from '../../app-state.service';

@Component({
  selector: 'app-menu',
  imports: [],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {
  @Output() close = new EventEmitter<void>();

  private electron = inject(Electron);
  private appState = inject(AppStateService);

  constructor() {}

  onClose() {
    this.close.emit();
  }

  onAbout() {
    this.appState.showAbout.set(true);
  }

  onExitProgram() {
    this.electron.exit();
  }
}
