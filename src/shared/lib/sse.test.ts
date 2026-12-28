import { expect, it } from 'vitest';
import { encodeSseMessage } from './sse';

it('ends a message with a blank line', () => {
  expect(encodeSseMessage({ value: 1 })).toBe('data: {"value":1}\n\n');
});

it('keeps line breaks in the data from splitting the message', () => {
  expect(encodeSseMessage('a\n\nb')).toBe('data: "a\\n\\nb"\n\n');
});
