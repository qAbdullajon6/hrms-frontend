import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { updateStepTwoValues } from '@/features/employees/step2';
import type { EmployeeType } from '../types';
import { employeeCheckEmployeeId } from '../service/employeeApi';
import { useQuery } from '@tanstack/react-query';
import { getDepartments, getOfficeLocations } from '../service/lookupsApi';

const formSchema = z.object({
  // REQUIRED (minimal)
  employeeid: z
    .string()
    .trim()
    .min(3, { message: 'Employee ID is required.' })
    .regex(/^[A-Za-z0-9-]+$/, { message: 'Employee ID faqat harf/son va "-" bo‘lishi mumkin.' }),
  employeeType: z.string().min(1, { message: 'Please select employee type.' }),
  department: z.string().min(1, { message: 'Please select department.' }), // stores departmentId (uuid)
  designation: z.string().min(1, { message: 'Please select designation.' }),
  joiningDate: z.string().min(1, { message: 'Joining date is required.' }),
  workLocation: z.string().min(1, { message: 'Please select office location.' }), // stores officeLocationId (uuid)

  // REQUIRED (spec)
  userName: z.string().min(2, { message: 'Username is required.' }),
  workDays: z.string().min(1, { message: 'Working days is required.' }),
  emailAddress: z.string().email({ message: 'Invalid email address.' }),
});

type FormValues = z.infer<typeof formSchema>;

const StepTwo = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const step2Values = useSelector((state: EmployeeType) => state.StepTwo);
  console.log(step2Values);
  
  const [open, setOpen] = useState(false);
  const [, setSelectedDate] = useState<Date | undefined>(undefined);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: step2Values,
  });

  const { data: departments = [] } = useQuery({
    queryKey: ['lookups', 'departments'],
    queryFn: getDepartments,
  });
  const { data: officeLocations = [] } = useQuery({
    queryKey: ['lookups', 'officeLocations'],
    queryFn: getOfficeLocations,
  });

  const onSubmit = async (values: FormValues) => {
    const normalizedEmployeeId = values.employeeid.trim().toUpperCase();
    try {
      const res = await employeeCheckEmployeeId(normalizedEmployeeId, step2Values.employeeId);
      if (!res.available) {
        form.setError('employeeid', { message: 'Bu Employee ID allaqachon mavjud.' });
        return;
      }
    } catch (e: any) {
      form.setError('root', {
        message: e?.response?.data?.message || 'Employee ID tekshirishda xatolik. Qayta urinib ko‘ring.',
      });
      return;
    }

    dispatch(updateStepTwoValues({ ...values, employeeid: normalizedEmployeeId }));
    navigate('/employees/add/step-three');
  };

  const handlePrevious = () => {
    navigate('/employees/add');
  };

  return (
    <div className="w-full min-w-0 p-4 sm:p-6">
      <div className="max-w-4xl">
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {form.formState.errors.root && (
          <div className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 p-3 rounded-md text-sm">
            {form.formState.errors.root.message}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <FormField
            control={form.control}
            name="employeeid"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input inputSize="lg" placeholder="Employee ID" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="userName"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input inputSize="lg" placeholder="User Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="employeeType"
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger size="lg">
                      <SelectValue placeholder="Select Employee Type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                    <SelectItem value="Intern">Intern</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="emailAddress"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input inputSize="lg" placeholder="Email Address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="department"
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger size="lg">
                      <SelectValue placeholder="Select Department" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {departments.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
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
            name="designation"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input inputSize="lg" placeholder="Enter Designation" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="workDays"
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger size="lg">
                      <SelectValue placeholder="Select Working Days" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Monday,Tuesday,Wednesday,Thursday,Friday">Mon–Fri</SelectItem>
                    <SelectItem value="Monday,Tuesday,Wednesday,Thursday,Friday,Saturday">Mon–Sat</SelectItem>
                    <SelectItem value="Saturday">Saturday only</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="joiningDate"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormControl>
                  <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                      <div className="relative w-full">
                        <Input
                          inputSize="lg"
                          {...field}
                          readOnly
                          placeholder="Select Joining Date"
                          className={`pr-10 cursor-pointer ${fieldState.invalid ? 'border-red-500' : ''}`}
                          value={field.value ? format(new Date(field.value), 'yyyy-MM-dd') : ''}
                          onClick={() => setOpen(true)}
                        />
                        <CalendarIcon className="w-5 h-5 text-dark absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value ? new Date(field.value) : undefined}
                        onSelect={(date) => {
                          setSelectedDate(date);
                          field.onChange(date?.toISOString().split('T')[0] ?? '');
                          setOpen(false);
                        }}
                        initialFocus
                        captionLayout="dropdown"
                      />
                    </PopoverContent>
                  </Popover>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="col-span-2">
            <FormField
              control={form.control}
              name="workLocation"
              render={({ field }) => (
                <FormItem>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger size="lg">
                        <SelectValue placeholder="Select Office Location" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {officeLocations.map((o) => (
                        <SelectItem key={o.id} value={o.id}>
                          {o.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="flex justify-end space-x-4 pt-6">
          <Button onClick={handlePrevious} type="button" variant="outline">
            Prev
          </Button>
          <Button
            type="submit"
            className="bg-primary-color w-fit hover:bg-primary-color/90"
          >
            Next
          </Button>
        </div>
      </form>
    </Form>
      </div>
    </div>
  );
};

export default StepTwo;