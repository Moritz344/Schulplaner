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

  onAbout() {
    this.appState.showAbout.set(true);
    this.close.emit();
  }

  onExitProgram() {
    this.electron.exit();
  }
}
