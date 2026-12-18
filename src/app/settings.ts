import { Injectable, inject } from '@angular/core';
import { SubjectsService } from './subjects/subjects.service';
import { GradesService } from './grades/grades.service';
import { ExamsService } from './exams/exams.service';
import { HomeworkService } from './homework/homework.service';
import { TimetableService } from './timetable/timetable.service';

@Injectable({
  providedIn: 'root',
})
export class Settings {
  public subjects = inject(SubjectsService);
  public grades = inject(GradesService);
  public exams = inject(ExamsService);
  public homework = inject(HomeworkService);
  public timetable = inject(TimetableService);

  constructor() {
    this.initAllData();
  }

  private async initAllData() {
    await this.subjects.initSubjectsData();
    await this.grades.initGradesData();
    await Promise.all([this.exams.initExamsData(), this.homework.initHomeworkData()]);
    this.refreshSubjectExtraData();
  }

  refreshSubjectExtraData() {
    this.subjects.refreshSubjectExtraData(this.grades.gradesData(), this.exams.examsData(), this.homework.homeworkData());
  }

  async initSubjectsData() {
    await this.subjects.initSubjectsData();
    this.refreshSubjectExtraData();
  }

  async initGradesData() {
    await this.grades.initGradesData();
    this.refreshSubjectExtraData();
  }

  async initHomeworkData() {
    await this.homework.initHomeworkData();
    this.refreshSubjectExtraData();
  }

  async initExamsData() {
    await this.exams.initExamsData();
    this.refreshSubjectExtraData();
  }

  async initTimetableConfig() {
    await this.timetable.initTimetableConfig();
  }

  async initTimetableData() {
    await this.timetable.initTimetableData();
  }

  async saveTimetable(entries: any[]) {
    await this.timetable.saveTimetable(entries);
  }

  get subjectData() {
    return this.subjects.subjectData;
  }

  get selectedSubject() {
    return this.subjects.selectedSubject;
  }

  get subjectExtraData() {
    return this.subjects.subjectExtraData;
  }

  get subjectColors() {
    return this.subjects.subjectColors;
  }

  get homeworkData() {
    return this.homework.homeworkData;
  }

  get examsData() {
    return this.exams.examsData;
  }
  get gradesData() {
    return this.grades.gradesData;
  }

  get averageGrade() { 
    return this.grades.averageGrade;
  }

  get timetableData() {
    return this.timetable.timetableData;
  }

  get timetableConfig() {
    return this.timetable.timetableConfig;
  }

  getSubjectDataFromId(id: number) {
    return this.subjects.getSubjectDataFromId(id);
  }

  getGradeColor(grade: number) {
    return this.grades.getGradeColor(grade);
  }

  getAverageGradeForSubject(id: number | undefined) {
    return this.subjects.getAverageGradeForSubject(this.grades.gradesData(), id);
  }

  getClosestExamForSubject(id: number) {
    return this.exams.getClosestExamForSubject(id);
  }
}
