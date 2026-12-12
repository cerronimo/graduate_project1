"use client";

import { createContext, useContext } from "react";

export type StudentIdentity = { name: string; studentNo: string; department: string };

export const StudentIdentityContext = createContext<StudentIdentity | null>(null);

export function useStudentIdentity() {
  return useContext(StudentIdentityContext);
}
