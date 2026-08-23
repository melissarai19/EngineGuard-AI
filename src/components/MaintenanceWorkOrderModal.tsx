import React, { useState } from 'react';
import { TurbofanEngine, CycleTelemetry, MaintenanceWorkOrder } from '../types';
import { 
  Wrench, 
  X, 
  CheckSquare, 
  Square, 
  Printer, 
  Download, 
  FileText, 
  CheckCircle2, 
  ShieldAlert, 
  ShieldCheck, 
  Send 
} from 'lucide-react';

interface MaintenanceWorkOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  engine: TurbofanEngine;
  currentTelemetry: CycleTelemetry;
}

export const MaintenanceWorkOrderModal: React.FC<MaintenanceWorkOrderModalProps> = ({
  isOpen,
  onClose,
  engine,
  currentTelemetry,
}) => {
  const isCritical = currentTelemetry.healthIndex <= 20 || currentTelemetry.rulEstimate <= 15;
  const isWarning = currentTelemetry.healthIndex <= 60 || currentTelemetry.rulEstimate <= 50;

  const [order, setOrder] = useState<MaintenanceWorkOrder>({
    orderId: `WO-${engine.unitNumber}-${currentTelemetry.cycle}-${Math.floor(1000 + Math.random() * 9000)}`,
    engineId: `Engine #${engine.unitNumber} (${engine.serialNumber})`,
    aircraftTail: engine.aircraftTail,
    issuedAt: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    priority: isCritical ? 'AOG Emergency (Critical)' : isWarning ? 'Urgent Line Check' : 'Routine Scheduled',
    targetCycle: currentTelemetry.cycle,
    technicianName: 'Lead Powerplant Tech. J. Vance',
    mechanicBadge: 'A&P-5928194-IA',
    tasks: [
      {
        id: 'task-1',
        description: 'Conduct High-Pressure Compressor (HPC) stage 5-8 optical borescope inspection for stator trailing edge micro-cracking and blade tip clearance wear.',
        referenceManual: 'AMM 72-31-00 / C-MAPSS Insp. #4',
        completed: false,
      },
      {
        id: 'task-2',
        description: 'Perform engine core detergent chemical compressor wash to eliminate aerodynamic blade fouling and recover EGT margin.',
        referenceManual: 'AMM 71-00-00 / Power Wash Procedure',
        completed: false,
      },
      {
        id: 'task-3',
        description: 'Inspect LPT exhaust gas thermocouple wiring harness and calibrate T50 sensor probe bridge resistance.',
        referenceManual: 'AMM 77-21-00 / EGT Harness Checkout',
        completed: false,
      },
      {
        id: 'task-4',
        description: 'Inspect High-Pressure Turbine (HPT) Stage 1 nozzle guide vanes for thermal barrier coating (TBC) spallation and cooling passage blockage.',
        referenceManual: 'AMM 72-51-00 / HPT Hot Section Check',
        completed: false,
      },
      {
        id: 'task-5',
        description: 'Execute high-power ground run test and log static core pressure ratio (Ps30/P2) & vibration spectrum on FADEC test cart.',
        referenceManual: 'AMM 71-00-00 / Ground Engine Run Protocol',
        completed: false,
      }
    ],
    notes: `Engine Unit #${engine.unitNumber} flagged by EngineGuard AI predictive prognostic engine. Current Health Index: ${currentTelemetry.healthIndex}%, RUL Estimate: ${currentTelemetry.rulEstimate} cycles, EGT Margin: ${currentTelemetry.egtMarginC}°C.`,
    airworthinessStatus: isCritical ? 'GROUNDED (AOG)' : 'PENDING INSPECTION',
  });

  const [signedOff, setSignedOff] = useState<boolean>(false);

  if (!isOpen) return null;

  const toggleTask = (taskId: string) => {
    setOrder((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const handleSignOff = () => {
    setSignedOff(true);
    setOrder((prev) => ({
      ...prev,
      airworthinessStatus: 'RETURN TO SERVICE',
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b0f19]/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-[#111827] border border-[#374151] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[#374151] bg-[#1f2937]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#f59e0b] text-white shadow-lg">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-[#f3f4f6]">
                  Aircraft Maintenance Work Order (FAA Form 8130 / EASA Form 1)
                </h3>
              </div>
              <p className="text-xs text-[#9ca3af] font-mono">
                Order ID: {order.orderId} • Issued: {order.issuedAt} • <span className="italic text-[#f59e0b] font-sans font-medium">“Stop unexpected failures before they stop production”</span>
              </p>
            </div>
          </div>

          <button
            id="close-work-order-modal"
            onClick={onClose}
            className="p-2 rounded-lg bg-[#111827] border border-[#374151] text-[#9ca3af] hover:text-[#f3f4f6] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-4 sm:p-6 space-y-4 text-xs font-sans bg-[#0b0f19]">
          
          {/* Metadata Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#1f2937] p-3.5 rounded-xl border border-[#374151]">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#9ca3af] block">Propulsion Unit</span>
              <span className="font-bold text-[#f3f4f6] font-mono">{order.engineId}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#9ca3af] block">Aircraft Tail #</span>
              <span className="font-bold text-[#3b82f6] font-mono">{order.aircraftTail}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#9ca3af] block">Work Priority</span>
              <span className={`font-bold font-mono ${
                order.priority.includes('AOG') ? 'text-[#ef4444]' : 'text-[#f59e0b]'
              }`}>
                {order.priority}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#9ca3af] block">Airworthiness</span>
              <span className={`font-bold font-mono ${
                order.airworthinessStatus === 'RETURN TO SERVICE'
                  ? 'text-[#10b981]'
                  : order.airworthinessStatus.includes('GROUNDED')
                  ? 'text-[#ef4444]'
                  : 'text-[#f59e0b]'
              }`}>
                {order.airworthinessStatus}
              </span>
            </div>
          </div>

          {/* Checklist Tasks */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-[#f3f4f6] uppercase tracking-wider flex items-center justify-between">
              <span>Required Maintenance Action Checklist</span>
              <span className="badge-elegant badge-accent font-mono text-[10px]">
                {order.tasks.filter((t) => t.completed).length} / {order.tasks.length} Completed
              </span>
            </h4>

            <div className="space-y-2">
              {order.tasks.map((task) => (
                <div
                  key={task.id}
                  id={`work-order-task-${task.id}`}
                  onClick={() => toggleTask(task.id)}
                  className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                    task.completed
                      ? 'bg-emerald-950/20 border-[#10b981]/40 text-[#f3f4f6]'
                      : 'bg-[#1f2937] border-[#374151] hover:border-[#3b82f6] text-[#f3f4f6]/90'
                  }`}
                >
                  <button className="mt-0.5 text-[#3b82f6]">
                    {task.completed ? (
                      <CheckSquare className="w-4 h-4 text-[#10b981]" />
                    ) : (
                      <Square className="w-4 h-4 text-[#9ca3af]" />
                    )}
                  </button>

                  <div className="flex-1">
                    <p className={`leading-relaxed ${task.completed ? 'line-through text-[#9ca3af]' : ''}`}>
                      {task.description}
                    </p>
                    <span className="text-[10px] font-mono text-[#3b82f6] block mt-1">
                      Ref: {task.referenceManual}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technician & Inspector Signoff */}
          <div className="p-4 rounded-xl bg-[#1f2937] border border-[#374151] space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#9ca3af] block">Assigned A&P Inspector</span>
                <span className="font-bold text-[#f3f4f6] text-xs">{order.technicianName} ({order.mechanicBadge})</span>
              </div>

              {!signedOff ? (
                <button
                  id="btn-sign-off-work-order"
                  onClick={handleSignOff}
                  className="px-4 py-2 rounded-lg bg-[#10b981] hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Certify & Sign Off Work Order</span>
                </button>
              ) : (
                <div className="badge-elegant badge-success text-xs font-mono font-bold py-2 px-3">
                  <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
                  <span>SIGNATURE CERTIFIED • RETURN TO SERVICE</span>
                </div>
              )}
            </div>

            <div className="text-[10px] text-[#9ca3af] font-mono pt-2 border-t border-[#374151]">
              I hereby certify that the aircraft engine maintenance specified above has been performed in accordance with FAA FAR Part 43 and the engine is approved for return to service.
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 border-t border-[#374151] bg-[#111827] flex items-center justify-between gap-3">
          <button
            id="close-work-order-modal-bottom"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#1f2937] hover:bg-[#374151] text-[#9ca3af] hover:text-[#f3f4f6] text-xs font-semibold transition-colors"
          >
            Close
          </button>

          <button
            id="btn-print-work-order"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3b82f6] hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Work Order</span>
          </button>
        </div>

      </div>
    </div>
  );
};
