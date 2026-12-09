const alerts = {
  charger: {
    episodeColumn: 'unplugged_since',
    markerColumn: 'unplugged_alerted_since',
    condition: "status.external_power IS FALSE AND status.unplugged_since <= now() - interval '15 minutes'",
    title: 'SKV138: Bomtelefonen er koblet fra laderen',
    body: 'Laderen har vært rapportert frakoblet i minst 15 minutter.',
  },
  battery: {
    episodeColumn: 'low_battery_since',
    markerColumn: 'low_battery_alerted_since',
    condition: 'status.battery_percent < 20',
    title: 'SKV138: Lavt batteri på bomtelefonen',
    body: 'Batteriet på bomtelefonen er under 20 %.',
  },
};

export async function sendGatePowerAlert(client, send, type) {
  const alert = alerts[type];
  await client.query('BEGIN');
  try {
    // Lock the notification state, leaving incoming phone reports free to run.
    const lock = await client.query(
      'SELECT 1 FROM public.skv138_gate_contact_alert WHERE singleton = true FOR UPDATE SKIP LOCKED',
    );
    if (lock.rowCount) {
      // The column names and condition come only from the fixed definitions above.
      const pending = await client.query(
        `SELECT status.${alert.episodeColumn}::text AS episode
         FROM public.skv138_gate_status AS status
         JOIN public.skv138_gate_contact_alert AS alerts USING (singleton)
         WHERE status.singleton = true
           AND status.received_at > now() - interval '45 minutes'
           AND status.${alert.episodeColumn} IS NOT NULL
           AND status.${alert.episodeColumn} IS DISTINCT FROM alerts.${alert.markerColumn}
           AND ${alert.condition}`,
      );
      if (pending.rowCount) {
        await send({
          typeId: 'gate-' + type,
          kind: 'skv138-gate-' + type,
          title: alert.title,
          body: alert.body,
        });
        await client.query(
          `UPDATE public.skv138_gate_contact_alert SET ${alert.markerColumn} = $1 WHERE singleton = true`,
          [pending.rows[0].episode],
        );
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}
