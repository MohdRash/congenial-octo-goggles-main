export const ALL_PERMISSIONS = [
    {
        category: 'Deals',
        permissions: [
            { id: 'deals_view_own', description: 'Can view their own deals' },
            { id: 'deals_view_team', description: 'Can view deals of their team members' },
            { id: 'deals_view_all', description: 'Can view all deals in the company' },
            { id: 'deals_create', description: 'Can create new deals' },
            { id: 'deals_edit_own', description: 'Can edit their own deals' },
            { id: 'deals_edit_all', description: 'Can edit any deal in the company' },
            { id: 'deals_delete_own', description: 'Can delete their own deals' },
            { id: 'deals_delete_all', description: 'Can delete any deal in the company' },
        ]
    },
    {
        category: 'Users & Roles',
        permissions: [
            { id: 'users_manage', description: 'Can create, edit, and delete users and manage roles' },
        ]
    },
    {
        category: 'Admin & Settings',
        permissions: [
            { id: 'admin_dashboard_view', description: 'Can view the main admin dashboard and reporting' },
            { id: 'admin_settings_manage', description: 'Can manage system-wide settings (commissions, territories, integrations, etc.)' },
        ]
    }
];
