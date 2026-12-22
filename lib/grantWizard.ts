// Pure state and validation for the multi-step grant creation wizard. Kept out
// of the component so every rule is unit-tested and the UI only renders.

import { StrKey } from "@stellar/stellar-sdk";

export interface GrantDraft {
  institution: string;
  beneficiary: string;
  termsTotal: string;
  termAmount: string;
}

export const EMPTY_DRAFT: GrantDraft = {
  institution: "",
  beneficiary: "",
  termsTotal: "3",
  termAmount: "50",
};

export const WIZARD_STEPS = [
  { id: "institution", label: "Select institution" },
  { id: "terms", label: "Define terms" },
  { id: "funding", label: "Set funding" },
  { id: "review", label: "Review & submit" },
] as const;

export type WizardStepId = (typeof WIZARD_STEPS)[number]["id"];

/// The contract stores the term count as a u32; the UI caps it at a school
/// career's worth of terms so a typo cannot lock funds for decades.
export const MAX_TERMS = 12;

export interface WizardContext {
  /// Addresses of institutions that are currently verified.
  verifiedInstitutions: readonly string[];
  /// The connected sponsor's address.
  sponsor: string | null;
  /// Decimals of the tuition token, to reject sub-unit amounts.
  decimals: number;
}

export type StepErrors = Partial<Record<keyof GrantDraft, string>>;

/// A Stellar account (G…) or contract (C…) address.
export function isStellarAddress(value: string): boolean {
  const v = value.trim();
  return StrKey.isValidEd25519PublicKey(v) || StrKey.isValidContract(v);
}

/// Number of digits after the decimal point in a plain decimal string.
function fractionDigits(value: string): number {
  const [, fraction = ""] = value.trim().split(".");
  return fraction.length;
}

export function validateStep(
  step: WizardStepId,
  draft: GrantDraft,
  ctx: WizardContext,
): StepErrors {
  const errors: StepErrors = {};

  if (step === "institution" || step === "review") {
    if (!draft.institution) {
      errors.institution = "Choose the institution that will receive tuition.";
    } else if (!ctx.verifiedInstitutions.includes(draft.institution)) {
      errors.institution = "That institution is not verified, so it cannot be named in a grant.";
    }
  }

  if (step === "terms" || step === "review") {
    const beneficiary = draft.beneficiary.trim();
    if (!beneficiary) {
      errors.beneficiary = "Enter the student's Stellar address.";
    } else if (!isStellarAddress(beneficiary)) {
      errors.beneficiary = "This is not a valid Stellar address (G… or C…).";
    } else if (beneficiary === draft.institution) {
      errors.beneficiary = "The student cannot be the institution itself.";
    } else if (ctx.sponsor && beneficiary === ctx.sponsor) {
      errors.beneficiary = "The student cannot be your own sponsoring wallet.";
    }

    const terms = Number(draft.termsTotal);
    if (!draft.termsTotal.trim() || !Number.isInteger(terms) || terms < 1 || terms > MAX_TERMS) {
      errors.termsTotal = `Enter a whole number of terms from 1 to ${MAX_TERMS}.`;
    }
  }

  if (step === "funding" || step === "review") {
    const amount = Number(draft.termAmount);
    if (!draft.termAmount.trim() || !Number.isFinite(amount) || amount <= 0) {
      errors.termAmount = "Enter an amount per term greater than zero.";
    } else if (fractionDigits(draft.termAmount) > ctx.decimals) {
      errors.termAmount = `The token supports at most ${ctx.decimals} decimal places.`;
    }
  }

  return errors;
}

export function isStepValid(step: WizardStepId, draft: GrantDraft, ctx: WizardContext): boolean {
  return Object.keys(validateStep(step, draft, ctx)).length === 0;
}

/// The furthest step a user may jump to from the progress bar: every step
/// before it must be valid. Going back is always allowed.
export function furthestReachableStep(draft: GrantDraft, ctx: WizardContext): number {
  for (let i = 0; i < WIZARD_STEPS.length - 1; i++) {
    if (!isStepValid(WIZARD_STEPS[i].id, draft, ctx)) return i;
  }
  return WIZARD_STEPS.length - 1;
}
