export interface UniversityScopedEmployee {
  assignedCountry?: string;
  assignedUniversity?: string;
  assignedUniversities?: string[];
  permittedUniversities?: string[];
}

const ALL_CAMPUS_MARKERS = new Set(["all campuses", "all universities", "all"]);

export function getPermittedUniversities(emp: UniversityScopedEmployee): string[] {
  const fromPermitted = Array.isArray(emp.permittedUniversities)
    ? emp.permittedUniversities.map((u) => String(u || "").trim()).filter(Boolean)
    : [];
  if (fromPermitted.length > 0) {
    return Array.from(new Set(fromPermitted));
  }

  const fromArray = Array.isArray(emp.assignedUniversities)
    ? emp.assignedUniversities.map((u) => String(u || "").trim()).filter(Boolean)
    : [];
  if (fromArray.length > 0) {
    return Array.from(new Set(fromArray));
  }

  const single = (emp.assignedUniversity || "").trim();
  return single ? [single] : [];
}

export function hasAllUniversitiesAccess(emp: UniversityScopedEmployee): boolean {
  const permitted = getPermittedUniversities(emp);
  if (permitted.length === 0) return true;
  return permitted.some((u) => ALL_CAMPUS_MARKERS.has(u.toLowerCase()));
}

export function employeeMatchesUniversity(
  emp: UniversityScopedEmployee,
  targetUniversity?: string | null
): boolean {
  const target = (targetUniversity || "").trim().toLowerCase();
  if (!target) return true;
  if (hasAllUniversitiesAccess(emp)) return true;

  const permitted = getPermittedUniversities(emp);
  return permitted.some((u) => u.trim().toLowerCase() === target);
}
