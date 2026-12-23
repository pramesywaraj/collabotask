// What every form's fields pass to register(): the form message goes away when any field changes
// (ADR-032 §8 rule 5); the next press clears it too. Only when one shows: reset() mid-request
// would also drop Busy and lose the answer (ADR-018 §5).
export function clearFormMessageOnChange(request: {
  isError: boolean;
  reset: () => void;
}) {
  return {
    onChange: () => {
      if (request.isError) request.reset();
    },
  };
}
