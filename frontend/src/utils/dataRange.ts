export const getLast6MonthsRange = () => {
  const now = new Date();

  const toMonth = now.getMonth() + 1;
  const toYear = now.getFullYear();

  let fromMonth = toMonth - 5;
  let fromYear = toYear;

  if (fromMonth <= 0) {
    fromMonth += 12;
    fromYear -= 1;
  }

  return {
    fromMonth,
    fromYear,
    toMonth,
    toYear,
  };
};

export const getCurrentMonthRange = () => {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  return {
    fromMonth: month,
    fromYear: year,
    toMonth: month,
    toYear: year,
  };
};
