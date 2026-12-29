import dayjs from 'dayjs';
import type { JobData } from '../../data/JobData';
import { getJobDateKind, getUnknownJobDateLabel } from '../jobDate';
import { formatSalary } from '../salary';

export function getJobPopupFields(job: JobData) {
  return {
    date: job.publishDatetime && dayjs(job.publishDatetime).isValid()
      ? `${getJobDateKind(job.platform)}：${dayjs(job.publishDatetime).format('YYYY-MM-DD')}`
      : getUnknownJobDateLabel(job.platform),
    monthlySalary: formatSalary(job).monthly,
  };
}
