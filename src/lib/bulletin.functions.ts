import { createServerFn } from '@tanstack/react-start';
export const getBulletin = createServerFn({ method: 'GET' }).handler(async () => {
  const { readOfficialBulletin } = await import('./bulletin.server');
  return readOfficialBulletin();
});
