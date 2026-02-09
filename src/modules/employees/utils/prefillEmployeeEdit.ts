import { API_URL } from "@/http";
import { setIsEdit, updateStepOne } from "@/features/employees/step1";
import { resetStepTwo, updateStepTwoValues } from "@/features/employees/step2";
import { resetDocuments, setInitialDocuments } from "@/features/employees/step3";
import { resetStepFour, updateStepFourValues } from "@/features/employees/step4";

function fileNameFromUrl(url: string) {
  try {
    const raw = url.split("/").pop() || url;
    return decodeURIComponent(raw);
  } catch {
    return url;
  }
}

function toDocMeta(url: string) {
  return { name: fileNameFromUrl(url), url };
}

export function prefillEmployeeEdit(dispatch: any, employee: any) {
  // clean previous draft
  dispatch(resetStepTwo());
  dispatch(resetDocuments());
  dispatch(resetStepFour());

  const prof = employee?.EmployeeProfessional;
  const docs = employee?.EmployeeDocuments || employee?.EmployeeDocument;
  const acc = employee?.EmployeeAccount;

  const avatarUrlRaw: string | null | undefined = employee?.avatarUrl ?? null;
  const avatarPreview =
    avatarUrlRaw && !avatarUrlRaw.startsWith("http") ? `${API_URL}${avatarUrlRaw}` : avatarUrlRaw || null;

  dispatch(setIsEdit(true));
  dispatch(
    updateStepOne({
      employeeId: employee?.id,
      firstName: employee?.firstName ?? "",
      lastName: employee?.lastName ?? "",
      mobileNumber: employee?.mobileNumber ?? "",
      emailAddress: employee?.personalEmail ?? "",
      dateOfBirth: employee?.dateOfBirth ?? "",
      maritalStatus: employee?.maritalStatus ?? "",
      gender: employee?.gender ?? "",
      nationality: employee?.nationality ?? "",
      address: employee?.address ?? "",
      city: employee?.city ?? "",
      state: employee?.state ?? "",
      zipCode: employee?.zipCode ?? "",
      imagePath: avatarUrlRaw ?? null,
      imagePreview: avatarPreview,
      imageFile: null,
    })
  );

  const workingDaysArr: string[] = Array.isArray(prof?.workingDays) ? prof.workingDays : [];
  dispatch(
    updateStepTwoValues({
      employeeId: employee?.id,
      employeeid: prof?.employeeIdCode ?? "",
      userName: prof?.username ?? "",
      employeeType: prof?.employeeType ?? "",
      emailAddress: prof?.workEmail ?? "",
      department: prof?.departmentId ?? prof?.Department?.id ?? "",
      designation: prof?.designation ?? "",
      workDays: workingDaysArr.join(","),
      joiningDate: prof?.joiningDate ?? "",
      workLocation: prof?.officeLocationId ?? prof?.OfficeLocation?.id ?? "",
    })
  );

  const appointment = docs?.appointmentLetterUrl ? [toDocMeta(docs.appointmentLetterUrl)] : [];
  const salary = Array.isArray(docs?.salarySlipUrls) ? docs.salarySlipUrls.map(toDocMeta) : [];
  const relieving = Array.isArray(docs?.relievingLetterUrls) ? docs.relievingLetterUrls.map(toDocMeta) : [];
  const experience = Array.isArray(docs?.experienceLetterUrls) ? docs.experienceLetterUrls.map(toDocMeta) : [];

  dispatch(
    setInitialDocuments({
      appointmentLetter: appointment as any,
      salarySlips: salary as any,
      relivingLetter: relieving as any,
      experienceLetter: experience as any,
    })
  );

  const role = acc?.User?.role ?? "employee";
  dispatch(
    updateStepFourValues({
      email: acc?.loginEmail ?? "",
      role: ["admin", "hr", "manager", "designer", "developer", "employee"].includes(role) ? role : "employee",
      slackId: acc?.slackId ?? "",
      skypeId: acc?.skypeId ?? "",
      githubId: acc?.githubId ?? "",
    })
  );
}

