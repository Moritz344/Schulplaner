import { Component, inject } from '@angular/core';
import { AppStateService } from '../app-state.service';

@Component({
  selector: 'app-leftbar',
  imports: [],
  templateUrl: './leftbar.html',
  styleUrl: './leftbar.css',
})
export class Leftbar {
  public appState = inject(AppStateService);
  constructor() {}
}
