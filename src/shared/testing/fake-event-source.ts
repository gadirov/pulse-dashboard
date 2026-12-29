/** Stand-in for the browser's `EventSource`, which jsdom does not provide. */
export class FakeEventSource {
  static instances: FakeEventSource[] = [];

  static get latest(): FakeEventSource {
    const source = FakeEventSource.instances.at(-1);
    if (!source) throw new Error('No EventSource was opened.');
    return source;
  }

  onmessage: ((event: MessageEvent<string>) => void) | null = null;
  onerror: (() => void) | null = null;
  closed = false;

  constructor(readonly url: string) {
    FakeEventSource.instances.push(this);
  }

  close() {
    this.closed = true;
  }

  send(data: string) {
    this.onmessage?.(new MessageEvent('message', { data }));
  }

  fail() {
    this.onerror?.();
  }
}
