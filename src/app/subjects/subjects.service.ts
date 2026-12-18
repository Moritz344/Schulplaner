import { Injectable, inject, signal } from '@angular/core';
import { Electron } from '../electron';
import { GradeEntry, SubjectEntry, SubjectExtraDataEntry, ExamEntry, HomeworkEntry } from '../types';

@Injectable({
  providedIn: 'root',
})
export class SubjectsService {
  private electron = inject(Electron);

  public subjectData = signal<SubjectEntry[]>([]);
  public selectedSubject = signal<SubjectEntry | null>(null);
  public subjectExtraData = signal<SubjectExtraDataEntry[]>([]);

  public readonly subjectColors = signal<{ name: string; value: string }[]>([
    { name: 'Grün', value: 'green' },
    { name: 'Blau', value: 'blue' },
    { name: 'Rot', value: 'red' },
    { name: 'Gelb', value: 'yellow' },
    { name: 'Grau', value: 'gray' },
    { name: 'Orange', value: 'orange' },
    { name: 'Lila', value: 'purple' },
  ]);

  async initSubjectsData() {
    this.subjectData.set(await this.electron.getSubjects());
  }

  getSubjectDataFromId(id: number) {
    return this.subjectData().find((s) => s.id == id);
  }

  getAverageGradeForSubject(gradesData: GradeEntry[], id: number | undefined) {
    if (!id) {
      return 0;
    }

    const allGradesEntries = gradesData.filter((grade: GradeEntry) => grade.fk_subject == id);
    if (allGradesEntries.length == 0) {
      return 0;
    }

    const sumOfAllGrades = allGradesEntries.reduce((acc, currentValue) => acc + currentValue.grade, 0);
    const gradesQuantity = allGradesEntries.length;
    return Number((sumOfAllGrades / gradesQuantity).toFixed(2));
  }

  private getInfoAmountFromSubjectId(list: any[], id: number) {
    return Number(list.filter((x: any) => x.fk_subject == id).length);
  }

  refreshSubjectExtraData(gradesData: GradeEntry[], examsData: ExamEntry[], homeworkData: HomeworkEntry[]) {
    const data: SubjectExtraDataEntry[] = [];
    for (const subject of this.subjectData()) {
      const grades = this.getInfoAmountFromSubjectId(gradesData, subject.id);
      const exams = this.getInfoAmountFromSubjectId(examsData, subject.id);
      const homework = this.getInfoAmountFromSubjectId(homeworkData, subject.id);
      const averageGrade = this.getAverageGradeForSubject(gradesData, subject?.id);
      data.push({
        fk_subject: subject.id,
        grades,
        exams,
        homework,
        averageGrade,
      });
    }
    this.subjectExtraData.set(data);
  }
}
