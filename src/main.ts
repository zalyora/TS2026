interface IShape {
  readonly name: string;
  readonly color: string;
  calculateArea(): number;
}

interface IPrintable {
  print(): void;
}

abstract class Shape implements IShape {
  constructor(public readonly name: string, public readonly color: string) {}
  abstract calculateArea(): number;
}

// Circle
class Circle extends Shape {
  constructor(color: string, private radius: number) {
    super("Circle", color);
  }

  calculateArea(): number {
    return Math.PI * this.radius ** 2;
  }
}

// Rectangle
class Rectangle extends Shape implements IPrintable {
  constructor(
    color: string,
    protected width: number,
    protected height: number
  ) {
    super("Rectangle", color);
  }

  calculateArea(): number {
    return this.width * this.height;
  }

  print(): void {
    console.log(`Area = width * height = ${this.width} * ${this.height}`);
  }
}

// Square
class Square extends Rectangle {
  constructor(color: string, side: number) {
    super(color, side, side);
    (this as any).name = "Square";
  }

  print(): void {
    console.log(`Area = side² = ${this.width} * ${this.width}`);
  }
}

// Triangle
class Triangle extends Shape {
  constructor(
    color: string,
    private base: number,
    private height: number
  ) {
    super("Triangle", color);
  }

  calculateArea(): number {
    return 0.5 * this.base * this.height;
  }
}