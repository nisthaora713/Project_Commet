import React, { useState } from 'react';
import { Form, Input, Button, Select, InputNumber, TimePicker, Switch, message } from 'antd';
import { createHabit, updateHabit } from '../../services/habitService';
import moment from 'moment';
import { createReminder } from '../../services/reminderService';
import { Clock, Bell, CheckCircle, Target } from 'lucide-react';

const { Option } = Select;

interface HabitFormProps {
    habit?: {
        _id: string;
        title: string;
        description?: string;
        frequency: 'daily' | 'weekly' | 'monthly';
        priority: 'LOW' | 'MEDIUM' | 'HIGH';
        targetDuration?: number;
    };
    onSuccess: () => void;
}

const HabitForm: React.FC<HabitFormProps> = ({ habit, onSuccess }) => {
    const [form] = Form.useForm();
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(false);

    interface HabitFormValues {
        title: string;
        description?: string;
        frequency: 'daily' | 'weekly' | 'monthly';
        priority: 'LOW' | 'MEDIUM' | 'HIGH';
        targetDuration?: number;
        enableReminders?: boolean;
        reminderTime?: moment.Moment;
    }

    const handleFinalSubmit = async (values: HabitFormValues) => {
        // DOUBLE SAFETY: Check if we are truly on the last step (Index 1)
        if (currentStep < 1) {
            console.log('Premature submission detected. Moving to next step instead.');
            next();
            return;
        }

        console.log('Valid submission on final step.');
        setLoading(true);
        console.log('Form Values:', values);
        try {
                const habitData = {
                    title: values.title,
                    description: values.description,
                    frequency: values.frequency,
                    priority: values.priority || 'MEDIUM',
                    targetDuration: Number(values.targetDuration) || 15,
                };

            console.log('Sending Habit Data:', habitData);
            const enableRemindersValue = form.getFieldValue('enableReminders');
            let habitIdForReminder: string | null = null;

            if (habit) {
                await updateHabit(habit._id, habitData);
                message.success('Habit updated successfully');
                habitIdForReminder = habit._id;
            } else {
                const createdHabit = await createHabit(habitData);
                message.success('Habit created successfully');
                habitIdForReminder = createdHabit?._id;
            }

            // Handle reminders for both create and update
            if (enableRemindersValue && values.reminderTime && habitIdForReminder) {
                try {
                    const reminderData = {
                        habitId: habitIdForReminder,
                        message: `Time to complete habit: ${values.title}`,
                        scheduledTime: values.reminderTime.toISOString(),
                    };
                    await createReminder(reminderData);
                    message.success('Reminder configured');
                } catch (reminderError) {
                    console.error('Failed to create reminder:', reminderError);
                    message.warning('Habit saved, but reminder failed to configure.');
                }
            }

            form.resetFields();
            onSuccess();
        } catch (error: unknown) {
            console.error('Habit save failed:', error);

            // Extract the most specific error message possible
            let errorMsg = 'Failed to save habit.';
            let detailedErrors: unknown = undefined;

            if (error instanceof Error) {
                // Try to read structured response if available
                interface ErrorResponse {
                    response?: {
                        data?: {
                            message?: string;
                            details?: Record<string, unknown>;
                        };
                    };
                }
                const resp = (error as ErrorResponse).response?.data;
                if (resp?.message) {
                    errorMsg = resp.message;
                } else {
                    errorMsg = error.message;
                }

                detailedErrors = resp?.details;
            } else {
                // non-Error thrown (rare)
                try {
                    const maybe = error as { message?: string; details?: unknown };
                    if (maybe?.message) errorMsg = String(maybe.message);
                    detailedErrors = maybe?.details;
                } catch {
                    // ignore
                }
            }

            // If there are structured detail errors (e.g., Mongoose validation), surface them
            if (detailedErrors) {
                if (typeof detailedErrors === 'object') {
                    const details = Object.values(detailedErrors as Record<string, { message?: string }>)
                        .map((e) => (e && (e as { message?: string }).message) || String(e))
                        .join(', ');
                    message.error(`${errorMsg}: ${details}`);
                } else {
                    message.error(`${errorMsg}: ${String(detailedErrors)}`);
                }
            } else {
                // Fallback: show the main message
                message.error(errorMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        { title: 'Basic Information', icon: Target },
        { title: 'Parameters', icon: Clock },
    ];

    const next = () => {
        // Validate only fields from current step
        const stepFields = currentStep === 0
            ? ['title', 'frequency', 'priority']
            : (form.getFieldValue('enableReminders') ? ['targetDuration', 'reminderTime'] : ['targetDuration']);

        form.validateFields(stepFields).then(() => {
            setCurrentStep(currentStep + 1);
        }).catch((error) => {
            console.error('Validation failed:', error);
        });
    };

    const prev = () => {
        setCurrentStep(currentStep - 1);
    };

    return (
        <div className="habit-form-container flex flex-col md:flex-row bg-white rounded-2xl shadow-xl min-h-[600px] relative">
            {/* Left Sidebar - Step Indicator */}
            <div className="habit-form-sidebar w-full md:w-[280px] bg-gray-50 p-8 border-r border-gray-100 flex flex-col justify-between relative md:sticky md:top-0 h-auto md:h-auto self-start rounded-l-2xl">
                {/* Decorative bg element */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent-primary/5 rounded-full -mr-16 -mt-16 pointer-events-none"></div>

                <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-gray-800 mb-8 tracking-tight">Create Protocol</h3>
                    <div className="flex flex-col gap-6 relative">
                        {/* Connecting Line */}
                        <div className="absolute left-[19px] top-4 bottom-4 w-[2px] bg-gray-200 z-0"></div>

                        {steps.map((step, index) => {
                            const isActive = index === currentStep;
                            const isCompleted = index < currentStep;

                            return (
                                <div key={index} className="flex items-center gap-4 relative z-10 group cursor-pointer transition-all duration-300"
                                    style={{ opacity: isActive ? 1 : isCompleted ? 0.8 : 0.5 }}
                                >
                                    <div className={`
                                        w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-sm
                                        ${isActive
                                            ? 'bg-accent-primary border-accent-primary text-white scale-110 shadow-lg shadow-accent-primary/30'
                                            : isCompleted
                                                ? 'bg-green-500 border-green-500 text-white'
                                                : 'bg-white border-gray-300 text-gray-400 group-hover:border-gray-400'
                                        }
                                    `}>
                                        {isCompleted ? <CheckCircle size={20} /> : index + 1}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className={`text-sm font-bold transition-colors duration-300 ${isActive ? 'text-gray-800' : 'text-gray-500'}`}>
                                            {step.title}
                                        </span>
                                        {isActive && <span className="text-xs text-accent-primary animate-fadeIn">In Progress</span>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="relative z-10 mt-auto">
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <p className="text-xs text-blue-600 leading-relaxed">
                            <strong>Tip:</strong> Consistent habits are built by starting small. Aim for just 15 minutes a day initially.
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Content Area */}
            {/* Right Content Area */}
            <div className="habit-form-content flex-1 p-8 md:p-12 bg-white relative">
                <Form
                    form={form}
                    layout="vertical"
                    initialValues={habit}
                    className="habit-form max-w-2xl mx-auto h-full flex flex-col"
                    preserve={true}
                >
                    <div className="flex-1">
                        {/* Step 1: Mission Brief */}
                        <div className={`transition-all duration-500 ${currentStep === 0 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10 hidden'}`}>

                            <div className="mb-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">Mission Brief</h2>
                                <p className="text-gray-500">Define the core parameters of your new habit protocol.</p>
                            </div>

                            <div className="space-y-6">
                                <Form.Item
                                    name="title"
                                    label={<span className="font-semibold text-gray-700">Protocol Name</span>}
                                    rules={[{ required: true, message: 'Please enter habit name' }]}
                                >
                                    <Input
                                        placeholder="e.g., Quantum Meditation"
                                        size="large"
                                        className="rounded-xl border-gray-300 focus:border-accent-primary focus:ring-accent-primary px-4 py-3 text-lg"
                                    />
                                </Form.Item>

                                <div className="grid grid-cols-2 gap-6">
                                    <Form.Item
                                        name="frequency"
                                        label={<span className="font-semibold text-gray-700">Cycle Frequency</span>}
                                        initialValue="daily"
                                    >
                                        <Select size="large" className="rounded-xl">
                                            <Option value="daily">Daily Cycle</Option>
                                            <Option value="weekly">Weekly Cycle</Option>
                                            <Option value="monthly">Monthly Cycle</Option>
                                        </Select>
                                    </Form.Item>

                                    <Form.Item
                                        name="priority"
                                        label={<span className="font-semibold text-gray-700">Priority Level</span>}
                                        initialValue="MEDIUM"
                                    >
                                        <Select size="large" className="rounded-xl">
                                            <Option value="LOW">Low Priority</Option>
                                            <Option value="MEDIUM">Medium Priority</Option>
                                            <Option value="HIGH">High Priority</Option>
                                        </Select>
                                    </Form.Item>
                                </div>

                                <Form.Item
                                    name="description"
                                    label={<span className="font-semibold text-gray-700">Mission Description</span>}
                                >
                                    <Input.TextArea
                                        placeholder="Outline your objectives..."
                                        rows={4}
                                        className="rounded-xl border-gray-300 focus:border-accent-primary resize-none px-4 py-3"
                                    />
                                </Form.Item>
                            </div>
                        </div>

                        {/* Step 2: Parameters */}
                        <div className={`transition-all duration-500 ${currentStep === 1 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10 hidden'}`}>
                            <div className="mb-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">Time Parameters</h2>
                                <p className="text-gray-500">Configure duration and synchronization alerts.</p>
                            </div>

                            <div className="space-y-8">
                                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                    <Form.Item
                                        name="targetDuration"
                                        label={<span className="font-semibold text-gray-700 flex items-center gap-2"><Clock size={16} /> Target Duration (Minutes)</span>}
                                        initialValue={15}
                                    >
                                        <div className="flex items-center gap-4">
                                            <InputNumber
                                                min={1}
                                                max={1440}
                                                size="large"
                                                className="w-32 rounded-md text-center"
                                                style={{ color: '#000000' }}
                                            />
                                            <span className="text-gray-400 text-sm">Recommended: 15-30 mins</span>
                                        </div>
                                    </Form.Item>
                                </div>

                                <div className="border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-shadow duration-300">
                                    <div className="flex justify-between items-center mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-accent-primary/10 p-2 rounded-lg text-accent-primary">
                                                <Bell size={20} />
                                            </div>
                                            <div>
                                                <div className="font-bold text-gray-800">Reminders</div>
                                                <div className="text-sm text-gray-500">Receive notifications to stay on track</div>
                                            </div>
                                        </div>
                                        <Form.Item name="enableReminders" valuePropName="checked" initialValue={false} className="m-0">
                                            <Switch className="bg-gray-300" />
                                        </Form.Item>
                                    </div>

                                    <Form.Item shouldUpdate={(prev, cur) => prev.enableReminders !== cur.enableReminders}>
                                        {() => (
                                            form.getFieldValue('enableReminders') ? (
                                                <Form.Item
                                                    name="reminderTime"
                                                    label="Reminder Time"
                                                    rules={[{ required: true, message: 'Set a time for the reminder' }]}
                                                    className="animate-fadeIn"
                                                >
                                                    <TimePicker
                                                        format="HH:mm"
                                                        size="large"
                                                        className="w-full rounded-xl"
                                                        placeholder="Select time"
                                                    />
                                                </Form.Item>
                                            ) : null
                                        )}
                                    </Form.Item>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="form-footer flex justify-end gap-3 pt-6 border-t border-gray-100 mt-auto">
                        {currentStep > 0 && (
                            <Button
                                onClick={prev}
                                htmlType="button"
                                size="large"
                                className="px-8 h-12 rounded-xl border-gray-300 text-gray-600 hover:text-gray-800 hover:border-gray-400"
                            >
                                Back
                            </Button>
                        )}
                        {currentStep < steps.length - 1 ? (
                            <Button
                                type="primary"
                                onClick={next}
                                htmlType="button"
                                size="large"
                                className="px-8 h-12 rounded-xl bg-gray-900 hover:bg-black border-none text-white font-semibold shadow-lg shadow-gray-900/20"
                            >
                                Continue
                            </Button>
                        ) : (
                            <Button
                                type="primary"
                                htmlType="button"
                                onClick={() => {
                                    form.validateFields()
                                        .then(values => {
                                            handleFinalSubmit(values);
                                        })
                                        .catch(err => console.error(err));
                                }}
                                loading={loading}
                                size="large"
                                className="px-8 h-12 rounded-xl bg-accent-primary hover:bg-blue-600 border-none text-white font-semibold shadow-lg shadow-accent-primary/30"
                            >
                                {habit ? 'Update Protocol' : 'Initiate Protocol'}
                            </Button>
                        )}
                    </div>
                </Form>
            </div >
        </div >
    );
};

export default HabitForm;
