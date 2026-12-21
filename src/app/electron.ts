import { Injectable } from '@angular/core';
import { ExamEntry,HomeworkEntry,GradeEntry, SubjectEntry,TimetableConfig,TimetableEntry } from './types';

@Injectable({
  providedIn: 'root',
})
export class Electron {
  constructor() {}


  async exit() {
    return await (window as any).electronAPI.exit();
  }

  async getAboutData() {
    return await (window as any).electronAPI.getAboutData();
  }

  async getTimetableConfig(): Promise<TimetableConfig> {
    return await (window as any).electronAPI.listTimetableConfig();
  }

  async updateTimetableConfig(config: TimetableConfig) {
    return await (window as any).electronAPI.updateTimetableConfig(config);
  }

  async getTimetable(): Promise<TimetableEntry[]> {
    return await (window as any).electronAPI.listTimetable();
  }

  async saveTimetable(entries: TimetableEntry[]) {
    return await (window as any).electronAPI.saveTimetable(entries);
  }

  deleteHomework(id: number) {
    return (window as any).electronAPI.deleteHomework(id);
  }

  deleteGrade(id: number) {
    return (window as any).electronAPI.deleteGrade(id);
  }

  deleteSubject(id: number) {
    return (window as any).electronAPI.deleteSubject(id);
  }

  resetGrades() {
    return (window as any).electronAPI.resetGrades();
  }

  getExam(): Promise<ExamEntry[]> {
    return (window as any).electronAPI.listExam();
  }

  async minimize() {
    return await (window as any).electronAPI.minimize();
  }

  async openExternal(link: string) {
    return await (window as any).electronAPI.openExternalLink(link);
  }

  async getHomework(): Promise<HomeworkEntry[]> {
    return await (window as any).electronAPI.listHomework();
  }

  async newExam(exam: ExamEntry) {
    return await (window as any).electronAPI.newExam(exam);
  }

  async getSubjects(): Promise<SubjectEntry[]> {
    return await (window as any).electronAPI.listSubjects();
  }

  async getGrades(): Promise<GradeEntry[]> {
    return await (window as any).electronAPI.listGrades();
  }

  async updateGrade(grade: GradeEntry) {
    return await (window as any).electronAPI.updateGrade(grade);
  }

  async updateSubject(subject: SubjectEntry) {
    return await (window as any).electronAPI.updateSubject(subject);
  }

  async updateHomework(homework: { id: number,completed: boolean}) {
    return await (window as any).electronAPI.updateHomework(homework);
  }

}
