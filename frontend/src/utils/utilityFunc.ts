const isUtilityService = (unit?: string) => {
  const u = unit?.toLowerCase() || "";
  return u === "kwh" || u === "khối" || u === "m3" || u === "số";
};

export { isUtilityService };
