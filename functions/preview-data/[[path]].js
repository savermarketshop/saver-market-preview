import {previewRead} from '../../preview-fixtures/catalog.js';
export function onRequest({request}) {
  if (request.method === 'GET') return previewRead(request.url);
  return Response.json({error:'This preview uses synthetic read-only data.'}, {status:403});
}
