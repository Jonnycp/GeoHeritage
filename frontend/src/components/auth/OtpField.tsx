import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";
 
const OtpField = ({
  value,
  onChange,
  onComplete,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onComplete: (v: string) => void;
  disabled?: boolean;
}) => (
  <OTPInput
    maxLength={6}
    value={value}
    onChange={onChange}
    onComplete={onComplete}
    disabled={disabled}
    pattern={REGEXP_ONLY_DIGITS}
    inputMode="numeric"
    autoComplete="one-time-code"
    autoFocus
    containerClassName="flex justify-center gap-2"
    render={({ slots }) => (
      <>
        {slots.map((slot, i) => (
          <div
            key={i}
            className={`grid size-12 place-items-center rounded-2xl border-2 bg-white font-title text-2xl shadow-soft transition
              ${slot.isActive ? "border-primary" : "border-[#CDE9E3]"}`}
          >
            {slot.char ?? (slot.hasFakeCaret ? <span className="h-6 w-0.5 animate-pulse bg-primary" /> : null)}
          </div>
        ))}
      </>
    )}
  />
);
 
export default OtpField;
 