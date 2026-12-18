import { Injectable, inject, signal } from '@angular/core';
import { Electron } from '../electron';
import { GradeEntry } from '../types';

@Injectable({
  providedIn: 'root',
})
export class GradesService {
  private electron = inject(Electron);

  public gradesData = signal<GradeEntry[]>([]);
  public averageGrade = signal<number>(0);

  async initGradesData() {
    this.gradesData.set(await this.electron.getGrades());
    this.calculateAverageGradeOfAll();
  }

  calculateAverageGradeOfAll() {
    if (this.gradesData().length == 0) {
      this.averageGrade.set(0);
      return;
    }
    const sumOfAllGrades = this.gradesData().reduce((acc, currentValue) => acc + currentValue.grade, 0);
    const gradesQuantity = this.gradesData().length;
    const averageGradeNotRounded = (sumOfAllGrades / gradesQuantity).toFixed(2);
    this.averageGrade.set(Number(averageGradeNotRounded));
  }

  getGradeColor(grade: number) {
    if (grade <= 6 && grade > 4) {
      return 'red';
    } else if (grade <= 4 && grade >= 3) {
      return 'orange';
    } else if (grade < 3 && grade > 0) {
      return 'green';
    } else {
      return 'red';
    }
  }
}
