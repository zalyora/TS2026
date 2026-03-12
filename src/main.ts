// Інтерфейс з індексною сигнатурою та об’єднанням типів
// Ключі: string, значення: number | string

interface StringNumberMap {
  [key: string]: number | string;
}

const example1: StringNumberMap = {
  age: 25,
  name: "Olena",
  score: 90
};

console.log("Example1:", example1);

// Інтерфейс, де значення — функції
// Ключі: string, значення: функції (...args: any[]) => any

interface FunctionMap {
  [key: string]: (...args: any[]) => any;
}

const example2: FunctionMap = {
  greet: (name: string) => `Hello, ${name}!`,
  sum: (a: number, b: number) => a + b
};

console.log("Greet:", example2.greet("Olena"));
console.log("Sum:", example2.sum(5, 10));

//Інтерфейс для об’єкта, подібного до масиву
// Ключі: number, значення: string

interface StringArrayLike {
  [index: number]: string;
}

const example3: StringArrayLike = {
  0: "first",
  1: "second",
  2: "third"
};

console.log("Array-like example:", example3[1]);

//Інтерфейс з конкретними властивостями + індексна сигнатура

interface Person {
  name: string;
  [key: string]: any;
}

const example4: Person = {
  name: "Olena",
  age: 30,
  profession: "developer"
};

console.log("Person example:", example4);

//Два інтерфейси: один з індексною сигнатурою, другий розширює

interface BaseMap {
  [key: string]: number;
}

interface ExtendedMap extends BaseMap {
  total: number;
  count: number;
}

const example5: ExtendedMap = {
  apples: 10,
  oranges: 5,
  total: 15,
  count: 2
};

console.log("ExtendedMap example:", example5);

//Функція, що перевіряє значення ключів за критеріями
// Перевіримо, чи всі значення є числами

function areAllValuesNumbers(obj: { [key: string]: any }): boolean {
  return Object.values(obj).every(value => typeof value === "number");
}

const obj1 = { a: 1, b: 2, c: 3 };
const obj2 = { a: 1, b: "text", c: 3 };

console.log("All numbers obj1:", areAllValuesNumbers(obj1));
console.log("All numbers obj2:", areAllValuesNumbers(obj2));
