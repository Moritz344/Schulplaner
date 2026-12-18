import { Component, inject, OnInit } from '@angular/core';
import { DialogService } from '../dialog/dialog-service';
import { SubjectEntry } from '../types';
import { SubjectsService } from './subjects.service';
import { AppStateService } from '../app-state.service';

// TODO: create new subject

@Component({
  selector: 'app-subjects',
  imports: [],
  templateUrl: './subjects.html',
  styleUrl: './subjects.css',
})
export class Subjects implements OnInit {
  public subjectsService = inject(SubjectsService);
  public dialog = inject(DialogService);
  public appState = inject(AppStateService);

  constructor() {
    this.subjectsService.initSubjectsData();
  }

  ngOnInit(): void {}

  onCreateNewSubject() {
    this.dialog.open('Neues Fach', 'new-subject');
    this.dialog.show.set(true);
  }

  onViewSubjectDetails(subject: SubjectEntry | null) {
    this.subjectsService.selectedSubject.set(subject);
    this.appState.view.set('subject-details');
  }
}
