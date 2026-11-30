import { Component,inject,signal,OnInit } from '@angular/core';
import { DialogService } from '../dialog/dialog-service';
import { Settings } from '../settings';
import { SubjectEntry } from '../types';

// TODO: create new subject

@Component({
  selector: 'app-subjects',
  imports: [],
  templateUrl: './subjects.html',
  styleUrl: './subjects.css',
})
export class Subjects implements OnInit {
  public settings = inject(Settings);
  public dialog = inject(DialogService);

  constructor() {
    this.settings.initSubjectsData();
  }

  ngOnInit(): void {
  }

  onCreateNewSubject() {
    this.dialog.open("Neues Fach","new-subject");
    this.dialog.show.set(true);
  }

  onViewSubjectDetails(subject: SubjectEntry | null) {
    this.settings.selectedSubject.set(subject);
    this.settings.view.set("subject-details")
  }




}
