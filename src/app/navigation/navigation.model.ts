import { FuseNavigationModelInterface } from '../core/components/navigation/navigation.model';

export class FuseNavigationModel implements FuseNavigationModelInterface
{
    public model: any[];

    constructor()
    {
        this.model = [
            {
                'id'      : 'applications',
                'title'   : 'Applications',
                'type'    : 'group',
                'children': [
                    // {
                    //     'id'   : 'sample',
                    //     'title': 'Sample',
                    //     'type' : 'item',
                    //     'icon' : 'email',
                    //     'url'  : '/sample',
                    //     'badge': {
                    //         'title': 25,
                    //         'bg'   : '#F44336',
                    //         'fg'   : '#FFFFFF'
                    //     }
                    // },
                    {
                        'id'       : 'dashboards',
                        'title'    : 'Dashboards',
                        'translate': 'Dashboards',
                        'type'     : 'collapse',
                        'icon'     : 'dashboard',
                        'children' : [
                            {
                                'id'   : 'binos',
                                'title': 'Binos',
                                'type' : 'item',
                                'url'  : '/xyloop/home'
                            }

                        ]
                    },
                    {
                        'id'       : 'reports',
                        'title'    : 'Reports',
                        'type'     : 'collapse',
                        'icon'     : 'work',
                        'children' : [
                            // {
                            //     'id'   : 'binos-reports',
                            //     'title': 'Binos',
                            //     'type' : 'item',
                            //     'url'  : '/xyloop/reports/binos'
                            // },
                            {
                                'id'   : 'task-report',
                                'title': 'Task',
                                'type' : 'item',
                                'url'  : '/xyloop/reports/task'
                            }
                        ]
                    },
                    // {
                    //     'id'       : 'orderTaking',
                    //     'title'    : 'Order Taking',
                    //     'type'     : 'collapse',
                    //     'icon'     : 'work',
                    //     'children' : [
                    //         {
                    //             'id'   : 'oTakDashboard',
                    //             'title': 'Otak',
                    //             'type' : 'item',
                    //             'url'  : '/xyloop/otak/dashboard'
                    //         },
                    //         {
                    //             'id'   : 'category',
                    //             'title': 'Categories',
                    //             'type' : 'item',
                    //             'url'  : '/xyloop/otak/categories'
                    //         },
                    //         {
                    //             'id'   : 'order',
                    //             'title': 'Orders',
                    //             'type' : 'item',
                    //             'url'  : '/xyloop/otak/orders'
                    //         },
                    //         {
                    //             'id'   : 'products',
                    //             'title': 'Products',
                    //             'type' : 'item',
                    //             'url'  : '/xyloop/otak/products'
                    //         },

                    //     ]
                    // },
                    // {
                    //     'id'        : 'users_previous',
                    //     'title'     : 'Users Previous',
                    //     'type'      : 'item',
                    //     'icon'      : 'person',
                    //     'url'       : '/xyloop/users_previous'
                    // },
                    // {
                    //     'id'        : 'outlet',
                    //     'title'     : 'Outlet',
                    //     'type'      : 'item',
                    //     'icon'      : 'store',
                    //     'url'       : '/xyloop/outlets'
                    // },
                    {
                        'id'        : 'outletNew',
                        'title'     : 'Customers',
                        'type'      : 'item',
                        'icon'      : 'account_box',
                        'url'       : '/xyloop/outlet-new'
                    }
                    // ,
                    // {
                    //     'id'        : 'orders',
                    //     'title'     : 'Orders',
                    //     'type'      : 'item',
                    //     'icon'      : 'shopping_cart',
                    //     'url'       : '/xyloop/orders'
                    // }
                    ,
                    {
                        'id'        : 'task-new',
                        'title'     : 'Booking',
                        'type'      : 'item',
                        'icon'      : 'assignment',
                        'url'       : '/xyloop/task-new'
                    },
                    {
                        'id'       : 'contacts',
                        'title'    : 'Driver',
                        'type'     : 'item',
                        'icon'     : 'drive_eta',
                        'url'      : '/xyloop/users'
                    },
                ]
            }
        ];
    }
}
