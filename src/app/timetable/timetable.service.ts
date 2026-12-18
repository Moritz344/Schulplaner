import { Injectable, inject, signal } from '@angular/core';
import { Electron } from '../electron';
import { TimetableConfig, TimetableEntry } from '../types';

@Injectable({
  providedIn: 'root',
})
export class TimetableService {
  private electron = inject(Electron);

  public timetableData = signal<TimetableEntry[]>([]);
  public timetableConfig = signal<TimetableConfig>({
    id: 0,
    hour_length: 0,
    start_time: '',
    end_time: '',
    break_step: 0,
    break_time: 0,
  });

  async initTimetableConfig() {
    const config: any = await this.electron.getTimetableConfig();
    this.timetableConfig.set(config?.[0] ?? this.timetableConfig());
  }

  async initTimetableData() {
    this.timetableData.set(await this.electron.getTimetable());
  }

  async saveTimetable(entries: TimetableEntry[]) {
    await this.electron.saveTimetable(entries);
    await this.initTimetableData();
  }
}
