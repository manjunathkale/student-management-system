import * as yup from 'yup'

export const studentSchema = yup.object({
  full_name: yup.string().required('Full name is required').min(3, 'Min 3 characters'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone_number: yup.string()
    .matches(/^[6-9]\d{9}$/, 'Enter valid 10-digit mobile number')
    .required('Phone is required'),
  gender: yup.string().oneOf(['Male', 'Female', 'Other']).required(),
  date_of_birth: yup.string().required('Date of birth is required'),
  department: yup.string().required('Department is required'),
  course: yup.string().required('Course is required'),
  semester: yup.string().required('Semester is required'),
  year: yup.string().required('Year is required'),
  address: yup.string().required('Address is required').min(10, 'Min 10 characters'),
  attendance_percentage: yup.number()
    .min(0, 'Min 0').max(100, 'Max 100').required('Required'),
  cgpa: yup.number()
    .min(0, 'Min 0').max(10, 'Max 10').required('Required'),
  fee_status: yup.string().oneOf(['Paid', 'Pending', 'Partial']).required(),
  parent_name: yup.string().required('Parent name is required'),
  parent_contact: yup.string()
    .matches(/^[6-9]\d{9}$/, 'Enter valid 10-digit mobile number')
    .required('Parent contact is required'),
  admission_date: yup.string().required('Admission date is required'),
})
