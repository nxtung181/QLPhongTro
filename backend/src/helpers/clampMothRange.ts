export function clampMonthRange(params: {
  fromMonth: number;
  fromYear: number;
  toMonth: number;
  toYear: number;
  contractStart: Date;
  contractEnd: Date;
}) {
  const { fromMonth, fromYear, toMonth, toYear, contractStart, contractEnd } =
    params;

  const requestedFrom = new Date(fromYear, fromMonth - 1, 1);
  const requestedTo = new Date(toYear, toMonth - 1, 1);

  const contractFrom = new Date(
    contractStart.getFullYear(),
    contractStart.getMonth(),
    1,
  );

  const contractTo = new Date(
    contractEnd.getFullYear(),
    contractEnd.getMonth(),
    1,
  );

  const effectiveFrom =
    requestedFrom < contractFrom ? contractFrom : requestedFrom;

  const effectiveTo = requestedTo > contractTo ? contractTo : requestedTo;

  if (effectiveFrom > effectiveTo) {
    return null;
  }

  return {
    fromValue:
      effectiveFrom.getFullYear() * 100 + (effectiveFrom.getMonth() + 1),
    toValue: effectiveTo.getFullYear() * 100 + (effectiveTo.getMonth() + 1),
    fromMonth: effectiveFrom.getMonth() + 1,
    fromYear: effectiveFrom.getFullYear(),
    toMonth: effectiveTo.getMonth() + 1,
    toYear: effectiveTo.getFullYear(),
  };
}
