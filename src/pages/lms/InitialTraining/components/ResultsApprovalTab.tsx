import { ArrowUpRight, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import type { InitialTrainee, TestResultRecord } from '../types';
import { StatusBadge } from './StatusBadge';

interface ResultsApprovalTabProps {
  results: TestResultRecord[];
  trainees: InitialTrainee[];
  onApproveResult: (resultId: string) => void;
  onRejectResult: (resultId: string) => void;
  onPromoteToL0: (traineeId: string, resultId: string) => void;
}

export function ResultsApprovalTab({
  results,
  trainees,
  onApproveResult,
  onRejectResult,
  onPromoteToL0,
}: ResultsApprovalTabProps) {
  return (
    <div className="space-y-5">
      <div className="dojo-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-brand-600" />
            <div>
              <h2 className="text-sm font-bold text-navy-900">
                Test Results &amp; Instructor Approval Queue
              </h2>
              <p className="text-xs text-slate-500">
                Approve completed Day 1–3 assessments and promote eligible Day 3
                trainees to L0 stage.
              </p>
            </div>
          </div>

          <span className="text-xs font-semibold text-slate-500">
            Total Records: <strong className="text-navy-900">{results.length}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Trainee ID</th>
                <th className="px-4 py-3">Trainee Name</th>
                <th className="px-4 py-3">Training Day</th>
                <th className="px-4 py-3">Test Name</th>
                <th className="px-3 py-3 text-center">Total Marks</th>
                <th className="px-3 py-3 text-center">Obtained Marks</th>
                <th className="px-3 py-3 text-center">Percentage</th>
                <th className="px-4 py-3">Result</th>
                <th className="px-3 py-3 text-center">Attempt</th>
                <th className="px-4 py-3">Approval Status</th>
                <th className="px-4 py-3 text-right">Instructor Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    No test results available for the selected filters.
                  </td>
                </tr>
              ) : (
                results.map((res) => {
                  const trainee = trainees.find(
                    (t) => t.traineeId === res.traineeId
                  );
                  const canMoveToL0 =
                    res.trainingDay === 3 &&
                    res.result === 'Passed' &&
                    res.approvalStatus === 'Approved' &&
                    !trainee?.promotedToL0;

                  return (
                    <tr key={res.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 font-bold text-navy-900">
                        {res.traineeId}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-navy-900">
                        {res.traineeName}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-700">
                        Day {res.trainingDay}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {res.testName}
                      </td>
                      <td className="px-3 py-3.5 text-center font-medium text-slate-700">
                        {res.totalMarks}
                      </td>
                      <td className="px-3 py-3.5 text-center font-bold text-navy-900">
                        {res.obtainedMarks}
                      </td>
                      <td className="px-3 py-3.5 text-center font-bold text-navy-900">
                        {res.percentage}%
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={res.result} />
                      </td>
                      <td className="px-3 py-3.5 text-center font-mono text-slate-600">
                        {res.attempt}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={res.approvalStatus} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {res.approvalStatus === 'Pending' && (
                            <>
                              <Button
                                variant="navy"
                                size="sm"
                                leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                                onClick={() => onApproveResult(res.id)}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                leftIcon={<XCircle className="h-3.5 w-3.5" />}
                                onClick={() => onRejectResult(res.id)}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          {canMoveToL0 && (
                            <Button
                              variant="primary"
                              size="sm"
                              rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                              onClick={() =>
                                onPromoteToL0(res.traineeId, res.id)
                              }
                            >
                              Move to L0
                            </Button>
                          )}
                          {res.approvalStatus === 'Promoted to L0' && (
                            <span className="text-[11px] font-semibold text-purple-700">
                              Moved to L0 Stage
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
