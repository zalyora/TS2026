type Contacts = {
  email?: string;
  phone?: string;
};

type Lecturer = {
  name: string;
  surname: string;
  position: string;
  company: string;
  experience: number;
  courses: string[];
  contacts: Contacts;
};

enum GroupStatus {
  ACTIVE = "ACTIVE",
  ARCHIVED = "ARCHIVED",
}

type Grade = {
  workName: string;
  mark: number;
};

type Visit = {
  lesson: string;
  present: boolean;
};

function assertNonEmpty(value: string, field: string): void {
  if (!value.trim()) {
    throw new Error(`${field} must be a non-empty string`);
  }
}

class School {
  private _areas: Area[] = [];
  private _lecturers: Lecturer[] = [];

  get areas(): readonly Area[] {
    return this._areas;
  }

  get lecturers(): readonly Lecturer[] {
    return this._lecturers;
  }

  addArea(area: Area): void {
    const exists = this._areas.some(a => a.name === area.name);

    if (exists) {
      throw new Error("Area already exists");
    }

    this._areas.push(area);
  }

  removeArea(areaName: string): void {
    const index = this._areas.findIndex(a => a.name === areaName);

    if (index === -1) {
      throw new Error("Area not found");
    }

    this._areas.splice(index, 1);
  }

  addLecturer(lecturer: Lecturer): void {
    const exists = this._lecturers.some(
      l => l.name === lecturer.name && l.surname === lecturer.surname
    );

    if (exists) {
      throw new Error("Lecturer already exists");
    }

    this._lecturers.push(lecturer);
  }

  removeLecturer(name: string, surname: string): void {
    const index = this._lecturers.findIndex(
      l => l.name === name && l.surname === surname
    );

    if (index === -1) {
      throw new Error("Lecturer not found");
    }

    this._lecturers.splice(index, 1);
  }
}

class Area {
  private _levels: Level[] = [];
  private _name: string;

  constructor(name: string) {
    assertNonEmpty(name, "Area name");
    this._name = name;
  }

  get name(): string {
    return this._name;
  }

  get levels(): readonly Level[] {
    return this._levels;
  }

  addLevel(level: Level): void {
    const exists = this._levels.some(l => l.name === level.name);

    if (exists) {
      throw new Error("Level already exists");
    }

    this._levels.push(level);
  }

  removeLevel(levelName: string): void {
    const index = this._levels.findIndex(l => l.name === levelName);

    if (index === -1) {
      throw new Error("Level not found");
    }

    this._levels.splice(index, 1);
  }
}

class Level {
  private _groups: Group[] = [];
  private _name: string;
  private _description: string;

  constructor(name: string, description: string) {
    assertNonEmpty(name, "Level name");

    this._name = name;
    this._description = description;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get groups(): readonly Group[] {
    return this._groups;
  }

  addGroup(group: Group): void {
    const exists = this._groups.includes(group);

    if (exists) {
      throw new Error("Group already exists");
    }

    this._groups.push(group);
  }

  removeGroup(group: Group): void {
    const index = this._groups.indexOf(group);

    if (index === -1) {
      throw new Error("Group not found");
    }

    this._groups.splice(index, 1);
  }
}

class Group {
  private _area: Area;
  private _level: Level;
  private _status: GroupStatus = GroupStatus.ACTIVE;
  private _students: Student[] = [];

  constructor(area: Area, level: Level) {
    this._area = area;
    this._level = level;
  }

  get area(): Area {
    return this._area;
  }

  get level(): Level {
    return this._level;
  }

  get status(): GroupStatus {
    return this._status;
  }

  get students(): readonly Student[] {
    return this._students;
  }

  setStatus(status: GroupStatus): void {
    this._status = status;
  }

  addStudent(student: Student): void {
    const exists = this._students.some(s => s.id === student.id);

    if (exists) {
      throw new Error("Student already exists in this group");
    }

    this._students.push(student);
  }

  removeStudent(studentId: string): void {
    const index = this._students.findIndex(s => s.id === studentId);

    if (index === -1) {
      throw new Error("Student not found");
    }

    this._students.splice(index, 1);
  }

  showPerformance(): Student[] {
    return [...this._students].sort(
      (a, b) => b.getPerformanceRating() - a.getPerformanceRating()
    );
  }
}

class Student {
  private _id: string;
  private _firstName: string;
  private _lastName: string;
  private _birthYear: number;
  private _grades: Grade[] = [];
  private _visits: Visit[] = [];

  constructor(id: string, firstName: string, lastName: string, birthYear: number) {
    assertNonEmpty(id, "Student id");
    assertNonEmpty(firstName, "First name");
    assertNonEmpty(lastName, "Last name");

    this._id = id;
    this._firstName = firstName;
    this._lastName = lastName;
    this._birthYear = birthYear;
  }

  get id(): string {
    return this._id;
  }

  get fullName(): string {
    return `${this._lastName} ${this._firstName}`;
  }

  set fullName(value: string) {
    const parts = value.trim().split(" ");

    if (parts.length < 2) {
      throw new Error("Full name must contain first and last name");
    }

    this._lastName = parts[0];
    this._firstName = parts.slice(1).join(" ");
  }

  get age(): number {
    return new Date().getFullYear() - this._birthYear;
  }

  get grades(): readonly Grade[] {
    return this._grades;
  }

  get visits(): readonly Visit[] {
    return this._visits;
  }

  setGrade(workName: string, mark: number): void {
    assertNonEmpty(workName, "Work name");

    if (mark < 0 || mark > 100) {
      throw new Error("Mark must be between 0 and 100");
    }

    const existing = this._grades.find(g => g.workName === workName);

    if (existing) {
      existing.mark = mark;
    } else {
      this._grades.push({ workName, mark });
    }
  }

  setVisit(lesson: string, present: boolean): void {
    assertNonEmpty(lesson, "Lesson");

    const existing = this._visits.find(v => v.lesson === lesson);

    if (existing) {
      existing.present = present;
    } else {
      this._visits.push({ lesson, present });
    }
  }

  getPerformanceRating(): number {
    if (!this._grades.length || !this._visits.length) {
      return 0;
    }

    const averageGrade =
      this._grades.reduce((sum, g) => sum + g.mark, 0) / this._grades.length;

    const attendance =
      this._visits.filter(v => v.present).length / this._visits.length;

    const attendancePercentage = attendance * 100;

    return (averageGrade + attendancePercentage) / 2;
  }
}