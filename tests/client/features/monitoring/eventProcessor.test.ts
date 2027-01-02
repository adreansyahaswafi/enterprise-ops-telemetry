import { describe, expect, it } from 'vitest';
import type { EquipmentEvent } from '@/types/monitoring';
import { createEventProcessor } from '@/features/monitoring/eventProcessor';

const event = (eventId: string, equipmentId: string, second: number): EquipmentEvent => ({
  eventId,
  equipmentId,
  status: 'ACTIVE',
  productivity: second,
  timestamp: `2026-12-01T10:00:${String(second).padStart(2, '0')}Z`,
});

describe('event processor', () => {
  it('drops a repeated event id', () => {
    const processor = createEventProcessor();
    processor.push(event('1', 'a', 1));
    processor.push(event('1', 'a', 1));
    expect(processor.stats()).toEqual({ received: 2, duplicates: 1, stale: 0 });
  });

  it('drops an event older than the last one for that equipment', () => {
    const processor = createEventProcessor();
    processor.push(event('2', 'a', 10));
    processor.flush();
    processor.push(event('1', 'a', 5));
    expect(processor.flush().size).toBe(0);
    expect(processor.stats().stale).toBe(1);
  });

  it('keeps only the latest event per equipment in a batch', () => {
    const processor = createEventProcessor();
    processor.push(event('1', 'a', 1));
    processor.push(event('2', 'a', 2));
    processor.push(event('3', 'b', 1));
    const batch = processor.flush();
    expect([batch.size, batch.get('a')?.productivity]).toEqual([2, 2]);
    expect(processor.flush().size).toBe(0);
  });

  it('holds a bounded number of event ids', () => {
    const processor = createEventProcessor(100);
    for (let index = 0; index < 5000; index += 1) processor.push(event(String(index), 'a', 1));
    expect(processor.rememberedIds()).toBe(100);
  });
});
