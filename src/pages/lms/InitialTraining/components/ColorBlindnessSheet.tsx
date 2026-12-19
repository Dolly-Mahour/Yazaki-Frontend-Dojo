import { Check, CheckCircle2, Printer } from 'lucide-react';
import { toast } from 'sonner';
import yazakiLogo from '../../../../assets/yazaki-logo.png';
import { Button } from '../../../../components/ui/Button';
import { cn } from '../../../../utils/cn';
import type {
  ColourVisionResult,
  InitialTrainee,
  TrainingBatch,
} from '../types';

interface ColorBlindnessSheetProps {
  batches: TrainingBatch[];
  selectedBatchId: string;
  onSelectBatchId: (batchId: string) => void;
  trainees: InitialTrainee[];
  assignedTrainerName?: string;
  onUpdateTrainee: (
    traineeId: string,
    updater: (t: InitialTrainee) => InitialTrainee
  ) => void;
}

export function ColorBlindnessSheet({
  batches,
  selectedBatchId,
  onSelectBatchId,
  trainees,
  assignedTrainerName,
  onUpdateTrainee,
}: ColorBlindnessSheetProps) {
  const activeBatch =
    batches.find((b) => b.batchId === selectedBatchId) ?? batches[0];

  const batchNo = activeBatch?.batchId ?? selectedBatchId;
  const doj = activeBatch?.startDate ?? '2026-12-08';
  const trainerName =
    assignedTrainerName ?? activeBatch?.instructor ?? 'Rajesh Sharma';

  const batchTrainees = trainees.filter((t) => t.batchId === selectedBatchId);

  const handleCorrectAnsChange = (traineeId: string, raw: string) => {
    if (raw === '') {
      onUpdateTrainee(traineeId, (tr) => ({
        ...tr,
        day1: {
          ...tr.day1,
          colourVisionScore: null,
          colourVisionResult: 'Pending',
        },
      }));
      return;
    }

    const num = Math.max(0, Math.min(10, Math.floor(Number(raw))));
    const percentage = num * 10;
    const result: ColourVisionResult = num === 10 ? 'Pass' : 'Fail';

    onUpdateTrainee(traineeId, (tr) => ({
      ...tr,
      overallStatus: result === 'Fail' ? 'Terminated' : tr.overallStatus,
      day1: {
        ...tr.day1,
        colourVisionScore: percentage,
        colourVisionResult: result,
      },
    }));
  };

  const handleTogglePF = (traineeId: string, nextResult: ColourVisionResult) => {
    onUpdateTrainee(traineeId, (tr) => ({
      ...tr,
      overallStatus: nextResult === 'Fail' ? 'Terminated' : tr.overallStatus,
      day1: {
        ...tr.day1,
        colourVisionResult: nextResult,
        colourVisionScore:
          nextResult === 'Pass' ? 100 : nextResult === 'Fail' ? 60 : null,
      },
    }));
  };

  const handleMarkAllPass = () => {
    batchTrainees.forEach((t) => {
      onUpdateTrainee(t.traineeId, (tr) => ({
        ...tr,
        day1: {
          ...tr.day1,
          colourVisionScore: 100,
          colourVisionResult: 'Pass',
        },
      }));
    });
    toast.success(
      `Marked all ${batchTrainees.length} participants in ${batchNo} as 10/10 (P).`
    );
  };

  const blankRowCount = Math.max(0, 12 - batchTrainees.length);

  return (
    <div className="space-y-4">
      {/* Action Toolbar (Hidden when printing) */}
      <div className="dojo-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 print:hidden">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label
            htmlFor="cb-batch-select"
            className="font-semibold text-slate-600"
          >
            Select Batch:
          </label>
          <select
            id="cb-batch-select"
            value={selectedBatchId}
            onChange={(e) => onSelectBatchId(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-slate-50/80 px-3 font-mono text-xs font-bold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            {batches.map((b) => (
              <option key={b.batchId} value={b.batchId}>
                {b.batchId} — {b.batchName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
            onClick={handleMarkAllPass}
          >
            Mark All 10/10 (P)
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Printer className="h-3.5 w-3.5" />}
            onClick={() => window.print()}
          >
            Print Sheet
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Check className="h-3.5 w-3.5" />}
            onClick={() =>
              toast.success(
                `Colour Blindness Test results saved for Batch ${batchNo}.`
              )
            }
          >
            Save Results
          </Button>
        </div>
      </div>

      {/* Official Yazaki Colour Blindness Test Sheet (IA-HR-xx-F-054) — Details Pre-filled, Results Editable */}
      <div className="dojo-card overflow-x-auto rounded-2xl bg-white p-4 sm:p-6">
        <div className="mx-auto min-w-[740px] max-w-4xl border-2 border-slate-800 bg-white text-slate-900">
          {/* Top Document Control Header Grid */}
          <div className="grid grid-cols-12 border-b border-slate-800 text-[11px]">
            <div className="col-span-2 flex items-center justify-center border-r border-slate-800 px-2 py-2.5">
              <img
                src={yazakiLogo}
                alt="YAZAKI"
                className="h-5 w-auto object-contain select-none"
              />
            </div>

            <div className="col-span-1 flex items-center justify-center border-r border-slate-800 bg-[#f6dfd1] px-1 text-center text-[10px] font-semibold">
              Confidential
            </div>

            <div className="col-span-2 flex items-center justify-center border-r border-slate-800 px-1.5 text-center font-bold">
              IA-HR-xx-F-054
            </div>

            <div className="col-span-1 flex items-center justify-center border-r border-slate-800 px-1 text-center font-medium">
              Form
            </div>

            <div className="col-span-3 flex flex-col border-r border-slate-800">
              <div className="border-b border-slate-800 bg-[#f6dfd1] px-2 py-1 text-center text-[10px] font-medium">
                India Business Management Systems
              </div>
              <div className="flex flex-1 items-center justify-center px-2 py-1 text-center text-xs font-bold">
                Colour Blindness Test
              </div>
            </div>

            <div className="col-span-3 grid grid-cols-4 text-[10px]">
              <div className="flex items-center justify-center border-r border-slate-800 bg-[#f6dfd1] px-1 text-center font-medium leading-tight">
                Revision Date:
              </div>
              <div className="flex items-center justify-center border-r border-slate-800 px-1 text-center font-semibold">
                05-Dec-2024
              </div>
              <div className="flex items-center justify-center border-r border-slate-800 bg-[#f6dfd1] px-1 text-center font-medium leading-tight">
                Revision Level:
              </div>
              <div className="flex items-center justify-center px-1 text-center font-bold">
                NEW
              </div>
            </div>
          </div>

          {/* Main Sheet Title Banner */}
          <div className="border-b border-slate-800 py-2 text-center text-sm font-extrabold tracking-wide uppercase">
            COLOUR BLINDNESS TEST -LC TRAINING
          </div>

          {/* Pre-filled Batch Metadata Rows (Read-only) */}
          <div className="divide-y divide-slate-300 border-b border-slate-800 text-xs">
            <div className="grid grid-cols-12 items-center">
              <div className="col-span-3 border-r border-slate-300 px-3 py-1.5 font-semibold">
                Batch No.:
              </div>
              <div className="col-span-9 px-3 py-1.5 font-mono font-bold text-navy-900">
                {batchNo}
              </div>
            </div>
            <div className="grid grid-cols-12 items-center">
              <div className="col-span-3 border-r border-slate-300 px-3 py-1.5 font-semibold">
                DOJ:
              </div>
              <div className="col-span-9 px-3 py-1.5 font-medium text-navy-900">
                {doj}
              </div>
            </div>
            <div className="grid grid-cols-12 items-center">
              <div className="col-span-3 border-r border-slate-300 px-3 py-1.5 font-semibold">
                Trainer Name:
              </div>
              <div className="col-span-9 px-3 py-1.5 font-medium text-navy-900">
                {trainerName}
              </div>
            </div>
          </div>

          {/* Participant Register Table — Name & Department Pre-filled; Only Correct Ans & P/F Editable */}
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-50/70 text-center font-bold text-slate-900">
                <th className="w-14 border-r border-slate-800 px-2 py-2">
                  S.No.
                </th>
                <th className="border-r border-slate-800 px-3 py-2">
                  Participant Name
                </th>
                <th className="w-52 border-r border-slate-800 px-3 py-2">
                  Department
                </th>
                <th className="w-28 border-r border-slate-800 px-2 py-2">
                  Correct Ans
                </th>
                <th className="w-24 px-2 py-2">P/F</th>
              </tr>
            </thead>
            <tbody>
              {batchTrainees.map((t, idx) => {
                const correctCount =
                  t.day1.colourVisionScore !== null
                    ? Math.round(t.day1.colourVisionScore / 10)
                    : '';
                const pfLabel =
                  t.day1.colourVisionResult === 'Pass'
                    ? 'P'
                    : t.day1.colourVisionResult === 'Fail'
                      ? 'F'
                      : '—';

                return (
                  <tr
                    key={t.id}
                    className="border-b border-slate-800 transition-colors hover:bg-blue-50/30"
                  >
                    <td className="border-r border-slate-800 px-2 py-1.5 text-center font-semibold">
                      {idx + 1}
                    </td>
                    <td className="border-r border-slate-800 px-3 py-1.5">
                      <span className="font-semibold text-navy-900">
                        {t.name}
                      </span>
                      <span className="ml-2 font-mono text-[10.5px] text-slate-400 print:hidden">
                        ({t.traineeId})
                      </span>
                    </td>
                    <td className="border-r border-slate-800 px-3 py-1.5 text-slate-700">
                      {t.department}
                    </td>
                    <td className="border-r border-slate-800 px-2 py-1 text-center">
                      <div className="inline-flex items-center justify-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={10}
                          value={correctCount}
                          placeholder="0-10"
                          aria-label={`Correct answers for ${t.name}`}
                          onChange={(e) =>
                            handleCorrectAnsChange(t.traineeId, e.target.value)
                          }
                          className="h-7 w-14 rounded border border-slate-300 bg-white px-1.5 text-center font-mono text-xs font-bold text-navy-900 focus:border-navy-700 focus:outline-none print:border-none"
                        />
                        <span className="text-[10.5px] text-slate-400">
                          /10
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-1 text-center">
                      <div className="inline-flex items-center gap-1 print:hidden">
                        <button
                          type="button"
                          onClick={() => handleTogglePF(t.traineeId, 'Pass')}
                          className={cn(
                            'h-6 w-7 cursor-pointer rounded border text-[11px] font-bold transition-colors',
                            t.day1.colourVisionResult === 'Pass'
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-emerald-400 hover:text-emerald-700'
                          )}
                        >
                          P
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePF(t.traineeId, 'Fail')}
                          className={cn(
                            'h-6 w-7 cursor-pointer rounded border text-[11px] font-bold transition-colors',
                            t.day1.colourVisionResult === 'Fail'
                              ? 'border-red-600 bg-red-600 text-white'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-red-400 hover:text-red-700'
                          )}
                        >
                          F
                        </button>
                      </div>
                      <span className="hidden font-bold print:inline">
                        {pfLabel}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {/* Official Blank Register Lines */}
              {Array.from({ length: blankRowCount }).map((_, idx) => (
                <tr key={`blank-${idx}`} className="h-7 border-b border-slate-800">
                  <td className="border-r border-slate-800 px-2 py-1 text-center text-slate-300">
                    {batchTrainees.length + idx + 1}
                  </td>
                  <td className="border-r border-slate-800 px-3 py-1" />
                  <td className="border-r border-slate-800 px-3 py-1" />
                  <td className="border-r border-slate-800 px-2 py-1" />
                  <td className="px-2 py-1" />
                </tr>
              ))}
            </tbody>
          </table>

          {/* Official Remarks Section */}
          <div className="divide-y divide-slate-800 text-xs">
            <div className="px-3 py-1.5 font-semibold underline">Remarks</div>
            <div className="px-3 py-1.5">
              10 No. of Questions to be asked to each operator
            </div>
            <div className="px-3 py-1.5">
              100 % marks to be obtained for passing
            </div>
            <div className="px-3 py-1.5">
              The test needs to be performed on first day of training in LC
            </div>
            <div className="px-3 py-1.5">Pass - P, Fail - F</div>
          </div>

          {/* Official Bottom Right Form Code */}
          <div className="border-t border-slate-800 px-3 py-1.5 text-right text-[11px] font-semibold text-slate-800">
            FRM-LC-006RJB Rev.01 w.e.f 10.11.2019
          </div>
        </div>
      </div>
    </div>
  );
}
