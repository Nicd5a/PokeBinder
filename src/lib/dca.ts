export type ContributionFrequency = 'monthly' | 'yearly';

export interface DcaInputs {
  initial: number;
  contribution: number;
  frequency: ContributionFrequency;
  annualReturn: number;
  years: number;
  annualIncrease: number;
}

export interface DcaPoint {
  month: number;
  year: number;
  invested: number;
  value: number;
}

export interface DcaResult {
  points: DcaPoint[];
  totalInvested: number;
  finalValue: number;
  profit: number;
}

export function computeDca(inputs: DcaInputs): DcaResult {
  const { initial, contribution, frequency, annualReturn, years, annualIncrease } =
    inputs;

  const months = Math.max(0, Math.round(years * 12));
  const monthlyRate = Math.pow(1 + annualReturn / 100, 1 / 12) - 1;
  const annualGrowth = 1 + annualIncrease / 100;

  const points: DcaPoint[] = [];
  let invested = initial;
  let value = initial;
  let currentContrib = contribution;

  points.push({ month: 0, year: 0, invested, value });

  for (let m = 1; m <= months; m++) {
    value *= 1 + monthlyRate;

    const contributesThisMonth =
      frequency === 'monthly' || (frequency === 'yearly' && m % 12 === 0);

    if (contributesThisMonth && currentContrib > 0) {
      value += currentContrib;
      invested += currentContrib;
    }

    if (m % 12 === 0) {
      currentContrib *= annualGrowth;
    }

    points.push({ month: m, year: m / 12, invested, value });
  }

  return {
    points,
    totalInvested: invested,
    finalValue: value,
    profit: value - invested,
  };
}
