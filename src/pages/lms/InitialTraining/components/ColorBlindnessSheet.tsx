import { Check, CheckCircle2, Plus, Printer, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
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

interface ExtraSheetRow {
  id: string;
  participantName: string;
  department: string;
  correctAns: string;
  pf: 'P' | 'F' | '';
}

function createBlankRows(count: number, seedPrefix: string): ExtraSheetRow[] {
  return Array.from({ length: count }).map((_, i) => ({
    id: `${seedPrefix}-${i}-${Date.now()}`,
    participantName: '',
    department: '',
    correctAns: '',
    pf: '',
  }));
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

  const [batchNoInput, setBatchNoInput] = useState(selectedBatchId);
  const [doj, setDoj] = useState(activeBatch?.startDate ?? '2026-12-08');
  const [trainerName, setTrainerName] = useState(
    assignedTrainerName ?? activeBatch?.instructor ?? 'Rajesh Sharma'
  );

  const batchTrainees = trainees.filter((t) => t.batchId === selectedBatchId);

  // Per-batch extra editable rows so instructors can fill blank rows directly on the sheet
  const [extraRowsByBatch, setExtraRowsByBatch] = useState<
    Record<string, ExtraSheetRow[]>
  >({});

  useEffect(() => {
    setBatchNoInput(selectedBatchId);
    setDoj(activeBatch?.startDate ?? '2026-12-08');
    setTrainerName(
      assignedTrainerName ?? activeBatch?.instructor ?? 'Rajesh Sharma'
    );
  }, [selectedBatchId, activeBatch, assignedTrainerName]);

  useEffect(() => {
    setExtraRowsByBatch((prev) => {
      if (prev[selectedBatchId]) return prev;
      const defaultExtraCount = Math.max(4, 12 - batchTrainees.length);
      return {
        ...prev,
        [selectedBatchId]: createBlankRows(defaultExtraCount, selectedBatchId),
      };
    });
  }, [selectedBatchId, batchTrainees.length]);

  const extraRows = extraRowsByBatch[selectedBatchId] ?? [];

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

  const updateExtraRow = (
    rowId: string,
    updater: (row: ExtraSheetRow) => ExtraSheetRow
  ) => {
    setExtraRowsByBatch((prev) => ({
      ...prev,
      [selectedBatchId]: (prev[selectedBatchId] ?? []).map((r) =>
        r.id === rowId ? updater(r) : r
      ),
    }));
  };

  const handleAddRow = () => {
    setExtraRowsByBatch((prev) => ({
      ...prev,
      [selectedBatchId]: [
        ...(prev[selectedBatchId] ?? []),
        {
          id: `${selectedBatchId}-extra-${Date.now()}`,
          participantName: '',
          department: activeBatch?.department ?? '',
          correctAns: '',
          pf: '',
        },
      ],
    }));
  };

  const handleRemoveExtraRow = (rowId: string) => {
    setExtraRowsByBatch((prev) => ({
      ...prev,
      [selectedBatchId]: (prev[selectedBatchId] ?? []).filter(
        (r) => r.id !== rowId
      ),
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
    setExtraRowsByBatch((prev) => ({
      ...prev,
      [selectedBatchId]: (prev[selectedBatchId] ?? []).map((r) =>
        r.participantName.trim()
          ? { ...r, correctAns: '10', pf: 'P' }
          : r
      ),
    }));
    toast.success(
      `Marked all participants in ${batchNoInput} as 10/10 (P).`
    );
  };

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
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={handleAddRow}
          >
            Add Row
          </Button>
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
                `Colour Blindness Test sheet saved for Batch ${batchNoInput}.`
              )
            }
          >
            Save Sheet
          </Button>
        </div>
      </div>

      {/* Official Yazaki Colour Blindness Test Sheet (IA-HR-xx-F-054) — Fully Editable */}
      <div className="dojo-card overflow-x-auto rounded-2xl bg-white p-4 sm:p-6">
        <div className="mx-auto min-w-[740px] max-w-4xl border-2 border-slate-800 bg-white text-slate-900">
          {/* Top Document Control Header Grid */}
          <div className="grid grid-cols-12 border-b border-slate-800 text-[11px]">
            {/* YAZAKI Logo */}
            <div className="col-span-2 flex items-center justify-center border-r border-slate-800 px-2 py-2.5">
              <img
                src={yazakiLogo}
                alt="YAZAKI"
                className="h-5 w-auto object-contain select-none"
              />
            </div>

            {/* Confidential */}
            <div className="col-span-1 flex items-center justify-center border-r border-slate-800 bg-[#f6dfd1] px-1 text-center text-[10px] font-semibold">
              Confidential
            </div>

            {/* Document Code */}
            <div className="col-span-2 flex items-center justify-center border-r border-slate-800 px-1.5 text-center font-bold">
              IA-HR-xx-F-054
            </div>

            {/* Form Label */}
            <div className="col-span-1 flex items-center justify-center border-r border-slate-800 px-1 text-center font-medium">
              Form
            </div>

            {/* Center Title Block */}
            <div className="col-span-3 flex flex-col border-r border-slate-800">
              <div className="border-b border-slate-800 bg-[#f6dfd1] px-2 py-1 text-center text-[10px] font-medium">
                India Business Management Systems
              </div>
              <div className="flex flex-1 items-center justify-center px-2 py-1 text-center text-xs font-bold">
                Colour Blindness Test
              </div>
            </div>

            {/* Revision Date & Level */}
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

          {/* Editable Batch Metadata Rows (Batch No., DOJ, Trainer Name) */}
          <div className="divide-y divide-slate-300 border-b border-slate-800 text-xs">
            <div className="grid grid-cols-12 items-center">
              <div className="col-span-3 border-r border-slate-300 px-3 py-1.5 font-semibold">
                Batch No.:
              </div>
              <div className="col-span-9 px-2 py-1">
                <input
                  type="text"
                  value={batchNoInput}
                  onChange={(e) => setBatchNoInput(e.target.value)}
                  placeholder="Enter Batch No."
                  aria-label="Batch No."
                  className="h-7 w-64 rounded border border-slate-200 bg-slate-50/60 px-2 font-mono text-xs font-bold text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none print:border-none print:bg-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-12 items-center">
              <div className="col-span-3 border-r border-slate-300 px-3 py-1.5 font-semibold">
                DOJ:
              </div>
              <div className="col-span-9 px-2 py-1">
                <input
                  type="date"
                  value={doj}
                  onChange={(e) => setDoj(e.target.value)}
                  aria-label="Date of Joining"
                  className="h-7 rounded border border-slate-200 bg-slate-50/60 px-2 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none print:border-none print:bg-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-12 items-center">
              <div className="col-span-3 border-r border-slate-300 px-3 py-1.5 font-semibold">
                Trainer Name:
              </div>
              <div className="col-span-9 px-2 py-1">
                <input
                  type="text"
                  value={trainerName}
                  onChange={(e) => setTrainerName(e.target.value)}
                  placeholder="Enter Trainer Name"
                  aria-label="Trainer Name"
                  className="h-7 w-72 rounded border border-slate-200 bg-slate-50/60 px-2 text-xs font-medium text-navy-900 focus:border-navy-700 focus:bg-white focus:outline-none print:border-none print:bg-transparent"
                />
              </div>
            </div>
          </div>

          {/* Fully Editable Participant Register Table */}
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
                <th className="w-28 px-2 py-2">P/F</th>
              </tr>
            </thead>
            <tbody>
              {/* Batch Trainees (Editable directly in cells) */}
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
                    <td className="border-r border-slate-800 px-2 py-1 text-center font-semibold">
                      {idx + 1}
                    </td>
                    <td className="border-r border-slate-800 px-1.5 py-1">
                      <input
                        type="text"
                        value={t.name}
                        aria-label={`Participant name row ${idx + 1}`}
                        onChange={(e) =>
                          onUpdateTrainee(t.traineeId, (tr) => ({
                            ...tr,
                            name: e.target.value,
                          }))
                        }
                        className="h-7 w-full rounded border border-transparent bg-transparent px-1.5 text-xs font-semibold text-navy-900 hover:border-slate-200 focus:border-navy-700 focus:bg-white focus:outline-none print:border-none"
                      />
                    </td>
                    <td className="border-r border-slate-800 px-1.5 py-1">
                      <input
                        type="text"
                        value={t.department}
                        aria-label={`Department row ${idx + 1}`}
                        onChange={(e) =>
                          onUpdateTrainee(t.traineeId, (tr) => ({
                            ...tr,
                            department: e.target.value,
                          }))
                        }
                        className="h-7 w-full rounded border border-transparent bg-transparent px-1.5 text-xs text-slate-700 hover:border-slate-200 focus:border-navy-700 focus:bg-white focus:outline-none print:border-none"
                      />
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

              {/* Editable Additional / Blank Register Rows */}
              {extraRows.map((row, idx) => {
                const rowNum = batchTrainees.length + idx + 1;
                return (
                  <tr
                    key={row.id}
                    className="group border-b border-slate-800 transition-colors hover:bg-blue-50/30"
                  >
                    <td className="border-r border-slate-800 px-2 py-1 text-center font-medium text-slate-500">
                      {rowNum}
                    </td>
                    <td className="border-r border-slate-800 px-1.5 py-1">
                      <input
                        type="text"
                        value={row.participantName}
                        placeholder="Enter participant name..."
                        aria-label={`Participant name row ${rowNum}`}
                        onChange={(e) =>
                          updateExtraRow(row.id, (r) => ({
                            ...r,
                            participantName: e.target.value,
                          }))
                        }
                        className="h-7 w-full rounded border border-transparent bg-transparent px-1.5 text-xs font-semibold text-navy-900 placeholder:font-normal placeholder:text-slate-300 hover:border-slate-200 focus:border-navy-700 focus:bg-white focus:outline-none print:border-none print:placeholder:text-transparent"
                      />
                    </td>
                    <td className="border-r border-slate-800 px-1.5 py-1">
                      <input
                        type="text"
                        value={row.department}
                        placeholder="Department..."
                        aria-label={`Department row ${rowNum}`}
                        onChange={(e) =>
                          updateExtraRow(row.id, (r) => ({
                            ...r,
                            department: e.target.value,
                          }))
                        }
                        className="h-7 w-full rounded border border-transparent bg-transparent px-1.5 text-xs text-slate-700 placeholder:text-slate-300 hover:border-slate-200 focus:border-navy-700 focus:bg-white focus:outline-none print:border-none print:placeholder:text-transparent"
                      />
                    </td>
                    <td className="border-r border-slate-800 px-2 py-1 text-center">
                      <div className="inline-flex items-center justify-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={10}
                          value={row.correctAns}
                          placeholder="0-10"
                          aria-label={`Correct answers row ${rowNum}`}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              updateExtraRow(row.id, (r) => ({
                                ...r,
                                correctAns: '',
                                pf: '',
                              }));
                              return;
                            }
                            const num = Math.max(
                              0,
                              Math.min(10, Math.floor(Number(raw)))
                            );
                            updateExtraRow(row.id, (r) => ({
                              ...r,
                              correctAns: String(num),
                              pf: num === 10 ? 'P' : 'F',
                            }));
                          }}
                          className="h-7 w-14 rounded border border-slate-200 bg-white px-1.5 text-center font-mono text-xs font-bold text-navy-900 placeholder:font-normal placeholder:text-slate-300 focus:border-navy-700 focus:outline-none print:border-none print:placeholder:text-transparent"
                        />
                        <span className="text-[10.5px] text-slate-400 print:hidden">
                          /10
                        </span>
                      </div>
                    </td>
                    <td className="px-2 py-1 text-center">
                      <div className="inline-flex items-center gap-1 print:hidden">
                        <button
                          type="button"
                          onClick={() =>
                            updateExtraRow(row.id, (r) => ({
                              ...r,
                              pf: 'P',
                              correctAns: '10',
                            }))
                          }
                          className={cn(
                            'h-6 w-7 cursor-pointer rounded border text-[11px] font-bold transition-colors',
                            row.pf === 'P'
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-emerald-400 hover:text-emerald-700'
                          )}
                        >
                          P
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateExtraRow(row.id, (r) => ({
                              ...r,
                              pf: 'F',
                              correctAns:
                                r.correctAns === '10' || r.correctAns === ''
                                  ? '6'
                                  : r.correctAns,
                            }))
                          }
                          className={cn(
                            'h-6 w-7 cursor-pointer rounded border text-[11px] font-bold transition-colors',
                            row.pf === 'F'
                              ? 'border-red-600 bg-red-600 text-white'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-red-400 hover:text-red-700'
                          )}
                        >
                          F
                        </button>
                        {extraRows.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remove row ${rowNum}`}
                            onClick={() => handleRemoveExtraRow(row.id)}
                            className="ml-0.5 flex h-6 w-5 cursor-pointer items-center justify-center rounded text-slate-300 opacity-0 transition-opacity hover:text-red-600 group-hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <span className="hidden font-bold print:inline">
                        {row.pf}
                      </span>
                    </td>
                  </tr>
                );
              })}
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
