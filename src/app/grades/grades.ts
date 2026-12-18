import { Component, inject, OnInit } from '@angular/core';
import { DialogService } from '../dialog/dialog-service';
import { GradeEntry } from '../types';
import { GradesService } from './grades.service';
import { SubjectsService } from '../subjects/subjects.service';

// TODO: show average grade for each subject with a colored circle
// TODO: weight option (Klassenarbeiten,HÜ)

@Component({
  selector: 'app-grades',
  imports: [],
  templateUrl: './grades.html',
  styleUrl: './grades.css',
})
export class Grades implements OnInit {
  public gradesService = inject(GradesService);
  public subjectsService = inject(SubjectsService);
  public dialog = inject(DialogService);

  constructor() {}

  ngOnInit(): void {}

  onRemoveGrades() {
    this.dialog.open('Noten Löschen', 'reset-grades');
  }

  onEditGrade(gradeData: GradeEntry) {
    this.dialog.open('Note Bearbeiten', 'edit-grade');
    this.dialog.gradeDataToEdit.set(gradeData);
  }

  onNewGrade() {
    this.dialog.open('Note Eintragen', 'new-grade');
  }
}
