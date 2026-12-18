import { Injectable, inject, signal } from '@angular/core';
import { Electron } from '../electron';
import { HomeworkEntry } from '../types';
import { SubjectsService } from '../subjects/subjects.service';

@Injectable({
  providedIn: 'root',
})
export class HomeworkService {
  private electron = inject(Electron);
  private subjects = inject(SubjectsService);

  public homeworkData = signal<HomeworkEntry[]>([]);

  async initHomeworkData() {
    const homework = await this.electron.getHomework();
    this.homeworkData.set(
      homework.map((item: HomeworkEntry) => ({
        ...item,
        subjectData: this.subjects.getSubjectDataFromId(item.fk_subject),
        isToday: this.checkIfDueDateIsToday(item.due_date),
      })),
    );
    this.sortHomeworkDataByClosestDate();
  }

  checkIfDueDateIsToday(due_date: number) {
    const date = new Date(due_date);
    date.setHours(0, 0, 0, 0);
    const dueStart = date.getTime();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return dueStart === todayStart.getTime();
  }

  sortHomeworkDataByClosestDate() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayUnixtimestamp = startOfToday.getTime();
    this.homeworkData.update((list) =>
      [...list].sort((a: HomeworkEntry, b: HomeworkEntry) => {
        const an = Number(a.due_date) - todayUnixtimestamp;
        const bn = Number(b.due_date) - todayUnixtimestamp;
        if (an >= 0 !== bn >= 0) return an >= 0 ? -1 : 1;
        return an - bn;
      }),
    );
  }
}
