export type Coefficient = 0.1 | 0.2;

export interface VoluntarySubject {
  id: string;
  grade: number;
  coefficient: Coefficient;
}

export interface PauInputs {
  bachillerato: number;
  mandatoryExams: number[];
  voluntary: VoluntarySubject[];
}

export interface UsedSubject {
  grade: number;
  coefficient: Coefficient;
  contribution: number;
}

export interface PauResult {
  mandatoryMean: number;
  mandatoryOk: boolean;
  accessGrade: number;
  accessOk: boolean;
  passed: boolean;
  admissionGrade: number;
  usedSubjects: UsedSubject[];
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function computePau(inputs: PauInputs): PauResult {
  const bachillerato = clamp(inputs.bachillerato, 0, 10);
  const exams = inputs.mandatoryExams.map((g) => clamp(g, 0, 10));

  const mandatoryMean =
    exams.length > 0
      ? exams.reduce((sum, g) => sum + g, 0) / exams.length
      : 0;

  const mandatoryOk = mandatoryMean >= 4;
  const accessGrade = 0.6 * bachillerato + 0.4 * mandatoryMean;
  const accessOk = accessGrade >= 5;
  const passed = mandatoryOk && accessOk;

  const usedSubjects = inputs.voluntary
    .filter((s) => s.grade >= 5)
    .map((s) => ({
      grade: clamp(s.grade, 0, 10),
      coefficient: s.coefficient,
      contribution: clamp(s.grade, 0, 10) * s.coefficient,
    }))
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 2);

  const admissionGrade =
    accessGrade +
    usedSubjects.reduce((sum, s) => sum + s.contribution, 0);

  return {
    mandatoryMean,
    mandatoryOk,
    accessGrade,
    accessOk,
    passed,
    admissionGrade,
    usedSubjects,
  };
}
