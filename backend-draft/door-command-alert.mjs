export async function sendDoorCommandAlert(client, send) {
  const candidates=await client.query(`SELECT c.request_hash,c.desired_locked
    FROM public.skv138_door_commands c
    WHERE c.requested_at > now()-interval '24 hours'
      AND (c.outcome='failed' OR (c.requested_at<now()-interval '2 minutes'
        AND (c.claimed_at IS NULL OR NOT EXISTS (
          SELECT 1 FROM public.skv138_door_events e
          WHERE e.locked=c.desired_locked AND e.received_at>=c.claimed_at
          AND e.received_at<=c.requested_at+interval '2 minutes'
        ))))
    ORDER BY c.requested_at LIMIT 100`);
  for(const c of candidates.rows){
    const id='door-command:'+c.request_hash;
    const claim=await client.query('INSERT INTO public.skv138_push_sent(task_id) VALUES($1) ON CONFLICT DO NOTHING RETURNING task_id',[id]);
    if(!claim.rowCount)continue;
    await send({typeId:'door-command-unconfirmed',kind:'skv138-door-contact',title:'SKV138: Låsekommando ikke bekreftet',body:'Kontroller dørlåsen hjemme. Ønsket låsestatus er ikke sikkert bekreftet.'});
  }
}
