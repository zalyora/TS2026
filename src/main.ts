function updateProperty<T, K extends keyof T>(
  obj: T,
  key: K,
  value: T[K]
): T {
  return {
    ...obj,
    [key]: value,
  };
}

type EventName = 'click' | 'scroll' | 'purchase';

interface EventPayloads {
  click: { x: number; y: number };
  scroll: { offset: number };
  purchase: { itemId: string; amount: number };
}

class AnalyticsTracker<E extends EventName> {
  track(eventName: E, payload: EventPayloads[E]): void {
    console.log('Tracking:', eventName, payload);
  }
}

class FormProcessor<T extends Record<string, any> = {}> {
  public data: T;

  constructor(data: T) {
    this.data = data;
  }

  public updateField<K extends keyof T>(
    key: K,
    value: T[K]
  ): void {
    this.data[key] = value;
  }
}

const user = { name: 'Olena', age: 25 };

const updatedUser = updateProperty(user, 'age', 30);

const tracker = new AnalyticsTracker<'click'>();
tracker.track('click', { x: 10, y: 20 });

const form = new FormProcessor({
  name: 'Olena',
  age: 25,
});

form.updateField('name', 'Anna');
form.updateField('age', 30);