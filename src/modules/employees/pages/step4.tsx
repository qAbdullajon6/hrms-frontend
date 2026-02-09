import { useForm, type SubmitHandler } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { resetStepOne } from '@/features/employees/step1';
import { resetStepTwo } from '@/features/employees/step2';
import { resetDocuments } from '@/features/employees/step3';
import { resetStepFour, updateStepFourValues, ROLE_OPTIONS, type StepFourRole } from '@/features/employees/step4';
import { getRoleLabel } from '@/config/roles';
import { useEmployeeCreate, useUpdateEmployee } from '../hooks/useEmployee';
import type { EmployeeType } from '../types';

const formSchema = z.object({
  email: z.string().email({ message: 'Noto‘g‘ri email manzili.' }),
  role: z.enum(ROLE_OPTIONS as unknown as [string, ...string[]]),
  slackId: z.string().optional(),
  skypeId: z.string().optional(),
  githubId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const StepFour = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { StepOne: stepOne, StepTwo: stepTwo, StepThree: stepThree, StepFour: stepFour } = useSelector(
    (state: EmployeeType) => state
  );
  const isEditMode = stepOne.isEditing;

  const { mutate: createEmployee, isPending: isCreating, error: createError } = useEmployeeCreate();
  const { mutate: updateEmployee, isPending: isUpdating, error: updateError } = useUpdateEmployee();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: stepFour,
  });

  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    dispatch(updateStepFourValues({ ...values, role: values.role as StepFourRole }));

    const formData = new FormData();

    // Step 1: Handle avatar image
    if (stepOne.stepOne.imageFile) {
      formData.append('avatarImage', stepOne.stepOne.imageFile);
    }
    if (isEditMode && stepOne.isDeleteAvatar) {
      formData.append('isDeleteAvatar', 'true');
    }

    // Map redux state -> API contract keys (spec)
    const personal = {
      firstName: stepOne.stepOne.firstName,
      lastName: stepOne.stepOne.lastName,
      mobileNumber: stepOne.stepOne.mobileNumber,
      personalEmail: stepOne.stepOne.emailAddress,
      dateOfBirth: stepOne.stepOne.dateOfBirth,
      maritalStatus: stepOne.stepOne.maritalStatus,
      gender: stepOne.stepOne.gender,
      nationality: stepOne.stepOne.nationality,
      address: stepOne.stepOne.address,
      city: stepOne.stepOne.city,
      state: stepOne.stepOne.state,
      zipCode: stepOne.stepOne.zipCode,
    };

    const workingDays =
      (stepTwo.workDays || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const professional = {
      employeeId: stepTwo.employeeid,
      username: stepTwo.userName,
      employeeType: stepTwo.employeeType,
      workEmail: stepTwo.emailAddress,
      departmentId: stepTwo.department, // stores uuid
      designation: stepTwo.designation,
      workingDays,
      joiningDate: stepTwo.joiningDate,
      officeLocationId: stepTwo.workLocation, // stores uuid
    };

    const accountAccess = {
      loginEmail: values.email,
      role: values.role || stepFour.role || "employee",
      slackId: values.slackId,
      skypeId: values.skypeId,
      githubId: values.githubId,
    };

    const onlyServerFiles = (docs: any[]) =>
      (docs || [])
        .filter((doc) => typeof doc?.url === 'string' && doc.url.startsWith('/files/'))
        .map((doc) => ({
          id: doc.id,
          name: doc.name,
          url: doc.url,
          isExisting: doc.isExisting,
        }));

    const stepThreeData = {
      view: {
        appointmentLetter: onlyServerFiles(stepThree.view.appointmentLetter),
        relivingLetter: onlyServerFiles(stepThree.view.relivingLetter),
        salarySlips: onlyServerFiles(stepThree.view.salarySlips),
        experienceLetter: onlyServerFiles(stepThree.view.experienceLetter),
      },
      delete: {
        appointmentLetter: stepThree.delete.appointmentLetter,
        relivingLetter: stepThree.delete.relivingLetter,
        salarySlips: stepThree.delete.salarySlips,
        experienceLetter: stepThree.delete.experienceLetter,
      },
    };

    formData.append("personal", JSON.stringify(personal));
    formData.append("professional", JSON.stringify(professional));
    // Documents meta (existing + delete arrays)
    formData.append("documents", JSON.stringify(stepThreeData));
    formData.append("accountAccess", JSON.stringify(accountAccess));

    // legacy key (backward compatible) — keep
    formData.append('stepThree', JSON.stringify(stepThreeData));

    // Append new files from stepThree.files
    stepThree.files.appointmentLetter.forEach((file) => {
      if (file.file) formData.append('appointmentLetter', file.file);
    });
    stepThree.files.relivingLetter.forEach((file) => {
      if (file.file) formData.append('relivingLetter', file.file);
    });
    stepThree.files.salarySlips.forEach((file) => {
      if (file.file) formData.append('salarySlips', file.file);
    });
    stepThree.files.experienceLetter.forEach((file) => {
      if (file.file) formData.append('experienceLetter', file.file);
    });

    // Step 4 (account access) already appended above

    const options = {
      onSuccess: () => {
        dispatch(resetStepOne());
        dispatch(resetStepTwo());
        dispatch(resetDocuments());
        dispatch(resetStepFour());
        navigate('/employees');
      },
      onError: (error: any) => {
        console.error('Failed to submit employee data:', error.message);
        form.setError('root', { message: 'Yuborish muvaffaqiyatsiz bo‘ldi. Iltimos, qayta urinib ko‘ring.' });
      },
    };

    if (isEditMode) {
      const employeeId = stepOne.stepOne.employeeId;
      if (!employeeId) {
        form.setError('root', { message: 'Employee ID topilmadi. Qayta urinib ko‘ring.' });
        return;
      }
      updateEmployee({ employeeId, formData }, options);
    } else {
      createEmployee(formData, options);
    }
  };

  const handlePrevious = () => {
    navigate('/employees/add/step-three');
  };

  return (
    <div className="w-full min-w-0 p-4 sm:p-6">
      <div className="max-w-4xl">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {form.formState.errors.root && (
            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-800 text-red-600 dark:text-red-300 p-4 rounded-md">
              {form.formState.errors.root.message}
            </div>
          )}
          {(createError || updateError) && (
            <div className="bg-red-600 text-white p-4 rounded-md">
              Xato: {(createError || updateError)?.message || 'Xato yuz berdi.'}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Login email (tizimga kirish)</FormLabel>
                  <FormControl>
                    <Input
                      inputSize="lg"
                      placeholder="Email manzilini kiriting"
                      type="email"
                      {...field}
                      aria-label="Email manzili"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol (Admin, HR, Xodim, …)</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger size="lg" className="w-full text-lg px-4 py-3 rounded-xl">
                        <SelectValue placeholder="Rolni tanlang" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ROLE_OPTIONS.map((r) => (
                        <SelectItem key={r} value={r}>
                          {getRoleLabel(r)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="slackId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slack ID</FormLabel>
                  <FormControl>
                    <Input
                      inputSize="lg"
                      placeholder="Slack IDni kiriting"
                      {...field}
                      aria-label="Slack ID"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="skypeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Skype ID</FormLabel>
                  <FormControl>
                    <Input
                      inputSize="lg"
                      placeholder="Skype IDni kiriting"
                      {...field}
                      aria-label="Skype ID"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="githubId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GitHub ID</FormLabel>
                  <FormControl>
                    <Input
                      inputSize="lg"
                      placeholder="GitHub IDni kiriting"
                      {...field}
                      aria-label="GitHub ID"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex justify-end space-x-4 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={handlePrevious}
              aria-label="Oldingi qadamga o‘tish"
            >
              Oldingi
            </Button>
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white w-fit"
              disabled={isCreating || isUpdating}
              aria-label="Xodim ma‘lumotlarini yuborish"
            >
              {(isCreating || isUpdating) ? 'Yuborilmoqda...' : (isEditMode ? 'Update' : 'Yuborish')}
            </Button>
          </div>
        </form>
      </Form>
      </div>
    </div>
  );
};

export default StepFour;