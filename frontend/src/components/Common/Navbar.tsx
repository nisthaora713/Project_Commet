import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Layout, Button, Menu } from 'antd';
import {
    Home,
    Users,
    Lightbulb,
    LogOut,
    ListTodo,
    User,
    Bell,
    Trash2,
    CheckCircle,
    Mail
} from 'lucide-react';
import { logout } from '../../services/authService';
import { NotificationContext } from '../../context/NotificationContext';
import { Badge, Dropdown, Empty } from 'antd';
import type { MenuProps } from 'antd';
import { getMyInvites, respondToInvite } from '../../services/groupService';

const { Header } = Layout;

interface NavbarProps {
    className?: string;
}

const Navbar: React.FC<NavbarProps> = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, setUser } = useAuth();
    const notificationCtx = useContext(NotificationContext);
    if (!notificationCtx) throw new Error('NotificationContext not found');
    const { notifications, reminders, unreadCount, markRead, deleteNotification, fetchNotifications } = notificationCtx;

    interface Invite {
        _id: string;
        group?: { name?: string };
        sender?: { username?: string };
    }

    const [invites, setInvites] = React.useState<Invite[]>([]);

    const fetchInvites = async () => {
        try {
            const data = await getMyInvites();
            setInvites(data || []);
        } catch {
            // silently fail
        }
    };

    React.useEffect(() => {
        fetchInvites();
        const interval = setInterval(fetchInvites, 10000); // Refresh every 10 seconds
        return () => clearInterval(interval);
    }, []);

    // Build notification dropdown items
    const notificationItems: MenuProps['items'] = [];

    // Invitations section
    if (invites.length > 0) {
        notificationItems.push({
            key: 'invites-header',
            label: (
                <div className="px-3 py-2 text-xs font-bold text-accent-secondary uppercase tracking-wider">
                    <Mail size={14} className="inline mr-2" />
                    Squad Invitations ({invites.length})
                </div>
            ),
            disabled: true,
        });

        invites.forEach((inv: Invite) => {
            notificationItems.push({
                key: `invite-${inv._id}`,
                label: (
                    <div className="py-3 px-3 max-w-sm bg-bg-primary/50 rounded-lg border border-bg-tertiary/50 hover:border-accent-secondary/50 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-sm font-bold text-white">{inv.group?.name || 'Unknown Squad'}</span>
                            <span className="text-[10px] text-text-tertiary bg-bg-tertiary px-2 py-1 rounded">NEW</span>
                        </div>
                        <div className="text-xs text-text-secondary mb-3">From: <span className="text-accent-secondary font-semibold">{inv.sender?.username || 'Unknown'}</span></div>
                        <div className="flex gap-2">
                            <Button 
                                size="small" 
                                type="primary"
                                className="bg-accent-primary text-white border-none text-xs h-7 flex-1"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    respondToInvite(inv._id, 'accepted').then(() => {
                                        fetchInvites();
                                        fetchNotifications();
                                    });
                                }}
                            >
                                Accept
                            </Button>
                            <Button 
                                size="small" 
                                danger
                                className="text-xs h-7 flex-1"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    respondToInvite(inv._id, 'rejected').then(() => {
                                        fetchInvites();
                                        fetchNotifications();
                                    });
                                }}
                            >
                                Reject
                            </Button>
                        </div>
                    </div>
                )
            });
        });

        if (reminders.length > 0) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            notificationItems.push({ type: 'divider', key: 'divider-1' } as any);
        }
    }

    // Reminders section
    if (reminders.length > 0) {
        notificationItems.push({
            key: 'reminders-header',
            label: (
                <div className="px-3 py-2 text-xs font-bold text-accent-primary uppercase tracking-wider">
                    <Bell size={14} className="inline mr-2" />
                    Reminders ({reminders.length})
                </div>
            ),
            disabled: true,
        });

        reminders.forEach((reminder: typeof reminders[0]) => {
            notificationItems.push({
                key: `reminder-${reminder._id}`,
                label: (
                    <div 
                        className={`py-3 px-3 max-w-sm rounded-lg border transition-colors ${
                            !reminder.isRead 
                                ? 'bg-accent-primary/10 border-accent-primary/50' 
                                : 'bg-bg-primary/30 border-bg-tertiary/50'
                        } hover:border-accent-primary/70`}
                        onClick={() => {
                            if (!reminder.isRead) markRead(reminder._id);
                            if (reminder.link) navigate(reminder.link);
                        }}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className={`text-sm font-bold ${!reminder.isRead ? 'text-accent-primary' : 'text-white'}`}>
                                {reminder.title}
                            </span>
                            <Button
                                type="text"
                                size="small"
                                className="p-0 h-auto text-text-tertiary hover:text-red-400"
                                icon={<Trash2 size={12} />}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteNotification(reminder._id);
                                }}
                            />
                        </div>
                        <div className="text-xs text-text-secondary mb-2">{reminder.message}</div>
                        <div className="text-[10px] text-text-tertiary flex items-center gap-1">
                            {!reminder.isRead && <span className="w-1.5 h-1.5 bg-accent-primary rounded-full" />}
                            {new Date(reminder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                )
            });
        });
    }

    // Notifications section (alerts/system)
    const otherNotifications = notifications.filter((n: typeof notifications[0]) => n.type !== 'reminder' && n.type !== 'invitation');
    if (otherNotifications.length > 0) {
        if (reminders.length > 0 || invites.length > 0) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            notificationItems.push({ type: 'divider', key: 'divider-2' } as any);
        }

        notificationItems.push({
            key: 'alerts-header',
            label: (
                <div className="px-3 py-2 text-xs font-bold text-yellow-500 uppercase tracking-wider">
                    <CheckCircle size={14} className="inline mr-2" />
                    System Alerts ({otherNotifications.length})
                </div>
            ),
            disabled: true,
        });

        otherNotifications.forEach((alert: typeof otherNotifications[0]) => {
            notificationItems.push({
                key: `alert-${alert._id}`,
                label: (
                    <div 
                        className={`py-2 px-3 max-w-sm rounded text-xs ${
                            !alert.isRead 
                                ? 'bg-yellow-500/10 border border-yellow-500/30' 
                                : 'bg-bg-primary/20 border border-bg-tertiary/30'
                        }`}
                        onClick={() => {
                            if (!alert.isRead) markRead(alert._id);
                        }}
                    >
                        <span className={!alert.isRead ? 'text-yellow-400 font-semibold' : 'text-text-secondary'}>
                            {alert.title}
                        </span>
                    </div>
                )
            });
        });
    }

    // Empty state
    if (notificationItems.length === 0) {
        notificationItems.push({
            key: 'empty',
            label: (
                <div className="p-8 text-center">
                    <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={<span className="text-text-secondary text-sm">No signals received</span>}
                        style={{ margin: 0 }}
                    />
                </div>
            ),
            disabled: true,
        });
    }

    const handleLogout = () => {
        logout();
        setUser(null);
        navigate('/');
    };

    const menuItems = [
        {
            key: '/dashboard',
            icon: <Home size={18} />,
            label: 'Dashboard',
            onClick: () => navigate('/dashboard'),
        },
        {
            key: '/habits',
            icon: <ListTodo size={18} />,
            label: 'Habits',
            onClick: () => navigate('/habits'),
        },
        {
            key: '/groups',
            icon: <Users size={18} />,
            label: 'Squadrons',
            onClick: () => navigate('/groups'),
        },
        {
            key: '/advice',
            icon: <Lightbulb size={18} />,
            label: 'Advice',
            onClick: () => navigate('/advice'),
        },
    ];

    return (
        <Header className="bg-bg-secondary border-b border-bg-tertiary px-6 flex items-center justify-between">
            <div className="flex items-center gap-6">
                <div
                    className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => navigate('/dashboard')}
                >
                    <img src="/commetlogo.svg" alt="Commet" className="w-8 h-8" />
                    <h1 className="text-xl font-bold text-text-primary m-0 tracking-tight">Commet</h1>
                </div>

                <Menu
                    mode="horizontal"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    className="bg-transparent border-0 flex-1 min-w-[300px]"
                    style={{
                        background: 'transparent',
                        color: '#94a3b8', // text-secondary
                        lineHeight: '64px',
                        borderBottom: 'none'
                    }}
                    theme="dark"
                />
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden md:flex flex-col items-end leading-tight">
                    <span className="text-text-secondary text-xs uppercase tracking-wider font-semibold">Commander</span>
                    <span className="text-accent-primary font-medium">{user?.username}</span>
                </div>

                <Dropdown 
                    menu={{ items: notificationItems }} 
                    placement="bottomRight" 
                    trigger={['click']} 
                    overlayClassName="notification-dropdown"
                    overlayStyle={{ maxWidth: '600px' }}
                >
                    <div className="cursor-pointer mr-2">
                        <Badge 
                            count={unreadCount} 
                            offset={[0, 0]} 
                            color="#0ea5e9"
                            style={{ boxShadow: '0 0 0 1px #1e293b' }}
                        >
                            <Button
                                type="text"
                                icon={<Bell size={18} />}
                                className="text-text-secondary hover:text-accent-primary transition-colors"
                            />
                        </Badge>
                    </div>
                </Dropdown>

                <Button
                    type="text"
                    icon={<User size={18} />}
                    onClick={() => navigate('/profile')}
                    className="text-text-secondary hover:text-accent-primary transition-colors"
                >
                </Button>
                <Button
                    type="text"
                    icon={<LogOut size={18} />}
                    onClick={handleLogout}
                    className="text-text-secondary hover:text-accent-danger transition-colors"
                >
                    <span className="hidden md:inline">Exit</span>
                </Button>
            </div>
        </Header>
    );
};

export default Navbar;
