import { Injectable, signal } from '@angular/core';

export type Tab = 'timetable' | 'grades' | 'home' | 'exams' | 'homework' | 'subjects' | 'subject-details';

@Injectable({
  providedIn: 'root',
})
export class AppStateService {
  public view = signal<Tab>('home');
  public showAbout = signal<boolean>(false);
}
