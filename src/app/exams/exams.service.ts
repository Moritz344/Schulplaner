import { Injectable, inject, signal } from '@angular/core';
import { Electron } from '../electron';
import { ExamEntry } from '../types';
import { SubjectsService } from '../subjects/subjects.service';

@Injectable({
  providedIn: 'root',
})
export class ExamsService {
  private electron = inject(Electron);
  private subjects = inject(SubjectsService);

  public examsData = signal<ExamEntry[]>([]);

  async initExamsData() {
    const exams = await this.electron.getExam();
    this.examsData.set(
      exams.map((item: ExamEntry) => ({
        ...item,
        daysLeft: item.date ? this.calculateDaysLeftForExamEntry(item.date) : -1,
        subjectData: this.subjects.getSubjectDataFromId(item.fk_subject),
      })),
    );
    this.sortExamEntriesByClosestDate();
  }

  calculateDaysLeftForExamEntry(itemDate: number) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return Math.round((new Date(itemDate).setHours(0, 0, 0, 0) - startOfToday.getTime()) / 86400000);
  }

  getClosestExamForSubject(id: number) {
    const upcomingExams = this.examsData()
      .filter((x) => x.fk_subject == id)
      .filter((d) => d.daysLeft !== undefined && d.daysLeft >= 0);
    if (upcomingExams.length == 0) {
      return;
    }

    const closest = Math.min(...upcomingExams.map((x) => x.daysLeft!));
    return upcomingExams.find((x) => x.daysLeft == closest);
  }

  sortExamEntriesByClosestDate() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const today = startOfToday.getTime();
    this.examsData.update((list) =>
      [...list].sort((a: ExamEntry, b: ExamEntry) => {
        const an = Math.floor((Number(a.date) - today) / 86400000);
        const bn = Math.floor((Number(b.date) - today) / 86400000);
        if (an >= 0 !== bn >= 0) return an >= 0 ? -1 : 1;
        return an - bn;
      }),
    );
  }
}
