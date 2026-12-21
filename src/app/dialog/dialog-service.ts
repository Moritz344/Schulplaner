import { Injectable,signal,inject } from '@angular/core';
import { HomeworkEntry,GradeEntry, SubjectEntry } from '../types';

@Injectable({
  providedIn: 'root',
})
export class DialogService {
  public show = signal<boolean>(false);
  public type = signal<string>("");
  public header = signal<string>("");

  public gradeDataToEdit = signal<GradeEntry | null>(null);

  public homeworkDeleteData = signal<HomeworkEntry | null>(null);

  public subjectDeleteData = signal<SubjectEntry | null>(null);

  open(header: string,type: string) {
    this.header.set(header);
    this.type.set(type);
    this.show.set(true);
  }

  reset() {
    this.type.set("");
    this.header.set("");
    this.homeworkDeleteData.set(null);
    this.gradeDataToEdit.set(null);
    this.subjectDeleteData.set(null);
  }

  close() {
    this.reset();
    this.show.set(false);
  }

}
