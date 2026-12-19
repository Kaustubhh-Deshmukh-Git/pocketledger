const SORT_MAP = {
  newest: { date: -1, createdAt: -1 },
  oldest: { date: 1, createdAt: 1 },
  high: { amount: -1, date: -1 },
  low: { amount: 1, date: -1 },
};

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildEntryQuery(query = {}, userId) {
  const filter = { user: userId };

  if (query.kind) {
    filter.kind = query.kind;
  }
  if (query.category) {
    filter.category = query.category;
  }

  if (typeof query.q === 'string' && query.q.trim().length > 0) {
    const safePattern = new RegExp(escapeRegex(query.q.trim().slice(0, 100)), 'i');
    filter.$or = [{ title: safePattern }, { note: safePattern }];
  }

  if (query.from || query.to) {
    filter.date = {};
    if (query.from) {
      filter.date.$gte = new Date(`${query.from}T00:00:00.000Z`);
    }
    if (query.to) {
      filter.date.$lte = new Date(`${query.to}T23:59:59.999Z`);
    }
  }

  const parsedPage = Number.parseInt(query.page, 10);
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const parsedLimit = Number.parseInt(query.limit, 10);
  const limit =
    Number.isInteger(parsedLimit) && parsedLimit >= 1 && parsedLimit <= 50 ? parsedLimit : 10;

  const sort = SORT_MAP[query.sort] || SORT_MAP.newest;
  const skip = (page - 1) * limit;

  return { filter, sort, skip, limit, page };
}
