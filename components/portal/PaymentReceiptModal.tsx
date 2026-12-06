"use client";

import React from "react";
import { CheckCircle2, Printer, X } from "lucide-react";

export interface ReceiptData {
  reference: string;
  studentName: string;
  admissionNo: string;
  className?: string;
  term?: string;
  amountNaira: number;
  status: string;
  date: string;
  totalBill?: number;
  amountPaid?: number;
  balance?: number;
  channelLabel?: string;
}

interface PaymentReceiptModalProps {
  receipt: ReceiptData | null;
  onClose: () => void;
}

export function PaymentReceiptModal({
  receipt,
  onClose,
}: PaymentReceiptModalProps) {
  if (!receipt) return null;

  const isPaystack = !receipt.reference.startsWith("BURSAR-");
  const channel =
    receipt.channelLabel || (isPaystack ? "Paystack Online" : "Bursar Office");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs overflow-y-auto">
      <div className="w-full max-w-lg bg-[#FFFDF9] border-2 border-[#D99B26] rounded-3xl shadow-2xl overflow-hidden my-6">
        <div className="bg-gradient-to-r from-[#471E1B] to-[#5C2824] px-6 py-5 text-[#FFFDF9] flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#E8B143]">
              Official Fee Payment Receipt
            </p>
            <h3 className="text-lg font-extrabold tracking-tight mt-0.5">
              Eli&apos;s Glory Kiddies School
            </h3>
            <p className="text-[11px] text-[#F5EBD6]/80">
              7, Adeshanu Close, Agbado Station, Ogun State
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#FFFDF9]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-xs">
          <div className="flex items-center justify-between bg-[#FDF8EE] border border-[#E8D7B7] rounded-2xl px-4 py-3">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-emerald-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              {receipt.status || "PAID / VERIFIED"}
            </span>
            <span className="font-mono text-[11px] font-bold text-[#471E1B]">
              {receipt.reference}
            </span>
          </div>

          <div className="space-y-2.5 border-y border-dashed border-[#E8D7B7] py-4">
            <div className="flex justify-between gap-4">
              <span className="text-stone-500 font-semibold">Pupil Name</span>
              <span className="font-extrabold text-[#2B1412] text-right">
                {receipt.studentName}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-stone-500 font-semibold">Admission No.</span>
              <span className="font-bold text-[#471E1B]">
                {receipt.admissionNo}
              </span>
            </div>
            {receipt.className && (
              <div className="flex justify-between gap-4">
                <span className="text-stone-500 font-semibold">Class Arm</span>
                <span className="font-bold text-[#2B1412]">
                  {receipt.className}
                </span>
              </div>
            )}
            {receipt.term && (
              <div className="flex justify-between gap-4">
                <span className="text-stone-500 font-semibold">Term / Session</span>
                <span className="font-bold text-[#2B1412]">{receipt.term}</span>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <span className="text-stone-500 font-semibold">Payment Date</span>
              <span className="font-bold text-[#2B1412]">{receipt.date}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-stone-500 font-semibold">Channel</span>
              <span className="font-bold text-[#8E413B]">{channel}</span>
            </div>
          </div>

          <div className="bg-[#FDF8EE] border border-[#D99B26]/60 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#471E1B]">
                Amount Paid
              </span>
              <span className="text-xl font-extrabold text-emerald-700">
                ₦{receipt.amountNaira.toLocaleString()}
              </span>
            </div>

            {typeof receipt.balance === "number" && (
              <div className="flex items-center justify-between pt-2 border-t border-[#E8D7B7] text-[11px]">
                <span className="text-stone-500 font-semibold">
                  Remaining Balance
                </span>
                <span className="font-extrabold text-[#8E413B]">
                  ₦{receipt.balance.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          <p className="text-[11px] text-center text-stone-500 italic">
            &ldquo;Education is the Best Option&rdquo; — Thank you for partnering with Eli&apos;s Glory Kiddies School.
          </p>

          <div className="pt-1 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] font-bold text-[#471E1B] hover:bg-[#F5EBD6] transition"
            >
              Done
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-[#FFFDF9] font-extrabold transition"
            >
              <Printer className="w-4 h-4 text-[#E8B143]" />
              Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaymentReceiptModal;