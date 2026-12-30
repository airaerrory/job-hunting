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
    degree: job.degree?.trim() || '未注明',
    address: job.address?.trim() || job.location?.trim() || '地址未注明',
    company: job.company?.name?.trim() || '公司未注明',
  };
}
