import React from 'react';
import { Form, Input, Button, message, Select, InputNumber, Space, Divider } from 'antd';
import { createGroup } from '../../services/groupService';
import { Zap, Users, Target } from 'lucide-react';

interface GroupFormProps {
    onSuccess: () => void;
}

const GroupForm: React.FC<GroupFormProps> = ({ onSuccess }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = React.useState(false);
    const [currentStep, setCurrentStep] = React.useState(0);
    const [microtasks, setMicrotasks] = React.useState<string[]>([]);
    const [newTask, setNewTask] = React.useState('');

    const steps = [
        { title: 'Identity', icon: Users, color: 'text-accent-primary' },
        { title: 'Protocol', icon: Target, color: 'text-accent-secondary' },
        { title: 'Operations', icon: Zap, color: 'text-red-500' }
    ];

    const next = () => {
        // Validate ONLY the fields relevant to the current step before moving properly
        // Step 0: name
        if (currentStep === 0) {
            form.validateFields(['name', 'description']).then(() => setCurrentStep(currentStep + 1));
        } else {
            setCurrentStep(currentStep + 1);
        }
    };

    const prev = () => {
        setCurrentStep(currentStep - 1);
    };

    const addMicrotask = () => {
        if (newTask.trim()) {
            setMicrotasks([...microtasks, newTask.trim()]);
            setNewTask('');
        }
    };

    const removeMicrotask = (index: number) => {
        setMicrotasks(microtasks.filter((_, i) => i !== index));
    };

    interface FormValues {
        name: string;
        description: string;
        protocolName?: string;
        protocolFreq?: string;
        protocolDuration?: number;
    }

    const onFinish = async (values: FormValues) => {
        setLoading(true);
        try {
            let initialProtocol = undefined;
            if (values.protocolName) {
                initialProtocol = {
                    name: values.protocolName,
                    frequency: values.protocolFreq || 'daily',
                    duration: Number(values.protocolDuration) || 10
                };
            }

            const payload = {
                name: values.name,
                description: values.description,
                initialProtocol,
                initialMicrotasks: microtasks
            };

            await createGroup(payload);
            message.success('Squadron established successfully!');
            form.resetFields();
            setMicrotasks([]);
            setCurrentStep(0);
            onSuccess();
        } catch (error: unknown) {
            console.error('Group creation failed:', error);
            const errorMsg =
                error instanceof Error
                    ? error.message
                    : 'Failed to create group';
            message.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    

    return (
        <div className="w-full max-w-6xl mx-auto bg-bg-secondary rounded-2xl overflow-hidden border border-bg-tertiary">
            <div className="grid grid-cols-1 lg:grid-cols-5">
                {/* Sidebar - Step Indicator */}
                <div className="lg:col-span-1 bg-bg-primary p-6 border-r border-bg-tertiary">
                    <h3 className="text-lg font-bold text-text-primary mb-6">Squad Setup</h3>
                    <div className="space-y-4">
                        {steps.map((step, index) => {
                            const Icon = step.icon;
                            const isActive = index === currentStep;
                            const isCompleted = index < currentStep;

                            return (
                                <div key={index} className="flex items-start gap-3">
                                    {/* Line connector */}
                                    {index < steps.length - 1 && (
                                        <div className={`absolute left-9 top-[90px] w-0.5 h-12 ${isCompleted ? 'bg-accent-primary' : 'bg-bg-tertiary'}`}></div>
                                    )}

                                    <div
                                        className={`
                                            w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all duration-300 relative z-10
                                            ${isActive ? 'bg-accent-primary border-accent-primary text-white shadow-lg shadow-accent-primary/30' : ''}
                                            ${isCompleted ? 'bg-green-500/20 border-green-500 text-green-400' : ''}
                                            ${!isActive && !isCompleted ? 'bg-bg-secondary border-bg-tertiary text-text-secondary' : ''}
                                        `}
                                    >
                                        <Icon size={18} />
                                    </div>

                                    <div className="flex-1 pt-1">
                                        <div className={`text-sm font-bold ${isActive ? 'text-text-primary' : 'text-text-secondary'}`}>
                                            {step.title}
                                        </div>
                                        {isActive && <div className="text-xs text-accent-primary animate-pulse">Active</div>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Content Area */}
                <div className="lg:col-span-4 p-8">
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={onFinish}
                        autoComplete="off"
                    >
                        {/* STEP 0: Identity */}
                        <div style={{ display: currentStep === 0 ? 'block' : 'none' }}>
                            <div className="mb-8">
                                <h2 className="text-2xl font-bold text-text-primary mb-2 flex items-center gap-2">
                                    <Users size={24} className="text-accent-primary" />
                                    Squad Identity
                                </h2>
                                <p className="text-text-secondary">Define the core parameters of your squadron.</p>
                            </div>

                            <Space direction="vertical" className="w-full" size="large">
                                <Form.Item
                                    name="name"
                                    label={<span className="font-semibold text-text-primary">Squad Name</span>}
                                    rules={[
                                        { required: true, message: 'Enter squad name' },
                                        { min: 3, message: 'Squad name must be at least 3 characters' },
                                        { max: 50, message: 'Squad name must not exceed 50 characters' }
                                    ]}
                                >
                                    <Input
                                        placeholder="e.g., Phoenix Vanguard"
                                        size="large"
                                        className="bg-bg-primary border-bg-tertiary hover:border-accent-primary focus:border-accent-primary rounded-lg"
                                    />
                                </Form.Item>

                                <Form.Item
                                    name="description"
                                    label={<span className="font-semibold text-text-primary">Mission Statement</span>}
                                    rules={[
                                        { max: 500, message: 'Description must not exceed 500 characters' }
                                    ]}
                                >
                                    <Input.TextArea
                                        placeholder="Describe your collective goals and objectives..."
                                        rows={4}
                                        className="bg-bg-primary border-bg-tertiary hover:border-accent-primary focus:border-accent-primary rounded-lg resize-none"
                                    />
                                </Form.Item>

                                <div className="p-4 bg-accent-primary/5 rounded-lg border border-accent-primary/20">
                                    <p className="text-text-secondary text-sm leading-relaxed">
                                        <strong className="text-accent-primary">💡 Tip:</strong> A clear mission statement helps new members understand your squad's purpose and values.
                                    </p>
                                </div>
                            </Space>
                        </div>

                        {/* STEP 1: Protocol */}
                        <div style={{ display: currentStep === 1 ? 'block' : 'none' }}>
                            <div className="mb-8">
                                <h2 className="text-2xl font-bold text-text-primary mb-2 flex items-center gap-2">
                                    <Target size={24} className="text-accent-secondary" />
                                    Training Protocol
                                </h2>
                                <p className="text-text-secondary">(Optional) Define a shared habit for all squad members</p>
                            </div>

                            <Space direction="vertical" className="w-full" size="large">
                                <Form.Item
                                    name="protocolName"
                                    label={<span className="font-semibold text-text-primary">Protocol Name</span>}
                                    rules={[
                                        { max: 100, message: 'Protocol name must not exceed 100 characters' }
                                    ]}
                                >
                                    <Input
                                        placeholder="e.g., 5AM Wake Up Challenge"
                                        size="large"
                                        className="bg-bg-primary border-bg-tertiary hover:border-accent-secondary focus:border-accent-secondary rounded-lg"
                                    />
                                </Form.Item>

                                <div className="grid grid-cols-2 gap-4">
                                    <Form.Item
                                        name="protocolFreq"
                                        initialValue="daily"
                                        label={<span className="font-semibold text-text-primary">Frequency</span>}
                                    >
                                        <Select size="large" className="rounded-lg">
                                            <Select.Option value="daily">Daily</Select.Option>
                                            <Select.Option value="weekly">Weekly</Select.Option>
                                            <Select.Option value="monthly">Monthly</Select.Option>
                                        </Select>
                                    </Form.Item>

                                    <Form.Item
                                        name="protocolDuration"
                                        initialValue={15}
                                        label={<span className="font-semibold text-text-primary">Duration (mins)</span>}
                                        rules={[
                                            { required: false },
                                            { type: 'number', min: 1, max: 1440, message: 'Duration must be between 1 and 1440 minutes' }
                                        ]}
                                    >
                                        <InputNumber size="large" className="w-full rounded-lg" />
                                    </Form.Item>
                                </div>

                                <div className="p-4 bg-accent-secondary/5 rounded-lg border border-accent-secondary/20">
                                    <p className="text-text-secondary text-sm leading-relaxed">
                                        <strong className="text-accent-secondary">💡 Tip:</strong> The shared protocol will appear on all squad members' dashboards, fostering collective accountability.
                                    </p>
                                </div>
                            </Space>
                        </div>

                        {/* STEP 2: Operations */}
                        <div style={{ display: currentStep === 2 ? 'block' : 'none' }}>
                            <div className="mb-8">
                                <h2 className="text-2xl font-bold text-text-primary mb-2 flex items-center gap-2">
                                    <Zap size={24} className="text-red-500" />
                                    Initial Microtasks
                                </h2>
                                <p className="text-text-secondary">(Optional) Assign initial objectives for the squad</p>
                            </div>

                            <Space direction="vertical" className="w-full" size="large">
                                <div className="flex gap-2">
                                    <Form.Item noStyle>
                                        <Input
                                            placeholder="e.g., Complete Chapter 1"
                                            value={newTask}
                                            onChange={(e) => setNewTask(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    addMicrotask();
                                                }
                                            }}
                                            size="large"
                                            className="flex-1 bg-bg-primary border-bg-tertiary hover:border-accent-primary focus:border-accent-primary rounded-lg"
                                        />
                                    </Form.Item>
                                    <Button
                                        type="primary"
                                        onClick={addMicrotask}
                                        size="large"
                                        className="bg-red-500 hover:bg-red-600 border-none rounded-lg px-6"
                                    >
                                        Add Task
                                    </Button>
                                </div>

                                {microtasks.length > 0 && (
                                    <div className="space-y-2">
                                        {microtasks.map((task, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center justify-between p-3 bg-bg-primary rounded-lg border border-bg-tertiary hover:border-red-500/50 transition-colors"
                                            >
                                                <span className="text-text-primary text-sm">{task}</span>
                                                <Button
                                                    size="small"
                                                    type="text"
                                                    danger
                                                    onClick={() => removeMicrotask(idx)}
                                                    className="text-red-500 hover:text-red-600"
                                                >
                                                    Remove
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {microtasks.length === 0 && (
                                    <div className="text-center py-8 text-text-secondary text-sm italic">
                                        No tasks added yet. Add your first mission objective above.
                                    </div>
                                )}

                                <Divider />

                                <div className="p-4 bg-green-500/5 rounded-lg border border-green-500/20">
                                    <div className="flex items-start gap-3">
                                        <span className="text-green-400 font-bold">✓</span>
                                        <div>
                                            <p className="text-green-400 font-bold text-sm mb-1">Ready to Deploy</p>
                                            <p className="text-green-400/70 text-xs">Squadron will be created with {microtasks.length} active {microtasks.length === 1 ? 'mission' : 'missions'}.</p>
                                        </div>
                                    </div>
                                </div>
                            </Space>
                        </div>

                        {/* Navigation Footer */}
                        <div className="flex justify-between gap-3 mt-8 pt-6 border-t border-bg-tertiary">
                            <Button
                                onClick={prev}
                                disabled={currentStep === 0}
                                size="large"
                                className="border-bg-tertiary text-text-secondary hover:text-text-primary rounded-lg px-8"
                            >
                                Previous
                            </Button>

                            {currentStep < steps.length - 1 ? (
                                <Button
                                    type="primary"
                                    onClick={next}
                                    size="large"
                                    className="bg-accent-primary hover:bg-accent-primary/90 border-none rounded-lg px-8 font-bold"
                                >
                                    Next
                                </Button>
                            ) : (
                                <Button
                                    type="primary"
                                    onClick={() => form.submit()}
                                    loading={loading}
                                    size="large"
                                    className="bg-green-600 hover:bg-green-500 border-none rounded-lg px-8 font-bold shadow-lg shadow-green-600/20"
                                >
                                    {loading ? 'Establishing...' : 'Establish Squadron'}
                                </Button>
                            )}
                        </div>
                    </Form>
                </div>
            </div>
        </div>
    );
};

export default GroupForm;
