// @vitest-environment node
import { expect, it } from 'vitest';
import { snapshotSchema } from '@/entities/metric/model';
import { GET } from './route';

it('streams snapshots that match the public contract as server-sent events', async () => {
  const response = GET();
  expect(response.headers.get('Content-Type')).toContain('text/event-stream');

  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  const { value } = await reader.read();
  await reader.cancel();

  const [, json] = /^data: (.+)\n\n$/.exec(value ?? '') ?? [];
  expect(snapshotSchema.safeParse(JSON.parse(json ?? 'null')).success).toBe(true);
});
