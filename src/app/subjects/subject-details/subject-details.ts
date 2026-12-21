import { Component, inject, signal } from '@angular/core';
import { HomeworkEntry, SubjectExtraDataEntry } from '../../types';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubjectsService } from '../subjects.service';
import { GradesService } from '../../grades/grades.service';
import { HomeworkService } from '../../homework/homework.service';
import { ExamsService } from '../../exams/exams.service';
import { AppStateService } from '../../app-state.service';
import { DialogService } from '../../dialog/dialog-service';

@Component({
  selector: 'app-subject-details',
  imports: [DatePipe, FormsModule],
  templateUrl: './subject-details.html',
  styleUrl: './subject-details.css',
})
export class SubjectDetails {
  public subjectsService = inject(SubjectsService);
  public gradesService = inject(GradesService);
  public homeworkService = inject(HomeworkService);
  public examsService = inject(ExamsService);
  public appState = inject(AppStateService);
  public dialogService = inject(DialogService);

  public extraSubjectData = signal<SubjectExtraDataEntry>({
    fk_subject: 0,
    exams: 0,
    grades: 0,
    homework: 0,
    averageGrade: 0,
  });
  public closestExam = signal<string>('');
  public grades = signal<number[]>([]);
  public homeworkEntries = signal<HomeworkEntry[]>([]);

  constructor() {
    this.setExtraSubjectData();
    this.setClosestExamData();
    this.setGrades();
    this.getHomeworkEntries();
  }

  setGrades() {
    this.grades.set(
      this.gradesService.gradesData()
        .filter((x) => x.fk_subject == this.extraSubjectData().fk_subject)
        .map((x) => x.grade),
    );
  }

  setClosestExamData() {
    const closestExam = this.examsService.getClosestExamForSubject(this.extraSubjectData().fk_subject);
    if (!closestExam || !closestExam?.date) {
      return;
    }
    const date = new Date(closestExam.date);
    const dayName = date.toLocaleDateString('de-DE', { weekday: 'short' });
    const month = date.getMonth() + 1;
    const day = date.getDate();
    this.closestExam.set(dayName + ', ' + day + '.' + month);
  }

  setExtraSubjectData() {
    const extraData = this.subjectsService
      .subjectExtraData()
      .find((subject: SubjectExtraDataEntry) => subject.fk_subject == this.subjectsService.selectedSubject()?.id);
    if (!extraData) {
      return;
    }

    this.extraSubjectData.set(extraData);
  }

  onDeleteSubject() {
    this.dialogService.subjectDeleteData.set(this.subjectsService.selectedSubject());
    this.dialogService.open("Fach löschen","delete-subject");
  }

  getHomeworkEntries() {
    const entries = this.homeworkService
      .homeworkData()
      .filter((x) => x.subjectData?.id == this.extraSubjectData().fk_subject && +x.completed == 0);
    if (entries) {
      this.homeworkEntries.set(entries);
    }
  }

  onBack() {
    this.subjectsService.selectedSubject.set(null);
    this.appState.view.set('subjects');
  }
}
