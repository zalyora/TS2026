// Сутності

interface Film {
  title: string;
  year: number;
  rating: number;
  awards: string[];
}

interface Category {
  name: string;
  films: Film[];
}

// Типи фільтрів

enum GridFilterTypeEnum {
  Match = "match",
  Range = "range",
  Values = "values",
}

// Фільтр для Match та Range
type GridFilterValue<T> = {
  type: GridFilterTypeEnum.Match | GridFilterTypeEnum.Range;
  filter: T extends (string | number | string[]) ? T : never;
  filterTo?: T extends (string | number) ? T : never;
};

// Фільтр для Values
type GridFilterSetValues<T> = {
  type: GridFilterTypeEnum.Values;
  values: T[];
};

// Загальний тип фільтра
type GridFilter<T> = GridFilterValue<T> | GridFilterSetValues<T>;

// Фільтри списків

interface FilmFilters {
  title?: GridFilter<string>;
  year?: GridFilter<number>;
  rating?: GridFilter<number>;
  awards?: GridFilter<string[]>;
}

interface CategoryFilters {
  name?: GridFilter<string>;
  films?: GridFilter<Film>;
}

// Допоміжні функції для фільтрації

function matchesFilterValue<T>(item: T, filter: GridFilterValue<T>): boolean {
  if (filter.type === GridFilterTypeEnum.Match) {
    if (Array.isArray(item)) {
      return (item as unknown as string[]).includes(filter.filter as unknown as string);
    }
    return item === filter.filter;
  } else if (filter.type === GridFilterTypeEnum.Range) {
    if (typeof item === "number" && typeof filter.filter === "number" && typeof filter.filterTo === "number") {
      return item >= filter.filter && item <= filter.filterTo;
    }
    return false;
  }
  return false;
}

function matchesFilterSetValues<T>(item: T, filter: GridFilterSetValues<T>): boolean {
  if (Array.isArray(item)) {
    return (item as unknown as string[]).some(i => filter.values.includes(i as unknown as T));
  }
  return filter.values.includes(item);
}

function matchesFilter<T>(item: T, filter: GridFilter<T>): boolean {
  if (filter.type === GridFilterTypeEnum.Match || filter.type === GridFilterTypeEnum.Range) {
    return matchesFilterValue(item, filter as GridFilterValue<T>);
  } else {
    return matchesFilterSetValues(item, filter as GridFilterSetValues<T>);
  }
}

// Список фільмів

class FilmList {
  private films: Film[];
  private filters: FilmFilters = {};

  constructor(films: Film[]) {
    this.films = films;
  }

  // Для точного пошуку / match
  applySearchValue<K extends keyof FilmFilters>(
    field: K,
    value: Extract<FilmFilters[K], GridFilterValue<any>>
  ) {
    this.filters[field] = value;
  }

  // Для Range / Values
  applyFiltersValue<K extends keyof FilmFilters>(
    field: K,
    value: FilmFilters[K]
  ) {
    this.filters[field] = value;
  }

  getFiltered(): Film[] {
    return this.films.filter(film => {
      return Object.entries(this.filters).every(([key, filter]) => {
        const k = key as keyof Film;
        const value = film[k];
        return filter ? matchesFilter(value as any, filter as any) : true;
      });
    });
  }
}

// Список категорій

class CategoryList {
  private categories: Category[];
  private filters: CategoryFilters = {};

  constructor(categories: Category[]) {
    this.categories = categories;
  }

  applySearchValue<K extends keyof CategoryFilters>(
    field: K,
    value: Extract<CategoryFilters[K], GridFilterValue<any>>
  ) {
    this.filters[field] = value;
  }

  applyFiltersValue<K extends keyof CategoryFilters>(
    field: K,
    value: CategoryFilters[K]
  ) {
    this.filters[field] = value;
  }

  getFiltered(): Category[] {
    return this.categories.filter(cat => {
      return Object.entries(this.filters).every(([key, filter]) => {
        const k = key as keyof Category;
        const value = cat[k];

        // Якщо фільтруємо за масивом фільмів
        if (k === "films" && filter) {
          return (value as Film[]).some(film => matchesFilter(film, filter as GridFilter<Film>));
        }

        return filter ? matchesFilter(value as any, filter as any) : true;
      });
    });
  }
}
