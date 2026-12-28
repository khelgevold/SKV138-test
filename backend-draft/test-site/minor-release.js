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
  function statistics(bookings, year, settings, now) {
    // Count each stay and its products once, in the arrival year (including in Total).
    const eligible = bookings.filter(b => !b.cancelled && b.start && b.end && b.start < b.end &&
      (year === 'Total' || Number(b.start.slice(0, 4)) === Number(year)));
    const result = { bookings: eligible.length, products: {} };
    for (const key of keys) {
      const row = { bookings: 0, packages: 0, unknownPackages: 0, recorded: 0, estimated: 0, unknownRevenue: 0 };
      for (const b of eligible) {
        if (!b[key]) continue;
        row.bookings++;
        const qty = key === 'linen' ? packages(b.addonDetails?.linenPackages) : 1;
        if (qty === null) row.unknownPackages++;
        else row.packages += qty;
        const saved = price(b.addonDetails?.[key + 'Price']);
        const future = checkin(b, settings.checkin) > now;
        const estimate = future ? price(settings.addonPrices?.[key]) : null;
        if (qty === null || (saved === null && estimate === null)) row.unknownRevenue++;
        else if (saved !== null) row.recorded += saved * qty;
        else row.estimated += estimate * qty;
      }
      result.products[key] = row;
    }
    return result;
  }
  globalThis.skvMinor = { keys, price, packages, group, order, calendarChanged, checklist, statistics };
})();
