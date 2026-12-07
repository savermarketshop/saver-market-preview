// Public preview has no writable storage, credentials or customer accounts.
export function onRequestPost() { return Response.json({error:'Read-only public preview'}, {status:403}); }
