import dayjs from 'dayjs';
import type { JobData } from '../../data/JobData';
import { getJobDateKind, getUnknownJobDateLabel } from '../jobDate';
import { formatExperience } from '../experience';
import { formatSalary } from '../salary';

export function getJobPopupFields(job: JobData) {
  const salary = formatSalary(job);
  return {
    date: job.publishDatetime && dayjs(job.publishDatetime).isValid()
      ? `${getJobDateKind(job.platform)}：${dayjs(job.publishDatetime).format('YYYY-MM-DD')}`
      : getUnknownJobDateLabel(job.platform),
    monthlySalary: salary.monthly,
    annualSalary: salary.annual,
    experience: formatExperience(job.demandYear),
  };
}
