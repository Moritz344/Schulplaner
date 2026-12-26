import { Component, computed, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { AppStateService } from '../app-state.service';
import { DialogService } from '../dialog/dialog-service';
import { Electron } from '../electron';
import { ExamsService } from '../exams/exams.service';
import { GradesService } from '../grades/grades.service';
import { HomeworkService } from '../homework/homework.service';
import { Settings } from '../settings';
import { SubjectsService } from '../subjects/subjects.service';
import { TimetableService } from '../timetable/timetable.service';
import { timeToMinutes } from '../timetable/schedule';
import { ExamEntry, HomeworkEntry, SubjectEntry, TimetableEntry } from '../types';

interface HomeworkGroup {
  label: string;
  entries: HomeworkEntry[];
}

interface LessonItem {
  entry: TimetableEntry;
  subject?: SubjectEntry;
  isCurrent: boolean;
}

interface SubjectGradeItem {
  subject: SubjectEntry;
  averageGrade: number;
  barColor: string;
  barWidth: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
  public appState = inject(AppStateService);
  public dialog = inject(DialogService);
  public settings = inject(Settings);
  public homeworkService = inject(HomeworkService);
  public examsService = inject(ExamsService);
  public subjectsService = inject(SubjectsService);
  public gradesService = inject(GradesService);
  public timetableService = inject(TimetableService);
  private electron = inject(Electron);

  public now = signal(Date.now());
  private clock?: ReturnType<typeof setInterval>;

  public greeting = computed(() => {
    const hour = new Date(this.now()).getHours();
    if (hour < 12) {
      return 'Guten Morgen';
    }
    if (hour < 18) {
      return 'Guten Tag';
    }
    return 'Guten Abend';
  });

  public formattedDate = computed(() => {
    const today = new Date(this.now());
    const date = today.toLocaleDateString('de-DE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return date;
  });

  public averageGrade = computed(() => {
    const avg = this.gradesService.averageGrade();
    return avg > 0 ? this.formatGrade(avg) : '–';
  });

  public gradesCount = computed(() => this.gradesService.gradesData().length);

  public openHomework = computed(() =>
    this.homeworkService.homeworkData().filter((h) => !h.completed),
  );

  public openHomeworkCount = computed(() => this.openHomework().length);

  public todayHomeworkCount = computed(() =>
    this.openHomework().filter((h) => this.isSameDay(h.due_date, this.now())).length,
  );

  public homeworkGroups = computed<HomeworkGroup[]>(() => {
    const todayStart = this.startOfDay(this.now());
    const today: HomeworkEntry[] = [];
    const overdue: HomeworkEntry[] = [];
    const upcoming: HomeworkEntry[] = [];

    for (const item of this.openHomework()) {
      const due = this.startOfDay(item.due_date);
      if (due === todayStart) {
        today.push(item);
      } else if (due < todayStart) {
        overdue.push(item);
      } else {
        upcoming.push(item);
      }
    }

    return [
      { label: 'Heute fällig', entries: today },
      { label: 'Überfällig', entries: overdue.reverse() },
      { label: 'Demnächst', entries: upcoming },
    ].filter((group) => group.entries.length > 0);
  });

  public upcomingExams = computed<ExamEntry[]>(() =>
    this.examsService
      .examsData()
      .filter((e) => e.date && this.daysLeft(e.date) >= 0)
      .sort((a, b) => Number(a.date) - Number(b.date)),
  );

  public nextExam = computed(() => this.upcomingExams()[0]);

  public nextExamText = computed(() => {
    const exam = this.nextExam();
    if (!exam) {
      return '–';
    }
    return exam.subjectData?.name ?? '–';
  });

  public nextExamSubtext = computed(() => {
    const exam = this.nextExam();
    if (!exam?.date) {
      return '0 Prüfungen';
    }
    return this.examRelativeText(this.daysLeft(exam.date));
  });

  public todayLessons = computed<LessonItem[]>(() => {
    const day = new Date(this.now()).getDay();
    const minutes = this.currentMinutes();
    return this.timetableService
      .timetableData()
      .filter((entry) => entry.day === day)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))
      .map((entry) => ({
        entry,
        subject: entry.fk_subject == null ? undefined : this.subjectsService.getSubjectDataFromId(entry.fk_subject),
        isCurrent:
          minutes >= timeToMinutes(entry.start_time) &&
          minutes <= timeToMinutes(entry.end_time),
      }));
  });

  public nextLesson = computed(() => {
    const day = new Date(this.now()).getDay();
    const minutes = this.currentMinutes();
    const todayEntry = this.timetableService
      .timetableData()
      .filter((entry) => entry.day === day && timeToMinutes(entry.end_time) > minutes)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))[0];

    if (todayEntry) {
      return todayEntry;
    }

    for (let offset = 1; offset <= 7; offset++) {
      const nextDay = (day + offset) % 7;
      const entry = this.timetableService
        .timetableData()
        .filter((e) => e.day === nextDay)
        .sort((a, b) => a.start_time.localeCompare(b.start_time))[0];
      if (entry) {
        return entry;
      }
    }
    return undefined;
  });

  public nextLessonSubject = computed(() => {
    const entry = this.nextLesson();
    if (!entry || entry.fk_subject == null) {
      return '–';
    }
    return this.subjectsService.getSubjectDataFromId(entry.fk_subject)?.name ?? '–';
  });

  public nextLessonSubtext = computed(() => {
    const entry = this.nextLesson();
    if (!entry) {
      return 'Kein Unterricht';
    }
    return entry.room ? entry.start_time + ' - Raum ' + entry.room : entry.start_time;
  });

  public subjectGrades = computed<SubjectGradeItem[]>(() => {
    const grades = this.gradesService.gradesData();
    return this.subjectsService
      .subjectData()
      .map((subject) => {
        const averageGrade = this.subjectsService.getAverageGradeForSubject(grades, subject.id);
        return {
          subject,
          averageGrade,
          barColor: this.gradeBarColor(averageGrade),
          barWidth: averageGrade > 0 ? Math.max(10, Math.min(100, (6 - averageGrade) * 20)) : 0,
        };
      })
      .filter((item) => item.averageGrade > 0)
      .slice(0, 4);
  });

  constructor() {
    this.loadData();
  }

  ngOnInit() {
    this.clock = setInterval(() => this.now.set(Date.now()), 60000);
  }

  ngOnDestroy() {
    if (this.clock) {
      clearInterval(this.clock);
    }
  }

  private async loadData() {
    try {
      await this.settings.initSubjectsData();
      await Promise.all([
        this.settings.initGradesData(),
        this.settings.initHomeworkData(),
        this.settings.initExamsData(),
        this.timetableService.initTimetableConfig(),
        this.timetableService.initTimetableData(),
      ]);
      this.settings.refreshSubjectExtraData();
    } catch {
      console.log("Error loading data for the dashboard");
    }
  }

  onNewHomework() {
    this.dialog.open('Neue Hausaufgabe', 'new-homework');
  }

  onNewExam() {
    this.dialog.open('Neue Prüfung', 'new-exam');
  }

  goTo(view: 'timetable' | 'homework' | 'exams' | 'subjects' | 'grades') {
    this.appState.view.set(view);
  }

  openSubjectDetails(subject: SubjectEntry) {
    this.subjectsService.selectedSubject.set(subject);
    this.appState.view.set('subject-details');
  }

  async toggleHomework(homework: HomeworkEntry) {
    await this.electron.updateHomework({
      id: homework.id,
      completed: !homework.completed,
    });
    await this.settings.initHomeworkData();
  }

  formatGrade(grade: number) {
    return grade.toFixed(1).replace('.', ',');
  }

  formatShortDate(date: number | null | undefined) {
    if (!date) {
      return '';
    }
    const d = new Date(date);
    const weekday = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()];
    return (
      weekday +
      ', ' +
      String(d.getDate()).padStart(2, '0') +
      '.' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '.'
    );
  }

  examDateText(exam: ExamEntry) {
    if (!exam.date) {
      return '';
    }
    if (this.daysLeft(exam.date) === 0) {
      const time = new Date(exam.date).toLocaleTimeString('de-DE', {
        hour: '2-digit',
        minute: '2-digit',
      });
      return 'heute, ' + time;
    }
    return this.formatShortDate(exam.date);
  }

  examRelativeText(daysLeft: number) {
    if (daysLeft === 0) {
      return 'Heute';
    }
    if (daysLeft === 1) {
      return 'Morgen';
    }
    return 'in ' + daysLeft + ' Tagen';
  }

  examBadgeColor(daysLeft?: number) {
    if (daysLeft === 0) {
      return 'var(--danger)';
    }
    if (daysLeft === 1) {
      return 'var(--yellow)';
    }
    if (daysLeft !== undefined && daysLeft <= 3) {
      return 'rgba(230,97,0,.2)';
    }
    return 'rgba(53,132,228,.2)';
  }

  subjectColor(color?: string) {
    switch (color) {
      case 'blue':
        return 'var(--accent-color)';
      case 'red':
        return 'var(--danger)';
      case 'green':
        return 'var(--green-bright)';
      case 'yellow':
        return 'var(--yellow)';
      case 'orange':
        return 'var(--orange)';
      case 'purple':
        return '#c061cb';
      default:
        return 'var(--text-muted)';
    }
  }

  gradeBarColor(grade: number) {
    switch (this.gradesService.getGradeColor(grade)) {
      case 'red':
        return 'var(--danger)';
      case 'orange':
        return 'var(--orange)';
      default:
        return 'var(--green-bright)';
    }
  }

  daysLeft(date: number | null | undefined) {
    if (!date) {
      return -1;
    }
    return Math.round((this.startOfDay(date) - this.startOfDay(this.now())) / 86400000);
  }

  private currentMinutes() {
    const now = new Date(this.now());
    return now.getHours() * 60 + now.getMinutes();
  }

  private startOfDay(date: number) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  private isSameDay(a: number, b: number) {
    return this.startOfDay(a) === this.startOfDay(b);
  }


}
