type Coordinates = {
  longitude: number | string | null | undefined;
  latitude: number | string | null | undefined;
};

export function getJobCoordinates(job: Coordinates): [number, number] | null {
  if (job.longitude == null || job.latitude == null ||
    String(job.longitude).trim() === '' || String(job.latitude).trim() === '') return null;
  const longitude = Number(job.longitude);
  const latitude = Number(job.latitude);
  return Number.isFinite(longitude) && Math.abs(longitude) <= 180 &&
    Number.isFinite(latitude) && Math.abs(latitude) <= 90
    ? [longitude, latitude]
    : null;
}

export function getJobMapBounds(jobs: Coordinates[]) {
  const points = jobs.flatMap((job) => {
    const coordinates = getJobCoordinates(job);
    return coordinates ? [coordinates] : [];
  });
  if (!points.length) return null;
  return [
    [Math.min(...points.map((point) => point[0])), Math.min(...points.map((point) => point[1]))],
    [Math.max(...points.map((point) => point[0])), Math.max(...points.map((point) => point[1]))],
  ] as [[number, number], [number, number]];
}

export function getMapFitPadding(width: number, height: number) {
  return Number.isFinite(width) && Number.isFinite(height)
    ? Math.max(0, Math.min(64, Math.floor(Math.min(width, height) / 4)))
    : 0;
}

export function getMapLocateOffset(height: number) {
  return Number.isFinite(height) && height > 0
    ? Math.min(height * 0.35, 180)
    : 0;
}
