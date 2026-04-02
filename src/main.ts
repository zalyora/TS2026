interface Note {
  noteId: string;
  noteTitle: string;
  noteContent: string;
  createdAt: string;
  updatedAt: string;
  isCompleted: boolean;
  type: 'default' | 'confirmation';
}

type StartsWithUppercase<S extends string> =
  S extends Uncapitalize<S> ? false : true;

type CamelToSnake<T extends string> =
  T extends `${infer C}${infer R}`
    ? StartsWithUppercase<R> extends true
      ? `${Uncapitalize<C>}_${CamelToSnake<R>}`
      : `${Uncapitalize<C>}${CamelToSnake<R>}`
    : T;

type SnakeToCamel<T extends string> =
  T extends `${infer H}_${infer R}`
    ? `${H}${Capitalize<SnakeToCamel<R>>}`
    : T;

type MapToSnakeCaseDTO<T> = {
  [K in keyof T as CamelToSnake<K & string>]: T[K];
};

type MapToCamelCaseDomain<T> = {
  [K in keyof T as SnakeToCamel<K & string>]: T[K];
};

type NoteServerDTO = MapToSnakeCaseDTO<Note>;
type ReconstructedNote = MapToCamelCaseDomain<NoteServerDTO>;


function mapToDTO(data: ReconstructedNote): NoteServerDTO {
  return {
    note_id: data.noteId,
    note_title: data.noteTitle,
    note_content: data.noteContent,
    created_at: data.createdAt,
    updated_at: data.updatedAt,
    is_completed: data.isCompleted,
    type: data.type,
  };
}

function mapFromDTO(data: NoteServerDTO): ReconstructedNote {
  return {
    noteId: data.note_id,
    noteTitle: data.note_title,
    noteContent: data.note_content,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    isCompleted: data.is_completed,
    type: data.type,
  };
}


function SanitizeInput(
  target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor
) {
  const original = descriptor.value;

  descriptor.value = function (...args: any[]) {
    const [title, content] = args;

    return original.call(
      this,
      title?.trim?.(),
      content?.trim?.()
    );
  };
}

function ValidateNotEmpty(
  target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor
) {
  const original = descriptor.value;

  descriptor.value = function (...args: any[]) {
    const [title, content] = args;

    if (!title?.trim() || !content?.trim()) {
      throw new Error('Title and content cannot be empty');
    }

    return original.apply(this, args);
  };
}

function AutoUpdateTimestamp(
  target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor
) {
  const original = descriptor.value;

  descriptor.value = function (...args: any[]) {
    this.updatedAt = new Date().toISOString();
    return original.apply(this, args);
  };
}


abstract class BaseNote implements Note {
  abstract type: 'default' | 'confirmation';
  constructor(
    public noteId: string,
    public noteTitle: string,
    public noteContent: string,
    public createdAt: string,
    public updatedAt: string,
    public isCompleted: boolean,
  ) {}

  markAsCompleted() {
    this.isCompleted = true;
  }

  abstract edit(title: string, content: string): void;
}

class DefaultNote extends BaseNote {
  type: 'default' = 'default';
  @SanitizeInput
  @ValidateNotEmpty
  @AutoUpdateTimestamp
  edit(title: string, content: string) {
    this.noteTitle = title;
    this.noteContent = content;
  }
}

class ConfirmationNote extends BaseNote {
  type: 'confirmation' = 'confirmation';
  private confirm(): boolean {
    return true;
  }

  @SanitizeInput
  @ValidateNotEmpty
  @AutoUpdateTimestamp
  edit(title: string, content: string) {
    if (!this.confirm()) return;

    this.noteTitle = title;
    this.noteContent = content;
  }
}


class NotesManager {
  private notes: BaseNote[] = [];

  add(note: BaseNote) {
    this.notes.push(note);
  }

  delete(noteId: string) {
    this.notes = this.notes.filter(n => n.noteId !== noteId);
  }

  edit(noteId: string, title: string, content: string) {
    const note = this.getById(noteId);
    note?.edit(title, content);
  }

  getById(noteId: string) {
    return this.notes.find(n => n.noteId === noteId);
  }

  markCompleted(noteId: string) {
    this.getById(noteId)?.markAsCompleted();
  }

  search(query: string) {
    return this.notes.filter(n =>
      n.noteTitle.includes(query) ||
      n.noteContent.includes(query)
    );
  }

  sortByStatus() {
    return [...this.notes].sort(
      (a, b) => Number(a.isCompleted) - Number(b.isCompleted)
    );
  }

  sortByDate() {
    return [...this.notes].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
    );
  }

  getStats() {
    const total = this.notes.length;
    const completed = this.notes.filter(n => n.isCompleted).length;

    return {
      total,
      remaining: total - completed,
    };
  }

  getAll() {
    return this.notes;
  }
}


const mockServerResponse: NoteServerDTO[] = [
  {
    note_id: '1',
    note_title: '  Test 1  ',
    note_content: '  Content 1  ',
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-02-02T15:30:00Z',
    is_completed: true,
    type: 'default',
  },
  {
    note_id: '2',
    note_title: 'Test 2',
    note_content: 'Content 2',
    created_at: '2026-02-05T09:15:00Z',
    updated_at: '2026-02-05T09:15:00Z',
    is_completed: false,
    type: 'confirmation',
  },
];


const manager = new NotesManager();

mockServerResponse.forEach(dto => {
  const note = mapFromDTO(dto);

  const instance =
    note.type === 'confirmation'
      ? new ConfirmationNote(
          note.noteId,
          note.noteTitle,
          note.noteContent,
          note.createdAt,
          note.updatedAt,
          note.isCompleted
        )
      : new DefaultNote(
          note.noteId,
          note.noteTitle,
          note.noteContent,
          note.createdAt,
          note.updatedAt,
          note.isCompleted
        );

  manager.add(instance);
});


manager.edit('1', '   Updated title   ', '   Updated content   ');

manager.markCompleted('2');

console.log('All:', manager.getAll());
console.log('Search:', manager.search('Updated'));
console.log('Stats:', manager.getStats());
console.log('Sorted by date:', manager.sortByDate());

const dtoOutput = manager.getAll().map(n =>
  mapToDTO(n)
);

console.log('DTO:', dtoOutput);
