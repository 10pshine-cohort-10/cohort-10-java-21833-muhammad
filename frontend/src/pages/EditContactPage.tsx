
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'
import {
    getContactById,
    updateContact,
} from '../services/contactService'

interface EditContactPageProps {
    onContactUpdated: () => void
}

interface ContactDetails {
    firstName: string
    lastName: string
    title: string | null
    emails: {
        label: string
        emailAddress: string
    }[]
    phones: {
        label: string
        phoneNumber: string
    }[]
}

function EditContactPage({ onContactUpdated }: EditContactPageProps) {
    const navigate = useNavigate()
    const { id } = useParams()

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        jobTitle: '',
    })

    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        const fetchContact = async () => {
            try {
                if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
                    throw new Error('Invalid contact ID.')
                }

                const contact: ContactDetails = await getContactById(Number(id))

                setFormData({
                    firstName: contact.firstName || '',
                    lastName: contact.lastName || '',
                    email: contact.emails?.[0]?.emailAddress || '',
                    phone: contact.phones?.[0]?.phoneNumber || '',
                    jobTitle: contact.title || '',
                })
            } catch (error: any) {
                console.error('Failed to load contact:', error)
                setErrorMessage(
                    error.response?.data?.message ||
                    error.message ||
                    'Unable to load contact.'
                )
            } finally {
                setIsLoading(false)
            }
        }

        fetchContact()
    }, [id])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!id) return

        setErrorMessage('')
        setIsSubmitting(true)

        try {
            await updateContact(Number(id), {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                title: formData.jobTitle.trim(),
                emails: [
                    {
                        label: 'Work',
                        emailAddress: formData.email.trim(),
                    },
                ],
                phones: [
                    {
                        label: 'Mobile',
                        phoneNumber: formData.phone.trim(),
                    },
                ],
            })

            onContactUpdated()
            alert('Contact updated successfully!')
            navigate('/contacts')
        } catch (error: any) {
            console.error('Contact update failed:', error)
            setErrorMessage(
                error.response?.data?.message ||
                'Unable to update contact. Please try again.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isLoading) {
        return <p className="p-6 text-sm text-slate-500">Loading contact...</p>
    }

    if (errorMessage && !formData.firstName && !formData.lastName) {
        return (
            <div className="mx-auto max-w-4xl">
                <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    {errorMessage}
                </p>
                <button
                    onClick={() => navigate('/contacts')}
                    className="mt-4 text-sm font-semibold text-blue-600"
                >
                    Back to Contacts
                </button>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-4xl">
            <button
                onClick={() => navigate('/contacts')}
                className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
            >
                <ArrowLeft size={17} />
                Back to Contacts
            </button>

            <div className="mb-6">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <Pencil size={23} />
                </div>

                <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-[30px]">
                    Edit Contact
                </h2>

                <p className="mt-1.5 text-sm text-slate-500">
                    Update the details of this contact.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
            >
                <div className="grid gap-5 sm:grid-cols-2">
                    {[
                        { label: 'First Name', name: 'firstName', placeholder: 'Enter first name' },
                        { label: 'Last Name', name: 'lastName', placeholder: 'Enter last name' },
                        { label: 'Email Address', name: 'email', placeholder: 'Enter email address', type: 'email' },
                        { label: 'Phone Number', name: 'phone', placeholder: 'Enter phone number' },
                        { label: 'Job Title', name: 'jobTitle', placeholder: 'Enter job title' },
                    ].map((field) => (
                        <div key={field.name}>
                            <label
                                htmlFor={field.name}
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                {field.label}
                            </label>

                            <input
                                id={field.name}
                                name={field.name}
                                type={field.type || 'text'}
                                value={formData[field.name as keyof typeof formData]}
                                onChange={handleChange}
                                placeholder={field.placeholder}
                                required={field.name !== 'jobTitle'}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                            />
                        </div>
                    ))}
                </div>

                {errorMessage && (
                    <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                        {errorMessage}
                    </p>
                )}

                <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => navigate('/contacts')}
                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? 'Updating...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditContactPage
