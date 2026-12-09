const contactLostMessage = {
  typeId: 'gate-contact-lost',
  kind: 'skv138-gate-contact',
  title: 'SKV138: Bomtelefonen har ikke rapportert',
  body: 'Det har gått minst 45 minutter siden siste statusmelding fra bomtelefonen.',
};

const contactRestoredMessage = {
  typeId: 'gate-contact-restored',
  kind: 'skv138-gate-contact',
  title: 'SKV138: Bomtelefonen rapporterer igjen',
  body: 'SKV138 har mottatt en ny statusmelding fra bomtelefonen.',
};

export async function sendGateContactAlert(client, send) {
  await client.query('BEGIN');
  try {
    // Serialize alert delivery without locking the row the phone updates.
    const alert = await client.query(
      'SELECT contact_lost FROM public.skv138_gate_contact_alert WHERE singleton = true FOR UPDATE SKIP LOCKED',
    );
    if (alert.rowCount) {
      const status = await client.query(
        `SELECT received_at <= now() - interval '45 minutes' AS contact_lost
           FROM public.skv138_gate_status WHERE singleton = true`,
      );
      const contactLost = status.rows[0]?.contact_lost;
      if (typeof contactLost === 'boolean' && contactLost !== alert.rows[0].contact_lost) {
        await send(contactLost ? contactLostMessage : contactRestoredMessage);
        await client.query(
          'UPDATE public.skv138_gate_contact_alert SET contact_lost = $1 WHERE singleton = true',
          [contactLost],
        );
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}
