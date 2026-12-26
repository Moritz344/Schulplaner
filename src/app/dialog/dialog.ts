import { Component, inject, signal, OnInit, HostListener } from '@angular/core';
import { Electron } from '../electron';
import { FormsModule } from '@angular/forms';
import { DialogService } from './dialog-service';
import { Datepicker } from '../datepicker/datepicker';
import { HomeworkEntry, ExamEntry, GradeEntry, TimetableConfig, SubjectEntry } from '../types';
import { SubjectsService } from '../subjects/subjects.service';
import { GradesService } from '../grades/grades.service';
import { HomeworkService } from '../homework/homework.service';
import { ExamsService } from '../exams/exams.service';
import { AppStateService } from '../app-state.service';

@Component({
  selector: 'app-dialog',
  imports: [FormsModule, Datepicker],
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
})
export class Dialog implements OnInit {
  public electron = inject(Electron);
  public subjectsService = inject(SubjectsService);
  public gradesService = inject(GradesService);
  public homeworkService = inject(HomeworkService);
  public examsService = inject(ExamsService);
  public dialogService = inject(DialogService);
  public appState = inject(AppStateService);

  public maxAmountOfCharacters = signal<number>(50);

  public newHomeworkData = signal<HomeworkEntry>({
    id: -1,
    name: "",
    due_date: 0,
    completed: false,
    fk_subject: 1
  })

  public newExamData = signal<ExamEntry>({
    id: -1,
    description: "",
    date: 0,
    fk_subject: 1
  })

  public grades = signal<number[]>([1,2,3,4,5,6])

  public newGradeData = signal<GradeEntry>({
    id: -1,
    fk_subject: 0,
    grade: 0
  })

  public newTimetableConfig = signal<TimetableConfig>({
    id: 0,
    hour_length: null,
    start_time: null,
    end_time: null,
    break_time: null,
    break_step: null
  })


  public newSubject = signal<SubjectEntry>({
    id: -1,
    color: "blue",
    name: ""
  });

  constructor() {
  }

  ngOnInit() {
  }

  @HostListener("window:keydown",['$event'])
  closeOnEscape(event: any) {
    if (event.code == "Escape") {
      this.dialogService.close();
    }
  }

  async onResetGrades() {
    await this.electron.resetGrades();
    await this.gradesService.initGradesData();
    this.subjectsService.refreshSubjectExtraData(this.gradesService.gradesData(), this.examsService.examsData(), this.homeworkService.homeworkData());
    this.dialogService.close();
  }

  async onDeleteGrade() {
    await this.electron.deleteGrade(this.dialogService.gradeDataToEdit()!.id);
    await this.gradesService.initGradesData();
    this.subjectsService.refreshSubjectExtraData(this.gradesService.gradesData(), this.examsService.examsData(), this.homeworkService.homeworkData());
    this.dialogService.close();
  }

  checkNewSubjectErrors() {
    const nameExists = this.subjectsService.subjectData()
          .some((x: SubjectEntry) => x.name == this.newSubject().name)

    if (nameExists || this.newSubject().name == "") {
      return true
    }

    return false
  
  }

  async onSaveNewSubject() {
    await this.electron.updateSubject(this.newSubject());
    await this.subjectsService.initSubjectsData();
    this.subjectsService.refreshSubjectExtraData(this.gradesService.gradesData(), this.examsService.examsData(), this.homeworkService.homeworkData());
    this.reset();
    this.dialogService.close();
  }

  async onUpdateGrade() {
    await this.electron.updateGrade(this.dialogService.gradeDataToEdit()!);
    await this.gradesService.initGradesData();
    this.subjectsService.refreshSubjectExtraData(this.gradesService.gradesData(), this.examsService.examsData(), this.homeworkService.homeworkData());
    this.dialogService.close();
  }

  onUpdateGradeNumber(grade: number) {
    this.dialogService.gradeDataToEdit.update((data: any) => ({...data,grade}));
  }

  onSelectGrade(grade: number) {
    this.newGradeData.update(data => ({ ...data, grade }));
  }

  async onAddHomework() {
    await this.electron.updateHomework(this.newHomeworkData());
    await this.homeworkService.initHomeworkData();
    this.subjectsService.refreshSubjectExtraData(this.gradesService.gradesData(), this.examsService.examsData(), this.homeworkService.homeworkData());
    this.reset();
    this.dialogService.close();
  }

  async onAddGrade() {
    await this.electron.updateGrade(this.newGradeData());
    await this.gradesService.initGradesData();
    this.subjectsService.refreshSubjectExtraData(this.gradesService.gradesData(), this.examsService.examsData(), this.homeworkService.homeworkData());
    this.reset();
    this.dialogService.close();
  }

  async onAddExam() {
    await this.electron.newExam(this.newExamData());
    await this.examsService.initExamsData();
    this.subjectsService.refreshSubjectExtraData(this.gradesService.gradesData(), this.examsService.examsData(), this.homeworkService.homeworkData());
    this.reset();
    this.dialogService.close();
  }

  reset() {
    this.newHomeworkData.set({
      id: -1,
      name: "",
      due_date: 0,
      completed: false,
      fk_subject: 1
    });
    this.newExamData.set({
      id: -1,
      description: "",
      date: 0,
      fk_subject: 1
    });
    this.newGradeData.set({
      id: -1,
      fk_subject: 0,
      grade: 0
    });
    this.newTimetableConfig.set({
      id: 0,
      hour_length: null,
      start_time: null,
      end_time: null,
      break_time: null,
      break_step: null
    });
    this.newSubject.set({
      id: -1,
      color: "blue",
      name: ""
    });
  }

  async onDeleteHomework() {
    await this.electron.deleteHomework(this.dialogService.homeworkDeleteData()!.id);
    await this.homeworkService.initHomeworkData();
    this.subjectsService.refreshSubjectExtraData(this.gradesService.gradesData(), this.examsService.examsData(), this.homeworkService.homeworkData());
    this.dialogService.close();
  }

  async onDeleteSubject() {
    await this.electron.deleteSubject(this.dialogService.subjectDeleteData()!.id);
    await this.subjectsService.initSubjectsData();
    this.subjectsService.refreshSubjectExtraData(this.gradesService.gradesData(), this.examsService.examsData(), this.homeworkService.homeworkData());
    this.dialogService.close();
    this.appState.view.set("subjects")
  }


}
