import { Component,inject,signal } from '@angular/core';
import { Settings } from '../../settings';
import { HomeworkEntry, SubjectExtraDataEntry } from '../../types';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

// TODO: Hausaufgaben

@Component({
  selector: 'app-subject-details',
  imports: [DatePipe,FormsModule],
  templateUrl: './subject-details.html',
  styleUrl: './subject-details.css',
})
export class SubjectDetails {
  public settings = inject(Settings)
  public extraSubjectData = signal<SubjectExtraDataEntry>({
    fk_subject: 0,
    exams: 0,
    grades: 0,
    homework: 0,
    averageGrade: 0
  });
  public closestExam = signal<string>("");
  public grades = signal<number[]>([]);
  public homeworkEntries = signal<HomeworkEntry[]>([]);

  constructor() {
    this.setExtraSubjectData();
    this.setClosestExamData();
    this.setGrades();
    this.getHomeworkEntries();
  }

  setGrades() {
    this.grades.set(this.settings.gradesData()
    .filter(x => x.fk_subject == this.extraSubjectData().fk_subject)
    .map(x => x.grade))
  }

  setClosestExamData() {
    const closestExam = this.settings.getClosestExamForSubject(this.extraSubjectData().fk_subject);
    if (!closestExam || !closestExam?.date) {
      return;
    }
    const date = new Date(closestExam.date);
    const dayName = date.toLocaleDateString('de-DE', { weekday: 'short' });
    const month = date.getMonth() + 1;
    const day = date.getDate();
    this.closestExam.set(dayName + ", " + day + "." + month)
  }

  setExtraSubjectData() {
    const extraData = this.settings.subjectExtraData()
    .find((subject: SubjectExtraDataEntry) => subject.fk_subject == this.settings.selectedSubject()?.id);
    if (!extraData) { return; }

    this.extraSubjectData.set(extraData)
    console.log(this.extraSubjectData())
  }

  getHomeworkEntries() {
    console.log(this.settings.homeworkData());
    const entries = this.settings.homeworkData()
    .filter(x => x.subjectData.id == this.extraSubjectData().fk_subject && +x.completed == 0)
    if (entries && entries.length > 0) {
      this.homeworkEntries.set(entries);
    }
    console.log(entries);
  }

  onBack() {
    this.settings.selectedSubject.set(null);
    this.settings.view.set("subjects");
  }


}
