//DeepReadonly

type DeepReadonly<T> = {
    readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K];
};

type Example1 = {
    a: number;
    b: {
        c: string;
        d: {
            e: boolean;
        };
    };
};
type ReadonlyExample = DeepReadonly<Example1>;

//DeepRequireReadonly

type DeepRequireReadonly<T> = {
    readonly [K in keyof T]-?: T[K] extends object ? DeepRequireReadonly<T[K]> : T[K];
};

type Example2 = {
    a?: number;
    b?: {
        c?: string;
        d?: {
            e?: boolean;
        };
    };
};
type ReadonlyRequiredExample = DeepRequireReadonly<Example2>;

//UpperCaseKeys

type UpperCaseKeys<T> = {
    [K in keyof T as Uppercase<string & K>]: T[K];
};

type Example3 = {
    name: string;
    age: number;
};
type UppercaseExample = UpperCaseKeys<Example3>;

//ObjectToPropertyDescriptor

type ObjectToPropertyDescriptor<T> = {
    [K in keyof T]: {
        value: T[K];
        writable?: boolean;
        enumerable?: boolean;
        configurable?: boolean;
    };
};

type Example4 = {
    a: number;
    b: string;
};
type DescriptorExample = ObjectToPropertyDescriptor<Example4>;