import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { GROUP_BY, INTERVALS } from '../../src/types/dashboard';
import { CATEGORIES, SITES } from '../../src/types/equipment';
import { productivityTrend, resolveRange, summarize, utilizationBy } from '../data/analytics';
import type { Repository } from '../data/repository';
import type { Sessions } from '../lib/auth';

const rangeSchema = z
  .object({
    days: z.coerce.number().int().min(1).max(30).optional(),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
  })
  .refine(({ from, to }) => !from || !to || from <= to);

const trendSchema = z.object({
  interval: z.enum(INTERVALS).default('daily'),
  ids: z
    .string()
    .default('')
    .transform((value) => value.split(',').filter(Boolean))
    .pipe(z.array(z.string()).max(5)),
});

const utilizationSchema = z.object({
  groupBy: z.enum(GROUP_BY).default('site'),
  site: z.enum(SITES).optional(),
  category: z.enum(CATEGORIES).optional(),
});

const invalid = { message: 'Invalid query parameters' };

export function dashboardRoutes(
  app: FastifyInstance,
  sessions: Sessions,
  repository: Repository,
  anchor: Date,
) {
  const dashboard = { preHandler: sessions.require('dashboard:view') };
  const analytics = { preHandler: sessions.require('analytics:view') };

  app.get('/dashboard/summary', dashboard, async (request, reply) => {
    const range = rangeSchema.safeParse(request.query);
    if (!range.success) return reply.code(400).send(invalid);
    return summarize(repository.items, repository.history, resolveRange(range.data, anchor));
  });

  app.get('/dashboard/productivity', analytics, async (request, reply) => {
    const range = rangeSchema.safeParse(request.query);
    const query = trendSchema.safeParse(request.query);
    if (!range.success || !query.success) return reply.code(400).send(invalid);

    const selected = query.data.ids.flatMap((id) => repository.find(id) ?? []);
    const groups = selected.length
      ? selected.map((item) => ({ key: item.id, label: item.code, items: [item] }))
      : [{ key: 'fleet', label: 'All equipment', items: repository.items }];

    return productivityTrend(
      groups,
      repository.history,
      resolveRange(range.data, anchor),
      query.data.interval,
    );
  });

  app.get('/dashboard/utilization', analytics, async (request, reply) => {
    const range = rangeSchema.safeParse(request.query);
    const query = utilizationSchema.safeParse(request.query);
    if (!range.success || !query.success) return reply.code(400).send(invalid);

    const { groupBy, site, category } = query.data;
    const items = repository.items.filter(
      (item) => (!site || item.site === site) && (!category || item.category === category),
    );
    return utilizationBy(items, repository.history, resolveRange(range.data, anchor), groupBy);
  });
}
