/* Shared pure rules for booking order, calendar changes and add-on statistics. */
(() => {
  const keys = ['stamp', 'linen', 'charger'];
  const price = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
  const packages = value => Number.isSafeInteger(value) && value > 0 ? value : null;
  const checkout = (b, time) => new Date(b.end + 'T' + (b.checkout || time || '12:00') + ':00').getTime();
  const checkin = (b, time) => new Date(b.start + 'T' + (b.checkin || time || '16:00') + ':00').getTime();
  function group(row, now, settings = {}) {
    const b = row.b;
    if (checkin(b, settings.checkin) <= now && checkout(b, settings.checkout) > now) return 0;
    if (row.kind === 'rental' && !b.cancelled && !b.paid && checkout(b, settings.checkout) <= now) return 1;
    return 2;
  }
  function order(a, b, now, settings) {
    const ga = group(a, now, settings), gb = group(b, now, settings);
    return ga - gb || (ga === 1 ? checkout(a.b, settings?.checkout) - checkout(b.b, settings?.checkout) :
      checkin(a.b, settings?.checkin) - checkin(b.b, settings?.checkin));
  }
  function calendarChanged(event, booking, now, settings = {}) {
    if (!booking || booking.cancelled || Number(booking.calendarImport?.revision) === Number(event.revision)) return false;
    // Only suppress disappearance of a matching, completed reservation; keep genuine changes visible.
    return !(event.missing && (event.kind === 'reservation' || (event.approved && event.kind !== 'cancelled')) &&
      event.start === booking.start && event.end === booking.end && checkout(booking, settings.checkout) <= now);
  }
  function checklist(items, checked) {
    const done = new Set(checked);
    return [items.filter(item => !done.has(item.id)), items.filter(item => done.has(item.id))];
  }
  function validDate(day) {
    return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) &&
      Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0,10) === day;
  }
  function quantity(b) {
    return packages(b.addonDetails?.linenPackages) ?? packages(Number(b.guests));
  }
  function periods(settings) {
    return settings.addonPeriods ?? [{from:'2026-02-01',stamp:1000,linen:150,charger:250}];
  }
  function rates(settings, day) {
    return validDate(day) ? periods(settings).filter(p=>p.from<=day).at(-1) : undefined;
  }
  function quote(b, settings) {
    const fallback = !validDate(b.bookingDate);
    const period = rates(settings,fallback ? b.start : b.bookingDate);
    const items = {};
    let total = 0, missing = 0;
    for (const key of keys) {
      if (!b[key] || b.cancelled) continue;
      const qty = key === 'linen' ? quantity(b) : 1;
      const saved = price(b.addonDetails?.[key+'Price']);
      const unit = saved ?? price(period?.[key]);
      const issue = unit !== null ? '' : fallback ? 'mangler pris for ankomstdato' : 'mangler pris for bookingdato';
      const amount = unit === null || qty === null ? null : unit * qty;
      items[key] = {qty, amount, issue, estimated:fallback && saved === null && amount !== null};
      if (amount === null) missing++;
      else total += amount;
    }
    return {items,total,missing};
  }
  function statistics(bookings, year, settings) {
    // Private stays live in a separate collection. Attribute rentals to arrival year.
    const products = {};
    for (const key of keys) products[key] = {eligible:0,bookings:0,packages:0,unknownPackages:0,missing:0,estimated:0,estimates:0,missingArrivalRate:0,missingRate:0,total:0};
    const result = {bookings:0,products,total:0,missing:0};
    // Establish one launch date per product across all arrival years.
    const rentals = bookings.filter(b => !b.cancelled && !b.private && b.kind!=='private' &&
      b.start && b.end && b.start < b.end);
    const orderDay = b => validDate(b.bookingDate) ? b.bookingDate : b.start;
    const first = {};
    for (const b of rentals) {
      const day = orderDay(b);
      for (const key of keys) {
        if (b[key] && (!first[key] || day < first[key])) first[key] = day;
      }
    }
    for (const b of rentals) {
      if (year!=='Total' && Number(b.start.slice(0,4))!==Number(year)) continue;
      const day = orderDay(b);
      for (const key of keys) {
        if (first[key] && day >= first[key]) products[key].eligible++;
      }
      result.bookings++;
      const q = quote(b,settings);
      result.total += q.total;
      result.missing += q.missing;
      for (const [key,item] of Object.entries(q.items)) {
        const row = products[key];
        row.bookings++;
        if (item.amount === null) row.missing++;
        if (item.qty === null) row.unknownPackages++;
        else row.packages += item.qty;
        if (item.issue) row[validDate(b.bookingDate)?'missingRate':'missingArrivalRate']++;
        if (item.estimated) { row.estimated += item.amount; row.estimates++; }
        row.total += item.amount ?? 0;
      }
    }
    return result;
  }
  globalThis.skvMinor = { keys, price, packages, group, order, calendarChanged, checklist, statistics, quantity, periods, rates, quote, validDate };
})();
