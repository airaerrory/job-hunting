export function loadMapSnapshots<T>(
  jobIds: string[],
  fetchSnapshots: (jobIds: string[]) => Promise<T[]>,
  setSnapshots: (items: T[]) => void,
) {
  let active = true;
  if (jobIds.length) {
    void fetchSnapshots(jobIds)
      .then((items) => {
        if (active) setSnapshots(items);
      })
      .catch(() => {
        if (active) setSnapshots([]);
      });
  }
  return () => { active = false; };
}
